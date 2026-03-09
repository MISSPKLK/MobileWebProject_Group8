import { useState, useEffect } from 'react';
import { Redirect, Route } from 'react-router-dom';
import {
  IonApp, IonIcon, IonLabel, IonRouterOutlet,
  IonTabBar, IonTabButton, IonTabs, setupIonicReact, IonSpinner
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { homeOutline, listOutline, statsChartOutline, personOutline, qrCodeOutline, peopleOutline } from 'ionicons/icons';

// Firebase
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './services/firebase';

// Pages - Student
import Dashboard from './pages/Dashboard';
import ActivityList from './pages/ActivityList';
import ActivityDetail from './pages/Activitydetail';
import MyActivities from './pages/MyActivities';
import Profile from './pages/Profile';
import News from './pages/News';
import Tab1 from './pages/Tab1';
import Tab3 from './pages/Tab3';

// Pages - Admin
import AdminHome from "./pages/AdminHome";
import AdminEditActivity from "./pages/AdminEditActivity";
import AdminParticipants from "./pages/AdminParticipants";
import AdminAddActivity from './pages/AdminAddActivity';
import AdminScan from './pages/AdminScan';
import AdminStudentManager from "./pages/AdminStudentManager";
import AdminStudentDetail from "./pages/AdminStudentDetail";

// Pages - Auth
import Login from './pages/Login';

/* CSS Imports */
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import './theme/variables.css';

setupIonicReact();

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
      setIsAdmin(user?.email === "admin@email.com"); // เช็คสิทธิ์ว่าเป็น Admin
    });
    return () => unsubscribe();
  }, []);

  if (isAuthenticated === null) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#faf6f4' }}>
        <IonSpinner name="crescent" color="primary" />
      </div>
    );
  }

  return (
    <IonApp>
      <IonReactRouter>
        
        {/* ยังไม่ได้ล็อกอิน โยนไปหน้า Login */}
        {!isAuthenticated && (
          <IonRouterOutlet>
            <Route exact path="/login" component={Login} />
            <Route exact path="/">
              <Redirect to="/login" />
            </Route>
          </IonRouterOutlet>
        )}

        {/* โซนของ ADMIN */}
        {isAuthenticated && isAdmin && (
          <IonTabs>
            <IonRouterOutlet>
              <Route exact path="/admin" component={AdminHome} />
              <Route exact path="/admin/edit-activity/:id" component={AdminEditActivity} />
              <Route exact path="/admin/activities/:id/participants" component={AdminParticipants} />
              <Route exact path="/admin/add-activity" component={AdminAddActivity} />
              <Route exact path="/admin/scan" component={AdminScan} />
              <Route exact path="/admin/students-manager" component={AdminStudentManager} />
              <Route exact path="/admin/students/:uid" component={AdminStudentDetail} />
              
              {/* ถ้าแอดมินพิมพ์ URL แปลกๆ ให้เด้งกลับหน้าแรกแอดมิน */}
              <Route>
                <Redirect to="/admin" />
              </Route>
            </IonRouterOutlet>

            <IonTabBar slot="bottom">
              <IonTabButton tab="admin" href="/admin">
                <IonIcon icon={homeOutline} />
                <IonLabel>กิจกรรม</IonLabel>
              </IonTabButton>
              <IonTabButton tab="admin-scan" href="/admin/scan">
                <IonIcon icon={qrCodeOutline} />
                <IonLabel>สแกน QR</IonLabel>
              </IonTabButton>
              <IonTabButton tab="admin-students" href="/admin/students-manager">
                <IonIcon icon={peopleOutline} />
                <IonLabel>นักศึกษา</IonLabel>
              </IonTabButton>
            </IonTabBar>
          </IonTabs>
        )}

        {/* โซนของ STUDENT (นักศึกษาทั่วไป) */}
        {isAuthenticated && !isAdmin && (
          <IonTabs>
            <IonRouterOutlet>
              <Route exact path="/dashboard" component={Dashboard} />
              <Route exact path="/activities" component={ActivityList} />
              <Route path="/activity/:id" component={ActivityDetail} />
              <Route path="/my-activities" component={MyActivities} />
              <Route exact path="/status" component={MyActivities} />
              <Route exact path="/history" component={Tab3} />
              <Route exact path="/certificates" component={Tab1} />
              <Route exact path="/profile" component={Profile} />
              <Route exact path="/news" component={News} />
              <Route path="/news/:id" component={News} />

              {/* ถ้านักศึกษาพิมพ์ URL แปลกๆ ให้เด้งกลับ Dashboard */}
              <Route>
                <Redirect to="/dashboard" />
              </Route>
            </IonRouterOutlet>

            <IonTabBar slot="bottom">
              <IonTabButton tab="dashboard" href="/dashboard">
                <IonIcon icon={homeOutline} />
                <IonLabel>หน้าแรก</IonLabel>
              </IonTabButton>
              <IonTabButton tab="activities" href="/activities">
                <IonIcon icon={listOutline} />
                <IonLabel>กิจกรรม</IonLabel>
              </IonTabButton>
              <IonTabButton tab="status" href="/status">
                <IonIcon icon={statsChartOutline} />
                <IonLabel>สถานะ</IonLabel>
              </IonTabButton>
              <IonTabButton tab="profile" href="/profile">
                <IonIcon icon={personOutline} />
                <IonLabel>โปรไฟล์</IonLabel>
              </IonTabButton>
            </IonTabBar>
          </IonTabs>
        )}

      </IonReactRouter>
    </IonApp>
  );
};

export default App;