import { useState, useEffect } from "react";
import { IonPage, IonContent, IonSpinner } from "@ionic/react";
import { useHistory } from "react-router-dom";
import { collection, query, orderBy, limit, getDocs, where } from "firebase/firestore";
import { signOut, onAuthStateChanged, User } from "firebase/auth"; // เพิ่ม Auth functions
import { auth, db } from "../services/firebase";

const PRIMARY = "#A73B24";
const SEARCH_BG = "rgba(232,183,173,0.43)";
const CARD_BG = "#FFF3F0";

interface NewsItem {
  id: string;
  title: string;
  createdAt?: any;
}

export default function Dashboard() {
  const history = useHistory();
  const [search, setSearch] = useState("");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // State สำหรับผู้ใช้
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // State สำหรับข่าวสารล่าสุด
  const [latestNews, setLatestNews] = useState<NewsItem | null>(null);
  const [newsLoading, setNewsLoading] = useState(true);

  // ตรวจสอบสถานะการ Login
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (!currentUser) {
        history.replace("/login"); // ถ้าไม่ได้ล็อคอิน ให้กลับไปหน้า Login
      }
    });
    return () => unsubscribe();
  }, [history]);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const fetchLatestNews = async () => {
      try {
        const q = query(collection(db, "news"), orderBy("createdAt", "desc"), limit(1));
        const snap = await getDocs(q);
        if (!snap.empty) {
          const doc = snap.docs[0];
          setLatestNews({ id: doc.id, ...doc.data() } as NewsItem);
        }
      } catch (err) {
        console.error("Error fetching news:", err);
      } finally {
        setNewsLoading(false);
      }
    };
    fetchLatestNews();
  }, []);

  // ฟังก์ชันออกจากระบบ
  const handleLogout = async () => {
    try {
      await signOut(auth);
      history.replace("/login");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };
  //ตรวจสอบชั่วโมงการดาวน์โหลดใบรับรอง
  const handleCertificateClick = async () => {

    if (!user) return;

    try {

      const q = query(
        collection(db, "registrations"),
        where("userId", "==", user.uid),
        where("status", "==", "success")
      );

      const snap = await getDocs(q);

      if (snap.empty) {
        alert("คุณยังไม่มีกิจกรรมจิตอาสาที่เข้าร่วมไปแล้ว");
        return;
      }

      history.push("/status");

    } catch (err) {
      console.error(err);
    }

  };

  const menuItems = [
    { title: "รายการกิจกรรม", icon: "📋", path: "/activities" },
    { title: "สถานะกิจกรรม", icon: "📊", path: "/status" },
    { title: "ประวัติการเข้าร่วม", icon: "📖", path: "/status" },
    { title: "ดาวน์โหลดใบรับรอง", icon: "🎓", path: "certificate-check" },
  ];

  if (authLoading) {
    return (
      <IonPage>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}>
          <IonSpinner color="primary" />
        </div>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonContent>
        <div style={{ fontFamily: "'Sarabun', sans-serif", background: "#faf6f4", minHeight: "100%" }}>
          <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet" />

          {/* ── HEADER ── */}
          <div style={{
            background: PRIMARY, height: 60,
            display: "flex", alignItems: "center",
            justifyContent: "space-between", padding: isMobile ? "0 15px" : "0 28px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.18)", position: "sticky", top: 0, zIndex: 100
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <img src="/assets/logo.png" alt="Logo" style={{ height: 34 }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
              {!isMobile && <span style={{ color: "#fff", fontWeight: 700, fontSize: 18 }}>KKU Volunteer</span>}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: isMobile ? 10 : 20 }}>
              {!isMobile && (
                <div style={{ display: "flex", gap: 20 }}>
                  <span style={{ color: "#fff", fontSize: 14, fontWeight: 600, borderBottom: "2px solid #fff", cursor: "pointer" }}>หน้าหลัก</span>
                  <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, cursor: "pointer" }} onClick={() => history.push('/activities')}>กิจกรรม</span>
                </div>
              )}

              {/* ปุ่ม Log out */}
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
                  transition: "0.2s"
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.25)"}
                onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.15)"}
              >
                ออกจากระบบ
              </button>
            </div>
          </div>

          <div style={{ maxWidth: 1200, margin: "0 auto", padding: isMobile ? "20px 16px" : "40px 20px" }}>

            {/* ── USER INFO SECTION ── */}
            <div style={{
              background: "#fff",
              borderRadius: 20,
              padding: "20px",
              marginBottom: 30,
              display: "flex",
              alignItems: "center",
              gap: 15,
              boxShadow: "0 4px 12px rgba(0,0,0,0.03)"
            }}>
              <div style={{ width: 50, height: 50, borderRadius: "50%", background: PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, color: "#fff" }}>
                {user?.displayName ? user.displayName.charAt(0) : "👤"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, color: "#888" }}>ยินดีต้อนรับคุณ</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#1a0a06" }}>
                  {user?.displayName || user?.email?.split('@')[0] || "อาสาสมัคร"}
                </div>
                <div style={{ fontSize: 12, color: "#aaa" }}>{user?.email}</div>
              </div>
            </div>

            {/* ── TITLE SECTION ── */}
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <h1 style={{ fontSize: isMobile ? 28 : 36, fontWeight: 700, color: "#1a0a06", margin: 0 }}>ระบบจิตอาสา KKU</h1>
              <div style={{ width: 60, height: 4, background: PRIMARY, margin: "12px auto 0", borderRadius: 2 }} />
              <p style={{ color: "#666", marginTop: 15, fontSize: 16 }}>ร่วมสร้างสรรค์สังคมด้วยการเป็นผู้ให้</p>
            </div>

            {/* ── MENU GRID ── */}
            <div style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)",
              gap: isMobile ? 16 : 24
            }}>
              {menuItems.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    if (item.path === "certificate-check") {
                      handleCertificateClick();
                    } else {
                      history.push(item.path);
                    }
                  }}
                  style={{
                    background: CARD_BG,
                    borderRadius: 20,
                    padding: isMobile ? "24px 10px" : "40px 20px",
                    textAlign: "center",
                    cursor: "pointer",
                    boxShadow: "0 4px 15px rgba(167,59,36,0.08)",
                    transition: "all 0.2s ease",
                    border: "1px solid rgba(167,59,36,0.1)"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-8px)";
                    e.currentTarget.style.background = "#fff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.background = CARD_BG;
                  }}
                >
                  <div style={{ fontSize: isMobile ? 40 : 50, marginBottom: 15 }}>{item.icon}</div>
                  <div style={{ fontSize: isMobile ? 14 : 16, fontWeight: 700, color: "#1a0a06" }}>{item.title}</div>
                  <div style={{ marginTop: 15, color: PRIMARY, fontSize: 12, fontWeight: 600 }}>
                    เข้าใช้งาน ➜
                  </div>
                </div>
              ))}
            </div>

            {/* ── LATEST NEWS ── */}
            <div
              onClick={() => latestNews && history.push(`/news/${latestNews.id}`)}
              style={{
                marginTop: 40, background: "#fff", borderRadius: 18, padding: "25px",
                boxShadow: "0 2px 10px rgba(0,0,0,0.04)", border: "1px solid #f0ebe8",
                display: "flex", alignItems: "center", gap: 20,
                flexDirection: isMobile ? "column" : "row", textAlign: isMobile ? "center" : "left",
                cursor: latestNews ? "pointer" : "default"
              }}
            >
              <div style={{ fontSize: 30, background: CARD_BG, width: 60, height: 60, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%" }}>📢</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: PRIMARY, fontSize: 16, marginBottom: 4 }}>ข่าวสารล่าสุด</div>
                <div style={{ fontSize: 14, color: "#333" }}>
                  {newsLoading ? "กำลังดึงข้อมูล..." : (latestNews ? latestNews.title : "ไม่มีข่าวสารใหม่ในขณะนี้")}
                </div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); history.push('/news'); }}
                style={btnSmall}
              >
                ดูทั้งหมด
              </button>
            </div>

          </div>
        </div>
      </IonContent>
    </IonPage>
  );
}

const btnSmall: React.CSSProperties = {
  padding: "8px 20px",
  borderRadius: 20,
  border: `1.5px solid ${PRIMARY}`,
  background: "transparent",
  color: PRIMARY,
  fontSize: 13,
  cursor: "pointer",
  fontWeight: 600,
};