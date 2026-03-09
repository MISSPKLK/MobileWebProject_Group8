import { useEffect, useState } from "react";
import {
    IonPage,
    IonContent,
    IonInput,
    IonTextarea,
    IonButton,
    IonSpinner
} from "@ionic/react";
import { useParams, useHistory } from "react-router-dom";
import { getActivityById, updateActivity } from "../services/activityService";

const PRIMARY = "#A73B24";

export default function AdminEditActivity() {

    const { id } = useParams<{ id: string }>();
    const history = useHistory();

    const [loading, setLoading] = useState(true);

    const [activity, setActivity] = useState<any>({
        title: "",
        description: "",
        location: "",
        hours: "",
        maxParticipants: "",
        imageUrl: ""
    });

    useEffect(() => {
        loadActivity();
    }, []);

    const loadActivity = async () => {

        const data = await getActivityById(id);

        if (!data) return;

        setActivity({
            title: data.title,
            description: data.description,
            location: data.location,
            hours: data.hours,
            maxParticipants: data.maxParticipants,
            imageUrl: data.imageUrl
        });

        setLoading(false);
    };

    const handleSave = async () => {

        await updateActivity(id, activity);

        alert("แก้ไขสำเร็จ");

        history.push("/admin");
    };

    if (loading)
        return (
            <IonPage>
                <IonContent style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                    <IonSpinner />
                </IonContent>
            </IonPage>
        );

    return (
        <IonPage>

            <IonContent style={{ "--background": "#f3f1f0" }}>

                <div style={container}>

                    {/* HEADER */}
                    <div style={header}>

                        <div style={leftHeader}>

                            <div style={backBtn} onClick={() => history.goBack()}>
                                ←
                            </div>

                            <div>
                                <h1 style={pageTitle}>แก้ไขกิจกรรม</h1>
                                <p style={subtitle}>
                                    จัดการและแก้ไขรายละเอียดกิจกรรม
                                </p>
                            </div>

                        </div>

                        <div style={badge}>
                            Admin
                        </div>

                    </div>
                    {/* RIGHT SIDE */}
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>

                        <IonButton
                            style={{
                                "--background": "#ffffff",
                                "--background-hover": "#f7f7f7",
                                "--color": "#A73B24",
                                "--border-radius": "50px"
                            } as any}
                            onClick={() => history.push(`/admin/activities/${id}/participants`)}                        >
                            👥 ผู้ลงทะเบียน
                        </IonButton>

                    </div>
                    {/* SECTION 1 */}
                    <div style={card}>

                        <h3 style={sectionTitle}>1. ข้อมูลพื้นฐาน</h3>

                        <IonInput
                            label="ชื่อกิจกรรม"
                            labelPlacement="stacked"
                            placeholder="ระบุชื่อกิจกรรม..."
                            value={activity.title}
                            onIonChange={(e) =>
                                setActivity({ ...activity, title: e.detail.value })
                            }
                        />

                        <IonInput
                            label="URL รูปภาพ"
                            labelPlacement="stacked"
                            style={{ marginTop: 18 }}
                            placeholder="https://..."
                            value={activity.imageUrl}
                            onIonChange={(e) =>
                                setActivity({ ...activity, imageUrl: e.detail.value })
                            }
                        />

                        <IonTextarea
                            label="รายละเอียดกิจกรรม"
                            labelPlacement="stacked"
                            style={{ marginTop: 18 }}
                            placeholder="อธิบายรายละเอียด..."
                            value={activity.description}
                            onIonChange={(e) =>
                                setActivity({ ...activity, description: e.detail.value })
                            }
                        />

                    </div>

                    {/* SECTION 2 */}
                    <div style={card}>

                        <h3 style={sectionTitle}>2. สถานที่และเวลา</h3>

                        <IonInput
                            label="สถานที่จัดกิจกรรม"
                            labelPlacement="stacked"
                            placeholder="เช่น อาคารวิศวะ หรือ Zoom"
                            value={activity.location}
                            onIonChange={(e) =>
                                setActivity({ ...activity, location: e.detail.value })
                            }
                        />

                        <div style={row}>

                            <IonInput
                                type="number"
                                label="ชั่วโมงกิจกรรม"
                                labelPlacement="stacked"
                                value={activity.hours}
                                onIonChange={(e) =>
                                    setActivity({ ...activity, hours: e.detail.value })
                                }
                            />

                            <IonInput
                                type="number"
                                label="จำนวนผู้เข้าร่วม"
                                labelPlacement="stacked"
                                value={activity.maxParticipants}
                                onIonChange={(e) =>
                                    setActivity({ ...activity, maxParticipants: e.detail.value })
                                }
                            />

                        </div>

                    </div>

                    {/* PREVIEW IMAGE */}
                    <div style={previewCard}>

                        <h3 style={sectionTitle}>Preview</h3>

                        <img
                            src={activity.imageUrl || "/assets/default.jpg"}
                            style={previewImage}
                        />

                    </div>

                    <IonButton
                        expand="block"
                        style={{
                            marginTop: 30,
                            "--background": PRIMARY,
                            "--border-radius": "14px",
                            height: 54,
                            fontSize: 16,
                            fontWeight: 600,
                            letterSpacing: "0.3px",
                            boxShadow: "0 6px 16px rgba(167,59,36,0.35)"
                        }}
                        onClick={handleSave}
                    >
                        บันทึกการแก้ไข
                    </IonButton>



                </div>

            </IonContent>

        </IonPage>
    );
}

const participantBtn: React.CSSProperties = {
    "--background": "#ffffff",
    "--background-hover": "#f7f7f7",
    "--color": "#A73B24",
    "--border-radius": "50px",
    height: 36,
    padding: "0 16px",
    fontSize: 13,
    fontWeight: 600,
    border: "1px solid #eee",
    boxShadow: "0 3px 8px rgba(0,0,0,0.08)"
} as any;

const header = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#fff",
    padding: "20px 24px",
    borderRadius: 16,
    marginBottom: 28,
    boxShadow: "0 4px 14px rgba(0,0,0,0.06)"
};

const leftHeader = {
    display: "flex",
    alignItems: "center",
    gap: 16
};

const backBtn = {
    width: 36,
    height: 36,
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    fontSize: 16,
    fontWeight: 600,
    background: "#fafafa"
};

const pageTitle = {
    fontSize: 24,
    fontWeight: 700,
    margin: 0,
    color: "#1f2937"
};

const subtitle = {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2
};

const badge = {
    background: "#f3f4f6",
    color: "#6b7280",
    padding: "6px 12px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600
};

const container = {
    maxWidth: 720,
    margin: "40px auto",
    padding: "0 20px"
};

const card = {
    background: "#fff",
    borderRadius: 14,
    padding: 24,
    marginBottom: 24,
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)"
};

const previewCard = {
    background: "#fff",
    borderRadius: 14,
    padding: 24,
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)"
};

const sectionTitle = {
    fontSize: 18,
    fontWeight: 700,
    color: "#A73B24",
    marginBottom: 18
};

const row = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16,
    marginTop: 18
};

const previewImage = {
    width: "100%",
    height: 220,
    objectFit: "cover" as const,
    borderRadius: 10
};