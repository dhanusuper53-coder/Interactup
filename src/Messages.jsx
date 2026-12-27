import React, { useEffect, useState } from "react";
import { api } from "./api";
const box = { padding: 10, border: "1px solid #0003", borderRadius: 8, font: "inherit" };
export default function Messages({ admin }) {
  const [rows, setRows] = useState([]), [groups, setGroups] = useState([]), [to, setTo] = useState(""), [body, setBody] = useState(""), [note, setNote] = useState("");
  const load = () => api("/messages").then(r => { setRows(r); setNote(""); }).catch(e => setNote(e.message));
  useEffect(() => {
    load().then(() => !admin && api("/messages/read", "POST").catch(() => {}));
    if (admin) api("/meetings").then(m => setGroups(m.filter(x => x.emails))).catch(e => setNote(e.message));
  }, []);
  const send = e => {
    e.preventDefault();
    api("/messages", "POST", { to, text: body }).then(d => { setBody(""); load().then(() => setNote(`Sent to ${d.sent} member(s).`)); }).catch(x => setNote(x.message));
  };
  return <><div className="welcome-row"><div><div className="eyebrow">MESSAGES</div><h1>{admin ? "Notify your members." : "Your messages."}</h1><p>{admin ? "Send an update to a group or to one member." : "Session updates from the InteractUp admin."}</p></div><button className="dark-btn" onClick={load}>Refresh</button></div>
    {admin && <form onSubmit={send} className="panel" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
      <select style={box} aria-label="Send to" required value={to} onChange={e => setTo(e.target.value)}>
        <option value="">Send to…</option>
        {groups.map(g => <option key={g.id} value={g.id}>Group: {g.title} ({g.emails.length})</option>)}
        {[...new Set(groups.flatMap(g => g.emails))].map(m => <option key={m} value={m}>{m}</option>)}
      </select>
      <input style={{ ...box, flex: 1, minWidth: 220 }} aria-label="Message" placeholder="Write your message" required maxLength={1000} value={body} onChange={e => setBody(e.target.value)} />
      <button className="dark-btn small" type="submit">Send</button>
    </form>}
    {note && <p role="status">{note}</p>}
    {!rows.length && !note && <p>No messages yet.</p>}
    <div className="project-list">{rows.map(m => <article className="project-card" key={m.id}>
      <span className="soft-tag">{!admin && !m.read ? "New · " : ""}{new Date(m.at).toLocaleString()}</span>
      {admin && <p><b>To:</b> {m.to}</p>}<p style={{ whiteSpace: "pre-line" }}>{m.text}</p>
    </article>)}</div>
  </>;
}
