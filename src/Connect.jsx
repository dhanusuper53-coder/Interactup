import React, { useEffect, useState } from "react";
import { api } from "./api";
const box = { padding: 10, border: "1px solid #0003", borderRadius: 8, font: "inherit" };
const Form = ({ url, fields, done }) => {
  const [f, setF] = useState({}), [note, setNote] = useState("");
  return <form className="panel" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }} onSubmit={e => { e.preventDefault(); api(url, "POST", f).then(() => { setNote("Saved."); done?.(); }).catch(x => setNote(x.message)); }}>
    {fields.map(([k, label]) => <input key={k} style={box} required aria-label={label} placeholder={label} value={f[k] || ""} onChange={e => setF({ ...f, [k]: e.target.value })} />)}
    <p style={{ width: "100%" }}><label><input type="checkbox" required /> I agree that these details, including my WhatsApp number, can be shared with members I connect with.</label></p>
    <button className="dark-btn small">Save my profile</button> {note}
  </form>;
};
const useList = url => {
  const [rows, setRows] = useState([]), [note, setNote] = useState("");
  const load = () => api(url).then(r => { setRows(r); setNote(r.length ? "" : "Nothing here yet."); }).catch(e => setNote(e.message));
  useEffect(() => { load(); }, []);
  return [rows, note, load];
};

export function MentorForm() {
  return <><h1>Mentor a student.</h1><p>Students see mentors in the order they signed up.</p>
    <Form url="/mentors" fields={[["role", "Your job and company"], ["topics", "What you can help with"], ["phone", "WhatsApp number with country code"]]} /></>;
}
export function Mentors() {
  const [rows, note] = useList("/mentors");
  return <><h1>Find a mentor.</h1><p>{note}</p><div className="project-list">{rows.map(m => <article className="project-card" key={m.phone + m.name}>
    <h3>{m.name}</h3><p>{m.role}</p><p>{m.topics}</p><a className="dark-btn small" href={"https://wa.me/" + m.phone} target="_blank" rel="noopener noreferrer">Contact on WhatsApp</a></article>)}</div></>;
}
export function FounderMatch() {
  const [matches, note, load] = useList("/founders/matches"), [incoming, , reload] = useList("/founders/requests"), [msg, setMsg] = useState("");
  const send = (url, id, ok) => api(url, "POST", { id }).then(() => { setMsg(ok); load(); reload(); }).catch(e => setMsg(e.message));
  return <><h1>Find a co-founder.</h1><p>Your three closest matches, based on the profiles founders fill in here.</p>
    <Form url="/founders" done={load} fields={[["domain", "Startup field"], ["have", "Your skills (comma separated)"], ["need", "Skills you need (comma separated)"], ["city", "City"], ["phone", "WhatsApp number with country code"]]} />
    <p role="status">{msg}</p>
    {incoming.map(r => <article className="project-card" key={r.id}><h3>{r.name} wants to connect</h3><p>{r.domain} · has {r.have}</p><button className="dark-btn small" onClick={() => send("/founders/accept", r.id, "Accepted. Check Messages for the number.")}>Accept</button></article>)}
    <p>{note}</p><div className="project-list">{matches.map(m => <article className="project-card" key={m.id}><h3>{m.name}</h3><p>{m.domain} · {m.city}</p><p>Has: {m.have}<br />Needs: {m.need}</p>
      <button className="outline-btn" onClick={() => send("/founders/interest", m.id, "Interest sent.")}>Express interest</button></article>)}</div></>;
}
