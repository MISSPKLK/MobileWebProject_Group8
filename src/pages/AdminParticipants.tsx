import { useEffect, useState } from "react";
import {
    IonPage,
    IonContent,
    IonSpinner,
    IonButton
} from "@ionic/react";

import { useParams, useHistory } from "react-router-dom";

import {
    collection,
    getDocs,
    query,
    where,
    deleteDoc,
    doc,
    updateDoc
} from "firebase/firestore";

import { db } from "../services/firebase";
import { IonIcon } from "@ionic/react";
import { trashOutline, checkmarkCircleOutline } from "ionicons/icons";


const PRIMARY = "#A73B24";

interface Participant {
    id: string;
    userName: string;
    userEmail: string;
    activityId: string;
    registeredAt: any;
    status: string;
}

export default function AdminParticipants() {

    const { id } = useParams<{ id: string }>();
    const history = useHistory();

    const [loading, setLoading] = useState(true);
    const [participants, setParticipants] = useState<Participant[]>([]);

    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        window.addEventListener("resize", handleResize);

        return () => window.removeEventListener("resize", handleResize);
    }, []);


    useEffect(() => {
        fetchParticipants();
    }, [id]);

    const fetchParticipants = async () => {

        setLoading(true);

        const q = query(
            collection(db, "registrations"),
            where("activityId", "==", id)
        );

        const snapshot = await getDocs(q);

        const data = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Participant[];

        setParticipants(data);
        setLoading(false);
    };

    const deleteParticipant = async (pid: string) => {

        const confirm = window.confirm("ต้องการลบผู้ลงทะเบียนหรือไม่");

        if (!confirm) return;

        await deleteDoc(doc(db, "registrations", pid));

        fetchParticipants();
    };

    const checkIn = async (p: Participant) => {

        const newStatus =
            p.status === "approved" ? "pending" : "approved";

        await updateDoc(doc(db, "registrations", p.id), {
            status: newStatus
        });

        fetchParticipants();
    };

    if (loading)
        return (
            <IonPage>
                <IonContent style={center}>
                    <IonSpinner />
                </IonContent>
            </IonPage>
        );

    return (
        <IonPage>

            <IonContent style={{ "--background": "#f4f5f7" }}>

                <div style={container}>

                    {/* HEADER */}
                    <div style={header}>

                        <div style={leftHeader}>

                            <div style={backBtn} onClick={() => history.goBack()}>
                                ←
                            </div>

                            <div>
                                <h1 style={pageTitle}>ผู้ลงทะเบียน</h1>
                                <p style={subtitle}>
                                    Activity ID : {id}
                                </p>
                            </div>

                        </div>

                        <div style={badge}>
                            Admin
                        </div>

                    </div>

                    {/* STATS */}
                    <div style={statsCard}>

                        <div style={statBox}>
                            <div style={statNumber}>{participants.length}</div>
                            <div style={statLabel}>ผู้ลงทะเบียนทั้งหมด</div>
                        </div>

                        <div style={statBox}>
                            <div style={statNumber}>
                                {participants.filter(p => p.status === "approved").length}
                            </div>
                            <div style={statLabel}>เช็คชื่อแล้ว</div>
                        </div>

                    </div>

                    {/* LIST */}
                    <div style={card}>

                        {participants.length === 0 && (
                            <p style={emptyText}>
                                ยังไม่มีผู้ลงทะเบียน
                            </p>
                        )}

                        {participants.map((p) => (

                            <div key={p.id} style={participantRow(isMobile)}>

                                <div
                                    style={{
                                        ...avatar,
                                        alignSelf: isMobile ? "center" : "auto"
                                    }}
                                >
                                    {p.userName?.charAt(0)}
                                </div>

                                <div
                                    style={{
                                        flex: 1,
                                        textAlign: isMobile ? "center" : "left",
                                        width: isMobile ? "100%" : "auto"
                                    }}
                                >

                                    <div style={name}>
                                        {p.userName}
                                    </div>

                                    <div style={email}>
                                        {p.userEmail}
                                    </div>

                                    <div style={time}>
                                        ลงทะเบียน :
                                        {" "}
                                        {p.registeredAt?.toDate
                                            ? p.registeredAt.toDate().toLocaleString()
                                            : "-"}
                                    </div>

                                </div>

                                <div
                                    style={{
                                        ...status(p.status),
                                        alignSelf: isMobile ? "center" : "auto"
                                    }}
                                >
                                    {p.status || "pending"}
                                </div>

                                <div
                                    style={{
                                        ...actions(isMobile),
                                        justifyContent: isMobile ? "center" : "flex-start"
                                    }}
                                >

                                    <IonButton
                                        style={checkBtn(p.status)}
                                        onClick={() => checkIn(p)}
                                    >
                                        {p.status === "approved" ? "เช็คแล้ว" : "เช็คชื่อ"}
                                    </IonButton>

                                    <IonButton
                                        style={deleteBtn}
                                        onClick={() => deleteParticipant(p.id)}
                                    >
                                        <IonIcon icon={trashOutline} />
                                    </IonButton>

                                </div>

                            </div>

                        ))}

                    </div>

                </div>

            </IonContent>

        </IonPage>
    );
}

/* STYLE */
const actions = (mobile: boolean): React.CSSProperties => ({
    display: "flex",
    gap: 10,
    marginLeft: mobile ? 0 : 10,
    width: mobile ? "100%" : "auto"
});

const checkBtn = (status: string): React.CSSProperties => ({
    "--background": status === "approved" ? "#9ca3af" : "#22c55e",
    "--background-hover": status === "approved" ? "#6b7280" : "#16a34a",
    "--border-radius": "10px",
    height: 36,
    fontSize: 13,
    fontWeight: 600,
    padding: "0 14px",
    color: "#fff",
    "--box-shadow": "none"
} as any);

const deleteBtn: React.CSSProperties = {
    "--background": "#ef4444",
    "--background-hover": "#dc2626",
    "--border-radius": "10px",
    height: 36,
    fontSize: 13,
    fontWeight: 600,
    padding: "0 14px"
} as any;

const center: React.CSSProperties = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
};

const container: React.CSSProperties = {
    maxWidth: 800,
    margin: "40px auto",
    padding: "0 20px"
};

const header: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#fff",
    padding: "20px 24px",
    borderRadius: 16,
    marginBottom: 24,
    boxShadow: "0 4px 14px rgba(0,0,0,0.06)"
};

const leftHeader: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 16
};

const backBtn: React.CSSProperties = {
    width: 36,
    height: 36,
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    fontWeight: 700
};

const pageTitle: React.CSSProperties = {
    fontSize: 24,
    fontWeight: 700,
    margin: 0
};

const subtitle: React.CSSProperties = {
    fontSize: 13,
    color: "#6b7280"
};

const badge: React.CSSProperties = {
    background: "#f3f4f6",
    padding: "6px 12px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600
};

const statsCard: React.CSSProperties = {
    display: "flex",
    gap: 16,
    marginBottom: 24
};

const statBox: React.CSSProperties = {
    flex: 1,
    background: "#fff",
    padding: 20,
    borderRadius: 14,
    textAlign: "center",
    boxShadow: "0 4px 14px rgba(0,0,0,0.05)"
};

const statNumber: React.CSSProperties = {
    fontSize: 26,
    fontWeight: 700,
    color: PRIMARY
};

const statLabel: React.CSSProperties = {
    fontSize: 13,
    color: "#777"
};

const card: React.CSSProperties = {
    background: "#fff",
    borderRadius: 14,
    padding: 20,
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)"
};

const emptyText: React.CSSProperties = {
    textAlign: "center",
    color: "#999"
};

// จุดที่แก้ปัญหา Error ครับ เพิ่ม : React.CSSProperties เข้าไป
const participantRow = (mobile: boolean): React.CSSProperties => ({
    display: "flex",
    flexDirection: mobile ? "column" : "row",
    alignItems: mobile ? "flex-start" : "center",
    gap: 12,
    padding: "16px 0",
    borderBottom: "1px solid #eee"
});

const avatar: React.CSSProperties = {
    width: 44,
    height: 44,
    borderRadius: "50%",
    background: PRIMARY,
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700
};

const name: React.CSSProperties = {
    fontWeight: 600
};

const email: React.CSSProperties = {
    fontSize: 13,
    color: "#666"
};

const time: React.CSSProperties = {
    fontSize: 12,
    color: "#999"
};

const status = (s: string): React.CSSProperties => ({
    background:
        s === "approved"
            ? "#dcfce7"
            : s === "rejected"
                ? "#fee2e2"
                : "#fef9c3",
    color:
        s === "approved"
            ? "#166534"
            : s === "rejected"
                ? "#991b1b"
                : "#854d0e",
    padding: "6px 12px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600
});