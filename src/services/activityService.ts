import {
  collection, doc, getDocs, getDoc,
  addDoc, updateDoc, deleteDoc,
  query, where, orderBy, serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { Activity, Registration } from "../types";

const ACTIVITIES = "activities";
const REGISTRATIONS = "registrations";

// ---- ดึงกิจกรรมทั้งหมด ----
export const getActivities = async (): Promise<Activity[]> => {
  const q = query(collection(db, ACTIVITIES), orderBy("startDate", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Activity));
};

// ---- ดึงกิจกรรมเดี่ยว ----
export const getActivityById = async (id: string): Promise<Activity | null> => {
  const snap = await getDoc(doc(db, ACTIVITIES, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Activity;
};

// ---- เพิ่มกิจกรรม (Admin) ----
export const addActivity = async (data: Omit<Activity, "id" | "createdAt" | "currentParticipants">) => {
  return addDoc(collection(db, ACTIVITIES), {
    ...data,
    currentParticipants: 0,
    createdAt: serverTimestamp(),
  });
};

// ---- แก้ไขกิจกรรม (Admin) ----
export const updateActivity = async (id: string, data: Partial<Activity>) => {
  return updateDoc(doc(db, ACTIVITIES, id), data);
};

// ---- ลบกิจกรรม (Admin) ----
export const deleteActivity = async (id: string) => {
  return deleteDoc(doc(db, ACTIVITIES, id));
};

// ---- admin ค้นหากิจกรรมตามช่วงวันที่ ----
export const getActivitiesByDateRange = async (
  startDate: string,
  endDate: string
): Promise<Activity[]> => {

  const q = query(
    collection(db, ACTIVITIES),
    where("startDate", ">=", startDate),
    where("endDate", "<=", endDate),
    orderBy("startDate", "asc")
  );

  const snap = await getDocs(q);

  return snap.docs.map(
    (d) => ({ id: d.id, ...d.data() } as Activity)
  );
};

// ---- ลงทะเบียนกิจกรรม ----
export const registerActivity = async (
  activityId: string,
  user: { uid: string; studentId: string; name: string; faculty: string },
  hours: number
): Promise<string> => {
  // เช็คว่าลงแล้วยัง
  const existing = await getDocs(
    query(collection(db, REGISTRATIONS),
      where("activityId", "==", activityId),
      where("userId", "==", user.uid))
  );
  if (!existing.empty) throw new Error("ลงทะเบียนไปแล้ว");

  const ref = await addDoc(collection(db, REGISTRATIONS), {
    activityId,
    userId: user.uid,
    studentId: user.studentId,
    name: user.name,
    faculty: user.faculty,
    hours,
    status: "pending",
    registeredAt: serverTimestamp(),
  });

  // อัปเดตจำนวนผู้สมัคร
  await updateDoc(doc(db, ACTIVITIES, activityId), {
    currentParticipants: (await getDoc(doc(db, ACTIVITIES, activityId))).data()!.currentParticipants + 1,
  });

  return ref.id; // registrationId → ใช้สร้าง QR Code
};

// ---- ดึงรายชื่อผู้ลงทะเบียนของกิจกรรม (Admin) ----
export const getRegistrationsByActivity = async (activityId: string): Promise<Registration[]> => {
  const q = query(collection(db, REGISTRATIONS), where("activityId", "==", activityId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Registration));
};

// ---- ดึงกิจกรรมที่ user ลงทะเบียน ----
export const getMyRegistrations = async (userId: string): Promise<Registration[]> => {
  const q = query(collection(db, REGISTRATIONS), where("userId", "==", userId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Registration));
};

// ---- เช็คชื่อด้วย QR (Admin สแกน registrationId) ----
export const checkInByQR = async (registrationId: string) => {
  await updateDoc(doc(db, REGISTRATIONS, registrationId), {
    status: "checked",
    checkedAt: serverTimestamp(),
  });
};
