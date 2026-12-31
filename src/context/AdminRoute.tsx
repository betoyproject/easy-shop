import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { Navigate, Outlet } from "react-router";
import { auth, db } from "../firebase";

export default function AdminRoute() {
    const [state, setState] = useState<
        "loading" | "admin" | "buyer" | "guest"
    >("loading");

    useEffect(
        () =>
            onAuthStateChanged(auth, async (user) => {
                if (!user) {
                    setState("guest");
                    return;
                }

                const snap = await getDoc(
                    doc(db, "easyShopUsers", user.uid)
                );
                setState(
                    snap.data()?.role === "admin" ? "admin" : "buyer"
                );
            }),
        []
    );

    if (state === "loading") {
        return <div className="grid min-h-screen place-items-center text-stone-500">Loading...</div>;
    }

    if (state === "admin") {
        return <Outlet />;
    }

    return (
        <Navigate
            to={state === "buyer" ? "/shop" : "/login"}
            replace
        />
    );
}