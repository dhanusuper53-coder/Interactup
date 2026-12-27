import React, { useEffect, useState } from "react";
import { api } from "./api";
const box = { padding: 10, border: "1px solid #0003", borderRadius: 8, font: "inherit" };
const blank = { sessionId: "", title: "", when: "", place: "" };
const exp = r => r.answers.Experience || "Other";
export default function Responses() {
  const [rows, setRows] = useState([]), [sessions, setSessions] = useState([]), [folder, setFolder] = useState(""), [city, setCity] = useState("");
  const [picked, setPicked] = useState([]), [f, setF] = useState(blank), [msg, setMsg] = useState("");
  const load = () => Promise.all([api("/responses"), api("/meetings")]).then(([r, m]) => { setRows(r); setSessions(m.filter(x => x.emails)); }).catch(e => setMsg(e.message));
  useEffect(() => { load(); }, []);
  const folders = [...new Set([...["City meetups", "Domain circles", "Connect Circle", "Mind Nutrients", "InspireTalk", "MVP Testing & Venture Pitching", "Live Projects"], ...rows.map(exp)])].sort(), inFolder = rows.filter(r => exp(r) === folder);
  const cities = [...new Set(inFolder.map(r => r.city).filter(Boolean))].sort(), shown = inFolder.filter(r => !city || r.city === city);
  const open = n => { setFolder(n); setCity(""); setPicked([]); setF(blank); setMsg(""); };
  const approve = e => {
    e.preventDefault(); setMsg("Approving…");
    api("/approve", "POST", { ...f, ids: picked, experience: folder, when: f.when && new Date(f.when).toISOString() })
      .then(d => { setMsg("Approved. Members were notified."); setPicked([]); setF(blank); load(); })
      .catch(x => setMsg(x.message));
  };
  const reject = id => api("/reject", "POST", { id }).then(() => { setPicked(p => p.filter(x => x !== id)); load(); }).catch(x => setMsg(x.message));
  const input = (k, label, type = "text") => <input style={box} type={type} aria-label={label} placeholder={label} required value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} />;
  return <><div className="welcome-row"><div><div className="eyebrow">REGISTRATIONS</div><h1>Form responses</h1><p>Open a folder, choose people and give them a session.</p></div><button className="dark-btn" onClick={load}>Refresh</button></div>
    {msg && <p role="status">{msg}</p>}
    {!rows.length && <p>No responses yet.</p>}
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>{folders.map(n => <button key={n} className={n === folder ? "dark-btn small" : "outline-btn"} onClick={() => open(n)}>📁 {n} ({rows.filter(r => exp(r) === n && !r.status).length} new)</button>)}</div>
    {folder && <>
      {cities.length > 0 && <select style={box} aria-label="City" value={city} onChange={e => { setCity(e.target.value); setPicked([]); }}><option value="">All cities</option>{cities.map(c => <option key={c}>{c}</option>)}</select>}
      <div className="project-list">{shown.map(r => <article className="project-card" key={r.id}>
        <label><input type="checkbox" disabled={!!r.status} checked={picked.includes(r.id)} onChange={() => setPicked(p => p.includes(r.id) ? p.filter(x => x !== r.id) : [...p, r.id])} /> <span className="soft-tag">{r.status || "new"}{r.group ? " · " + r.group : ""}</span></label>
        {r.city && <p><b>City:</b> {r.city}</p>}
        {Object.entries(r.answers).filter(([q]) => q !== "Experience").map(([q, a]) => <p key={q}><b>{q}:</b> {a}</p>)}
        {!r.status && <button className="under-btn" onClick={() => reject(r.id)}>Reject</button>}
      </article>)}</div>
      {picked.length > 0 && <form onSubmit={approve} className="panel" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <select style={box} aria-label="Group" value={f.sessionId} onChange={e => setF({ ...f, sessionId: e.target.value })}><option value="">Create a new group</option>{sessions.filter(s => s.experience === folder).map(s => <option key={s.id} value={s.id}>Add to: {s.title}</option>)}</select>
        {!f.sessionId && <>{input("title", "Group name, e.g. Chennai meetup")}{input("when", "Date and time", "datetime-local")}{input("place", "Meeting link or venue")}</>}
        <button className="dark-btn small" type="submit">Approve {picked.length} and notify</button>
      </form>}
    </>}
  </>;
}
