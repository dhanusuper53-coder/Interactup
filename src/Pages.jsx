import React from "react";
import { Network as Net, MapPin, Lightbulb, MessagesSquare, GraduationCap, School, Briefcase, Trophy, HeartHandshake, Mic, BookOpen } from "lucide-react";
import Register from "./form";

const Head = ({ eyebrow, title, text }) => <div className="welcome-row"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{text}</p></div></div>;
const Cards = ({ items, action }) => <div className="discover-grid">{items.map(([name, text, Icon, form]) => <article className="discover-card" key={name}><div className="discover-icon"><Icon size={23} /></div><h3>{name}</h3><p>{text}</p>{action(name, form)}</article>)}</div>;

export function Network() {
  return <><Head eyebrow="MY NETWORK" title="Find your people." text="Meet peers and professionals who share your field, city or interests." />
    <Cards action={(n, form) => <Register name={form} />} items={[
      ["Domain circles", "Communities for Engineering, Medical, Law, Management, Finance and Tech, including saving and investment.", Net, "Domain circles"],
      ["City meetups", "Online and offline networking meetups to share job leads, referrals and career moves.", MapPin, "City meetups"],
      ["InspireTalk", "Speaker sessions where industry leaders and founders share career lessons and practical playbooks.", Lightbulb, "InspireTalk"],
      ["Peer learning sessions", "Mind Nutrients: groups of 6–7 study a topic, then each member teaches it in 10 minutes.", MessagesSquare, "Mind Nutrients"]]} /></>;
}

const interest = (notify, label) => name => <button className="outline-btn" onClick={() => notify(`Your interest in ${name} has been recorded.`)}>{label}</button>;

export function Mentoring({ notify }) {
  return <><Head eyebrow="MENTOR & CONTRIBUTE" title="Give back an hour." text="Choose how you would like to share your experience." />
    <Cards action={interest(notify, "Offer to help")} items={[
      ["Mentor a student", "A short one-to-one conversation about careers, CVs or interviews.", HeartHandshake],
      ["Host a fluency session", "Lead a small speaking or debate practice group.", Mic],
      ["Teach a skill", "Share a tool, framework or lesson from your work.", BookOpen]]} /></>;
}

export function Partnerships({ notify }) {
  return <><Head eyebrow="PARTNERSHIPS" title="Bring InteractUp to your campus." text="Choose a partnership route. Use the Campus planner to draft the details." />
    <Cards action={interest(notify, "I'm interested")} items={[
      ["Campus chapter", "An official chapter with competitions and peer learning.", School],
      ["Immersion programme", "A structured experiential programme, including the New Delhi edition.", GraduationCap],
      ["Live projects & internships", "Industry assignments and internship pathways for students.", Briefcase],
      ["Campus competitions", "Speaking, debate and case competitions on campus.", Trophy]]} /></>;
}
