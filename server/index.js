import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import crypto from 'node:crypto';
import { seedProjects, initiatives } from '../src/data.js';

const root = path.resolve(import.meta.dirname, '..');
const file = process.env.DATA_FILE || path.join(root, 'db.json');
const pool = process.env.DATABASE_URL ? new pg.Pool({ connectionString: process.env.DATABASE_URL }) : null;
let db = { projects: seedProjects, users: {}, activity: [], accounts: {}, sessions: {} };

if (pool) {
  await pool.query('create table if not exists app_state (id int primary key, data jsonb not null)');
  const r = await pool.query('select data from app_state where id=1');
  if (r.rows[0]) db = { ...db, ...r.rows[0].data };
} else {
  try { db = { ...db, ...JSON.parse(await fs.readFile(file, 'utf8')) }; }
  catch (e) { if (e.code !== 'ENOENT') throw e; }
}

let queue = Promise.resolve();
const save = () => {
  const run = queue.then(() => pool
    ? pool.query('insert into app_state values (1,$1) on conflict (id) do update set data=$1', [JSON.stringify(db)])
    : fs.writeFile(file, JSON.stringify(db)));
  queue = run.catch(() => {});
  return run;
};

const text = (v, max = 500) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const list = v => Array.isArray(v) ? v.slice(0, 200) : [];
const hash = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
const addAccount = ({ name, email, password, role, org, city }) => {
  const id = crypto.randomUUID(), salt = crypto.randomBytes(16).toString('hex');
  return db.accounts[id] = { id, name, email, role, org, city, salt, hash: hash(password, salt) };
};
const findByEmail = e => Object.values(db.accounts).find(a => a.email === e);
const publicUser = ({ salt, hash, ...u }) => u;
const bearer = req => (req.get('authorization') || '').replace('Bearer ', '');
const current = req => db.accounts[db.sessions[bearer(req)]];
const need = (req, res, next) => (req.user = current(req)) ? next() : res.status(401).json({ error: 'Please sign in first.' });
const start = async (res, a) => {
  const token = crypto.randomBytes(32).toString('hex');
  db.sessions[token] = a.id; await save();
  res.json({ token, user: publicUser(a), me: db.users[a.id] || null });
};

const adminEmail = text(process.env.ADMIN_EMAIL, 120).toLowerCase();
if (adminEmail && process.env.ADMIN_PASSWORD && !findByEmail(adminEmail)) {
  addAccount({ name: 'InteractUp Admin', email: adminEmail, password: process.env.ADMIN_PASSWORD, role: 'admin' });
  await save();
}

const app = express();
app.use(express.json({ limit: '50kb' }));
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.get('/api/state', (req, res) => {
  const u = current(req);
  res.json({ projects: db.projects, user: u ? publicUser(u) : null, me: u ? db.users[u.id] || null : null });
});

app.post('/api/signup', async (req, res) => {
  const name = text(req.body.name, 80), email = text(req.body.email, 120).toLowerCase(), password = text(req.body.password, 100);
  const role = ['student', 'professional', 'startup', 'college', 'company'].includes(req.body.role) ? req.body.role : 'student';
  if (!name || !email.includes('@') || password.length < 8) return res.status(400).json({ error: 'Enter your name, email and a password of 8+ characters.' });
  if (findByEmail(email)) return res.status(409).json({ error: 'This email already has an account.' });
  await start(res, addAccount({ name, email, password, role, org: text(req.body.org, 120), city: text(req.body.city, 80) }));
});
app.post('/api/login', async (req, res) => {
  const a = findByEmail(text(req.body.email, 120).toLowerCase());
  if (!a || hash(text(req.body.password, 100), a.salt) !== a.hash) return res.status(401).json({ error: 'Wrong email or password.' });
  await start(res, a);
});
app.post('/api/logout', async (req, res) => { delete db.sessions[bearer(req)]; await save(); res.json({ ok: true }); });

app.put('/api/me', need, async (req, res) => {
  const { saved, applied, completed } = req.body;
  db.users[req.user.id] = { saved: list(saved), applied: list(applied), completed: list(completed) };
  await save(); res.json({ ok: true });
});

app.post('/api/projects', need, async (req, res) => {
  const title = text(req.body.title, 150), summary = text(req.body.summary, 2000);
  if (!title || !summary) return res.status(400).json({ error: 'Title and summary required' });
  const project = { id: Date.now(), title, summary, company: req.user.org || req.user.name,
    category: text(req.body.category, 60), location: text(req.body.location, 60),
    deadline: 'To be agreed', status: 'Pending review', skills: ['To be defined'] };
  db.projects = [project, ...db.projects].slice(0, 500);
  await save(); res.status(201).json(project);
});

app.patch('/api/projects/:id', need, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Only the admin can approve projects.' });
  const p = db.projects.find(x => String(x.id) === req.params.id);
  const status = text(req.body.status, 40);
  if (!p || !status) return res.sendStatus(400);
  p.status = status;
  await save(); res.json(p);
});

app.post('/api/activity', need, async (req, res) => {
  db.activity = [...db.activity, { user: req.user.id, role: text(req.body.role, 30),
    message: text(req.body.message), details: req.body.details ?? null, at: new Date().toISOString() }].slice(-1000);
  await save(); res.status(201).json({ ok: true });
});

app.post('/api/form-response', async (req, res) => {
  if (!process.env.FORM_SECRET || req.get('x-form-secret') !== process.env.FORM_SECRET) return res.sendStatus(403);
  const answers = Object.fromEntries(Object.entries(req.body.answers || {}).slice(0, 30).map(([q, a]) => [text(q, 100), text(String(a), 1000)]));
  db.responses = [{ id: crypto.randomUUID(), at: new Date().toISOString(), answers }, ...(db.responses || [])].slice(0, 2000);
  await save(); res.status(201).json({ ok: true });
});
app.get('/api/responses', need, (req, res) => req.user.role === 'admin'
  ? res.json((db.responses || []).map(r => ({ ...r, city: (r.answers.City || findByEmail(emailOf(r))?.city || '').trim() })))
  : res.status(403).json({ error: 'Sign in as admin to view responses.' }));

const OLLAMA = process.env.OLLAMA_URL || 'http://localhost:11434';
app.post('/api/chat', async (req, res) => {
  try {
    const messages = list(req.body.messages).slice(-10).map(x => ({ role: x.from === 'you' ? 'user' : 'assistant', content: text(x.text, 2000) }));
    const system = 'You are Ask Up, the guide on InteractUp, a community for learning, projects and startups. The user is a ' + text(req.body.role, 30) + '. Reply in under 80 words. Experiences: ' + initiatives.map(i => i.name).join(', ') + '. Do not invent dates or prices.';
    const chat = [{ role: 'system', content: system }, ...messages];
    const key = process.env.GROQ_API_KEY;
    let model = key ? process.env.GROQ_MODEL || 'openai/gpt-oss-20b' : process.env.OLLAMA_MODEL;
    if (!model) model = (await (await fetch(OLLAMA + '/api/tags')).json()).models[0].name;
    const r = await fetch(key ? 'https://api.groq.com/openai/v1/chat/completions' : OLLAMA + '/api/chat', {
      method: 'POST', signal: AbortSignal.timeout(90000),
      headers: { 'Content-Type': 'application/json', ...(key && { Authorization: 'Bearer ' + key }) },
      body: JSON.stringify({ model, stream: false, messages: chat, ...(key && { reasoning_effort: 'low', max_completion_tokens: 600 }) }) });
    if (!r.ok) throw new Error(r.status + ' ' + await r.text());
    const data = await r.json();
    res.json({ reply: key ? data.choices[0].message.content : data.message.content });
  } catch (e) {
    console.error('Chat failed:', e.message);
    res.status(503).json({ error: 'The AI guide is offline right now.' });
  }
});

app.get('/api/meetings', (req, res) => {
  const signedIn = current(req), since = Date.now() - 2 * 3600000;
  res.json((db.meetings || []).filter(x => Date.parse(x.when) > since)
    .sort((a, b) => Date.parse(a.when) - Date.parse(b.when))
    .filter(x => !x.emails || signedIn?.role === 'admin' || x.emails.includes(signedIn?.email))
    .map(x => !signedIn ? { ...x, place: '' } : x.emails && signedIn.role !== 'admin' ? { ...x, emails: undefined } : x));
});
const emailOf = r => String(r.answers.Email || '').trim().toLowerCase();
const adminOnly = (req, res, next) => req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Sign in as admin to manage meetings.' });
app.post('/api/meetings', need, adminOnly, async (req, res) => {
  const title = text(req.body.title, 150), when = text(req.body.when, 40), place = text(req.body.place, 300);
  if (!title || !place || !(Date.parse(when) > Date.now())) return res.status(400).json({ error: 'Add a title, a future time and a link or venue.' });
  db.meetings = [...(db.meetings || []), { id: crypto.randomUUID(), title, when, place }].slice(-200);
  await save(); res.status(201).json({ ok: true });
});
app.delete('/api/meetings/:id', need, adminOnly, async (req, res) => {
  db.meetings = (db.meetings || []).filter(x => x.id !== req.params.id);
  await save(); res.json({ ok: true });
});

app.post('/api/reject', need, adminOnly, async (req, res) => {
  const r = (db.responses || []).find(x => x.id === req.body.id);
  if (!r || r.status) return res.status(400).json({ error: 'This response was already handled.' });
  r.status = 'rejected'; await save(); res.json({ ok: true });
});

const notifyUsers = (emails, body) => {
  const at = new Date().toISOString();
  db.messages = [...[...new Set(emails)].map(to => ({ id: crypto.randomUUID(), to, text: body, at, read: false })), ...(db.messages || [])].slice(0, 3000);
};
app.get('/api/messages', need, (req, res) => res.json((db.messages || []).filter(m => req.user.role === 'admin' || m.to === req.user.email)));
app.post('/api/messages/read', need, async (req, res) => {
  for (const m of db.messages || []) if (m.to === req.user.email) m.read = true;
  await save(); res.json({ ok: true });
});
app.post('/api/messages', need, adminOnly, async (req, res) => {
  const body = text(req.body.text, 1000), to = text(req.body.to, 120);
  const group = (db.meetings || []).find(m => m.id === to && m.emails);
  const emails = group ? group.emails : to.includes('@') ? [to.toLowerCase()] : [];
  if (!body || !emails.length) return res.status(400).json({ error: 'Choose who to notify and write a message.' });
  notifyUsers(emails, body); await save(); res.status(201).json({ sent: emails.length });
});

app.post('/api/approve', need, adminOnly, async (req, res) => {
  const ids = list(req.body.ids);
  const picked = (db.responses || []).filter(r => ids.includes(r.id) && !r.status && emailOf(r));
  if (!picked.length) return res.status(400).json({ error: 'Choose new responses that include an email.' });
  db.meetings = db.meetings || [];
  let s = db.meetings.find(x => x.id === req.body.sessionId && x.emails);
  if (!s) {
    const title = text(req.body.title, 150), when = text(req.body.when, 40), place = text(req.body.place, 300);
    if (!title || !place || !(Date.parse(when) > Date.now())) return res.status(400).json({ error: 'Add a group name, a future time and a link or venue.' });
    s = { id: crypto.randomUUID(), experience: text(req.body.experience, 100), title, when, place, emails: [] };
    db.meetings.push(s);
  }
  for (const r of picked) { r.status = 'approved'; r.group = s.title; }
  const emails = picked.map(emailOf);
  s.emails = [...new Set([...s.emails, ...emails])];
  const time = new Date(s.when).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'short' });
  notifyUsers(emails, `You are approved for ${s.title}.\nTime: ${time} (IST)\nLink or venue: ${s.place}`);
  await save();
  res.json({ ok: true });
});

db.projects = db.projects.filter(p => p.id > 1000); // drop the old sample projects
db.mentors ||= {}; db.founders ||= {}; db.requests ||= [];
const only = role => (req, res, next) => req.user.role === role ? next() : res.status(403).json({ error: `Sign in as a ${role} to use this.` });
const phoneOf = v => String(v || '').replace(/\D/g, '').slice(0, 15);
const words = v => String(v || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
const overlap = (a, b) => words(a).filter(x => words(b).includes(x)).length;

app.post('/api/mentors', need, only('professional'), async (req, res) => {
  const phone = phoneOf(req.body.phone);
  if (phone.length < 10) return res.status(400).json({ error: 'Enter your number with country code.' });
  db.mentors[req.user.id] = { since: db.mentors[req.user.id]?.since || Date.now(), name: req.user.name, role: text(req.body.role, 120), topics: text(req.body.topics, 300), phone };
  await save(); res.json({ ok: true });
});
app.get('/api/mentors', need, (req, res) => ['student', 'admin'].includes(req.user.role)
  ? res.json(Object.values(db.mentors).sort((a, b) => a.since - b.since))
  : res.status(403).json({ error: 'Mentor contacts are for students.' }));

app.post('/api/founders', need, only('startup'), async (req, res) => {
  const b = req.body, phone = phoneOf(b.phone);
  if (phone.length < 10) return res.status(400).json({ error: 'Enter your number with country code.' });
  db.founders[req.user.id] = { name: req.user.name, domain: text(b.domain, 80), have: text(b.have, 200), need: text(b.need, 200), city: text(b.city, 80), phone };
  await save(); res.json({ ok: true });
});
const card = id => { const { phone, ...p } = db.founders[id]; return { id, ...p }; };
app.get('/api/founders/matches', need, only('startup'), (req, res) => {
  const me = db.founders[req.user.id];
  if (!me) return res.json([]);
  const score = p => 3 * overlap(me.need, p.have) + 2 * overlap(p.need, me.have) + 2 * overlap(me.domain, p.domain) + overlap(me.city, p.city);
  res.json(Object.entries(db.founders).filter(([id]) => id !== req.user.id)
    .map(([id, p]) => [score(p), id]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => card(x[1])));
});
app.post('/api/founders/interest', need, only('startup'), async (req, res) => {
  const me = db.founders[req.user.id], to = String(req.body.id);
  if (!me || !db.founders[to] || to === req.user.id) return res.status(400).json({ error: 'Save your profile first.' });
  if (db.requests.some(r => r.from === req.user.id && r.to === to)) return res.status(409).json({ error: 'You already sent interest.' });
  db.requests.push({ from: req.user.id, to, status: 'pending' });
  notifyUsers([db.accounts[to].email], `${me.name} is interested in connecting.\nField: ${me.domain}\nSkills: ${me.have}\nOpen Find a co-founder to accept.`);
  await save(); res.json({ ok: true });
});
app.get('/api/founders/requests', need, only('startup'), (req, res) =>
  res.json(db.requests.filter(r => r.to === req.user.id && r.status === 'pending').map(r => card(r.from))));
app.post('/api/founders/accept', need, only('startup'), async (req, res) => {
  const r = db.requests.find(x => x.from === req.body.id && x.to === req.user.id && x.status === 'pending');
  if (!r) return res.sendStatus(400);
  r.status = 'accepted';
  for (const [a, b] of [[r.from, r.to], [r.to, r.from]])
    notifyUsers([db.accounts[a].email], `You are connected with ${db.founders[b].name}.\nWhatsApp: https://wa.me/${db.founders[b].phone}`);
  await save(); res.json({ ok: true });
});

app.use(express.static(path.join(root, 'dist')));
app.use('/api', (req, res) => res.sendStatus(404));
app.listen(process.env.PORT || 3001, () => console.log('InteractUp running on port ' + (process.env.PORT || 3001)));
