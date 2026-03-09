import { useState, useEffect } from "react";
import { IonPage, IonContent, IonFab, IonFabButton, IonIcon } from "@ionic/react";
import { getActivities } from "../services/activityService";
import { useHistory } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth, db } from "../services/firebase";
import { add, qrCodeOutline } from "ionicons/icons";
import { collection, getDocs } from "firebase/firestore";
import { useIonViewWillEnter } from "@ionic/react";

const PRIMARY = "#A73B24";

export default function AdminHome() {
    const history = useHistory();
    const [activities, setActivities] = useState<any[]>([]);
    const [registrations, setRegistrations] = useState<any[]>([]);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);


    const goToEdit = (id: string) => {
        history.push(`/admin/edit-activity/${id}`);
    };

    useEffect(() => {
        const onResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    useIonViewWillEnter(() => {
        loadActivities();
        loadRegistrations();
    });

    const loadActivities = async () => {
        const data = await getActivities();
        setActivities(data);
    };

    const countParticipants = (activityId: string) => {
        return registrations.filter(r => r.activityId === activityId).length;
    };

    const handleLogout = async () => {
        await signOut(auth);
        history.push("/login");
    };

    const loadRegistrations = async () => {
        const snapshot = await getDocs(collection(db, "registrations"));

        const data = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        setRegistrations(data);
    };

    return (
        <IonPage>
            <IonContent style={{ "--background": "#f3f1f0" }}>
                <style>{`
                    @keyframes scanPulse {
                        0%, 100% { box-shadow: 0 0 0 0 rgba(167,59,36,0.35), 0 8px 32px rgba(0,0,0,0.18); }
                        50% { box-shadow: 0 0 0 12px rgba(167,59,36,0), 0 8px 32px rgba(0,0,0,0.18); }
                    }
                    @keyframes scanLine {
                        0% { transform: translateY(-100%); opacity: 0; }
                        10% { opacity: 1; }
                        90% { opacity: 1; }
                        100% { transform: translateY(400%); opacity: 0; }
                    }
                    .scan-btn { transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1) !important; animation: scanPulse 2.5s ease-in-out infinite; }
                    .scan-btn:hover { transform: translateY(-3px) !important; }
                    .scan-btn:active { transform: scale(0.97) !important; }
                    .activity-card { transition: transform 0.18s ease, box-shadow 0.18s ease; }
                    .activity-card:hover { transform: translateY(-4px); box-shadow: 0 16px 40px rgba(0,0,0,0.13) !important; }
                `}</style>

                {/* HEADER */}
                <div style={{
                    background: PRIMARY, height: 60, display: "flex", alignItems: "center",
                    justifyContent: "space-between", padding: isMobile ? "0 16px" : "0 28px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.18)", position: "sticky", top: 0, zIndex: 100
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <img src="/assets/logo.png" style={{ height: 34 }} />
                        {!isMobile && (
                            <span style={{ color: "#fff", fontWeight: 700, fontSize: 18, fontFamily: "'Sarabun', sans-serif" }}>
                                KKU Volunteer
                            </span>
                        )}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: isMobile ? 10 : 20, fontFamily: "'Sarabun', sans-serif" }}>
                        {!isMobile && (
                            <div style={{ display: "flex", gap: 20 }}>
                                <span style={menuActive}>จัดการกิจกรรม</span>
                                <span style={menu} onClick={() => history.push("/admin/students-manager")}>จัดการนักศึกษา</span>
                            </div>
                        )}
                        <button onClick={handleLogout} style={logoutBtn}>ออกจากระบบ</button>
                    </div>
                </div>

                <div style={{ maxWidth: 1200, margin: "auto", fontFamily: "'Sarabun', sans-serif" }}>

                    {/* SCAN BUTTON */}
                    <div style={{ padding: isMobile ? "20px 20px 0" : "40px 60px 0" }}>
                        <button
                            className="scan-btn"
                            onClick={() => history.push('/admin/scan')}
                            style={{
                                width: '100%',
                                padding: '0',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontFamily: "'Sarabun', sans-serif",
                                borderRadius: '22px',
                                display: 'block',
                            }}
                        >
                            <div style={{
                                background: 'linear-gradient(135deg, #A73B24 0%, #c44a2e 50%, #A73B24 100%)',
                                borderRadius: '22px',
                                padding: '20px 28px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '18px',
                                position: 'relative',
                                overflow: 'hidden',
                                boxShadow: '0 8px 28px rgba(167,59,36,0.35), inset 0 1px 0 rgba(255,255,255,0.2)',
                            }}>
                                {/* Top shine */}
                                <div style={{
                                    position: 'absolute', top: 0, left: 0, right: 0, height: '50%',
                                    background: 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, transparent 100%)',
                                    borderRadius: '22px 22px 0 0',
                                    pointerEvents: 'none',
                                }} />

                                {/* Scan line */}
                                <div style={{
                                    position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
                                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)',
                                    animation: 'scanLine 3s ease-in-out infinite',
                                }} />

                                {/* QR Icon Box */}
                                <div style={{
                                    width: 52, height: 52, flexShrink: 0,
                                    background: 'rgba(255,255,255,0.15)',
                                    border: '1px solid rgba(255,255,255,0.3)',
                                    borderRadius: '14px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    backdropFilter: 'blur(8px)',
                                }}>
                                    <IonIcon icon={qrCodeOutline} style={{ fontSize: '26px', color: '#fff' }} />
                                </div>

                                {/* Text */}
                                <div style={{ textAlign: 'left', flex: 1 }}>
                                    <div style={{
                                        fontSize: '11px', color: 'rgba(255,255,255,0.7)',
                                        letterSpacing: '2px', textTransform: 'uppercase',
                                        marginBottom: '4px', fontWeight: 600
                                    }}>
                                        Volunteer Check-in
                                    </div>
                                    <div style={{ fontSize: '17px', fontWeight: 700, color: '#fff', letterSpacing: '0.3px' }}>
                                        สแกนเช็คชื่ออาสาสมัคร
                                    </div>
                                </div>

                                {/* Arrow */}
                                <div style={{
                                    width: 36, height: 36, flexShrink: 0,
                                    background: 'rgba(255,255,255,0.15)',
                                    border: '1px solid rgba(255,255,255,0.25)',
                                    borderRadius: '50%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: '#fff', fontSize: '20px',
                                }}>
                                    ›
                                </div>
                            </div>
                        </button>
                    </div>

                    {/* CARD GRID */}
                    <div style={{
                        padding: isMobile ? "20px" : "30px 60px 60px",
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                        gap: 28
                    }}>
                        {activities.map((a) => {
                            const count = countParticipants(a.id);
                            const percent = (count / (a.maxParticipants || 1)) * 100;
                            return (
                                <div key={a.id} className="activity-card" style={card} onClick={() => goToEdit(a.id)}>
                                    <img src={a.imageUrl || "/assets/default.jpg"} style={cardImage} />
                                    <div style={cardBody}>
                                        <h3 style={title}>{a.title}</h3>
                                        <div style={meta}>📍 {a.location}</div>
                                        <div style={meta}>⏱ {a.hours} ชั่วโมง</div>
                                        <div style={meta}>{a.startDate} - {a.endDate}</div>
                                        <div style={progressBg}>
                                            <div style={{ ...progressFill, width: `${Math.min(percent, 100)}%` }} />
                                        </div>
                                        <div style={participantText}>
                                            {count}/{a.maxParticipants} คน
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* ADD BUTTON */}
                <IonFab vertical="bottom" horizontal="end" slot="fixed" style={{ marginBottom: 20, marginRight: 20 }}>
                    <IonFabButton
                        onClick={() => history.push("/admin/add-activity")}
                        style={{ "--background": PRIMARY, "--background-hover": "#8d2f1b" }}
                    >
                        <IonIcon icon={add} />
                    </IonFabButton>
                </IonFab>
            </IonContent>
        </IonPage>
    );
}

// Styles
const menu: React.CSSProperties = { color: "rgba(255,255,255,0.85)", fontSize: 14, cursor: "pointer", fontWeight: 500 };
const menuActive: React.CSSProperties = { color: "#fff", fontSize: 14, fontWeight: 700, borderBottom: "2px solid #fff", paddingBottom: 2, cursor: "pointer" };
const logoutBtn: React.CSSProperties = { background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "'Sarabun', sans-serif" };
const card: React.CSSProperties = { background: "#fff", borderRadius: 18, overflow: "hidden", boxShadow: "0 8px 25px rgba(0,0,0,0.08)", cursor: "pointer", fontFamily: "'Sarabun', sans-serif" };
const cardImage: React.CSSProperties = { width: "100%", height: 170, objectFit: "cover" };
const cardBody: React.CSSProperties = { padding: 18 };
const title: React.CSSProperties = { fontSize: 18, fontWeight: 700, marginBottom: 10, color: "#333", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" };
const meta: React.CSSProperties = { fontSize: 13, color: "#666", marginBottom: 6 };
const progressBg: React.CSSProperties = { height: 8, background: "#eee", borderRadius: 10, marginTop: 12, overflow: "hidden" };
const progressFill: React.CSSProperties = { height: "100%", background: "linear-gradient(90deg,#4CAF50,#2ecc71)", borderRadius: 10 };
const participantText: React.CSSProperties = { fontSize: 13, color: "#777", marginTop: 6, fontWeight: 600 };