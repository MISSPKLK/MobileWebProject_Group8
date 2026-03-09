import {
    IonPage,
    IonHeader,
    IonContent,
    IonAvatar,
    IonButton
} from "@ionic/react";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../services/firebase";
import { useHistory } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";

const PRIMARY = "#A73B24";
const cardStyle = {
  background:"#e9e9e9",
  padding:"14px 18px",
  borderRadius:"12px",
  border:"1px solid #ccc",
  textAlign:"left" as const
};

const labelStyle = {
  color:"#777",
  fontSize:"13px",
  display:"block",
  marginBottom:"4px"
};

const Profile: React.FC = () => {

    const history = useHistory();

    const [user, setUser] = useState<any>(null);
    const [student, setStudent] = useState<any>(null);

    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {

        const unsub = onAuthStateChanged(auth, async (u) => {

            setUser(u);

            if (u) {

                const ref = doc(db, "users", u.uid);
                const snap = await getDoc(ref);

                if (snap.exists()) {
                    setStudent(snap.data());
                }

            }

        });

        const resize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        window.addEventListener("resize", resize);

        return () => {
            unsub();
            window.removeEventListener("resize", resize);
        };

    }, []);


    const handleLogout = async () => {
        await auth.signOut();
        history.replace("/login");
    };


    return (
        <IonPage>

            <IonHeader className="ion-no-border">

                <div style={{
                    background: PRIMARY,
                    height: 60,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 28px"
                }}>

                    <div
                        style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
                        onClick={() => history.push("/dashboard")}
                    >

                        <img src="/assets/logo.png" alt="Logo" style={{ height: 34 }} />

                        {!isMobile && (
                            <span style={{ color: "#fff", fontWeight: 700, fontSize: 18 }}>
                                KKU Volunteer
                            </span>
                        )}

                    </div>

                    {user && (
                        <button
                            onClick={handleLogout}
                            style={{
                                background: "rgba(255,255,255,0.15)",
                                border: "1px solid rgba(255,255,255,0.3)",
                                color: "#fff",
                                padding: "6px 12px",
                                borderRadius: "8px",
                                fontSize: "12px",
                                fontWeight: 600,
                                cursor: "pointer"
                            }}
                        >
                            ออกจากระบบ
                        </button>
                    )}

                </div>

            </IonHeader>


            <IonContent>

                <div style={{
                    maxWidth: 500,
                    margin: "auto",
                    padding: 30,
                    textAlign: "center"
                }}>

                    <IonAvatar style={{
                        width: 120,
                        height: 120,
                        margin: "auto",
                        marginBottom: 20
                    }}>
                        <img src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png" />
                    </IonAvatar>


                    <h2>
                        {user?.displayName || "นักศึกษา"}
                    </h2>

                    <p style={{ color: "#666" }}>
                        {user?.email}
                    </p>


                    {/* ข้อมูลนักศึกษา */}

                    <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 16 }}>

                        <div style={cardStyle}>
                            <small style={labelStyle}>ชื่อ - สกุล</small>
                            <div>{user?.displayName || "-"}</div>
                        </div>

                        <div style={cardStyle}>
                            <small style={labelStyle}>รหัสนักศึกษา</small>
                            <div>{student?.studentId}</div>
                        </div>

                        <div style={cardStyle}>
                            <small style={labelStyle}>Email</small>
                            <div>{user?.email}</div>
                        </div>

                        <div style={cardStyle}>
                            <small style={labelStyle}>คณะ</small>
                            <div>{student?.faculty}</div>
                        </div>

                        <div style={cardStyle}>
                            <small style={labelStyle}>ปีการศึกษา</small>
                            <div>{student?.year}</div>
                        </div>

                    </div>


                    <IonButton
                        expand="block"
                        color="danger"
                        style={{ marginTop: 30 }}
                        onClick={handleLogout}
                    >
                        ออกจากระบบ
                    </IonButton>

                </div>

            </IonContent>

        </IonPage>
    );
};

export default Profile;