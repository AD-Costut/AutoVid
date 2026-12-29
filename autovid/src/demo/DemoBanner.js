import { useLocation } from "react-router-dom";
import { isDemo } from "./demo";
import "./DemoBanner.css";

const DemoBanner = () => {
  const { pathname } = useLocation();
  if (!isDemo) return null;

  const onLogin = pathname === "/login" || pathname === "/register";
  return (
    <div
      className={`demo-banner${pathname === "/promt-to-video" ? " corner" : ""}`}
      role="status"
    >
      <b>Demo:</b> the API is no longer connected.
      {onLogin && " Log in with any email and password to look around."}
    </div>
  );
};

export default DemoBanner;
