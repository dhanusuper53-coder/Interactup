import React, { useEffect, useState } from "react";
import { api } from "./api";
const box = { padding: 10, border: "1px solid #0003", borderRadius: 8, font: "inherit" };
const empty = { title: "", when: "", place: "" };
export default function Meetings({ manage, projects = [] }) {
  const [rows, setRows] = useState([]), [f, setF] = useState(empty), [error, setError] = useState("");
  const load = () => api("/meetings").then(setRows).catch(e => setError(e.message));
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, []);
  const run = p => { setError(""); return p.then(load).catch(e => setError(e.message)); };
  const add = e => { e.preventDefault(); run(api("/meetings", "POST", { ...f, when: new Date(f.when).toISOString() }).then(() => setF(empty))); };
  const field = (k, label, type = "text") => <input style={box} type={type} aria-label={label} placeholder={label} required value={f[k]} list={k === "title" ? "iu-requests" : undefined} onChange={e => setF({ ...f, [k]: e.target.value })} />;
  return <div className="panel" style={{ marginBottom: 20 }}>
    <h3>{manage ? "Arrange a meeting" : "Upcoming meetings"}</h3>
    {manage && <form onSubmit={add} style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
      {field("title", "Meeting title")}{field("when", "Date and time", "datetime-local")}{field("place", "Meeting link or venue")}
      <datalist id="iu-requests">{projects.filter(p => p.status !== "Pending review").map(p => <option key={p.id} value={p.title} />)}</datalist>
      <button className="dark-btn small" type="submit">Add meeting</button>
    </form>}
    {error && <p role="alert">{error}</p>}
    {!rows.length && <p>No meetings scheduled yet.</p>}
    {rows.map(m => <p key={m.id}><b>{m.title}</b><br />{new Date(m.when).toLocaleString()} · {/^https?:\/\//.test(m.place) ? <a href={m.place} target="_blank" rel="noopener noreferrer">Join meeting</a> : m.place || "Sign in to see where to join"}
      {manage && <> <button className="under-btn" onClick={() => run(api("/meetings/" + m.id, "DELETE"))}>Remove</button></>}</p>)}
  </div>;
}
