import {
  IonPage,
  IonContent,
  IonIcon,
  IonModal,
  IonButton,
} from "@ionic/react";

import {
  createOutline,
  closeOutline,
  arrowBackOutline,
  personCircleOutline,
} from "ionicons/icons";

import { useState, useEffect } from "react";
import { useHistory, useParams } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth, db } from "../services/firebase";

import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
} from "firebase/firestore";

const PRIMARY = "#A73B24";

interface ActivityItem {
  id: string;
  name: string;
  date: string;
  place: string;
  hours: number;
  status: "past" | "current" | "future";
}

const AdminStudentDetail: React.FC = () => {
  const history = useHistory();
  const { uid }: any = useParams();

  const [showModal, setShowModal] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const [student, setStudent]: any = useState(null);
  const [activities, setActivities]: any = useState({
    past: [],
    current: [],
    future: [],
  });

  const [editHours, setEditHours]: any = useState("");
  const [selected, setSelected]: any = useState(null);

  const [totalHours, setTotalHours] = useState(0);

  const [tab, setTab] = useState<"future" | "current" | "past">("future");

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    loadStudent();
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const loadStudent = async () => {
    const q = query(
      collection(db, "registrations"),
      where("userId", "==", uid),
    );

    const snap = await getDocs(q);

    let list: ActivityItem[] = [];
    let total = 0;

    let studentInfo: any = null;

    for (const d of snap.docs) {
      const r: any = d.data();

      if (!studentInfo) {
        studentInfo = {
          name: r.userName || "",
          studentId: r.userEmail || "",
          faculty: r.userId || "",
        };
      }

      if (!r.activityId) continue;

      const actSnap = await getDoc(doc(db, "activities", r.activityId));
      if (!actSnap.exists()) continue;

      let act: any = {};

      if (r.activityId) {
        const actSnap = await getDoc(doc(db, "activities", r.activityId));
        if (actSnap.exists()) {
          act = actSnap.data();
        }
      }

      let status: "past" | "current" | "future" = "future";

      if (r.status === "success") status = "past";
      else if (r.status === "approved") status = "current";
      else if (r.status === "pending") status = "future";

      const item = {
        id: d.id,
        name: r.activityTitle || act.title || "",
        date: act.startDate?.toDate
          ? act.startDate.toDate().toISOString().slice(0, 10)
          : "",
        place: act.location || "",
        hours: Number(r.hours ?? act.hours ?? 0),
        status,
      };

      if (status === "past") total += Number(item.hours);

      list.push(item);
    }

    setStudent(studentInfo);
    setTotalHours(total);

    setActivities({
      past: list.filter((a) => a.status === "past"),
      current: list.filter((a) => a.status === "current"),
      future: list.filter((a) => a.status === "future"),
    });
  };

  const handleLogout = async () => {
    await signOut(auth);
    history.push("/login");
  };

  const openEdit = (a: any) => {
    setSelected(a);
    setEditHours(a.hours);
    setShowModal(true);
  };

  const saveEdit = async () => {
    if (!selected) return;

    const ref = doc(db, "registrations", selected.id);

    await updateDoc(ref, {
      hours: Number(editHours),
    });

    setShowModal(false);
    loadStudent();
  };

  if (!student) {
    return <div style={{ padding: 40 }}>Loading...</div>;
  }

  const currentList =
    tab === "future"
      ? activities.future
      : tab === "current"
        ? activities.current
        : activities.past;

  return (
    <IonPage>
      <IonContent style={{ "--background": "#f6efec" }}>
        {/* HEADER */}
        <div
          style={{
            background: PRIMARY,
            height: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: isMobile ? "0 16px" : "0 28px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
            position: "sticky",
            top: 0,
            zIndex: 100,
          }}
        >
          <IonIcon
            icon={arrowBackOutline}
            style={{ fontSize: 24, color: "#fff", cursor: "pointer" }}
            onClick={() => history.goBack()}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isMobile ? 10 : 20,
            }}
          >
            {!isMobile && (
              <div style={{ display: "flex", gap: 20 }}>
                <span style={menu} onClick={() => history.push("/admin")}>
                  จัดการกิจกรรม
                </span>

                <span
                  style={menuActive}
                  onClick={() => history.push("/admin/students-manager")}
                >
                  จัดการนักศึกษา
                </span>
              </div>
            )}

            <button onClick={handleLogout} style={logoutBtn}>
              ออกจากระบบ
            </button>
          </div>
        </div>

        {/* BODY */}
        <div
          style={{
            maxWidth: isMobile ? "100%" : 900,
            margin: "0 auto",
            padding: isMobile ? 16 : 20,
          }}
        >
          {/* PROFILE */}
          <div style={{ textAlign: "center", marginTop: 10 }}>
            <div
              style={{
                width: 90,
                height: 90,
                borderRadius: "50%",
                background: "#fff",
                margin: "0 auto",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 6px 14px rgba(0,0,0,0.15)",
              }}
            >
              <IonIcon
                icon={personCircleOutline}
                style={{ fontSize: 42, color: PRIMARY }}
              />
            </div>

            <h2 style={{ color: PRIMARY, marginTop: 10 }}>{student.name}</h2>
            <div style={{ color: "#777" }}>{student.studentId}</div>
            <div style={{ color: PRIMARY }}>{student.faculty}</div>
          </div>

          {/* TOTAL HOURS */}
          <div style={{ textAlign: "center", marginTop: 20 }}>
            <div
              style={{
                display: "inline-block",
                background: "#fff",
                padding: "18px 26px",
                borderRadius: 20,
                boxShadow: "0 6px 12px rgba(0,0,0,0.12)",
              }}
            >
              <div style={{ color: "gray" }}>กิจกรรมที่เสร็จสสิ้น</div>
              <div style={{ color: PRIMARY, fontWeight: 600 }}>ชั่วโมงรวม</div>
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: PRIMARY,
                }}
              >
                {totalHours}
              </div>
              <div style={{ color: PRIMARY }}>ชั่วโมง</div>
            </div>
          </div>

          {/* HISTORY */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: "40px 40px 0 0",
              padding: 22,
              marginTop: 30,
              minHeight: "60vh",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <h3
              style={{
                color: PRIMARY,
                margin: "0px 0px 10px 10px",
                fontWeight: 700,
              }}
            >
              ประวัติกิจกรรม
            </h3>

            {/* TABS */}
            {isMobile ? (
              /* ===== MOBILE (แบบภาพที่ 2) ===== */
              <div style={{ marginBottom: 12 }}>
                <select
                  value={tab}
                  onChange={(e) => setTab(e.target.value as any)}
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    borderRadius: 20,
                    background: "#ffffff",
                    border: "1px solid #ddd",
                    color: PRIMARY,
                    fontWeight: 600,
                    fontSize: 15,
                  }}
                >
                  <option value="future">กำลังจะจัด</option>
                  <option value="current">กำลังดำเนินการ</option>
                  <option value="past">เสร็จสิ้น</option>
                </select>
              </div>
            ) : (
              /* ===== DESKTOP (แบบภาพที่ 1) ===== */
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  background: "#fff",
                  borderRadius: 30,
                  padding: 6,
                  width: "100%",
                }}
              >
                {[
                  { key: "future", label: "กำลังจะจัด" },
                  { key: "current", label: "กำลังดำเนินการ" },
                  { key: "past", label: "เสร็จสิ้น" },
                ].map((t: any) => (
                  <div
                    key={t.key}
                    onClick={() => setTab(t.key)}
                    style={{
                      flex: 1,
                      textAlign: "center",
                      padding: "10px 14px",
                      borderRadius: 20,
                      fontWeight: 600,
                      cursor: "pointer",
                      background: tab === t.key ? PRIMARY : "transparent",
                      color: tab === t.key ? "#fff" : PRIMARY,
                    }}
                  >
                    {t.label}
                  </div>
                ))}
              </div>
            )}

            {/* ACTIVITY LIST */}
            <div style={{ marginTop: 10 }}>
              {currentList.length === 0 ? (
                <div style={{ color: "#777", marginTop: 10 }}>ไม่มีข้อมูล</div>
              ) : (
                currentList.map((a: any) => (
                  <ActivityCard
                    key={a.id}
                    a={a}
                    openEdit={openEdit}
                    isMobile={isMobile}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        {/* MODAL */}
        <IonModal
          isOpen={showModal}
          onDidDismiss={() => setShowModal(false)}
          style={{
            "--width": isMobile ? "92%" : "460px",
            "--height": isMobile ? "auto" : "360px",
            "--border-radius": "26px",
          }}
        >
          <div
            style={{
              padding: isMobile ? 22 : 30,
              textAlign: "center",
              position: "relative",
            }}
          >
            <IonIcon
              icon={closeOutline}
              style={{
                position: "absolute",
                top: 20,
                right: 20,
                fontSize: 24,
                cursor: "pointer",
                color: "#555",
              }}
              onClick={() => setShowModal(false)}
            />

            <h2
              style={{
                color: PRIMARY,
                fontWeight: 700,
                marginBottom: 10,
              }}
            >
              {selected?.name}
            </h2>

            <div style={{ color: "#777", fontSize: 14 }}>{selected?.date}</div>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 30,
                marginTop: 30,
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <div style={{ color: "#777", marginBottom: 6 }}>ปัจจุบัน</div>

                <div
                  style={{
                    background: "#f1d9d3",
                    padding: "18px 20px",
                    borderRadius: 16,
                    minWidth: 90,
                    fontSize: 22,
                    fontWeight: 700,
                    textAlign: "center",
                  }}
                >
                  {selected?.hours}
                </div>

                <div
                  style={{
                    fontSize: 12,
                    color: "#888",
                    marginTop: 4,
                  }}
                >
                  ชั่วโมง
                </div>
              </div>

              <div style={{ fontSize: 26, color: "#999" }}>→</div>

              <div>
                <div style={{ color: "#777", marginBottom: 6 }}>แก้ไข</div>

                <input
                  type="number"
                  value={editHours}
                  onChange={(e) => setEditHours(e.target.value)}
                  style={{
                    background: "#f1d9d3",
                    padding: "18px",
                    borderRadius: 16,
                    border: "none",
                    width: 90,
                    textAlign: "center",
                    fontSize: 22,
                    fontWeight: 700,
                  }}
                />

                <div
                  style={{
                    fontSize: 12,
                    color: "#888",
                    marginTop: 4,
                  }}
                >
                  ชั่วโมง
                </div>
              </div>
            </div>

            <IonButton
              style={{
                marginTop: 40,
                "--background": PRIMARY,
                "--border-radius": "12px",
                width: 160,
                height: 44,
                fontWeight: 600,
                fontSize: 15,
              }}
              onClick={saveEdit}
            >
              เสร็จสิ้น
            </IonButton>
          </div>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

const menu = {
  color: "rgba(255,255,255,0.85)",
  fontSize: 14,
  cursor: "pointer",
  fontWeight: 500,
};

const menuActive = {
  color: "#fff",
  fontSize: 14,
  fontWeight: 700,
  borderBottom: "2px solid #fff",
  paddingBottom: 2,
  cursor: "pointer",
};

const logoutBtn = {
  background: "rgba(255,255,255,0.15)",
  border: "1px solid rgba(255,255,255,0.3)",
  color: "#fff",
  padding: "6px 14px",
  borderRadius: 8,
  fontSize: 12,
  fontWeight: 600,
  cursor: "pointer",
};
const ActivityCard = ({ a, openEdit, isMobile }: any) => {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        flexWrap: "nowrap",
        width: "100%",
        alignItems: "stretch", // ✅ แก้ตรงนี้
        background: "#fff",
        borderRadius: 18,
        marginTop: 12,
        overflow: "hidden",
        boxShadow: "0 4px 10px rgba(0,0,0,0.12)",
      }}
    >
      <div
        style={{
          padding: 16,
          flex: 1,
          minWidth: 0,
        }}
      >
        <div style={{ color: PRIMARY, fontWeight: 600 }}>{a.name}</div>
        <div style={{ fontSize: 13, color: "#777" }}>{a.date}</div>
        <div style={{ fontSize: 13, color: "#777" }}>{a.place}</div>
      </div>

      <div
        style={{
          background: PRIMARY,
          color: "#fff",
          width: isMobile ? "70px" : "100px",
          minWidth: isMobile ? "70px" : "100px",
          alignSelf: "stretch", // ✅ ทำให้สูงเต็ม
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 700,
          position: "relative",
        }}
      >
        <div style={{ fontSize: isMobile ? 22 : 26 }}>{a.hours}</div>
        <div style={{ fontSize: 12 }}>ชั่วโมง</div>

        <IonIcon
          icon={createOutline}
          style={{
            position: "absolute",
            top: 6,
            right: 6,
            background: "#fff",
            borderRadius: "50%",
            padding: 4,
            fontSize: 16,
            color: PRIMARY,
            cursor: "pointer",
          }}
          onClick={() => openEdit(a)}
        />
      </div>
    </div>
  );
};

export default AdminStudentDetail;
