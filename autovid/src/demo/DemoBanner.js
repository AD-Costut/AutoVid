import { useLocation } from "react-router-dom";
import { isDemo } from "./demo";
import "./DemoBanner.css";

const DemoBanner = () => {
  const { pathname } = useLocation();
  if (!isDemo) return null;

  if (pathname === "/login") {
    return (
      <div className="demo-banner" role="status">
        <b>Online demo.</b> Log in with any email and password, for example{" "}
        <code>demo@autovid.com</code> and <code>demo</code>.
      </div>
    );
  }

  if (pathname === "/promt-to-video") {
    return (
      <div className="demo-banner corner" role="status">
        <b>The APIs are no longer connected.</b> You can look around, but videos
        can't be generated.
      </div>
    );
  }

  return null;
};

export default DemoBanner;
