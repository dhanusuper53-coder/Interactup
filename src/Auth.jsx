import React, { useState } from "react";
import { api } from "./api";
const box = { width: "100%", padding: 11, margin: "5px 0", border: "1px solid #0003", borderRadius: 8, font: "inherit", boxSizing: "border-box" };
export default function Auth({ done, close }) {
  const [signup, setSignup] = useState(true), [error, setError] = useState("");
  const [f, setF] = useState({ name: "", email: "", password: "", role: "student", org: "", city: "" });
  const field = (k, label, type = "text", req = true) => <input style={box} type={type} aria-label={label} placeholder={label} required={req} minLength={k === "password" ? 8 : undefined} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} />;
  const submit = e => { e.preventDefault(); setError(""); api(signup ? "/signup" : "/login", "POST", f).then(done).catch(x => setError(x.message)); };
  return <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "#0008", zIndex: 100, display: "grid", placeItems: "center", padding: 16, overflow: "auto" }}>
    <form onSubmit={submit} style={{ background: "#f7f2e8", color: "#1f2a24", padding: 28, borderRadius: 16, width: "100%", maxWidth: 400 }}>
      <h2>{signup ? "Create your account" : "Welcome back"}</h2>
      {signup && field("name", "Full name")}
      {field("email", "Email", "email")}
      {field("password", "Password (8+ characters)", "password")}
      {signup && <>
        <select style={box} aria-label="Role" value={f.role} onChange={e => setF({ ...f, role: e.target.value })}>
          <option value="student">Student</option><option value="professional">Working professional</option><option value="startup">Startup / Founder</option><option value="college">College management</option><option value="company">Company</option>
        </select>
        {field("org", "College or organisation", "text", false)}
        {field("city", "City", "text", false)}
      </>}
      {error && <p role="alert" style={{ color: "#b03a1e" }}>{error}</p>}
      <button className="dark-btn" type="submit">{signup ? "Sign up" : "Sign in"}</button>
      <p><button type="button" className="under-btn" onClick={() => setSignup(!signup)}>{signup ? "I already have an account" : "Create a new account"}</button> <button type="button" className="under-btn" onClick={close}>Keep browsing</button></p>
    </form>
  </div>;
}
