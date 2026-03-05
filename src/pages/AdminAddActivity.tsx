import { useState } from "react";
import { IonPage, IonContent, IonHeader, IonToolbar, IonButtons, IonBackButton, IonSpinner } from "@ionic/react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../services/firebase";

const PRIMARY = "#A73B24";
const BG_COLOR = "#FAF5F2";

export default function AdminAddActivity() {
  const [loading, setLoading] = useState(false);

  // ฟิลด์ข้อมูลตามหน้าจอที่ออกแบบไว้
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState(""); // เปลี่ยนมาเก็บเป็น String URL แทน
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [location, setLocation] = useState("");
  const [hours, setHours] = useState("");
  const [maxParticipants, setMaxParticipants] = useState("");

  const handleSave = async () => {
    if (!title || !startDate || !location || !imageUrl) {
      alert("กรุณากรอกข้อมูลให้ครบถ้วน รวมถึง URL รูปภาพด้วยนะครับ");
      return;
    }

    setLoading(true);
    try {
      // บันทึกตรงลง Firestore ได้เลย ไม่ต้องผ่าน Storage แล้ว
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
        tag: "ทั่วไป",
        organizer: "กองพัฒนานักศึกษา",
        createdAt: serverTimestamp()
      });

      alert("บันทึกข้อมูลกิจกรรมสำเร็จ!");
      
      // ล้างข้อมูลฟอร์ม
      setTitle(""); setDescription(""); setImageUrl(""); setStartDate(""); 
      setEndDate(""); setLocation(""); setHours(""); setMaxParticipants("");
      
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
            <IonBackButton defaultHref="/activities" text="" />
          </IonButtons>
          <div style={{ fontSize: 18, fontWeight: 600, fontFamily: "'Sarabun', sans-serif", color: "#fff", paddingLeft: 8 }}>
            เพิ่มกิจกรรม (Admin)
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent style={{ "--background": BG_COLOR }}>
        <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <div style={{ fontFamily: "'Sarabun', sans-serif", padding: "20px 16px", maxWidth: 600, margin: "0 auto" }}>
          
          <div style={cardStyle}>
            <h2 style={sectionTitleStyle}>ข้อมูลกิจกรรม</h2>
            
            <label style={labelStyle}>ชื่อกิจกรรม</label>
            <input type="text" placeholder="ชื่อกิจกรรม....." value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} />

            <label style={labelStyle}>URL ภาพกิจกรรม (วางลิงก์รูปจากเน็ต)</label>
            <input 
              type="text" 
              placeholder="https://example.com/image.jpg" 
              value={imageUrl} 
              onChange={(e) => setImageUrl(e.target.value)} 
              style={inputStyle} 
            />
            
            {imageUrl && (
              <div style={{ marginBottom: 16, borderRadius: 8, overflow: 'hidden', border: '1px solid #ddd' }}>
                <img src={imageUrl} alt="Preview" style={{ width: '100%', display: 'block' }} onError={() => alert("ลิงก์รูปภาพไม่ถูกต้อง")} />
              </div>
            )}

            <label style={labelStyle}>รายละเอียด</label>
            <textarea placeholder="รายละเอียดกิจกรรม....." rows={4} value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...inputStyle, resize: "none" }} />
          </div>

          <div style={cardStyle}>
            <h2 style={sectionTitleStyle}>วันและสถานที่</h2>
            <label style={labelStyle}>ตั้งแต่</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={inputStyle} />
            <label style={labelStyle}>สิ้นสุด</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={inputStyle} />
            <label style={labelStyle}>สถานที่</label>
            <input type="text" placeholder="สถานที่จัดกิจกรรม" value={location} onChange={(e) => setLocation(e.target.value)} style={inputStyle} />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={labelStyle}>จำนวนชั่วโมง</label>
            <input type="number" value={hours} onChange={(e) => setHours(e.target.value)} style={inputStyle} />
            <label style={labelStyle}>จำนวนที่รับ</label>
            <input type="number" value={maxParticipants} onChange={(e) => setMaxParticipants(e.target.value)} style={inputStyle} />
          </div>

          <button onClick={handleSave} disabled={loading} style={btnSaveStyle}>
            {loading ? <IonSpinner name="dots" color="light" /> : "บันทึกกิจกรรม"}
          </button>

        </div>
      </IonContent>
    </IonPage>
  );
}

const cardStyle = { background: "#fff", borderRadius: 12, padding: 20, boxShadow: "0 2px 10px rgba(0,0,0,0.05)", marginBottom: 20 };
const sectionTitleStyle = { fontSize: 18, fontWeight: 700, color: PRIMARY, marginTop: 0, marginBottom: 16 };
const labelStyle = { display: "block", fontSize: 14, fontWeight: 600, color: "#333", marginBottom: 6 };
const inputStyle = { width: "100%", padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, fontFamily: "'Sarabun', sans-serif", marginBottom: 16, boxSizing: "border-box" as "border-box" };
const btnSaveStyle = { width: "100%", background: PRIMARY, color: "#fff", padding: 14, borderRadius: 8, fontSize: 16, fontWeight: 600, fontFamily: "'Sarabun', sans-serif", border: "none", cursor: "pointer" };