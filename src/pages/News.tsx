import { useState, useEffect } from "react";
import { IonPage, IonContent, IonHeader, IonToolbar, IonButtons, IonBackButton, IonSpinner } from "@ionic/react";
import { collection, query, orderBy, getDocs } from "firebase/firestore";
import { db } from "../services/firebase";

const PRIMARY = "#A73B24";

interface NewsItem {
  id: string;
  title: string;
  content?: string;
  createdAt?: any;
  imageUrl?: string;
}

export default function News() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const q = query(collection(db, "news"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as NewsItem));
        setNews(data);
      } catch (err) {
        console.error("Error fetching news:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, []);

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar style={{ "--background": PRIMARY, "--color": "#fff" }}>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/dashboard" />
          </IonButtons>
          <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Sarabun', sans-serif", color: "#fff", paddingLeft: 8 }}>
            ข่าวสารประชาสัมพันธ์
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent style={{ "--background": "#FAF5F2", fontFamily: "'Sarabun', sans-serif" }}>
        <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        
        <div style={{ padding: "24px 16px", maxWidth: 800, margin: "0 auto" }}>
          
          <div style={{ textAlign: "center", marginBottom: 30 }}>
             <h1 style={{ fontSize: 28, fontWeight: 700, color: "#1a0a06", margin: 0 }}>ข่าวสารล่าสุด 📢</h1>
             <div style={{ width: 50, height: 4, background: PRIMARY, margin: "10px auto 0", borderRadius: 2 }} />
          </div>

          {loading ? (
            <div style={{ textAlign: "center", padding: 50 }}>
              <IonSpinner color="primary" />
            </div>
          ) : news.length === 0 ? (
            <div style={{ textAlign: "center", color: "#888", padding: 40, background: "#fff", borderRadius: 16 }}>
               ยังไม่มีข่าวสารในขณะนี้
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {news.map((item) => (
                <div key={item.id} style={{
                  background: "#fff", borderRadius: 16, overflow: "hidden", 
                  boxShadow: "0 4px 15px rgba(0,0,0,0.05)", border: "1px solid #f0ebe8"
                }}>
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.title} style={{ width: "100%", height: 200, objectFit: "cover" }} />
                  )}
                  <div style={{ padding: 20 }}>
                    <div style={{ fontSize: 12, color: PRIMARY, fontWeight: 600, marginBottom: 8 }}>
                      {item.createdAt?.toDate ? item.createdAt.toDate().toLocaleDateString('th-TH') : 'ล่าสุด'}
                    </div>
                    <h2 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 10px", color: "#333" }}>{item.title}</h2>
                    <p style={{ fontSize: 14, color: "#666", lineHeight: 1.6, margin: 0 }}>
                      {item.content || "ไม่มีรายละเอียดเพิ่มเติม"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </IonContent>
    </IonPage>
  );
}