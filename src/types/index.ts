// ---- ผู้ใช้ ----
export interface User {
  uid: string;
  name: string;
  studentId: string;
  email: string;
  faculty: string;
  year: number;
  totalHours: number;
  avatarUrl?: string;
  role: "student" | "admin";
}

// ---- กิจกรรม ----
export interface Activity {
  id: string;
  title: string;
  description: string;
  location: string;
  startDate: string;   // "2026-01-05"
  endDate: string;     // "2026-01-07"
  startTime: string;   // "09:00"
  endTime: string;     // "15:00"
  hours: number;
  maxParticipants: number | null;
  currentParticipants: number;
  imageUrl: string;
  organizer: string;
  tag: ActivityTag;
  status: "open" | "closed" | "ended";
  createdAt: string;
}

export type ActivityTag = "สุขภาพ" | "ศาสนา" | "บริการ" | "สังคม" | "สิ่งแวดล้อม";

// ---- การลงทะเบียน ----
export interface Registration {
  id: string;
  activityId: string;
  userId: string;
  studentId: string;
  name: string;
  faculty: string;
  hours: number;

  registeredAt: string;
  checkedAt?: string;
  status: "pending" | "approved" | "checked" | "success";
}
