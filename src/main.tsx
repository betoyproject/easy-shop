import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import "./index.css";
import App from "./App";
import Auth from "./Auth";
import Dashboard from "./Dashboard";
import { auth, db } from "./firebase";

function AdminRoute() {
  const [state, setState] = useState<"loading" | "admin" | "buyer" | "guest">("loading");
  useEffect(() => onAuthStateChanged(auth, async (user) => {
    if (!user) { setState("guest"); return; }
    const snap = await getDoc(doc(db, "easyShopUsers", user.uid));
    setState(snap.data()?.role === "admin" ? "admin" : "buyer");
  }), []);
  if (state === "loading") return <div className="route-loading">Loading...</div>;
  if (state === "admin") return <Dashboard />;
  return <Navigate to={state === "buyer" ? "/shop" : "/login"} replace />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter><Routes><Route path="/" element={<App />} /><Route path="/shop" element={<App />} /><Route path="/login" element={<Auth />} /><Route path="/dashboard" element={<AdminRoute />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></BrowserRouter>
  </StrictMode>,
);
