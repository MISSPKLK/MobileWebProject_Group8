import { useState, useEffect } from "react";
import { IonPage, IonContent, IonSpinner, IonHeader } from "@ionic/react";
import { collection, getDocs, query, orderBy, where, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../services/firebase";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { QRCodeSVG } from "qrcode.react";
import { useHistory } from "react-router-dom";

const PRIMARY = "#A73B24"; 
const SEARCH_BG = "rgba(232,183,173,0.43)";
const SORT_OPTIONS = ["วันที่ล่าสุด", "วันที่เก่าสุด", "ชื่อ ก-ฮ"];
const TAG_OPTIONS = ["สุขภาพ", "ศาสนา", "บริการ", "สังคม", "สิ่งแวดล้อม"];

interface Activity {
  id: string;
  title?: string;
  description?: string;
  tag?: string;
  startDate?: string;
  imageUrl?: string;
  location?: string;
}

export default function ActivityList() {
  const history = useHistory();
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [filterTag, setFilterTag] = useState("");
  const [regMap, setRegMap] = useState<{ [key: string]: string }>({});
  
  const [confirmItem, setConfirmItem] = useState<Activity | null>(null);
  const [successItem, setSuccessItem] = useState<Activity | null>(null);
  const [successRegId, setSuccessRegId] = useState("");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const regQuery = query(collection(db, "registrations"), where("userId", "==", currentUser.uid));
        const regSnap = await getDocs(regQuery);
        const mapping: { [key: string]: string } = {};
        regSnap.forEach((doc) => {
          mapping[doc.data().activityId] = doc.id;
        });
        setRegMap(mapping);
      } else {
        history.replace("/login");
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, [history]);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const q = query(collection(db, "activities"), orderBy("startDate", "asc"));
        const snap = await getDocs(q);
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Activity));
        setActivities(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    history.replace("/login");
  };

  const handleConfirmRegistration = async () => {
    if (!confirmItem || !user) return;
    try {
      const regRef = await addDoc(collection(db, "registrations"), {
        activityId: confirmItem.id,
        activityTitle: confirmItem.title,
        userId: user.uid,
        userName: user.displayName || user.email?.split('@')[0],
        status: "pending",
        registeredAt: serverTimestamp(),
      });
      setRegMap((prev) => ({ ...prev, [confirmItem.id]: regRef.id }));
      setSuccessRegId(regRef.id);
      setSuccessItem(confirmItem);
    } catch (err) {
      alert("เกิดข้อผิดพลาด");
    } finally {
      setConfirmItem(null);
    }
  };

  const filtered = activities
    .filter((a) => {
      const matchSearch = !search || a.title?.toLowerCase().includes(search.toLowerCase());
      const matchTag = !filterTag || a.tag === filterTag;
      return matchSearch && matchTag;
    })
    .sort((a, b) => {
      if (sortBy === "ชื่อ ก-ฮ") return (a.title || "").localeCompare(b.title || "", "th");
      if (sortBy === "วันที่เก่าสุด") return (a.startDate || "").localeCompare(b.startDate || "");
      return (b.startDate || "").localeCompare(a.startDate || "");
    });

  if (authLoading) return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}><IonSpinner color="primary" /></div>;

  return (
    <IonPage>
      {/* ─── 🏗️ NAVIGATION HEADER ─── */}
      <IonHeader className="ion-no-border">
        <div style={{
          background: PRIMARY, height: 60,
          display: "flex", alignItems: "center",
          justifyContent: "space-between", padding: "0 28px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
          fontFamily: "'Sarabun', sans-serif"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => history.push('/dashboard')}>
            <img src="/assets/logo.png" alt="Logo" style={{ height: 34 }} />
          </div>
          
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <span onClick={() => history.push('/dashboard')} style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, cursor: "pointer" }}>หน้าหลัก</span>
            <span style={{ color: "#fff", fontSize: 14, fontWeight: 600, borderBottom: "2px solid #fff", paddingBottom: 4 }}>กิจกรรม</span>
            <button onClick={handleLogout} style={btnLogoutStyle}>ออกจากระบบ</button>
          </div>
        </div>
      </IonHeader>

      <IonContent style={{ "--background": "#faf6f4", fontFamily: "'Sarabun', sans-serif" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 20px" }}>
          
          <div style={{ textAlign: "center", marginBottom: 35 }}>
            <h1 style={{ fontSize: 34, fontWeight: 700, color: "#1a0a06", margin: 0 }}>รายการกิจกรรมจิตอาสา</h1>
            <div style={{ width: 50, height: 4, background: PRIMARY, margin: "10px auto 0", borderRadius: 2 }} />
          </div>

          <div style={{ display: "flex", gap: 30, flexDirection: isMobile ? "column" : "row" }}>
            {/* Sidebar Filters */}
            <div style={{ width: isMobile ? "100%" : 250 }}>
              <div style={{ background: "#fff", borderRadius: 20, padding: "20px", boxShadow: "0 4px 15px rgba(0,0,0,0.05)", border: "1px solid #f0ebe8" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 15 }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>ตัวกรอง</span>
                  <span onClick={() => {setSortBy(""); setFilterTag("");}} style={{ color: PRIMARY, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>ล้าง</span>
                </div>
                <p style={{ fontSize: 13, color: "#888", marginBottom: 8 }}>เรียงตาม</p>
                {SORT_OPTIONS.map(opt => (
                  <div key={opt} onClick={() => setSortBy(opt)} style={filterItemStyle(sortBy === opt)}>{opt}</div>
                ))}
                <p style={{ fontSize: 13, color: "#888", marginTop: 15, marginBottom: 8 }}>ประเภท</p>
                {TAG_OPTIONS.map(tag => (
                  <div key={tag} onClick={() => setFilterTag(filterTag === tag ? "" : tag)} style={filterItemStyle(filterTag === tag)}>{tag}</div>
                ))}
              </div>
            </div>

            {/* Activity List */}
            <div style={{ flex: 1 }}>
              <div style={{ background: SEARCH_BG, borderRadius: 12, padding: "10px 15px", marginBottom: 25, display: "flex", alignItems: "center" }}>
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ค้นหาชื่อกิจกรรม..." style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 15, fontFamily: "'Sarabun', sans-serif" }} />
              </div>

              {loading ? (
                <div style={{ textAlign: "center", padding: 50 }}><IonSpinner color="primary" /></div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 25 }}>
                  {filtered.map((act) => (
                    <ActivityCard 
                      key={act.id} 
                      activity={act} 
                      regId={regMap[act.id]} 
                      onRegister={() => setConfirmItem(act)} 
                      onShowQR={() => { setSuccessItem(act); setSuccessRegId(regMap[act.id]); }} 
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modals */}
        {confirmItem && (
          <Overlay onClick={() => setConfirmItem(null)}>
            <div style={{ textAlign: "center", fontFamily: "'Sarabun', sans-serif" }}>
              <h3 style={{ fontWeight: 700 }}>ยืนยันลงทะเบียน</h3>
              <p style={{ fontSize: 14, color: "#666" }}>คุณต้องการเข้าร่วมกิจกรรมใช่หรือไม่?</p>
              <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
                <button onClick={() => setConfirmItem(null)} style={btnOutline}>ยกเลิก</button>
                <button onClick={handleConfirmRegistration} style={btnPrimary}>ยืนยัน</button>
              </div>
            </div>
          </Overlay>
        )}

        {/* Modal QR Code (อัปเดตใหม่) */}
        {successItem && (
          <Overlay onClick={() => setSuccessItem(null)}>
            <div style={{ textAlign: "center", fontFamily: "'Sarabun', sans-serif" }}>
              <h3 style={{ fontWeight: 700, color: PRIMARY, marginBottom: 10 }}>QR Code ของคุณ</h3>
              <p style={{ fontSize: 13, color: "#666", marginBottom: 20 }}>โปรดแสดง QR ให้เจ้าหน้าที่สแกนหน้างาน</p>
              
              <div style={{ 
                  margin: "10px auto 20px", background: "#fff", padding: 24, 
                  borderRadius: 20, border: "2px solid #f0ebe8", display: "inline-block",
                  boxShadow: "0 8px 24px rgba(167,59,36,0.08)"
              }}>
                <QRCodeSVG value={successRegId} size={180} />
                <div style={{ marginTop: 15, fontSize: 14, color: "#888", fontWeight: 600 }}>
                  ID: {successRegId}
                </div>
              </div>

              <button 
                onClick={() => setSuccessItem(null)} 
                style={{ ...btnOutline, width: "100%", fontWeight: 700 }}
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </Overlay>
        )}
      </IonContent>
    </IonPage>
  );
}

// ─── 🏗️ Card ที่ดึง "วันที่" กลับมาแสดง ───
function ActivityCard({ activity, regId, onRegister, onShowQR }: any) {
  const history = useHistory();
  const isRegistered = !!regId;

  return (
    <div style={{ background: "#fff", borderRadius: 18, overflow: "hidden", boxShadow: "0 4px 15px rgba(0,0,0,0.06)", border: "1px solid #f0ebe8", fontFamily: "'Sarabun', sans-serif" }}>
      <img src={activity.imageUrl} style={{ width: "100%", height: 170, objectFit: "cover" }} />
      <div style={{ padding: 18 }}>
        <div style={{ color: PRIMARY, fontSize: 11, fontWeight: 700, marginBottom: 6 }}>{activity.tag || "จิตอาสา"}</div>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, height: 42, overflow: "hidden" }}>{activity.title}</h3>
        
        <p style={{ fontSize: 12, color: "#666", marginBottom: 5 }}>📅 {activity.startDate}</p>
        <p style={{ fontSize: 12, color: "#888", marginBottom: 18 }}>📍 {activity.location}</p>
        
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => history.push(`/activity/${activity.id}`)} style={{ flex: 1, padding: "9px", borderRadius: "10px", border: "1px solid #ddd", background: "#fff", fontSize: "12px", fontWeight: 600, color: "#000", fontFamily: "'Sarabun', sans-serif" }}>รายละเอียด</button>
          {isRegistered ? (
            <button onClick={onShowQR} style={{ flex: 1, padding: "9px", borderRadius: "10px", background: "#22c55e", color: "#fff", border: "none", fontSize: "12px", fontWeight: 700, fontFamily: "'Sarabun', sans-serif" }}>📱 QR Code</button>
          ) : (
            <button onClick={onRegister} style={{ flex: 1, padding: "9px", borderRadius: "10px", background: PRIMARY, color: "#fff", border: "none", fontSize: "12px", fontWeight: 700, fontFamily: "'Sarabun', sans-serif" }}>ลงทะเบียน</button>
          )}
        </div>
      </div>
    </div>
  );
}

function Overlay({ children, onClick }: any) {
  return (
    <div onClick={onClick} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, fontFamily: "'Sarabun', sans-serif" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#fff", padding: "30px", borderRadius: "24px", width: "90%", maxWidth: "360px" }}>{children}</div>
    </div>
  );
}

// เติม fontFamily เข้าไปใน Object Style ทั้งหมด
const btnLogoutStyle: React.CSSProperties = { background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", padding: "6px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: 600, cursor: "pointer", fontFamily: "'Sarabun', sans-serif" };
const filterItemStyle = (active: boolean) => ({ padding: "8px 12px", fontSize: "13px", borderRadius: "8px", cursor: "pointer", marginBottom: "4px", background: active ? "#fde8e4" : "transparent", color: active ? PRIMARY : "#555", fontWeight: active ? 700 : 400, fontFamily: "'Sarabun', sans-serif" });
const btnPrimary: React.CSSProperties = { flex: 1, padding: "12px", borderRadius: "12px", background: PRIMARY, color: "#fff", border: "none", fontWeight: 700, fontFamily: "'Sarabun', sans-serif" };
const btnOutline: React.CSSProperties = { flex: 1, padding: "12px", borderRadius: "12px", background: "#fff", border: "1px solid #ddd", color: "#666", fontFamily: "'Sarabun', sans-serif" };