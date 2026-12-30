import { useEffect, useState, useMemo } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  limitToLast,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import type { User } from "firebase/auth";
import type { KlipyAsset } from "./klipy";

export type Profile = {
  name: string;
  bio?: string;
  imageVersion?: number;
  deleted?: boolean;
};
export type Room = {
  id: string;
  kind: "global" | "dm" | "group" | "request";
  members: string[];
  closed?: boolean;
  admins?: string[];
  imageVersion?: number;
  name: string;
  owner: string;
};
export type Message = {
  id: string;
  sender: string;
  text: string;
  gif?: KlipyAsset;
  sticker?: KlipyAsset;
  sent: Timestamp | null;
  pin: boolean;
  reactions: Record<string, string[]>;
  anonymous?: boolean;
  guestName?: string;
};
export const roomsRef = collection(db, "scRooms");
export const profile = (id: string) => doc(db, "scProfiles", id);
export const publicProfile = (id: string) => doc(db, "scPublicProfiles", id);
// A slash cannot occur in a Firestore document ID, so no private room can collide.
export const globalRoom: Room = {
  id: "/global",
  name: "Global",
  kind: "global",
  members: [],
  owner: "",
};
export const chat = (id: string) =>
  id === globalRoom.id
    ? collection(db, "scGlobalMessages")
    : collection(roomsRef, id, "messages");
const typingCollection = (id: string) =>
  id === globalRoom.id
    ? collection(db, "scGlobalTyping")
    : collection(roomsRef, id, "typing");
export const pair = (a: string, b: string) => [a, b].sort().join(":");

export function useTyping(
  room: string,
  me: string,
  enabled: boolean,
  report: (error: string) => void,
) {
  const [typing, setTyping] = useState(false);
  const [statusSnapshot, setStatusSnapshot] = useState<{
    room: string;
    values: Record<string, number>;
  }>({ room: "", values: {} });
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!enabled || !room || room === "Friends") return;
    return onSnapshot(
      typingCollection(room),
      (snapshot) => {
        const next: Record<string, number> = {};
        snapshot.docs.forEach((entry) => {
          const updated = entry.get("updated", { serverTimestamps: "estimate" }) as Timestamp | undefined;
          if (updated) next[entry.id] = updated.toMillis();
        });
        setStatusSnapshot({ room, values: next });
      },
      (error) => report("Typing status read failed: " + error.message),
    );
  }, [enabled, room, report]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 2000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!enabled || !room || room === "Friends" || !typing) return;
    const status = doc(typingCollection(room), me);
    const publish = () => setDoc(status, { updated: serverTimestamp() })
      .catch((error) => report("Typing status write failed: " + error.message));
    publish();
    const heartbeat = window.setInterval(publish, 3000);
    return () => {
      window.clearInterval(heartbeat);
      void deleteDoc(status).catch((error) => report("Typing status cleanup failed: " + error.message));
    };
  }, [enabled, me, report, room, typing]);

  const typingUsers = useMemo(
    () => Object.entries(statusSnapshot.room === room ? statusSnapshot.values : {})
      .filter(([id, updated]) => id !== me && now > 0 && updated > now - 8000)
      .map(([id]) => id),
    [me, now, room, statusSnapshot],
  );
  return { typingUsers, setTyping };
}

export function useRecentDirectMessages(rooms: Room[], report: (error: string) => void) {
  const [latest, setLatest] = useState<Record<string, number>>({});
  const chats = rooms.filter(room => room.kind === "dm");
  const ids = JSON.stringify(chats.map(room => room.id).sort());

  useEffect(() => {
    // Read markers omit older messages, so track just the newest document per DM.
    const stops = (JSON.parse(ids) as string[]).map(id =>
      onSnapshot(
        query(chat(id), orderBy("sent"), limitToLast(1)),
        snapshot => {
          const sent = snapshot.docs[0]?.get("sent", { serverTimestamps: "estimate" }) as Timestamp | undefined;
          const time = sent?.toMillis() ?? 0;
          setLatest(previous => (previous[id] ?? 0) === time
            ? previous
            : { ...previous, [id]: time });
        },
        error => {
          if (error.code !== "permission-denied") report(error.message);
        },
      ),
    );
    return () => stops.forEach(stop => stop());
  }, [ids, report]);

  return chats.sort((a, b) => (latest[b.id] ?? 0) - (latest[a.id] ?? 0));
}

export function useChat(user: User, personId?: string, channelId?: string) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomState, setRoomState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [history, setHistory] = useState<{
    room: string;
    items: Message[];
    failed?: boolean;
  }>();
  const [error, report] = useState("");
  const me = user.uid;
  const current = channelId === "global"
    ? globalRoom
    : rooms.find(r => channelId
      ? r.kind === "group" && r.id === channelId
      : r.kind === "dm" && personId && personId !== me && r.members.includes(personId));
  const room = current?.id;
  useEffect(() => {
    const fail = (err: Error) => report(err.message);
    getDoc(profile(me))
      .then((s) => {
        if (!s.exists())
          return setDoc(profile(me), {
            name: (user.displayName || "User " + me.slice(0, 6)).slice(0, 60),
          });
      })
      .catch(fail);
    return onSnapshot(
      query(roomsRef, where("members", "array-contains", me)),
      { includeMetadataChanges: true },
      (s) => {
        if (s.empty && s.metadata.fromCache) return;
        setRoomState("ready");
        if (!s.docChanges().length && !s.empty) return;
        setRooms(s.docs.map((d) => ({ ...d.data(), id: d.id }) as Room));
      },
      (err) => {
        setRoomState("error");
        fail(err);
      },
    );
  }, [me, user.displayName]);
  const senderIds = useMemo(
    () =>
      JSON.stringify(
        history && history.room === room
          ? [...new Set(history.items
            .filter((m) => room !== globalRoom.id || !m.anonymous)
            .map((m) => m.sender))].sort()
          : [],
      ),
    [history, room],
  );
  useEffect(() => {
    const senders = JSON.parse(senderIds) as string[];
    const globalSenders = room === globalRoom.id ? senders : [];
    const privateIds = new Set<string>([
      me,
      ...rooms.flatMap((r) => r.members),
      ...senders,
    ]);
    const stops = [...privateIds]
      .filter((id) => typeof id === "string" && id && !id.includes("/"))
      .map((id) =>
        onSnapshot(
          profile(id),
          (s) => {
            const data = s.data() as Profile | undefined;
            setProfiles((prev) => ({
              ...prev,
              [id]: data || { name: "User " + id.slice(0, 6) },
            }));
            if (data && (id === me || globalSenders.includes(id))) {
              void setDoc(publicProfile(id), {
                name: data.name,
                ...(data.imageVersion ? { imageVersion: data.imageVersion } : {}),
              }).catch((err) => report(err.message));
            }
          },
          (err) => report(err.message),
        ),
      );
    return () => stops.forEach((stop) => stop());
  }, [rooms, me, room, senderIds]);
  useEffect(() => {
    if (!room) return;
    return onSnapshot(
      room === globalRoom.id
        ? query(chat(room), orderBy("sent"), limitToLast(100))
        : query(chat(room), orderBy("sent")),
      { includeMetadataChanges: true },
      (s) => {
        if (s.empty && s.metadata.fromCache && !s.docChanges().length) return;
        setHistory({
          room,
          items: s.docs.map((d) => ({ ...d.data(), id: d.id }) as Message),
        });
      },
      (err) => {
        setHistory({ room, items: [], failed: true });
        report(err.message);
      },
    );
  }, [room]);
  const messages = history && history.room === room ? history.items : [];
  const messageState: "loading" | "error" | "ready" =
    !history || history.room !== room ? "loading" : history.failed ? "error" : "ready";
  return {
    rooms,
    profiles,
    current,
    messages,
    roomState,
    messageState,
    error,
    report,
  };
}
