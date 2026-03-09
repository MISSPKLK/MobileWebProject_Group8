import { useState } from "react";
import { IonPage, IonContent, IonHeader, IonToolbar, IonButtons, IonBackButton } from "@ionic/react";
import { BarcodeScanner } from "@capacitor-mlkit/barcode-scanning";
import { doc, updateDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../services/firebase";

const PRIMARY = "#8B2E1A";

export default function AdminScan() {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<{ success: boolean; name: string; activity: string } | null>(null);
  const [error, setError] = useState("");
  const [manualId, setManualId] = useState("");

  const processCheckIn = async (regId: string) => {
    setResult(null);
    setError("");

    if (!regId) {
      setError("ไม่พบข้อมูล Registration ID");
      return;
    }

    try {
      const regRef = doc(db, "registrations", regId);
      const regSnap = await getDoc(regRef);

      if (!regSnap.exists()) {
        setError("ไม่พบข้อมูลการลงทะเบียนในระบบ");
        return;
      }

      const regData = regSnap.data();

      if (regData.status === "success") {
        setError("รายชื่อนี้ทำการเช็คชื่อไปแล้ว!");
        return;
      }

      // อัปเดตสถานะเป็นสำเร็จ (เช็คชื่อแล้ว)
      await updateDoc(regRef, {
        status: "success",
        checkedAt: serverTimestamp(),
      });

      setResult({
        success: true,
        name: regData.userName || regData.userEmail || "ไม่ระบุชื่อ",
        activity: regData.activityTitle || "ไม่ระบุกิจกรรม",
      });
      
      setManualId("");

    } catch (err: any) {
      setError("เกิดข้อผิดพลาด: " + err.message);
    }
  };

  const handleScan = async () => {
    setScanning(true);
    setError("");
    let scannedId = "";

    try {
      // ขอสิทธิ์และเปิดกล้องจริงไปเลย
      const { camera } = await BarcodeScanner.requestPermissions();
      if (camera !== 'granted') {
        setError("แอปต้องการสิทธิ์เข้าถึงกล้องเพื่อสแกน");
        setScanning(false);
        return;
      }

      const { barcodes } = await BarcodeScanner.scan();
      if (barcodes.length > 0) {
        scannedId = barcodes[0].rawValue || "";
      }

      if (scannedId) {
        await processCheckIn(scannedId);
      }
    } catch (err: any) {
      setError("ระบบกล้องมีปัญหา: " + err.message);
    } finally {
      setScanning(false);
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
            สแกนเช็คชื่ออาสาสมัคร
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent style={{ "--background": "#FAF5F2" }}>
        <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        
        <div style={{ padding: "30px 24px", textAlign: "center", fontFamily: "'Sarabun', sans-serif" }}>
          
          <div style={{ marginBottom: 30 }}>
            <div style={{ fontSize: 60, marginBottom: 15 }}>QR</div>
            <h2 style={{ fontWeight: 700, color: "#444", margin: 0 }}>พร้อมบันทึกเวลา</h2>
            <p style={{ color: "#888", fontSize: 14, marginTop: 8 }}>วาง QR Code ให้อยู่ในกรอบสแกน</p>
          </div>

          <button
            onClick={handleScan}
            disabled={scanning}
            style={{
              background: scanning ? "#ccc" : PRIMARY,
              color: "#fff", border: "none", borderRadius: 16,
              padding: "18px", fontSize: 18,
              cursor: "pointer", fontWeight: 700,
              width: "100%", boxShadow: "0 8px 16px rgba(139,46,26,0.15)",
              marginBottom: 24
            }}
          >
            {scanning ? "กำลังเปิดกล้อง..." : "📷 เริ่มการสแกน"}
          </button>

          {/* ช่องกรอกมือ (Manual Input) เผื่อกล้องพังหรือแสงไม่พอ */}
          <div style={{ background: "#fff", padding: 16, borderRadius: 12, border: "1px solid #eee" }}>
            <p style={{ margin: "0 0 10px", fontSize: 13, color: "#999", fontWeight: 600 }}>หรือระบุรหัสด้วยตัวเอง</p>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                placeholder="Registration ID"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                style={{
                  flex: 1, padding: "10px", borderRadius: 8,
                  border: "1px solid #ddd", fontSize: 14, outline: "none"
                }}
              />
              <button
                onClick={() => processCheckIn(manualId.trim())}
                style={{
                  background: "#333", color: "#fff", border: "none",
                  borderRadius: 8, padding: "0 15px", fontWeight: 600
                }}
              >
                เช็ค
              </button>
            </div>
          </div>

          {/* สรุปผลสำเร็จ */}
          {result?.success && (
            <div style={{ marginTop: 24, background: "#fff", borderRadius: 20, padding: 24, border: "2px solid #22c55e" }}>
              <div style={{ fontSize: 30, color: "#22c55e", marginBottom: 10 }}>✅ บันทึกแล้ว</div>
              <div style={{ borderTop: "1px solid #f5f5f5", paddingTop: 15 }}>
                <p style={{ fontSize: 16, color: "#333", margin: "0 0 4px" }}><strong>{result.name}</strong></p>
                <p style={{ fontSize: 13, color: "#666" }}>{result.activity}</p>
              </div>
              <button onClick={() => setResult(null)} style={{ marginTop: 15, background: "#f0fdf4", color: "#16a34a", border: "none", padding: "8px 16px", borderRadius: 8, fontWeight: 700 }}>สแกนคนถัดไป</button>
            </div>
          )}

          {/* แสดง Error */}
          {error && (
            <div style={{ marginTop: 24, background: "#fff", borderRadius: 20, padding: 24, border: "2px solid #ef4444" }}>
              <p style={{ fontSize: 15, color: "#dc2626", fontWeight: 700, margin: 0 }}>{error}</p>
              <button onClick={() => setError("")} style={{ marginTop: 15, background: "#fef2f2", color: "#dc2626", border: "none", padding: "8px 16px", borderRadius: 8, fontWeight: 700 }}>ปิด</button>
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
}