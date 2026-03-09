import { useState, useEffect } from "react";
import {
  IonPage, IonContent, IonHeader, IonToolbar,
  IonButton, IonSpinner, IonChip, IonLabel, IonModal, IonAlert,
} from "@ionic/react";
import { useParams, useHistory } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { getActivityById, registerActivity, getMyRegistrations } from "../services/activityService";
import { auth } from "../services/firebase";
import { Activity, Registration } from "../types";

const PRIMARY = "#A73B24";

const ActivityDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [activity, setActivity] = useState<Activity | null>(null);
  const [myReg, setMyReg] = useState<Registration | undefined>();
  const [dataLoading, setDataLoading] = useState(true);
  const [confirm, setConfirm] = useState(false);
  const [successReg, setSuccessReg] = useState<string | null>(null);
  const [alertMsg, setAlertMsg] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const loadData = async () => {
    if (authLoading) return;
    try {
      const act = await getActivityById(id);
      setActivity(act);
      if (user) {
        const regs = await getMyRegistrations(user.uid);
        setMyReg(regs.find((r) => r.activityId === id));
      }
    } catch (e) {
      console.error("Load error:", e);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id, user, authLoading]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      history.replace("/login");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const handleRegister = async () => {
    if (!activity || !user) return;
    try {
      // ใช้ข้อมูลจาก Firebase User (displayName/email) 
      await registerActivity(activity.id, {
        uid: user.uid,
        studentId: user.email?.split('@')[0] || "N/A", // ใช้ส่วนหน้าของอีเมลเป็น ID ชั่วคราวถ้าไม่มี studentId
        name: user.displayName || user.email || "อาสาสมัคร",
        faculty: "มหาวิทยาลัยขอนแก่น", 
      }, activity.hours);
      
      setSuccessReg(activity.id); // แสดง QR เป็น ID กิจกรรม หรือ ID การลงทะเบียน
      await loadData();
    } catch (e: any) {
      setAlertMsg(e.message || "เกิดข้อผิดพลาด");
    } finally {
      setConfirm(false);
    }
  };

  if (authLoading || dataLoading) return (
    <IonPage>
      <div style={{ display: "flex", flexDirection: 'column', justifyContent: "center", alignItems: "center", height: "100%", fontFamily: 'Sarabun' }}>
        <IonSpinner color="primary" />
        <p style={{ marginTop: 10, color: '#666' }}>กำลังโหลดข้อมูล...</p>
      </div>
    </IonPage>
  );

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <div style={{
          background: PRIMARY, height: 60,
          display: "flex", alignItems: "center",
          justifyContent: "space-between", padding: "0 28px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.18)", position: "sticky", top: 0, zIndex: 100
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => history.push('/dashboard')}>
            <img src="/assets/logo.png" alt="Logo" style={{ height: 34 }} />
            <span style={{ color: "#fff", fontWeight: 700, fontSize: 18, fontFamily: "'Sarabun', sans-serif" }}>KKU Volunteer</span>
          </div>
          
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ display: "flex", gap: 20 }}>
              <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, fontFamily: "'Sarabun'", cursor: "pointer" }} onClick={() => history.push('/dashboard')}>หน้าหลัก</span>
              <span style={{ color: "#fff", fontSize: 14, fontWeight: 600, borderBottom: "2px solid #fff", fontFamily: "'Sarabun'", cursor: "pointer" }}>กิจกรรม</span>
            </div>
            
            {user && (
              <button 
                onClick={handleLogout}
                style={{
                  background: "rgba(255,255,255,0.15)",
                  border: "1px solid rgba(255,255,255,0.3)",
                  color: "#fff",
                  padding: "6px 12px",
                  borderRadius: "8px",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "'Sarabun'"
                }}
              >
                ออกจากระบบ
              </button>
            )}
          </div>
        </div>
      </IonHeader>

      <IonContent style={{ "--background": "#faf6f4" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "30px 16px", display: "flex", gap: 40, flexWrap: "wrap", fontFamily: "'Sarabun', sans-serif" }}>
          
          {/* ฝั่งซ้าย: รูปภาพและ Card ข้อมูล */}
          <div style={{ flex: "1 1 450px" }}>
            <img src={activity?.imageUrl} style={{ width: "100%", borderRadius: 24, height: 400, objectFit: "cover", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }} />
            <div style={{ marginTop: 24, background: "#fff", padding: 24, borderRadius: 20, border: "1px solid #f0ebe8", boxShadow: "0 4px 12px rgba(0,0,0,0.02)" }}>
               <h3 style={{ fontWeight: 700, color: PRIMARY, fontSize: 20, marginBottom: 15 }}>📍 ข้อมูลกิจกรรม</h3>
               <p style={{ fontSize: 16, margin: '8px 0' }}>📅 <b>วันที่:</b> {activity?.startDate}</p>
               <p style={{ fontSize: 16, margin: '8px 0' }}>📍 <b>สถานที่:</b> {activity?.location}</p>
               <p style={{ fontSize: 16, margin: '8px 0' }}>⏱️ <b>ชั่วโมงจิตอาสา:</b> <span style={{ color: PRIMARY, fontWeight: 700 }}>{activity?.hours} ชั่วโมง</span></p>
            </div>
          </div>

          {/* ฝั่งขวา: รายละเอียดและการสมัคร */}
          <div style={{ flex: "1 1 350px" }}>
            <h1 style={{ fontSize: 32, fontWeight: 700, color: "#1a0a06", marginBottom: 10 }}>{activity?.title}</h1>
            <p style={{ color: "#555", lineHeight: 1.8, fontSize: 16, marginBottom: 24 }}>{activity?.description}</p>
            
            <div style={{ marginBottom: 30 }}>
              <IonChip style={{ background: '#FDF2F0', color: PRIMARY, fontWeight: 600 }}>
                <IonLabel>ผู้เข้าร่วม: {activity?.currentParticipants}/{activity?.maxParticipants} คน</IonLabel>
              </IonChip>
            </div>

            {myReg ? (
              <IonButton expand="block" style={{ "--background": PRIMARY, "--color": "#fff", "--border-radius": "12px", height: 50 }} onClick={() => setSuccessReg(myReg.id)}>
                {myReg.status === 'success' ? "✅ เช็คชื่อสำเร็จแล้ว" : "📱 แสดง QR Code เพื่อเช็คชื่อ"}
              </IonButton>
            ) : (
              <IonButton 
                expand="block" 
                style={{ "--background": PRIMARY, "--color": "#fff", "--border-radius": "12px", height: 50 }} 
                onClick={() => setConfirm(true)}
                disabled={activity?.status !== 'open'}
              >
                ลงทะเบียนเข้าร่วมกิจกรรม
              </IonButton>
            )}
          </div>
        </div>

        {/* Modals & Alerts */}
        <IonModal isOpen={confirm} onDidDismiss={() => setConfirm(false)} initialBreakpoint={0.3} breakpoints={[0, 0.3]}>
           <div style={{ padding: 32, textAlign: "center", fontFamily: "'Sarabun'" }}>
              <h2 style={{ fontWeight: 700 }}>ยืนยันการลงทะเบียน</h2>
              <p style={{ color: '#666' }}>คุณต้องการสมัครเข้าร่วมกิจกรรม "{activity?.title}" ใช่หรือไม่?</p>
              <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                 <IonButton fill="clear" color="medium" onClick={() => setConfirm(false)} style={{ flex: 1 }}>ยกเลิก</IonButton>
                 <IonButton style={{ "--background": PRIMARY, "--color": "#fff", flex: 1, "--border-radius": "8px" }} onClick={handleRegister}>ยืนยัน</IonButton>
              </div>
           </div>
        </IonModal>

        <IonModal isOpen={successReg !== null} onDidDismiss={() => setSuccessReg(null)}>
           <div style={{ padding: 40, textAlign: "center", fontFamily: "'Sarabun'" }}>
              <div style={{ fontSize: 50, marginBottom: 10 }}>🎉</div>
              <h2 style={{ color: PRIMARY, fontWeight: 700, margin: 0 }}>ลงทะเบียนสำเร็จ</h2>
              <p style={{ color: '#666', marginBottom: 20 }}>กรุณาสแกน QR Code นี้เมื่อถึงจุดลงทะเบียน</p>
              {successReg && (
                <div style={{ background: '#fff', padding: 20, borderRadius: 16, display: 'inline-block', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                  <QRCodeSVG value={successReg} size={220} />
                </div>
              )}
              <div style={{ marginTop: 30 }}>
                <IonButton fill="outline" color="medium" onClick={() => setSuccessReg(null)}>ปิดหน้าต่าง</IonButton>
              </div>
           </div>
        </IonModal>

        <IonAlert isOpen={alertMsg !== ""} onDidDismiss={() => setAlertMsg("")} header="แจ้งเตือน" message={alertMsg} buttons={["ตกลง"]} />
      </IonContent>
    </IonPage>
  );
};

export default ActivityDetail;