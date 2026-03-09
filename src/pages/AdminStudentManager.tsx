import { IonPage, IonContent } from "@ionic/react";
import { useHistory } from "react-router-dom";
import { useState, useEffect } from "react";

import { signOut } from "firebase/auth";
import { auth, db } from "../services/firebase";

import { IonIcon } from "@ionic/react";
import { personCircleOutline } from "ionicons/icons";

import { useIonViewWillEnter } from "@ionic/react";

import { collection, getDocs } from "firebase/firestore";

import { filterOutline } from "ionicons/icons";
import { searchOutline } from "ionicons/icons";

const PRIMARY = "#A73B24";

interface Student {
  uid: string;
  name: string;
  studentId: string;
  faculty: string;
  hours: number;
  startDate?: string;
  endDate?: string;
}

const getScreen = () => window.innerWidth <= 768;

const AdminStudentManager: React.FC = () => {
  const history = useHistory();

  const [students, setStudents] = useState<Student[]>([]);
  const [filtered, setFiltered] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useIonViewWillEnter(() => {
    loadStudents();
  });
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name");

  const [minHours, setMinHours] = useState("");
  const [maxHours, setMaxHours] = useState("");

  const [isMobile, setIsMobile] = useState(getScreen());
  const [showFilter, setShowFilter] = useState(false);

  useEffect(() => {
    loadStudents();

    const onResize = () => setIsMobile(getScreen());
    window.addEventListener("resize", onResize);

    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    applyFilter();
  }, [students, search, sort, minHours, maxHours]);

  const loadStudents = async () => {
    try {
      const regSnap = await getDocs(collection(db, "registrations"));
      const actSnap = await getDocs(collection(db, "activities"));

      const activities: any = {};

      actSnap.forEach((doc) => {
        activities[doc.id] = doc.data();
      });

      const map: any = {};
      const today = new Date();

      regSnap.forEach((doc) => {
        const r: any = doc.data();

        if (!r.userId) return;

        const activity = activities[r.activityId || ""];
        if (!activity) return;

        // สร้าง student ก่อนเสมอ
        if (!map[r.userId]) {
          map[r.userId] = {
            uid: r.userId,
            name: r.userName || "",
            studentId: r.userEmail || "",
            faculty: r.userId,
            hours: 0,
          };
        }

        // นับชั่วโมงเฉพาะกิจกรรมที่ status = success
        if (r.status === "success") {
          map[r.userId].hours += Number(r.hours ?? activity.hours ?? 0);
        }
      });

      const list: Student[] = Object.values(map);

      setStudents(list);
      setFiltered(list);
    } catch (err) {
      console.log(err);
    }

    setLoading(false);
  };

  const applyFilter = () => {
    let data = [...students];

    if (search) {
      data = data.filter(
        (s) =>
          s.name.toLowerCase().includes(search.toLowerCase()) ||
          s.studentId.includes(search),
      );
    }

    if (minHours !== "") {
      data = data.filter((s) => s.hours >= Number(minHours));
    }

    if (maxHours !== "") {
      data = data.filter((s) => s.hours <= Number(maxHours));
    }

    switch (sort) {
      case "name":
        data.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "studentId":
        data.sort((a, b) => a.studentId.localeCompare(b.studentId));
        break;

      case "hours":
        data.sort((a, b) => b.hours - a.hours);
        break;
    }

    setFiltered(data);
  };

  const handleLogout = async () => {
    await signOut(auth);
    history.push("/login");
  };

  if (loading) {
    return <div style={{ padding: 40 }}>Loading...</div>;
  }

  return (
    <IonPage>
      <IonContent
        style={{
          "--background": "#f6efec",
          position: "relative",
        }}
      >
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
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img src="/assets/logo.png" style={{ height: 34 }} />

            {!isMobile && (
              <span
                style={{
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 18,
                }}
              >
                KKU Volunteer
              </span>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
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

        {/* MAIN */}
        <div
          style={{
            maxWidth: isMobile ? "100%" : 1200,
            width: "100%",
            margin: "auto",
            padding: isMobile ? 16 : 20,
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            gap: 24,
          }}
        >
          {/* LEFT LIST */}
          <div style={{ flex: "1 1 600px" }}>
            {/* SEARCH */}
            <div
              style={{
                background: "#fff",
                borderRadius: 20,
                padding: "10px 14px",
                border: "2px solid #ddd",
                marginBottom: 20,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <IonIcon
                icon={searchOutline}
                style={{
                  fontSize: 20,
                  color: "#888",
                }}
              />

              <input
                placeholder="ค้นหารายชื่อหรือรหัสนักศึกษา"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  fontSize: 16,
                  background: "transparent",
                }}
              />
            </div>

            {isMobile && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  marginBottom: 14,
                }}
              >
                <button
                  onClick={() => setShowFilter(true)}
                  style={filterButton}
                >
                  <IonIcon icon={filterOutline} />
                  ตัวกรอง
                </button>
              </div>
            )}

            {/* LIST */}
            <div
              style={{
                // background: "#fff",
                padding: 20,
                borderRadius: 24,
                // boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
              }}
            >
              <div
                style={{
                  textAlign: "right",
                  marginBottom: 12,
                  color: "#777",
                }}
              >
                ทั้งหมด {filtered.length} รายชื่อ
              </div>

              {filtered.map((s) => (
                <div
                  key={s.uid}
                  onClick={() => history.push(`/admin/students/${s.uid}`)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    background: "#fff", // เปลี่ยนเป็นสีขาว
                    border: "2px solid #cfb6b0", // เพิ่มขอบ
                    padding: 16,
                    borderRadius: 18,
                    marginBottom: 14,
                    cursor: "pointer",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 16,
                      background: PRIMARY,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <IonIcon
                      icon={personCircleOutline}
                      style={{ fontSize: 42, color: "white" }}
                    />
                  </div>

                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {s.name}
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        color: "#666",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {s.studentId}
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        color: "#777",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {s.faculty}
                    </div>
                  </div>

                  <div
                    style={{
                      background: "#fff",
                      padding: "6px 14px",
                      borderRadius: 20,
                      color: PRIMARY,
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {s.hours} ชม.
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* FILTER DESKTOP */}
          {!isMobile && (
            <div style={{ flex: "1 1 300px", maxWidth: 360 }}>
              <div
                style={{
                  background: "#fff",
                  padding: 22,
                  borderRadius: 22,
                  boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
                }}
              >
                <h3>จำนวนชั่วโมงสะสม</h3>

                <div style={{ display: "flex", gap: 10 }}>
                  <input
                    placeholder="ต่ำสุด"
                    value={minHours}
                    onChange={(e) => setMinHours(e.target.value)}
                    style={input}
                  />

                  <input
                    placeholder="สูงสุด"
                    value={maxHours}
                    onChange={(e) => setMaxHours(e.target.value)}
                    style={input}
                  />
                </div>

                <h3 style={{ marginTop: 20 }}>เรียงข้อมูล</h3>

                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    style={sort === "name" ? btn : btnGray}
                    onClick={() => setSort("name")}
                  >
                    เรียงตามชื่อ
                  </button>

                  <button
                    style={sort === "hours" ? btn : btnGray}
                    onClick={() => setSort("hours")}
                  >
                    เรียงตามชั่วโมง
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {isMobile && showFilter && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.4)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 9999,
            }}
          >
            <div
              style={{
                width: "90%",
                maxWidth: 400,
                background: "#fff",
                padding: 20,
                borderRadius: 20,
              }}
            >
              <h3>ตัวกรอง</h3>

              <h3>จำนวนชั่วโมงสะสม</h3>

              <div style={{ display: "flex", gap: 10 }}>
                <input
                  placeholder="ต่ำสุด"
                  value={minHours}
                  onChange={(e) => setMinHours(e.target.value)}
                  style={input}
                />

                <input
                  placeholder="สูงสุด"
                  value={maxHours}
                  onChange={(e) => setMaxHours(e.target.value)}
                  style={input}
                />
              </div>

              <h3 style={{ marginTop: 20 }}>เรียงข้อมูล</h3>

              <div style={{ display: "flex", gap: 10 }}>
                <button
                  style={sort === "name" ? btn : btnGray}
                  onClick={() => setSort("name")}
                >
                  เรียงตามชื่อ
                </button>

                <button
                  style={sort === "hours" ? btn : btnGray}
                  onClick={() => setSort("hours")}
                >
                  เรียงตามชั่วโมง
                </button>
              </div>

              <button
                onClick={() => setShowFilter(false)}
                style={{
                  marginTop: 20,
                  width: "100%",
                  background: PRIMARY,
                  color: "#fff",
                  border: "none",
                  padding: 10,
                  borderRadius: 12,
                }}
              >
                ปิด
              </button>
            </div>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

const btn = {
  background: "#A73B24",
  color: "#fff",
  border: "none",
  padding: "8px 14px",
  borderRadius: 14,
  cursor: "pointer",
  fontWeight: 600,
};

const btnGray = {
  background: "#eee",
  border: "none",
  padding: "8px 14px",
  borderRadius: 14,
  cursor: "pointer",
};

const input = {
  width: "100%",
  padding: "8px",
  borderRadius: 12,
  border: "1px solid #ddd",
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

const filterButton = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  background: "#fff",
  color: "#A73B24",
  border: "2px solid #A73B24",
  padding: "8px 16px",
  margin: "0 10px px 0",
  borderRadius: 20,
  fontWeight: 600,
  fontSize: 14,
  cursor: "pointer",
};

export default AdminStudentManager;
 