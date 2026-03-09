import { useState, useEffect } from "react";
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signInWithCredential } from "firebase/auth"; 
import { auth, googleProvider } from "../services/firebase"; 
import { useHistory } from "react-router-dom";
import { IonPage, IonContent, isPlatform } from "@ionic/react";
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';

const PRIMARY = "#A73B24";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const history = useHistory();

  // Initialize Google Auth สำหรับมือถือ
  useEffect(() => {
  if (isPlatform('capacitor')) {
    GoogleAuth.initialize({
      scopes: ['profile', 'email'],
      grantOfflineAccess: true
    });
  }
}, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      if (email === "admin@email.com") {
        history.push("/admin");
      } else {
        history.push("/dashboard");
      }
    } catch (error: any) {
      alert("อีเมลหรือรหัสผ่านไม่ถูกต้อง: " + error.message);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      if (isPlatform('capacitor')) {
        // ---- โหมดแอปมือถือ (Android/iOS) ----
        const googleUser = await GoogleAuth.signIn();
        const credential = GoogleAuthProvider.credential(googleUser.authentication.idToken);
        await signInWithCredential(auth, credential);
      } else {
        // ---- โหมดเว็บเบราว์เซอร์ ----
        await signInWithPopup(auth, googleProvider);
      }
      history.push("/dashboard");
    } catch (error: any) {
      console.error("Google Login Error:", error);
      alert("ไม่สามารถล็อกอินด้วย Google ได้ ลองใหม่อีกครั้ง");
    }
  };

  return (
    <IonPage>
      <IonContent style={{ "--background": "#faf6f4", fontFamily: "'Sarabun', sans-serif" }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", padding: 20 }}>
          
          <div style={{ background: "#fff", padding: "40px 30px", borderRadius: 24, boxShadow: "0 10px 30px rgba(0,0,0,0.05)", width: "100%", maxWidth: 400, textAlign: "center" }}>
            
            <img src="/assets/logo.png" alt="KKU Volunteer" style={{ width: 80, marginBottom: 15 }} />
            <h2 style={{ margin: "0 0 5px", fontWeight: 700, color: PRIMARY, fontSize: 24 }}>เข้าสู่ระบบ</h2>
            <p style={{ color: "#666", fontSize: 14, marginBottom: 25 }}>KKU Volunteer System</p>

            <form onSubmit={handleLogin} style={{ textAlign: "left" }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#555" }}>อีเมล</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: "100%", padding: 12, borderRadius: 12, border: "1px solid #ddd", marginTop: 8, marginBottom: 15, outline: "none", boxSizing: "border-box", fontFamily: "'Sarabun', sans-serif" }} />

              <label style={{ fontSize: 13, fontWeight: 600, color: "#555" }}>รหัสผ่าน</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: "100%", padding: 12, borderRadius: 12, border: "1px solid #ddd", marginTop: 8, marginBottom: 24, outline: "none", boxSizing: "border-box", fontFamily: "'Sarabun', sans-serif" }} />

              <button type="submit" style={{ width: "100%", padding: 14, background: PRIMARY, color: "#fff", border: "none", borderRadius: 12, fontWeight: 700, cursor: "pointer", fontSize: "16px", fontFamily: "'Sarabun', sans-serif" }}>
                เข้าสู่ระบบ
              </button>
            </form>

            <div style={{ margin: "20px 0", display: "flex", alignItems: "center", color: "#ccc" }}>
              <hr style={{ flex: 1, border: "0.5px solid #eee" }} />
              <span style={{ margin: "0 10px", fontSize: "12px", fontFamily: "'Sarabun', sans-serif" }}>หรือ</span>
              <hr style={{ flex: 1, border: "0.5px solid #eee" }} />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              style={{
                width: "100%", padding: 12, background: "#fff", color: "#444",
                border: "1px solid #ddd", borderRadius: 12, fontWeight: 600,
                cursor: "pointer", display: "flex", alignItems: "center",
                justifyContent: "center", gap: 10, fontSize: "14px", fontFamily: "'Sarabun', sans-serif"
              }}
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{ width: 20 }} />
              เข้าสู่ระบบด้วย Google
            </button>

          </div>
        </div>
      </IonContent>
    </IonPage>
  );
}