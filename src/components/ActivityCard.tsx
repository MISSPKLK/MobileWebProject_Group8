import {
  IonCard, IonCardContent, IonButton,
  IonChip, IonLabel, IonIcon,
} from "@ionic/react";
import {
  locationOutline, calendarOutline,
  timeOutline, checkmarkCircle, qrCodeOutline,
} from "ionicons/icons";
import { Activity, ActivityTag, Registration } from "../types";

const TAG_COLORS: Record<ActivityTag, string> = {
  สุขภาพ: "#e74c3c",
  ศาสนา: "#8e44ad",
  บริการ: "#2980b9",
  สังคม: "#27ae60",
  สิ่งแวดล้อม: "#16a085",
};

interface ActivityCardProps {
  activity: Activity;
  myReg?: Registration;
  onRegister: () => void;
  onShowQR: () => void;
}

const ActivityCard: React.FC<ActivityCardProps> = ({ activity, myReg, onRegister, onShowQR }) => {
  const tagColor = TAG_COLORS[activity.tag] ?? "#888";

  return (
    <IonCard style={{
      borderRadius: 14,
      overflow: "hidden",
      margin: 0,
      boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
      transition: "transform 0.2s",
    }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-4px)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
    >
      {/* รูป + Badge */}
      <div style={{ position: "relative" }}>
        <img
          src={activity.imageUrl}
          alt={activity.title}
          style={{ width: "100%", height: 180, objectFit: "cover", display: "block" }}
        />

        {/* Tag badge */}
        <IonChip style={{
          position: "absolute", top: 10, right: 10,
          background: tagColor, color: "#fff",
          fontSize: 11, fontWeight: 600, margin: 0,
        }}>
          <IonLabel>{activity.tag}</IonLabel>
        </IonChip>

        {/* ลงทะเบียนแล้ว badge */}
        {myReg && (
          <IonChip style={{
            position: "absolute", top: 10, left: 10,
            background: "#22c55e", color: "#fff",
            fontSize: 11, margin: 0,
          }}>
            <IonIcon icon={checkmarkCircle} style={{ marginRight: 4 }} />
            <IonLabel>ลงทะเบียนแล้ว</IonLabel>
          </IonChip>
        )}

        {/* ปิดรับสมัคร overlay */}
        {activity.status === "closed" && (
          <div style={{
            position: "absolute", inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{ color: "#fff", fontWeight: 700, fontSize: 16, background: "rgba(0,0,0,0.6)", padding: "4px 14px", borderRadius: 8 }}>
              ปิดรับสมัคร
            </span>
          </div>
        )}
      </div>

      <IonCardContent style={{ padding: "14px 16px" }}>
        {/* ชื่อกิจกรรม */}
        <h2 style={{
          fontSize: 15, fontWeight: 700,
          margin: "0 0 8px", color: "#1a1a1a", lineHeight: 1.4,
          display: "-webkit-box", WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>
          {activity.title}
        </h2>

        {/* Info rows */}
        <div style={{ fontSize: 12, color: "#666", marginBottom: 3, display: "flex", alignItems: "center", gap: 4 }}>
          <IonIcon icon={locationOutline} /> {activity.location}
        </div>
        <div style={{ fontSize: 12, color: "#666", marginBottom: 3, display: "flex", alignItems: "center", gap: 4 }}>
          <IonIcon icon={calendarOutline} /> {activity.startDate}
          {activity.endDate !== activity.startDate && ` – ${activity.endDate}`}
        </div>
        <div style={{ fontSize: 12, color: "#666", marginBottom: 10, display: "flex", alignItems: "center", gap: 4 }}>
          <IonIcon icon={timeOutline} /> {activity.startTime} – {activity.endTime} &nbsp;·&nbsp; {activity.hours} ชม.
        </div>

        {/* คำอธิบาย */}
        <p style={{
          fontSize: 13, color: "#888", margin: "0 0 12px", lineHeight: 1.5,
          display: "-webkit-box", WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>
          {activity.description}
        </p>

        {/* Organizer */}
        <div style={{ display: "flex", alignItems: "center", marginBottom: 12, gap: 8 }}>
          <div style={{
            width: 26, height: 26, borderRadius: "50%",
            background: "#8B2E1A", color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
          }}>👤</div>
          <span style={{ fontSize: 12, color: "#666" }}>{activity.organizer}</span>
        </div>

        {/* Buttons */}
        <div style={{ display: "flex", gap: 8 }}>
          <IonButton
            fill="outline" color="medium" expand="block" size="small"
            routerLink={`/activity/${activity.id}`}
            style={{ flex: 1 }}
          >
            อ่านเพิ่มเติม
          </IonButton>

          {myReg ? (
            <IonButton
              expand="block" size="small" onClick={onShowQR}
              style={{ flex: 1, "--background": "#22c55e" }}
            >
              <IonIcon icon={qrCodeOutline} slot="start" /> QR Code
            </IonButton>
          ) : (
            <IonButton
              expand="block" size="small" onClick={onRegister}
              style={{ flex: 1, "--background": "#8B2E1A" }}
              disabled={activity.status !== "open"}
            >
              ลงทะเบียน
            </IonButton>
          )}
        </div>
      </IonCardContent>
    </IonCard>
  );
};

export default ActivityCard;
