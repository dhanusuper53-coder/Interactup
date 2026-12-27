import React from "react";

// Replace this line with the "const LINKS = {...};" block printed by create-forms.gs
const LINKS = {
  "City meetups": "https://docs.google.com/forms/d/e/1FAIpQLSesYNraCjHzlODPxmUDHK9ML8u3MDHu13PeU7E2nFBjy1G6fQ/viewform",
  "Domain circles": "https://docs.google.com/forms/d/e/1FAIpQLSd0yXM46R1-cIZwtiqz-egjFc-Dh-Y2VRet9OXDJnJJVTBoMg/viewform",
  "30-Second Speaker Booth": "https://docs.google.com/forms/d/e/1FAIpQLScjOKDEh9_a59srlz2uGGB3Atg4qcF9Ty2RbBSldr-pzc2yNQ/viewform",
  "Fluency & Weekend Sessions": "https://docs.google.com/forms/d/e/1FAIpQLSeajIuJO0gUz9Lg3hqvvnk_HnNFET94B6Dxyoajaqt2Uzca5Q/viewform",
  "Impromptu Debates": "https://docs.google.com/forms/d/e/1FAIpQLScUMZ4FYW9C7iUsCG1lmGMs4AQwBKN2SQOddhjG_zjtZH-BhQ/viewform",
  "Mind Nutrients": "https://docs.google.com/forms/d/e/1FAIpQLScHerHc0iymhxbjOgysg8QOUiyq6dY25Nq3kjt3tQuqK0xS1Q/viewform",
  "Live Projects": "https://docs.google.com/forms/d/e/1FAIpQLSdE2fR_zSBeAHvo8sCpV501d4pqvPF5OKGtuTopHvoKMoSTbw/viewform",
  "Connect Circle": "https://docs.google.com/forms/d/e/1FAIpQLSccdzAC66fPrnRPZ8-lMdJUUqgXET450TJmoVbGCKe-DlVmfQ/viewform",
  "Theatre & Creative Collective": "https://docs.google.com/forms/d/e/1FAIpQLSeqJ6lmJPhsLWGM9wqmv5QA6ds1h6c694duiKNQiNIJxRqu8g/viewform",
  "Startup Launchpad": "https://docs.google.com/forms/d/e/1FAIpQLSdZX7EYvc2LA5yzKIZ0BHLXtbEnkeS7Rt_AiAVRHSFwpf9ZDw/viewform",
  "Co-Founder Matching": "https://docs.google.com/forms/d/e/1FAIpQLScF0_8cgoubmlAbrkJXZ53HNjCcLP2erwnhPQhjwXH50vB7TQ/viewform",
  "MVP Testing & Venture Pitching": "https://docs.google.com/forms/d/e/1FAIpQLSdnw3BtTM8Q6ZR0Z3CPvj5rqTlAxxuHlOK7qLCeehb-ktl3iQ/viewform",
  "Campus Chapters & Immersion": "https://docs.google.com/forms/d/e/1FAIpQLSeaioseLd-j1bBxPkmlucHJSNnLERXqSPbiSCJT0nXeJ_eH7w/viewform",
  "Campus Activation": "https://docs.google.com/forms/d/e/1FAIpQLScmjsKun2NLH0Fj5PjeFIGDNi7fb6-tEvV9h0oQiWsZ6Zk4LA/viewform",
  "Mystery, Stock & Fixed Asset Audits": "https://docs.google.com/forms/d/e/1FAIpQLSfuDmt9cvn6C59_r9EnnWfDnjnF6LABSr31mly2FtMNOV-2Mw/viewform",
  "Market & Youth Research": "https://docs.google.com/forms/d/e/1FAIpQLSfdLPmGtfnELT17ZtlPDJLZE49oPF8HFymTQLf7f466Kn_u4w/viewform",
  "InspireTalk": "https://docs.google.com/forms/d/e/1FAIpQLSexH34DZVlH88PFcQ4QQXRanaVa7SWgH8d0kkA2PC7dcpJs0w/viewform"
};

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
