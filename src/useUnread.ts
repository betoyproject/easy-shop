import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import {
  doc,
  limitToLast,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  where,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { chat, profile, globalRoom, type Room, type Message } from "./useChat";

type Summary = { count: number; first?: string; through?: Timestamp };
function marker(uid: string, id: string) {
  return doc(profile(uid), "reads", encodeURIComponent(id));
}
function atEnd(el: HTMLElement) {
  return el.scrollHeight - el.clientHeight - el.scrollTop < 12;
}
export function useUnread(
  uid: string,
  rooms: Room[],
  room: string,
  messages: Message[],
  feed: RefObject<HTMLDivElement | null>,
  covered: boolean,
  report: (error: string) => void,
) {
  const [unread, setUnread] = useState<Record<string, Summary>>({});
  const [boundary, remember] = useState<string>();
  const ids = JSON.stringify(
    [
      globalRoom.id,
      ...rooms.filter((r) => r.kind !== "request").map((r) => r.id),
    ].sort(),
  );
  useEffect(() => {
    let active = true;
    const stops: Unsubscribe[] = [];
    for (const id of JSON.parse(ids) as string[]) {
      let stopMessages: Unsubscribe | undefined;
      let hasInitialSnapshot = false;
      const stopMarker = onSnapshot(
        marker(uid, id),
        (snap) => {
          stopMessages?.();
          const through = snap.data()?.through as Timestamp | undefined;
          const incoming = query(
            chat(id),
            orderBy("sent"),
            ...(through ? [where("sent", ">", through)] : []),
            ...(id === globalRoom.id ? [limitToLast(100)] : []),
          );
          stopMessages = onSnapshot(
            incoming,
            (s) => {
              const others = s.docs.filter((d) => d.get("sender") !== uid);
              if (hasInitialSnapshot && typeof Notification !== "undefined" && Notification.permission === "granted") {
                for (const change of s.docChanges()) {
                  if (change.type !== "added" || change.doc.metadata.hasPendingWrites) continue;
                  const data = change.doc.data();
                  if (data.sender === uid) continue;
                  const body = typeof data.text === "string" ? data.text.replace(/<[^>]*>/g, "").slice(0, 120) : "New message";
                  new Notification("New message", { body: body || "New message", icon: "/favicon.svg", tag: `message-${id}-${change.doc.id}` });
                }
              }
              hasInitialSnapshot = true;
              if (active)
                setUnread((prev) => ({
                  ...prev,
                  [id]: { count: others.length, first: others[0]?.id, through },
                }));
            },
            (err) => {
              if (active && err.code !== "permission-denied")
                report(err.message);
            },
          );
        },
        (err) => report(err.message),
      );
      stops.push(() => {
        stopMarker();
        stopMessages?.();
      });
    }
    return () => {
      active = false;
      stops.forEach((stop) => stop());
    };
  }, [uid, ids, report]);

  const summary = unread[room];
  const last = messages.at(-1);
  const divider = boundary || summary?.first;
  const scroll = useRef({ room: "", following: true, last: "" });
  function jumpToLatest() {
    const el = feed.current;
    if (el) el.scrollTo({ top: el.scrollHeight });
  }
  useLayoutEffect(() => {
    const el = feed.current;
    if (scroll.current.room !== room)
      scroll.current = { room, following: true, last: "" };
    if (!el || !last || !summary) return;
    const state = scroll.current;
    if (!state.last) {
      const line = el.querySelector(".newMessages");
      if (line) line.scrollIntoView({ block: "start" });
      else el.scrollTo({ top: el.scrollHeight });
    } else if (
      state.last !== last.id &&
      (state.following || last.sender === uid)
    ) {
      el.scrollTo({ top: el.scrollHeight });
    }
    state.last = last.id;
    state.following = atEnd(el);
  }, [room, feed, last, summary, uid]);

  useEffect(() => {
    const el = feed.current;
    const sent = last?.sent;
    if (!el || !summary || !sent) return;
    let timer: number | undefined;
    function check() {
      if (!el || !sent) return;
      window.clearTimeout(timer);
      scroll.current.following = atEnd(el);
      if (covered || !atEnd(el) || document.hidden || !document.hasFocus())
        return;
      if (summary.through && summary.through.valueOf() >= sent.valueOf())
        return;
      timer = window.setTimeout(() => {
        if (!atEnd(el) || document.hidden || !document.hasFocus()) return;
        if (summary.first) remember((prev) => prev || summary.first);
        void setDoc(marker(uid, room), { through: sent }).catch((err) => {
          if (err.code !== "permission-denied") report(err.message);
        });
      }, 400);
    }
    check();
    el.addEventListener("scroll", check);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      el.removeEventListener("scroll", check);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [room, last, feed, covered, summary, uid, report]);
  return {
    unread,
    divider,
    jumpToLatest,
    resetDivider: () => remember(undefined),
  };
}
