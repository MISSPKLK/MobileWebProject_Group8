import { useState } from "react";
import { IonPage, IonContent, IonInput } from "@ionic/react";
import { BarcodeScanner } from "@capacitor-mlkit/barcode-scanning";
import { doc, updateDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../services/firebase";
import { Capacitor } from "@capacitor/core";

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
        setError("ไม่พบข้อมูลการลงทะเบียนนี้ในระบบ");
        return;
      }

      const regData = regSnap.data();

      if (regData.status === "success") {
        setError("รายชื่อนี้ทำการเช็คชื่อไปแล้ว!");
        return;
      }

      await updateDoc(regRef, {
        status: "success",
        checkedAt: serverTimestamp(),
      });

      setResult({
        success: true,
        name: regData.name || regData.studentId || "ไม่ระบุชื่อ",
        activity: regData.activityTitle || "ไม่ระบุกิจกรรม",
      });
      
      setManualId("");

    } catch (err: any) {
      setError("เกิดข้อผิดพลาด: " + err.message);
    }
  };

  const handleScan = async () => {
    setScanning(true);
    let scannedId = "";

    try {
      if (!Capacitor.isNativePlatform()) {
        scannedId = "ใส่_ID_จำลองตรงนี้เพื่อทดสอบบนเว็บ";
        alert("รันบนเว็บ: จำลองการสแกน");
      } else {
        const { camera } = await BarcodeScanner.requestPermissions();
        if (camera === 'denied' || camera === 'prompt') {
          setError("กรุณาอนุญาตให้แอปใช้งานกล้องถ่ายรูป");
          setScanning(false);
          return;
        }

        const { barcodes } = await BarcodeScanner.scan();
        if (barcodes.length > 0) {
          scannedId = barcodes[0].rawValue || "";
        }
      }

      if (scannedId) {
        await processCheckIn(scannedId);
      } else {
        setError("อ่านข้อมูลจาก QR Code ไม่ได้");
      }
    } catch (err: any) {
      setError("ข้อผิดพลาดจากกล้อง: " + err.message);
    } finally {
      setScanning(false);
    }
  };

  const handleManualSubmit = () => {
    if (manualId.trim() === "") {
      setError("กรุณากรอก Registration ID ก่อนกดตรวจสอบ");
      return;
    }
    processCheckIn(manualId.trim());
  };

  return (
    <IonPage>
      <IonContent>
        <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <div style={{ padding: 24, textAlign: "center", fontFamily: "'Sarabun', sans-serif" }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: "#8B2E1A", marginBottom: 8 }}>
            สแกน QR เช็คชื่อ
          </h1>
          <div style={{ width: 48, height: 3, background: "#8B2E1A", margin: "0 auto 32px", borderRadius: 2 }} />

          <button
            onClick={handleScan}
            disabled={scanning}
            style={{
              background: scanning ? "#ccc" : "#8B2E1A",
              color: "#fff", border: "none", borderRadius: 12,
              padding: "14px 40px", fontSize: 16,
              cursor: scanning ? "not-allowed" : "pointer",
              fontFamily: "'Sarabun', sans-serif", fontWeight: 600,
              width: "100%",
              marginBottom: 20,
            }}
          >
            {scanning ? "กำลังสแกน..." : "📷 เปิดกล้องสแกน QR"}
          </button>

          <div style={{ background: "#f9f9f9", padding: 16, borderRadius: 12, marginBottom: 32, border: "1px solid #eee" }}>
            <p style={{ margin: "0 0 12px", fontSize: 14, color: "#666", fontWeight: 600 }}>หรือกรอกรหัสด้วยตนเอง</p>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                placeholder="กรอก Registration ID..."
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                style={{
                  flex: 1, padding: "10px 14px", borderRadius: 8,
                  border: "1px solid #ccc", fontSize: 14, fontFamily: "'Sarabun', sans-serif"
                }}
              />
              <button
                onClick={handleManualSubmit}
                style={{
                  background: "#333", color: "#fff", border: "none",
                  borderRadius: 8, padding: "0 16px", fontWeight: 600,
                  fontFamily: "'Sarabun', sans-serif", cursor: "pointer"
                }}
              >
                ตรวจสอบ
              </button>
            </div>
          </div>

          {result?.success && (
            <div style={{
              background: "#f0fdf4", border: "2px solid #22c55e",
              borderRadius: 14, padding: 24, marginBottom: 16,
            }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>✅</div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: "#16a34a", marginBottom: 4 }}>
                เช็คชื่อสำเร็จ!
              </h2>
              <p style={{ fontSize: 15, color: "#333", marginBottom: 4 }}>
                <strong>{result.name}</strong>
              </p>
              <p style={{ fontSize: 13, color: "#666" }}>{result.activity}</p>
            </div>
          )}

          {error && (
            <div style={{
              background: "#fef2f2", border: "2px solid #ef4444",
              borderRadius: 14, padding: 24,
            }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>❌</div>
              <p style={{ fontSize: 15, color: "#dc2626", fontWeight: 600 }}>{error}</p>
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
}