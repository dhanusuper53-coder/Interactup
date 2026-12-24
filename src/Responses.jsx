import React, { useEffect, useState } from "react";
import { api } from "./api";
export default function Responses() {
  const [rows, setRows] = useState(null), [error, setError] = useState("");
  const load = () => api("/responses").then(d => { setRows(d); setError(""); }).catch(e => setError(e.message));
  useEffect(() => { load(); }, []);
  return <><div className="welcome-row"><div><div className="eyebrow">REGISTRATIONS</div><h1>Form responses</h1><p>Everyone who registered for an experience.</p></div><button className="dark-btn" onClick={load}>Refresh</button></div>
    {error ? <p role="alert">{error}</p> : !rows ? <p>Loading…</p> : !rows.length ? <p>No responses yet.</p> :
      <div className="project-list">{rows.map(r => <article className="project-card" key={r.id}>
        <span className="soft-tag">{new Date(r.at).toLocaleString()}</span>
        {Object.entries(r.answers).map(([q, a]) => <p key={q}><b>{q}:</b> {a}</p>)}
      </article>)}</div>}
  </>;
}
