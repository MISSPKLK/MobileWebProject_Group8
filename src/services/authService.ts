import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { User } from "../types";

// ---- สมัครสมาชิก ----
export const register = async (
  email: string,
  password: string,
  profile: Omit<User, "uid" | "totalHours" | "role">
) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const user: User = {
    ...profile,
    uid: cred.user.uid,
    totalHours: 0,
    role: "student",
  };
  await setDoc(doc(db, "users", cred.user.uid), user);
  return user;
};

// ---- ล็อกอิน ----
export const login = async (email: string, password: string) => {
  return signInWithEmailAndPassword(auth, email, password);
};

// ---- ออกจากระบบ ----
export const logout = async () => {
  return signOut(auth);
};

// ---- ดึงข้อมูลผู้ใช้ ----
export const getUserProfile = async (uid: string): Promise<User | null> => {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as User;
};
