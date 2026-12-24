import React from "react";

// Replace this line with the "const LINKS = {...};" block printed by create-forms.gs
const LINKS = {};

// Event names that share a form with an experience
const SAME = { "Impromptu Debate Circle": "Impromptu Debates", "InspireTalk: Building from zero": "InspireTalk" };

export default function Register({ name, className = "outline-btn" }) {
  const open = () => {
    const url = LINKS[SAME[name] || name];
    if (!url) return alert("The registration form is not set up yet.");
    window.open(url, "_blank", "noopener");
  };
  return <button type="button" className={className} onClick={open}>Register ↗</button>;
}
