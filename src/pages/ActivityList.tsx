import { useState, useEffect } from "react";
import { IonPage, IonContent } from "@ionic/react";
import { collection, getDocs, addDoc, query, orderBy, serverTimestamp } from "firebase/firestore";
import { db } from "../services/firebase";
import { QRCodeSVG } from "qrcode.react";

const PRIMARY = "#A73B24";
const SEARCH_BG = "rgba(232,183,173,0.43)";
const CARD_BG = "#FFF3F0";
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
  organizer?: string;
  status?: string;
}

export default function ActivityList() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortOpen, setSortOpen] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  const [sortBy, setSortBy] = useState("");
  const [filterTag, setFilterTag] = useState("");
  const [confirmItem, setConfirmItem] = useState<Activity | null>(null);
  const [successItem, setSuccessItem] = useState<Activity | null>(null);
  const [successRegId, setSuccessRegId] = useState("");
  const [regMap, setRegMap] = useState<{ [key: string]: string }>({});
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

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

  const filtered = activities
    .filter((a) => {
      const matchSearch = !search || a.title?.includes(search) || a.description?.includes(search);
      const matchTag = !filterTag || a.tag === filterTag;
      return matchSearch && matchTag;
    })
    .sort((a, b) => {
      if (sortBy === "ชื่อ ก-ฮ") return (a.title || "").localeCompare(b.title || "", "th");
      if (sortBy === "วันที่เก่าสุด") return (a.startDate || "").localeCompare(b.startDate || "");
      return (b.startDate || "").localeCompare(a.startDate || "");
    });

  const handleConfirm = async () => {
    if (!confirmItem) return;
    try {
      const regRef = await addDoc(collection(db, "registrations"), {
        activityId: confirmItem.id,
        activityTitle: confirmItem.title,
        status: "pending",
        registeredAt: serverTimestamp(),
      });
      setRegMap((prev) => ({ ...prev, [confirmItem.id]: regRef.id }));
      setSuccessRegId(regRef.id);
      setSuccessItem(confirmItem);
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาด กรุณาลองใหม่");
    } finally {
      setConfirmItem(null);
    }
  };

  const clearFilter = () => { setSortBy(""); setFilterTag(""); };

  const FilterSection = () => (
    <>
      <div style={{ borderBottom: "1px solid #f0ebe8", paddingBottom: 12, marginBottom: 12 }}>
        <div onClick={() => { setSortOpen(!sortOpen); setTagOpen(false); }}
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", marginBottom: sortOpen ? 8 : 0 }}>
          <span style={{ fontSize: 14, color: "#333", fontWeight: 500 }}>เรียงตาม</span>
          <span style={{ color: "#888", fontSize: 12, display: "inline-block", transform: sortOpen ? "rotate(180deg)" : "none", transition: "0.2s" }}>▾</span>
        </div>
        <div style={{ maxHeight: sortOpen ? 200 : 0, overflow: "hidden", transition: "max-height 0.3s" }}>
          {SORT_OPTIONS.map((opt) => (
            <div key={opt} onClick={() => setSortBy(opt)} style={{
              padding: "6px 8px", fontSize: 13, borderRadius: 6, cursor: "pointer", marginBottom: 2,
              background: sortBy === opt ? "#fde8e4" : "transparent",
              color: sortBy === opt ? PRIMARY : "#555",
              fontWeight: sortBy === opt ? 600 : 400,
            }}>{opt}</div>
          ))}
        </div>
      </div>
      <div>
        <div onClick={() => { setTagOpen(!tagOpen); setSortOpen(false); }}
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", marginBottom: tagOpen ? 8 : 0 }}>
          <span style={{ fontSize: 14, color: "#333", fontWeight: 500 }}>ประเภท</span>
          <span style={{ color: "#888", fontSize: 12, display: "inline-block", transform: tagOpen ? "rotate(180deg)" : "none", transition: "0.2s" }}>▾</span>
        </div>
        <div style={{ maxHeight: tagOpen ? 300 : 0, overflow: "hidden", transition: "max-height 0.3s" }}>
          {TAG_OPTIONS.map((tag) => (
            <div key={tag} onClick={() => setFilterTag(filterTag === tag ? "" : tag)} style={{
              padding: "6px 8px", fontSize: 13, borderRadius: 6, cursor: "pointer", marginBottom: 2,
              background: filterTag === tag ? "#fde8e4" : "transparent",
              color: filterTag === tag ? PRIMARY : "#555",
              fontWeight: filterTag === tag ? 600 : 400,
            }}>{tag}</div>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <IonPage>
      <IonContent>
        <div style={{ fontFamily: "'Sarabun', sans-serif", background: "#faf6f4", minHeight: "100%" }}>
          <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet" />

          {isMobile && menuOpen && (
            <>
              <div onClick={() => setMenuOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 998 }} />
              <div style={{
                position: "fixed", top: 0, left: 0, width: 260, height: "100%",
                background: "#fff", zIndex: 999,
                boxShadow: "4px 0 24px rgba(0,0,0,0.15)",
                display: "flex", flexDirection: "column",
              }}>
                
                <div style={{ background: PRIMARY, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <img src="/assets/logo.png" alt="KKU Volunteer" style={{ height: 34 }}
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  <span onClick={() => setMenuOpen(false)} style={{ color: "#fff", fontSize: 24, cursor: "pointer", lineHeight: 1 }}>×</span>
                </div>
                
                {[
                  { label: "รายการกิจกรรม", icon: "📋", active: true },
                  { label: "ประวัติการเข้าร่วม", icon: "📖", active: false },
                ].map((item) => (
                  <div key={item.label} onClick={() => setMenuOpen(false)} style={{
                    display: "flex", alignItems: "center", gap: 14,
                    padding: "16px 20px", fontSize: 15, cursor: "pointer",
                    background: item.active ? "#fde8e4" : "#fff",
                    color: item.active ? PRIMARY : "#333",
                    fontWeight: item.active ? 700 : 400,
                    borderLeft: item.active ? `4px solid ${PRIMARY}` : "4px solid transparent",
                  }}>
                    <span style={{ fontSize: 18 }}>{item.icon}</span>
                    {item.label}
                  </div>
                ))}
              </div>
            </>
          )}

  
          {isMobile ? (
            <div style={{
              background: PRIMARY, height: 56,
              display: "flex", alignItems: "center",
              justifyContent: "space-between", padding: "0 20px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
            }}>
              <div onClick={() => setMenuOpen(true)} style={{ display: "flex", flexDirection: "column", gap: 5, cursor: "pointer", padding: 4 }}>
                <div style={{ width: 24, height: 2.5, background: "#fff", borderRadius: 2 }} />
                <div style={{ width: 24, height: 2.5, background: "#fff", borderRadius: 2 }} />
                <div style={{ width: 24, height: 2.5, background: "#fff", borderRadius: 2 }} />
              </div>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, cursor: "pointer" }}>👤</div>
            </div>
          ) : (
            <div style={{
              background: PRIMARY, height: 56,
              display: "flex", alignItems: "center",
              justifyContent: "space-between", padding: "0 28px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
            }}>
              <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
                <div style={{ position: "relative", width: 340 }}>
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ค้นหา..."
                    style={{ width: "100%", boxSizing: "border-box", background: "#fff", border: "none", borderRadius: 20, padding: "7px 38px 7px 16px", fontSize: 14, outline: "none", color: "#333" }} />
                  <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", color: "#aaa" }}>🔍</span>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
                {["รายการกิจกรรม", "ประวัติการเข้าร่วม"].map((item, i) => (
                  <span key={item} style={{ color: i === 0 ? "#fff" : "rgba(255,255,255,0.8)", fontSize: 14, fontWeight: i === 0 ? 600 : 400, cursor: "pointer", borderBottom: i === 0 ? "2px solid #fff" : "none", paddingBottom: 2 }}>{item}</span>
                ))}
                <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, cursor: "pointer" }}>👤</div>
              </div>
            </div>
          )}

  
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: isMobile ? "20px 16px" : "28px 20px" }}>

           
            <div style={{ textAlign: "center", marginBottom: isMobile ? 20 : 28, position: "relative" }}>

              {!isMobile && (
                <div style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)" }}>
                  <img src="/assets/logo.png" alt="Logo" style={{ height: 52, objectFit: "contain" }}
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                </div>
              )}
              <h1 style={{ fontSize: isMobile ? 26 : 30, fontWeight: 700, color: "#1a0a06", margin: 0 }}>รายการกิจกรรม</h1>
              <div style={{ width: 52, height: 3, background: PRIMARY, margin: "8px auto 0", borderRadius: 2 }} />
            </div>

 
            {isMobile ? (
              <div>
                <div style={{ display: "flex", gap: 8, marginBottom: 16, background: SEARCH_BG, borderRadius: 10, padding: "8px 10px" }}>
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder=""
                    style={{ flex: 1, border: "none", outline: "none", background: "transparent", fontSize: 14, color: "#333" }} />
                  <button style={{ background: PRIMARY, color: "#fff", border: "none", borderRadius: 8, padding: "6px 18px", fontSize: 14, cursor: "pointer", fontFamily: "Sarabun", fontWeight: 600 }}>ค้นหา</button>
                </div>

                <div style={{ display: "flex", alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "#1a0a06", display: "flex", alignItems: "center", gap: 6 }}> ตัวกรอง</span>
                  <span onClick={clearFilter} style={{ color: PRIMARY, fontSize: 13, cursor: "pointer", fontWeight: 500, marginLeft: "auto" }}>ล้าง</span>
                </div>

                <div style={{ background: "#fff", borderRadius: 12, padding: "12px 16px", marginBottom: 20, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
                  <FilterSection />
                </div>

                {loading ? (
                  <div style={{ textAlign: "center", padding: 60, color: "#aaa" }}>⏳ กำลังโหลดกิจกรรม...</div>
                ) : filtered.length === 0 ? (
                  <div style={{ textAlign: "center", padding: 60, color: "#aaa" }}>📭 ไม่พบกิจกรรม</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {filtered.map((activity) => (
                      <ActivityCard key={activity.id} activity={activity} regMap={regMap} isMobile={true}
                        onRegister={() => setConfirmItem(activity)}
                        onShowQR={() => { setSuccessItem(activity); setSuccessRegId(regMap[activity.id] || ""); }} />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              // ── DESKTOP ──
              <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
                <div style={{ width: 220, flexShrink: 0 }}>
                  <div style={{ background: "#fff", borderRadius: 16, padding: "20px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", border: "1px solid #f0ebe8" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                      <span style={{ fontWeight: 700, fontSize: 15, color: "#1a0a06" }}>ตัวกรอง</span>
                      <span onClick={clearFilter} style={{ color: PRIMARY, fontSize: 13, cursor: "pointer", fontWeight: 600 }}>ล้าง</span>
                    </div>
                    <FilterSection />
                  </div>
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 10, marginBottom: 20, background: SEARCH_BG, borderRadius: 10, padding: "8px 10px" }}>
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ค้นหากิจกรรมจิตอาสา..."
                      style={{ flex: 1, border: "none", outline: "none", background: "transparent", fontSize: 14, color: "#333" }} />
                    <button style={{ background: PRIMARY, color: "#fff", border: "none", borderRadius: 8, padding: "6px 22px", fontSize: 14, cursor: "pointer", fontFamily: "Sarabun", fontWeight: 600 }}>ค้นหา</button>
                  </div>
                  {loading ? (
                    <div style={{ textAlign: "center", padding: 60, color: "#aaa" }}>⏳ กำลังโหลดกิจกรรม...</div>
                  ) : filtered.length === 0 ? (
                    <div style={{ textAlign: "center", padding: 60, color: "#aaa" }}>📭 ไม่พบกิจกรรม</div>
                  ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 20 }}>
                      {filtered.map((activity) => (
                        <ActivityCard key={activity.id} activity={activity} regMap={regMap} isMobile={false}
                          onRegister={() => setConfirmItem(activity)}
                          onShowQR={() => { setSuccessItem(activity); setSuccessRegId(regMap[activity.id] || ""); }} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

      
          {confirmItem && (
            <Overlay onClick={() => setConfirmItem(null)}>
              <div style={{ textAlign: "center", padding: "8px 4px" }}>
                <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>ยืนยันการลงทะเบียน</h2>
                <p style={{ color: "#555", fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{confirmItem.title}</p>
                <p style={{ color: "#888", fontSize: 13, marginBottom: 24 }}>ยืนยันการลงทะเบียนกิจกรรมนี้ใช่หรือไม่ ?</p>
                <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                  <button onClick={() => setConfirmItem(null)} style={btnOutline}>ยกเลิก</button>
                  <button onClick={handleConfirm} style={btnPrimary}>ยืนยัน</button>
                </div>
              </div>
            </Overlay>
          )}

  
          {successItem && (
            <Overlay onClick={() => setSuccessItem(null)}>
              <div style={{ textAlign: "center", padding: "8px 4px" }}>
                <div style={{ width: 58, height: 58, borderRadius: "50%", background: "#22c55e", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, margin: "0 auto 14px" }}>✓</div>
                <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>ลงทะเบียนสำเร็จ</h2>
                <p style={{ color: "#888", fontSize: 13, marginBottom: 16 }}>สแกน QR Code นี้เพื่อเช็คชื่อวันงาน</p>
                <div style={{ display: "inline-block", padding: 16, border: "1px solid #eee", borderRadius: 12, background: "#fff", marginBottom: 12 }}>
                  <QRCodeSVG value={successRegId || "no-id"} size={160} />
                </div>
                <p style={{ fontSize: 12, color: PRIMARY, fontWeight: 600, marginBottom: 4 }}>{successItem.title}</p>
                <p style={{ fontSize: 11, color: "#aaa", marginBottom: 20 }}>Registration ID: {successRegId}</p>
                <button onClick={() => setSuccessItem(null)} style={btnOutline}>ปิด</button>
              </div>
            </Overlay>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
}

function ActivityCard({ activity, regMap, onRegister, onShowQR, isMobile }: {
  activity: Activity;
  regMap: { [key: string]: string };
  onRegister: () => void;
  onShowQR: () => void;
  isMobile: boolean;
}) {
  const isReg = !!regMap[activity.id];
  return (
    <div style={{ background: CARD_BG, borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 10px rgba(167,59,36,0.08)", transition: "transform 0.18s, box-shadow 0.18s" }}
      onMouseEnter={(e) => { if (!isMobile) { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(167,59,36,0.14)"; } }}
      onMouseLeave={(e) => { if (!isMobile) { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 10px rgba(167,59,36,0.08)"; } }}>
      <img src={activity.imageUrl || `https://placehold.co/480x220/A73B24/fff?text=${encodeURIComponent(activity.title || "กิจกรรม")}`} alt={activity.title}
        style={{ width: "100%", height: isMobile ? 210 : 185, objectFit: "cover", display: "block" }} />
      <div style={{ padding: "14px 16px 16px" }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 8px", color: "#1a0a06", lineHeight: 1.4 }}>{activity.title}</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
          <span style={{ fontSize: 12, color: "#666" }}>📍 {activity.location}</span>
          <span style={{ fontSize: 12, color: "#666" }}>📅 {activity.startDate}</span>
        </div>
        <p style={{ fontSize: 13, color: "#888", margin: "0 0 10px", lineHeight: 1.55, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{activity.description}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: PRIMARY, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>👤</div>
          <span style={{ fontSize: 12, color: "#666" }}>{activity.organizer}</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ flex: 1, padding: "9px 0", border: "1.5px solid #ccc", borderRadius: 8, background: "#fff", fontSize: 13, cursor: "pointer", fontFamily: "Sarabun", color: "#444", fontWeight: 500 }}>อ่านเพิ่มเติม</button>
          {isReg ? (
            <button onClick={onShowQR} style={{ flex: 1, padding: "9px 0", border: "none", borderRadius: 8, background: "#22c55e", color: "#fff", fontSize: 13, cursor: "pointer", fontFamily: "Sarabun", fontWeight: 600 }}>📱 QR Code</button>
          ) : (
            <button onClick={onRegister} disabled={activity.status === "closed"}
              style={{ flex: 1, padding: "9px 0", border: "none", borderRadius: 8, background: activity.status === "closed" ? "#ccc" : PRIMARY, color: "#fff", fontSize: 13, cursor: activity.status === "closed" ? "not-allowed" : "pointer", fontFamily: "Sarabun", fontWeight: 600 }}>
              {activity.status === "closed" ? "ปิดรับสมัคร" : "ลงทะเบียน"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Overlay({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <div onClick={onClick} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: 18, padding: "28px 32px", width: "90%", maxWidth: 400, position: "relative", boxShadow: "0 20px 60px rgba(0,0,0,0.18)" }}>
        <button onClick={onClick} style={{ position: "absolute", top: 12, right: 16, background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#bbb", lineHeight: 1 }}>×</button>
        {children}
      </div>
    </div>
  );
}

const btnPrimary: React.CSSProperties = { padding: "9px 32px", borderRadius: 24, border: "none", background: PRIMARY, color: "#fff", fontSize: 14, cursor: "pointer", fontFamily: "Sarabun", fontWeight: 600 };
const btnOutline: React.CSSProperties = { padding: "9px 32px", borderRadius: 24, border: "1.5px solid #ccc", background: "#fff", fontSize: 14, cursor: "pointer", fontFamily: "Sarabun", color: "#444" };