import { useState, type FormEvent } from "react";
import { ArrowRight, LockKeyhole, Mail, UserPlus } from "lucide-react";
import { useNavigate } from "react-router";
import { createUserWithEmailAndPassword, GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup, type User } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

function GoogleIcon() {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.5-.2-2.2H12v4h5.4a4.6 4.6 0 0 1-2 3v2.6h3.2c1.9-1.7 3-4.3 3-7.4Z" /><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.6c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.2H3.1v2.7A10 10 0 0 0 12 22Z" /><path fill="#FBBC05" d="M6.4 13.8a6 6 0 0 1 0-3.6V7.5H3.1a10 10 0 0 0 0 9l3.3-2.7Z" /><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.8A9.8 9.8 0 0 0 3.1 7.5l3.3 2.7C7.2 7.8 9.4 6 12 6Z" /></svg>;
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
    const isLogin = mode === "login";

    async function routeFor(user: User, googleNewBuyer = false) {
        const role = googleNewBuyer ? await ensureBuyerRole(user) : await roleFor(user);
        if (!role) throw new Error("No Easy Shop role is assigned to this account. Ask an administrator.");
        navigate(role === "admin" ? "/dashboard" : "/shop");
    }

    async function submit(e: FormEvent) {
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

    return (
        <main className="grid min-h-svh lg:grid-cols-2">
            <section className="hidden flex-col justify-between gap-10 bg-blue-600 p-14 text-white lg:flex">
                <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="w-fit rounded-sm text-2xl tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                    <span className="font-extrabold">easy</span> shop<span className="text-blue-200">.</span>
                </button>

                <div className="max-w-md space-y-4">
                    <p className="text-blue-100">Easy clothes. Easy days.</p>
                    <h1 className="text-6xl font-bold tracking-tight">
                        {isLogin ? "Welcome back." : "Join Easy Shop."}
                    </h1>
                    <p className="text-lg text-blue-100">
                        {isLogin ? "Sign in once. Your account role takes you to the right place." : "Create a buyer account and start shopping."}
                    </p>
                </div>

                <small className="text-blue-200">Easy Shop · Everyday clothing for everyone</small>
            </section>

            <section className="flex flex-col items-center justify-center gap-8 p-6 sm:p-10">
                <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="rounded-sm text-2xl tracking-tight text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 lg:hidden"
                >
                    <span className="font-extrabold">easy</span> shop<span className="text-blue-400">.</span>
                </button>

                <form onSubmit={submit} className="w-full max-w-sm space-y-5">
                    <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">{isLogin ? "One login for buyer and admin" : "Buyer registration"}</p>
                        <h2 className="text-2xl font-semibold tracking-tight">{isLogin ? "Sign in" : "Create buyer account"}</h2>
                    </div>

                    <Tabs value={mode} onValueChange={(value) => { setMode(value as Mode); setError(""); }}>
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="login">Sign in</TabsTrigger>
                            <TabsTrigger value="register"><UserPlus className="size-4" /> Register buyer</TabsTrigger>
                        </TabsList>
                    </Tabs>

                    <div className="space-y-2">
                        <Label htmlFor="email">Email address</Label>
                        <div className="relative">
                            <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input id="email" type="email" required autoComplete="email" className="h-11 pl-9" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <div className="relative">
                            <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input id="password" type="password" required minLength={6} autoComplete={isLogin ? "current-password" : "new-password"} className="h-11 pl-9" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
                        </div>
                    </div>

                    {error && (
                        <Alert variant="destructive">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    <Button type="submit" disabled={busy} className="h-11 w-full bg-blue-600 text-white hover:bg-blue-700">
                        {isLogin ? "Sign in" : "Create buyer account"} <ArrowRight />
                    </Button>

                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <Separator className="flex-1" />
                        or
                        <Separator className="flex-1" />
                    </div>

                    <Button type="button" variant="outline" disabled={busy} onClick={google} className="h-11 w-full">
                        <GoogleIcon /> {isLogin ? "Continue with Google" : "Register with Google"}
                    </Button>
                </form>
            </section>
        </main>
    );
}