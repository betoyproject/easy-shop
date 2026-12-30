import { useState } from "react";
import { ArrowRight, LockKeyhole, Mail, UserPlus } from "lucide-react";
import { useNavigate } from "react-router";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  type User,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import "./Auth.css";

function GoogleIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.5-.2-2.2H12v4h5.4a4.6 4.6 0 0 1-2 3v2.6h3.2c1.9-1.7 3-4.3 3-7.4Z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.6c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.2H3.1v2.7A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.4 13.8a6 6 0 0 1 0-3.6V7.5H3.1a10 10 0 0 0 0 9l3.3-2.7Z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.8A9.8 9.8 0 0 0 3.1 7.5l3.3 2.7C7.2 7.8 9.4 6 12 6Z"/></svg>;
}

type Role = "buyer" | "admin";
type Mode = "login" | "register";

async function roleFor(user: User): Promise<Role | null> {
  const snap = await getDoc(doc(db, "easyShopUsers", user.uid));
  const role = snap.data()?.role;
  return role === "admin" || role === "buyer" ? role : null;
}

async function ensureBuyerRole(user: User) {
  const role = await roleFor(user);
  if (role) return role;
  await setDoc(doc(db, "easyShopUsers", user.uid), {
    role: "buyer",
    email: user.email || "",
    name: user.displayName || user.email?.split("@")[0] || "Buyer",
    createdAt: new Date().toISOString(),
  });
  return "buyer" as const;
}

function authError(error: unknown) {
  const code = error instanceof Error && "code" in error ? String(error.code) : "";
  if (code.includes("invalid-credential") || code.includes("wrong-password")) return "Email or password is incorrect.";
  if (code.includes("email-already-in-use")) return "This email is already registered. Please sign in.";
  if (code.includes("popup-closed")) return "Google sign-in was cancelled.";
  if (code.includes("permission-denied")) return "Your account role could not be read. Ask an administrator to assign it.";
  return error instanceof Error ? error.message : "Sign-in failed. Please try again.";
}

export default function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function routeFor(user: User, googleNewBuyer = false) {
    const role = googleNewBuyer ? await ensureBuyerRole(user) : await roleFor(user);
    if (!role) throw new Error("No Easy Shop role is assigned to this account. Ask an administrator.");
    navigate(role === "admin" ? "/dashboard" : "/shop");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      if (mode === "register") {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, "easyShopUsers", result.user.uid), {
          role: "buyer",
          email,
          name: email.split("@")[0],
          createdAt: new Date().toISOString(),
        });
        navigate("/shop");
      } else {
        const result = await signInWithEmailAndPassword(auth, email, password);
        await routeFor(result.user);
      }
    } catch (e) {
      setError(authError(e));
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setError(""); setBusy(true);
    try {
      const result = await signInWithPopup(auth, new GoogleAuthProvider());
      await routeFor(result.user, true);
    } catch (e) {
      setError(authError(e));
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-page">
    <section className="auth-brand"><button className="brand" onClick={() => navigate("/")}><span>easy</span> shop<span className="brand-dot">.</span></button><div><p className="eyebrow">Easy clothes. Easy days.</p><h1>{mode === "login" ? "Welcome back." : "Join Easy Shop."}</h1><p>{mode === "login" ? "Sign in once. Your account role takes you to the right place." : "Create a buyer account and start shopping."}</p></div><small>Easy Shop · Everyday clothing for everyone</small></section>
    <section className="auth-form-wrap"><form className="auth-form" onSubmit={submit}><p className="eyebrow">{mode === "login" ? "One login for buyer and admin" : "Buyer registration"}</p><h2>{mode === "login" ? "Sign in" : "Create buyer account"}</h2><div className="mode-switch"><button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Sign in</button><button type="button" className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}><UserPlus /> Register buyer</button></div><label>Email address<div><Mail /><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div></label><label>Password<div><LockKeyhole /><input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" /></div></label>{error && <p className="auth-error" role="alert">{error}</p>}<button disabled={busy} className="primary auth-submit">{mode === "login" ? "Sign in" : "Create buyer account"} <ArrowRight /></button><div className="or"><span>or</span></div><button disabled={busy} type="button" className="google-button" onClick={google}><GoogleIcon /> {mode === "login" ? "Continue with Google" : "Register with Google"}</button><p className="auth-help">{mode === "login" ? "Your account role is checked after login. Admin accounts are assigned by an administrator." : "Google registration creates a buyer account. Admin roles cannot be self-registered."}</p></form></section>
  </main>;
}
