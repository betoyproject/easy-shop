import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const app = initializeApp({
  apiKey: "AIzaSyB5AYWwEiv8uFdijfN__EDLVE_KAJtDW_I",
  authDomain: "easy-shop-bd702.firebaseapp.com",
  projectId: "easy-shop-bd702",
  storageBucket: "easy-shop-bd702.firebasestorage.app",
  messagingSenderId: "87852850482",
  appId: "1:87852850482:web:12a876e9c49e32e67a0b2b",
  measurementId: "G-XZNTN7R094"
});
export const auth = getAuth(app);
export const db = getFirestore(app);
