import { useEffect, useState } from "react";
import { IonPage, IonContent, IonSpinner, IonHeader, IonModal, IonIcon } from "@ionic/react";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged, User } from "firebase/auth";
import { db, auth } from "../services/firebase";
import { useHistory } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { closeOutline, downloadOutline } from "ionicons/icons";

const PRIMARY = "#A73B24";

interface MyActivity {
    id: string;
    title: string;
    startDate: string;
    hours: number;
    status: string;
}

export default function MyActivities() {

    const history = useHistory();

    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [activities, setActivities] = useState<MyActivity[]>([]);
    
    // State สำหรับเปิด-ปิด QR Code และ ใบรับรอง
    const [showQR, setShowQR] = useState<{ id: string, title: string } | null>(null);
    const [certImage, setCertImage] = useState<string | null>(null);
    const [certTitle, setCertTitle] = useState("");

    const totalHours = activities
        .filter(a => a.status === "success")
        .reduce((sum, a) => sum + a.hours, 0);

    const today = new Date();
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    const upcoming = activities.filter(a => new Date(a.startDate) >= today || a.status === "pending");
    const past = activities.filter(a => new Date(a.startDate) < today && a.status === "success");

    const handleLogout = async () => {
        await auth.signOut();
        history.replace("/login");
    };

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, async (currentUser) => {
            if (!currentUser) {
                history.replace("/login");
                return;
            }
            setUser(currentUser);

            try {
                const regQuery = query(
                    collection(db, "registrations"),
                    where("userId", "==", currentUser.uid)
                );
                const regSnap = await getDocs(regQuery);
                const list: MyActivity[] = [];

                for (const r of regSnap.docs) {
                    const reg = r.data();
                    const actRef = doc(db, "activities", reg.activityId);
                    const actSnap = await getDoc(actRef);

                    if (actSnap.exists()) {
                        const act = actSnap.data();
                        list.push({
                            id: r.id,
                            title: act.title,
                            startDate: act.startDate,
                            hours: act.hours,
                            status: reg.status
                        });
                    }
                }
                setActivities(list);
            } catch (err) {
                console.log(err);
            }
            setLoading(false);
        });

        return () => unsub();
    }, [history]);

    // 🎨 ฟังก์ชันวาดใบรับรองบน Canvas
    const generateCertificate = async (act: MyActivity) => {
        // รอให้ฟอนต์ Sarabun โหลดเสร็จก่อนวาด
        await document.fonts.ready; 

        const canvas = document.createElement("canvas");
        canvas.width = 1200;
        canvas.height = 800;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // 1. วาดพื้นหลังสีขาว
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 2. วาดกรอบนอกสีเหลืองทอง และ กรอบในสีน้ำเงิน (สไตล์แบบวุฒิบัตรทางการ)
        ctx.lineWidth = 15;
        ctx.strokeStyle = "#F5A623"; // สีเหลืองทอง
        ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#1A365D"; // สีน้ำเงินกรมท่า
        ctx.strokeRect(45, 45, canvas.width - 90, canvas.height - 90);

        // 3. ใส่โลโก้แอปด้านบน (ถ้าโหลดไม่ขึ้นก็ข้ามไป ไม่พัง)
        try {
            const img = new Image();
            img.src = "/assets/logo.png";
            await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = reject;
            });
            ctx.drawImage(img, canvas.width / 2 - 50, 70, 100, 100);
        } catch (e) {
            console.log("Logo not found for certificate");
        }

        // 4. จัดรูปแบบข้อความ
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        // หัวข้อวุฒิบัตร
        ctx.fillStyle = "#333333";
        ctx.font = "normal 36px 'Sarabun'";
        ctx.fillText("วุฒิบัตรฉบับนี้ให้ไว้เพื่อแสดงว่า", canvas.width / 2, 280);

        // ชื่อนักศึกษา
        ctx.fillStyle = "#0000FF"; // สีน้ำเงินเด่นๆ แบบตัวอย่าง
        ctx.font = "bold 56px 'Sarabun'";
        const studentName = user?.displayName || user?.email?.split('@')[0] || "อาสาสมัคร";
        ctx.fillText(studentName, canvas.width / 2, 380);

        // ข้อความเชื่อม
        ctx.fillStyle = "#333333";
        ctx.font = "normal 36px 'Sarabun'";
        ctx.fillText("ผ่านการเข้าร่วมกิจกรรมจิตอาสา ครบถ้วนตามหลักเกณฑ์", canvas.width / 2, 480);

        // ชื่อกิจกรรม
        ctx.fillStyle = "#1a0a06";
        ctx.font = "bold 46px 'Sarabun'";
        ctx.fillText(act.title, canvas.width / 2, 570);

        // วันที่และเวลา
        ctx.fillStyle = "#666666";
        ctx.font = "normal 24px 'Sarabun'";
        ctx.fillText(`วันที่ ${act.startDate} | สะสมเวลาจิตอาสา ${act.hours} ชั่วโมง`, canvas.width / 2, 650);

        // เครดิตเล็กๆ ด้านล่าง
        ctx.fillStyle = "#999999";
        ctx.font = "normal 14px 'Sarabun'";
        ctx.fillText("วุฒิบัตรฉบับนี้ถูกสร้างขึ้นโดยระบบอัตโนมัติของแพลตฟอร์ม KKU Volunteer", canvas.width / 2, 740);

        // 5. แปลงเป็น Image Data URL แล้วแสดงใน Modal
        const dataUrl = canvas.toDataURL("image/png");
        setCertTitle(act.title);
        setCertImage(dataUrl);
    };

    // 📥 ฟังก์ชันกดปุ่มเพื่อดาวน์โหลดรูปภาพ
    const downloadCertificate = () => {
        if (!certImage) return;
        const a = document.createElement("a");
        a.href = certImage;
        a.download = `Certificate_${certTitle}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    if (loading) {
        return (
            <IonPage>
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
                    <IonSpinner color="primary" />
                </div>
            </IonPage>
        )
    }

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
                        {!isMobile && (
                            <span style={{ color: "#fff", fontWeight: 700, fontSize: 18, fontFamily: "'Sarabun', sans-serif" }}>
                                KKU Volunteer
                            </span>
                        )}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                        {!isMobile && (
                            <div style={{ display: "flex", gap: 20 }}>
                                <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, fontWeight: 600, cursor: "pointer" }} onClick={() => history.push('/dashboard')}>หน้าหลัก</span>
                                <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, cursor: "pointer" }} onClick={() => history.push('/activities')}>กิจกรรม</span>
                            </div>
                        )}

                        {user && (
                            <button
                                onClick={handleLogout}
                                style={{
                                    background: "rgba(255,255,255,0.15)",
                                    border: "1px solid rgba(255,255,255,0.3)",
                                    color: "#fff", padding: "6px 12px",
                                    borderRadius: "8px", fontSize: "12px",
                                    fontWeight: 600, cursor: "pointer",
                                    fontFamily: "'Sarabun', sans-serif"
                                }}
                            >
                                ออกจากระบบ
                            </button>
                        )}
                    </div>
                </div>
            </IonHeader>

            <IonContent style={{ "--background": "#faf6f4" }}>
                <div style={{ maxWidth: 1000, margin: "0 auto", fontFamily: "'Sarabun', sans-serif", padding: "40px 20px" }}>
                    
                    {/* ข้อมูลชั่วโมงสะสม */}
                    <div style={{
                        background: "#fff", borderRadius: 20, padding: 25,
                        marginBottom: 30, textAlign: "center",
                        boxShadow: "0 6px 16px rgba(0,0,0,0.06)"
                    }}>
                        <h2 style={{ margin: 0, fontWeight: 700, color: "#333" }}>ชั่วโมงจิตอาสาสะสม</h2>
                        <div style={{ fontSize: 36, color: PRIMARY, fontWeight: 700, marginTop: 10 }}>
                            {totalHours} <span style={{ fontSize: 20, color: "#888" }}>/ 36 ชม.</span>
                        </div>
                        <div style={{ height: 10, background: "#eee", borderRadius: 10, marginTop: 15, overflow: "hidden" }}>
                            <div style={{ width: `${Math.min((totalHours / 36) * 100, 100)}%`, background: PRIMARY, height: "100%" }} />
                        </div>
                    </div>

                    <h2 style={{ marginBottom: 15, fontWeight: 700, color: "#333" }}>กิจกรรมที่กำลังจะถึง (รอเช็คชื่อ)</h2>
                    
                    {upcoming.length === 0 && (
                        <p style={{ color: "#777", textAlign: "center", background: "#fff", padding: 20, borderRadius: 12 }}>ไม่มีกิจกรรมที่กำลังจะถึง</p>
                    )}

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 20, marginBottom: 40 }}>
                        {upcoming.map(act => (
                            <div key={act.id} style={{
                                background: "#fff", borderRadius: 16, padding: 20,
                                boxShadow: "0 4px 15px rgba(0,0,0,0.04)", border: "1px solid #f0ebe8"
                            }}>
                                <h3 style={{ marginBottom: 10, fontWeight: 700, fontSize: 18, color: PRIMARY }}>{act.title}</h3>
                                <p style={{ fontSize: 14, color: "#555", margin: "5px 0" }}>📅 วันที่: {act.startDate}</p>
                                <p style={{ fontSize: 14, color: "#555", margin: "5px 0" }}>⏱️ ชั่วโมงจิตอาสา: {act.hours} ชั่วโมง</p>

                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20, paddingTop: 15, borderTop: "1px solid #eee" }}>
                                    <div>
                                        {act.status === "pending" && (
                                            <span style={{ background: "#FFF3CD", color: "#856404", padding: "6px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>⏳ รอเข้าร่วม</span>
                                        )}
                                    </div>
                                    
                                    {act.status === "pending" && (
                                        <button 
                                            onClick={() => setShowQR({ id: act.id, title: act.title })}
                                            style={{
                                                background: PRIMARY, color: "#fff", border: "none",
                                                padding: "8px 16px", borderRadius: "10px", fontWeight: 700,
                                                cursor: "pointer", fontFamily: "'Sarabun', sans-serif"
                                            }}
                                        >
                                            📱 แสดง QR Code
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    <h2 style={{ marginBottom: 15, fontWeight: 700, color: "#333" }}>ประวัติกิจกรรมที่ผ่านมา</h2>

                    {past.length === 0 && (
                        <p style={{ color: "#777", textAlign: "center", background: "#fff", padding: 20, borderRadius: 12 }}>ยังไม่มีกิจกรรมที่ผ่านมา</p>
                    )}

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 20 }}>
                        {past.map(act => (
                            <div key={act.id} style={{
                                background: "#fff", borderRadius: 16, padding: 20,
                                boxShadow: "0 4px 10px rgba(0,0,0,0.04)", opacity: 0.85
                            }}>
                                <h3 style={{ marginBottom: 10, fontSize: 16, color: "#333" }}>{act.title}</h3>
                                <p style={{ fontSize: 13, color: "#666", margin: "4px 0" }}>📅 วันที่: {act.startDate}</p>
                                <p style={{ fontSize: 13, color: "#666", margin: "4px 0" }}>⏱️ ได้รับ: {act.hours} ชั่วโมง</p>
                                
                                <div style={{ marginTop: 15 }}>
                                    <span style={{ background: "#Dcfce7", color: "#166534", padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>✅ สำเร็จ</span>
                                </div>

                                {/* เปลี่ยนปุ่มตรงนี้ให้เรียกใช้ฟังก์ชันวาดใบรับรอง */}
                                <button
                                    onClick={() => generateCertificate(act)}
                                    style={{
                                        marginTop: 15, width: "100%", padding: "10px 0",
                                        background: "transparent", color: PRIMARY, border: `1.5px solid ${PRIMARY}`,
                                        fontFamily: "'Sarabun', sans-serif", borderRadius: 10, cursor: "pointer", fontWeight: 700
                                    }}
                                >
                                    🎓 ดูใบรับรองการเข้าร่วม
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* MODAL: สำหรับแสดง QR Code */}
                <IonModal isOpen={showQR !== null} onDidDismiss={() => setShowQR(null)}>
                    <div style={{ padding: "40px 20px", textAlign: "center", fontFamily: "'Sarabun', sans-serif", background: "#faf6f4", height: "100%" }}>
                        <div style={{ background: "#fff", padding: "40px 20px", borderRadius: 24, boxShadow: "0 10px 30px rgba(0,0,0,0.05)", maxWidth: 360, margin: "20px auto" }}>
                            <h2 style={{ fontWeight: 700, color: PRIMARY, margin: "0 0 10px" }}>QR Code ของคุณ</h2>
                            <p style={{ color: "#666", marginBottom: 30, fontSize: 14 }}>โปรดแสดงให้เจ้าหน้าที่สแกนหน้างาน</p>
                            
                            {showQR && (
                                <div style={{ 
                                    background: "#fff", padding: 24, borderRadius: 20, 
                                    display: "inline-block", border: "2px solid #f0ebe8",
                                    boxShadow: "0 8px 24px rgba(167,59,36,0.08)" 
                                }}>
                                    <QRCodeSVG value={showQR.id} size={200} />
                                    <div style={{ marginTop: 15, fontSize: 14, color: "#888", fontWeight: 600 }}>ID: {showQR.id}</div>
                                </div>
                            )}

                            <button 
                                onClick={() => setShowQR(null)}
                                style={{
                                    marginTop: 30, width: "100%", padding: "14px", background: "#eee", 
                                    color: "#555", border: "none", borderRadius: "14px", 
                                    fontWeight: 700, cursor: "pointer", fontFamily: "'Sarabun', sans-serif"
                                }}
                            >
                                ปิดหน้าต่าง
                            </button>
                        </div>
                    </div>
                </IonModal>

                {/* MODAL: สำหรับแสดงและดาวน์โหลดใบรับรอง */}
                <IonModal isOpen={certImage !== null} onDidDismiss={() => setCertImage(null)}>
                    <div style={{ padding: "20px", background: "#333", height: "100%", display: "flex", flexDirection: "column", fontFamily: "'Sarabun', sans-serif" }}>
                        
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                            <h3 style={{ color: "#fff", margin: 0 }}>ใบรับรอง: {certTitle}</h3>
                            <IonIcon 
                                icon={closeOutline} 
                                style={{ color: "#fff", fontSize: 30, cursor: "pointer", background: "rgba(255,255,255,0.2)", borderRadius: "50%", padding: 4 }} 
                                onClick={() => setCertImage(null)} 
                            />
                        </div>

                        {/* แสดงภาพใบรับรอง */}
                        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                            {certImage && (
                                <img 
                                    src={certImage} 
                                    alt="Certificate" 
                                    style={{ 
                                        maxWidth: "100%", 
                                        maxHeight: "100%", 
                                        objectFit: "contain",
                                        boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                                        borderRadius: 8
                                    }} 
                                />
                            )}
                        </div>

                        {/* ปุ่มควบคุมด้านล่าง */}
                        <div style={{ marginTop: 20, textAlign: "center" }}>
                            <p style={{ color: "#aaa", fontSize: 12, marginBottom: 15 }}>
                                หากรันบนแอปมือถือ สามารถกดค้างที่รูปภาพเพื่อบันทึก
                            </p>
                            <button 
                                onClick={downloadCertificate}
                                style={{
                                    background: PRIMARY, color: "#fff", border: "none",
                                    padding: "16px 30px", borderRadius: "16px", fontSize: 16,
                                    fontWeight: 700, cursor: "pointer", fontFamily: "'Sarabun', sans-serif",
                                    display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                                    width: "100%", maxWidth: 400, margin: "0 auto"
                                }}
                            >
                                <IonIcon icon={downloadOutline} style={{ fontSize: 24 }} />
                                บันทึกใบรับรองลงเครื่อง
                            </button>
                        </div>

                    </div>
                </IonModal>

            </IonContent>
        </IonPage>
    )
}