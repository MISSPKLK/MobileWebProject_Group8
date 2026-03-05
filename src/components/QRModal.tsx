import { IonModal, IonButton } from "@ionic/react";
import { QRCodeSVG } from "qrcode.react";

interface QRModalProps {
  isOpen: boolean;
  onClose: () => void;
  registrationId: string;
  activityTitle: string;
  /** ถ้า true = แสดงหัว "ลงทะเบียนสำเร็จ" พร้อม ✓ เขียว */
  isSuccess?: boolean;
}

const QRModal: React.FC<QRModalProps> = ({
  isOpen,
  onClose,
  registrationId,
  activityTitle,
  isSuccess = false,
}) => {
  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose} style={{ "--max-width": "420px" }}>
      <div style={{ padding: "32px 28px", textAlign: "center" }}>

        {/* Success header */}
        {isSuccess && (
          <>
            <div style={{
              width: 60, height: 60, borderRadius: "50%",
              background: "#22c55e",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 28, margin: "0 auto 14px",
            }}>
              ✓
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 4px" }}>ลงทะเบียนสำเร็จ</h2>
          </>
        )}

        {/* Normal header */}
        {!isSuccess && (
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 4px" }}>QR Code ของคุณ</h2>
        )}

        <p style={{ fontSize: 13, color: "#666", margin: "0 0 20px" }}>
          {isSuccess
            ? "สแกน QR Code นี้เพื่อเช็คชื่อวันงาน"
            : activityTitle}
        </p>

        {/* QR Code */}
        <div style={{
          display: "inline-block",
          background: "#fff",
          border: "1px solid #eee",
          borderRadius: 14,
          padding: 20,
          marginBottom: 16,
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
        }}>
          <QRCodeSVG
            value={registrationId}
            size={180}
            bgColor="#ffffff"
            fgColor="#1a1a1a"
            level="M"
            includeMargin={false}
          />
          <p style={{ fontSize: 11, color: "#aaa", marginTop: 10, marginBottom: 0 }}>
            ID: {registrationId}
          </p>
          {isSuccess && (
            <p style={{ fontSize: 12, color: "#8B2E1A", fontWeight: 600, marginTop: 4, marginBottom: 0 }}>
              {activityTitle}
            </p>
          )}
        </div>

        <br />
        <IonButton
          fill="outline"
          color="medium"
          onClick={onClose}
          style={{ minWidth: 120 }}
        >
          ปิด
        </IonButton>
      </div>
    </IonModal>
  );
};

export default QRModal;
