import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// รวม getAuth และ GoogleAuthProvider ไว้ในบรรทัดเดียวกัน
import { getAuth, GoogleAuthProvider } from "firebase/auth"; 

const firebaseConfig = {
  apiKey: "AIzaSyCJrG868F_M0nQDna83ur0sOPYFlINHQlw",
  authDomain: "kku-volunteer.firebaseapp.com",
  projectId: "kku-volunteer",
  storageBucket: "kku-volunteer.firebasestorage.app",
  messagingSenderId: "450384453167",
  appId: "1:450384453167:web:04866560fcb350e61cf0da", 
  measurementId: "G-WQW8LHWWK7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export ตัวแปรต่างๆ เพื่อนำไปใช้งาน
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export default app;