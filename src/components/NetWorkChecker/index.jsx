import { useEffect, useState } from "react";
import { THEME_COLOR, THEME_TEXT } from "../../layout/terminal/Global";

const NetworkChecker = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isOnline) {
    return (
      <div style={{ background: THEME_COLOR, color: THEME_TEXT, padding: "10px", textAlign: "center", zIndex: "999999", top: "0", width: "100%", position: "fixed" }}>
        ⚠️ No Internet Connection! Please check your network.
      </div>
    );
  }

  return null;
};

export default NetworkChecker;
