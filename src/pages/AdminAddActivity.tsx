import { useState, useEffect } from "react";
import { IonPage, IonContent, IonHeader, IonToolbar, IonButtons, IonBackButton, IonSpinner } from "@ionic/react";
import { useHistory } from "react-router-dom"; // เพิ่ม useHistory
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth"; // เพิ่ม Auth Check
import { db, auth } from "../services/firebase";

const PRIMARY = "#A73B24";
const BG_COLOR = "#FAF5F2";

// ตัวเลือกสำหรับ Tag กิจกรรม (ให้ตรงกับหน้า List)
const TAG_OPTIONS = ["สุขภาพ", "ศาสนา", "บริการ", "สังคม", "สิ่งแวดล้อม", "ทั่วไป"];

export default function AdminAddActivity() {
  const history = useHistory();
  const [loading, setLoading] = useState(false);

  // ฟิลด์ข้อมูล
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [location, setLocation] = useState("");
  const [hours, setHours] = useState("");
  const [maxParticipants, setMaxParticipants] = useState("");
  const [tag, setTag] = useState("ทั่วไป"); // เพิ่ม State สำหรับประเภทกิจกรรม

  // 1. ตรวจสอบสิทธิ์ Admin (ตัวอย่างนี้ตรวจสอบเบื้องต้นว่า Logged in หรือไม่)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        alert("เฉพาะผู้ดูแลระบบเท่านั้น");
        history.replace("/login");
      }
      // หมายเหตุ: ในระบบจริงควรเช็ค Role จาก Firestore เช่น user.role === 'admin'
    });
    return () => unsubscribe();
  }, [history]);

  const handleSave = async () => {
    if (!title || !startDate || !location || !imageUrl) {
      alert("กรุณากรอกข้อมูลสำคัญให้ครบถ้วน (ชื่อ, วันที่, สถานที่ และรูปภาพ)");
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, "activities"), {
        title: title,
        description: description,
        imageUrl: imageUrl, 
        startDate: startDate,
        endDate: endDate,
        location: location,
        hours: Number(hours) || 0,
        maxParticipants: Number(maxParticipants) || 0,
        currentParticipants: 0,
        status: "open",
        tag: tag, // ใช้ค่าจาก State
        organizer: "กองพัฒนานักศึกษา มข.",
        createdAt: serverTimestamp()
      });

      alert("บันทึกกิจกรรมเรียบร้อยแล้ว!");
      history.push("/activities"); // บันทึกเสร็จแล้วดีดไปหน้าดูรายการ
      
    } catch (error: any) {
      console.error("Error: ", error);
      alert("เกิดข้อผิดพลาด: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar style={{ "--background": PRIMARY, "--color": "#fff" }}>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/admin" />
          </IonButtons>
          <div style={{ fontSize: 18, fontWeight: 600, fontFamily: "'Sarabun', sans-serif", color: "#fff", paddingLeft: 8 }}>
             ➕ เพิ่มกิจกรรมใหม่
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent style={{ "--background": BG_COLOR }}>
        <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <div style={{ fontFamily: "'Sarabun', sans-serif", padding: "20px 16px", maxWidth: 600, margin: "0 auto" }}>
          
          {/* ข้อมูลเบื้องต้น */}
          <div style={cardStyle}>
            <h2 style={sectionTitleStyle}>1. ข้อมูลพื้นฐาน</h2>
            
            <label style={labelStyle}>ชื่อกิจกรรม</label>
            <input type="text" placeholder="ระบุชื่อกิจกรรม..." value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} />

            <label style={labelStyle}>ประเภทกิจกรรม</label>
            <select value={tag} onChange={(e) => setTag(e.target.value)} style={inputStyle}>
              {TAG_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>

            <label style={labelStyle}>URL รูปภาพหน้าปก</label>
            <input 
              type="text" 
              placeholder="https://..." 
              value={imageUrl} 
              onChange={(e) => setImageUrl(e.target.value)} 
              style={inputStyle} 
            />
            
            {imageUrl && (
              <div style={{ marginBottom: 16, borderRadius: 8, overflow: 'hidden', border: '2px dashed #A73B24', padding: 4 }}>
                <img src={imageUrl} alt="Preview" style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 6 }} 
                     onError={(e) => { (e.target as HTMLImageElement).src = "https://placehold.co/600x300?text=Invalid+Image+URL"; }} />
                <p style={{ textAlign: 'center', fontSize: 12, color: PRIMARY, margin: '4px 0' }}>ตัวอย่างการแสดงผลรูปภาพ</p>
              </div>
            )}

            <label style={labelStyle}>รายละเอียดกิจกรรม</label>
            <textarea placeholder="อธิบายรายละเอียดหรือเกณฑ์การรับสมัคร..." rows={5} value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...inputStyle, resize: "none" }} />
          </div>

          {/* วันเวลาและสถานที่ */}
          <div style={cardStyle}>
            <h2 style={sectionTitleStyle}>2. วันและสถานที่</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>วันที่เริ่มจัด</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>วันที่สิ้นสุด</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={inputStyle} />
              </div>
            </div>
            <label style={labelStyle}>สถานที่จัดกิจกรรม</label>
            <input type="text" placeholder="เช่น อาคารพลศึกษา มข. หรือ Zoom" value={location} onChange={(e) => setLocation(e.target.value)} style={inputStyle} />
          </div>

          {/* การจัดการผู้เข้าร่วม */}
          <div style={cardStyle}>
            <h2 style={sectionTitleStyle}>3. การกำหนดเงื่อนไข</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>จำนวนชั่วโมงที่ได้รับ</label>
                <input type="number" placeholder="0" value={hours} onChange={(e) => setHours(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>จำนวนที่รับสมัคร (คน)</label>
                <input type="number" placeholder="ไม่จำกัด" value={maxParticipants} onChange={(e) => setMaxParticipants(e.target.value)} style={inputStyle} />
              </div>
            </div>
          </div>

          <button onClick={handleSave} disabled={loading} style={{
            ...btnSaveStyle,
            opacity: loading ? 0.7 : 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 10
          }}>
            {loading ? <><IonSpinner name="crescent" color="light" /> กำลังบันทึก...</> : "✅ ยืนยันเพิ่มกิจกรรม"}
          </button>

          <div style={{ height: 40 }} /> {/* Spacer */}
        </div>
      </IonContent>
    </IonPage>
  );
}

const cardStyle = { background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 4px 15px rgba(0,0,0,0.04)", marginBottom: 20, border: "1px solid #efe8e5" };
const sectionTitleStyle = { fontSize: 17, fontWeight: 700, color: PRIMARY, marginTop: 0, marginBottom: 16, borderLeft: `4px solid ${PRIMARY}`, paddingLeft: 10 };
const labelStyle = { display: "block", fontSize: 13, fontWeight: 600, color: "#555", marginBottom: 6 };
const inputStyle = { width: "100%", padding: "12px 14px", border: "1px solid #e0e0e0", borderRadius: 10, fontSize: 14, fontFamily: "'Sarabun', sans-serif", marginBottom: 16, boxSizing: "border-box" as "border-box", background: "#fcfcfc" };
const btnSaveStyle = { width: "100%", background: PRIMARY, color: "#fff", padding: 16, borderRadius: 12, fontSize: 16, fontWeight: 700, fontFamily: "'Sarabun', sans-serif", border: "none", cursor: "pointer", boxShadow: `0 4px 12px ${PRIMARY}44` };