import {
  IonHeader, IonToolbar, IonButtons,
  IonMenuButton, IonButton, IonIcon, IonSearchbar,
} from "@ionic/react";
import { personCircleOutline } from "ionicons/icons";

interface NavbarProps {
  showSearch?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ showSearch = false, searchValue = "", onSearchChange }) => {
  return (
    <IonHeader>
      <IonToolbar style={{ "--background": "#8B2E1A", "--color": "#fff" }}>
        <IonButtons slot="start">
          <IonMenuButton color="light" />
        </IonButtons>

        {showSearch ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "4px 0" }}>
            <IonSearchbar
              value={searchValue}
              onIonInput={(e) => onSearchChange?.(e.detail.value!)}
              placeholder="ค้นหา..."
              style={{
                maxWidth: 400,
                "--background": "#fff",
                "--border-radius": "20px",
                "--color": "#333",
              }}
            />
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", padding: "0 12px", gap: 8 }}>
            <img src="/assets/logo.png" alt="KKU Volunteer" style={{ height: 28 }}
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            <span style={{ color: "#fff", fontWeight: 700, fontSize: 16, letterSpacing: 1 }}>
              KKU VOLUNTEER
            </span>
          </div>
        )}

        <IonButtons slot="end">
          <IonButton routerLink="/profile" fill="clear">
            <IonIcon icon={personCircleOutline} style={{ fontSize: 28, color: "#fff" }} />
          </IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>
  );
};

export default Navbar;
