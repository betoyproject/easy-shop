import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { auth } from "./firebase";
import App from "./App";
import Auth from "./Auth";
import GuestGlobal from "./GuestGlobal";

export default function Session() {
  const [user, setUser] = useState<User | null>();
  const { pathname, state } = useLocation();
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  // The static splash in index.html stays visible while the root is empty.
  if (user === undefined) return null;
  const from = state?.from;
  const destination = typeof from === "string" && /^\/(?:channel\/)?[\w-]+\/?$/.test(from)
    && !/^\/(login|register)\/?$/i.test(from) ? from : "/friends";
  const app = user && <App key={user.uid} user={user} />;
  return user ? (
    <Routes>
      <Route path="/login" element={<Navigate replace to={destination} />} />
      <Route path="/register" element={<Navigate replace to={destination} />} />
      <Route path="/friends" element={app} />
      <Route path="/channel/:channelId" element={app} />
      <Route path="/:personId" element={app} />
      <Route path="*" element={<Navigate replace to="/friends" />} />
    </Routes>
  ) : (
    <Routes>
      <Route path="/channel/global" element={<GuestGlobal />} />
      <Route path="/login" element={<Auth key="login" />} />
      <Route path="/register" element={<Auth key="register" register />} />
      <Route path="*" element={<Navigate replace to="/channel/global" state={{ from: pathname }} />} />
    </Routes>
  );
}
