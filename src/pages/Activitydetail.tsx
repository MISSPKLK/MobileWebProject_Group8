import { useState, useEffect } from "react";
import {
  IonPage, IonContent, IonHeader, IonToolbar,
  IonButton, IonButtons, IonBackButton, IonSpinner,
  IonChip, IonLabel, IonIcon, IonModal, IonAlert,
} from "@ionic/react";
import { useParams } from "react-router-dom";
import { locationOutline, calendarOutline, timeOutline, peopleOutline } from "ionicons/icons";
import { QRCodeSVG } from "qrcode.react";
import { getActivityById, registerActivity, getMyRegistrations } from "../services/activityService";
import { useAuth } from "../hooks/useAuth";
import { Activity, Registration } from "../types";

const ActivityDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [activity, setActivity] = useState<Activity | null>(null);
  const [myReg, setMyReg] = useState<Registration | undefined>();
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(false);
  const [successReg, setSuccessReg] = useState<string | null>(null);
  const [alertMsg, setAlertMsg] = useState("");

  useEffect(() => {
    const load = async () => {
      const [act, regs] = await Promise.all([
        getActivityById(id),
        user ? getMyRegistrations(user.uid) : Promise.resolve([]),
      ]);
      setActivity(act);
      setMyReg(regs.find((r) => r.activityId === id));
      setLoading(false);
    };
    load();
  }, [id, user]);

  const handleRegister = async () => {
    if (!activity || !user) return;
    try {
      const regId = await registerActivity(activity.id, {
        uid: user.uid, studentId: user.studentId,
        name: user.name, faculty: user.faculty,
      }, activity.hours);
      setSuccessReg(regId);
      setMyReg({ id: regId, activityId: activity.id, userId: user.uid, studentId: user.studentId, name: user.name, faculty: user.faculty, hours: activity.hours, status: "pending", registeredAt: new Date().toISOString() });
    } catch (e: any) {
      setAlertMsg(e.message);
    } finally {
      setConfirm(false);
    }
  };

  if (loading) return <IonPage><IonContent className="ion-text-center ion-padding"><IonSpinner /></IonContent></IonPage>;
  if (!activity) return <IonPage><IonContent><p className="ion-padding">ไม่พบกิจกรรม</p></IonContent></IonPage>;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar style={{ "--background": "#8B2E1A", "--color": "#fff" }}>
          <IonButtons slot="start"><IonBackButton defaultHref="/activities" /></IonButtons>
          <div style={{ display: "flex", justifyContent: "flex-end", padding: "0 16px" }}>
            <img src="/assets/logo.png" alt="KKU Volunteer" style={{ height: 32 }} />
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div style={{ maxWidth: 1000, margin: "0 auto", padding: "24px 16px", display: "flex", gap: 24, flexWrap: "wrap" }}>

     
          <div style={{ flex: "1 1 400px" }}>
            <img src={activity.imageUrl} alt={activity.title} style={{ width: "100%", borderRadius: 12, marginBottom: 20 }} />
            <h2 style={{ fontWeight: 700, fontSize: 16, color: "#2c1810", marginBottom: 12 }}>วันเวลาและสถานที่จัดกิจกรรม</h2>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 12 }}>
              <div style={{ background: "#8B2E1A", color: "#fff", borderRadius: 8, padding: "8px 12px", minWidth: 52, textAlign: "center", fontWeight: 700 }}>
                {activity.hours} ช.ม.
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 600 }}>{activity.startDate} – {activity.endDate}</p>
                <p style={{ margin: 0, color: "#8B2E1A", fontSize: 13 }}>เวลา {activity.startTime}–{activity.endTime} น.</p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              <div style={{ background: "#8B2E1A", color: "#fff", borderRadius: 8, padding: "8px 12px", minWidth: 52, textAlign: "center", fontSize: 20 }}>📍</div>
              <p style={{ margin: 0, fontSize: 14 }}>{activity.location}</p>
            </div>
          </div>

     
          <div style={{ flex: "1 1 300px" }}>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#2c1810", marginBottom: 12 }}>{activity.title}</h1>
            <p style={{ fontSize: 14, color: "#555", lineHeight: 1.7, marginBottom: 16 }}>{activity.description}</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
              <IonChip style={{ background: "#fde8e4", color: "#8B2E1A", fontWeight: 600 }}>
                <IonLabel>ชั่วโมงจิตอาสาที่ได้รับ : {activity.hours} ชั่วโมง</IonLabel>
              </IonChip>
              <IonChip style={{ background: "#fde8e4", color: "#8B2E1A", fontWeight: 600 }}>
                <IonLabel>จำนวนผู้เข้าร่วม : {activity.maxParticipants ? `${activity.currentParticipants}/${activity.maxParticipants}` : "ไม่จำกัด"}</IonLabel>
              </IonChip>
              <IonChip style={{ background: "#fde8e4", color: activity.status === "open" ? "#22c55e" : "#e74c3c", fontWeight: 600 }}>
                <IonLabel>สถานะ : {activity.status === "open" ? "เปิดรับสมัคร" : "ปิดรับสมัคร"}</IonLabel>
              </IonChip>
            </div>

            {myReg ? (
              <IonButton expand="block" style={{ "--background": "#22c55e" }}
                onClick={() => setSuccessReg(myReg.id)}>
                📱 ดู QR Code ของฉัน
              </IonButton>
            ) : (
              <IonButton expand="block" style={{ "--background": "#8B2E1A" }}
                onClick={() => setConfirm(true)}
                disabled={activity.status !== "open"}>
                ลงทะเบียนเข้าร่วมกิจกรรม
              </IonButton>
            )}
          </div>
        </div>

    
        <IonModal isOpen={confirm} onDidDismiss={() => setConfirm(false)}>
          <div style={{ padding: 32, textAlign: "center" }}>
            <h2 style={{ fontWeight: 700 }}>ยืนยันการลงทะเบียน</h2>
            <p style={{ color: "#666" }}>ยืนยันการลงทะเบียนกิจกรรมนี้ใช่หรือไม่ ?</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 20 }}>
              <IonButton fill="outline" color="medium" onClick={() => setConfirm(false)}>ยกเลิก</IonButton>
              <IonButton style={{ "--background": "#8B2E1A" }} onClick={handleRegister}>ยืนยัน</IonButton>
            </div>
          </div>
        </IonModal>


        <IonModal isOpen={!!successReg} onDidDismiss={() => setSuccessReg(null)}>
          <div style={{ padding: 32, textAlign: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#22c55e", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, margin: "0 auto 12px" }}>✓</div>
            <h2 style={{ fontWeight: 700 }}>ลงทะเบียนสำเร็จ</h2>
            <p style={{ color: "#666", fontSize: 13, marginBottom: 16 }}>สแกน QR Code นี้เพื่อเช็คชื่อวันงาน</p>
            {successReg && (
              <div style={{ display: "inline-block", padding: 16, border: "1px solid #eee", borderRadius: 12, marginBottom: 16 }}>
                <QRCodeSVG value={successReg} size={180} />
                <p style={{ fontSize: 11, color: "#aaa", marginTop: 8 }}>ID: {successReg}</p>
              </div>
            )}
            <br />
            <IonButton fill="outline" color="medium" onClick={() => setSuccessReg(null)}>ปิด</IonButton>
          </div>
        </IonModal>

        <IonAlert isOpen={!!alertMsg} onDidDismiss={() => setAlertMsg("")} header="แจ้งเตือน" message={alertMsg} buttons={["ตกลง"]} />
      </IonContent>
    </IonPage>
  );
};

export default ActivityDetail;