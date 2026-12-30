import { useEffect, useState, useRef } from "react";
import { Link } from "react-router";
import { addDoc, onSnapshot, orderBy, query, serverTimestamp, limitToLast } from "firebase/firestore";
import { chat, globalRoom, publicProfile, type Message, type Profile } from "./useChat";
import { Composer, MessageText } from "./Composer";
import { Avatar } from "./UserSettings";
import "./App.css";

const senderColors = ["#ff91b3", "#8bbcff", "#c2a1ff", "#63dabe", "#ffbe82", "#ff80a4"];

function guestId() {
  const key = "sneha.global.guest";
  let id = localStorage.getItem(key);
  if (!id) { id = "guest-" + crypto.randomUUID(); localStorage.setItem(key, id); }
  return id;
}

const guestNames = ["Sleepy", "Sunny", "Cosmic", "Clever", "Gentle", "Merry", "Lucky", "Quiet"];
const guestAnimals = ["Panda", "Otter", "Fox", "Koala", "Dove", "Bunny", "Tiger", "Owl"];

function guestName() {
  const key = "sneha.global.guest-name";
  let name = localStorage.getItem(key);
  if (!name) {
    name = guestNames[crypto.getRandomValues(new Uint32Array(1))[0] % guestNames.length]
      + guestAnimals[crypto.getRandomValues(new Uint32Array(1))[0] % guestAnimals.length];
    localStorage.setItem(key, name);
  }
  return name;
}

export default function GuestGlobal() {
  const [id] = useState(guestId);
  const [name] = useState(guestName);
  const [messages, setMessages] = useState<Message[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [failed, setFailed] = useState(false);
  const feed = useRef<HTMLDivElement>(null);
  useEffect(() => onSnapshot(query(chat(globalRoom.id), orderBy("sent"), limitToLast(100)), s => {
    setMessages(s.docs.map(d => ({ ...d.data(), id: d.id }) as Message)); setFailed(false);
  }, () => setFailed(true)), []);
  const profileIds = JSON.stringify([...new Set(messages.filter(m => !m.anonymous).map(m => m.sender))].sort());
  useEffect(() => {
    const stops = (JSON.parse(profileIds) as string[]).map(sender => onSnapshot(publicProfile(sender), snapshot => {
      const data = snapshot.data() as Profile | undefined;
      setProfiles(previous => ({
        ...previous,
        [sender]: data?.name?.trim()
          ? data
          : { name: "User " + sender.slice(0, 6) },
      }));
    }, () => {}));
    return () => stops.forEach(stop => stop());
  }, [profileIds]);
  return <main><nav><header><img width="33" src="/sneha.svg" alt="" />SnehaChat</header><section><p className="guestIntro">Global chat is open to everyone. Your messages appear as Anonymous.</p><Link className="guestLink" to="/login">Log in to use your profile</Link></section></nav><article><header><strong>🌐 Global</strong></header><div className="body"><div className="chat"><div className="feed" ref={feed}>
    {failed && <p role="alert">Could not load global messages. Please try again.</p>}
    {messages.map(m => {
      const senderProfile = profiles[m.sender];
      const label = m.anonymous ? (m.sender === id ? name : m.guestName || "Anonymous") : senderProfile?.name || "User " + m.sender.slice(0, 6);
      const color = senderColors[m.sender.charCodeAt(0) % senderColors.length];
      return <div className="msg" key={m.id}><Avatar id={m.sender} value={senderProfile ?? (m.anonymous ? { name: "Anonymous" } : undefined)} /><div><strong className="senderName" style={{ color }}>{label}</strong><time>{m.sent?.toDate().toLocaleString() || "Sending…"}</time><MessageText text={m.text} gif={m.gif} sticker={m.sticker} /></div></div>;
    })}
  </div><div className="composerAnchor"><Composer key="guest-global" placeholder="Message Global anonymously" send={content => {
    void addDoc(chat(globalRoom.id), { ...content, sender: id, guestName: name, anonymous: true, sent: serverTimestamp(), pin: false, reactions: {} }).catch(() => setFailed(true));
  }} /></div></div></div></article></main>;
}
