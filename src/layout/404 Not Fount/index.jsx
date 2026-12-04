import { Link, useLocation, useNavigate } from "react-router-dom";
import "./style.css";
import { HAS_TERMINAL, ROUTE_PATH } from "../../Config";

const NotFound = () => {
  const navigate = useNavigate();

    const location = useLocation();
    const hasTerminal = location.pathname.includes("/terminal");

  return (
    <div className="notfound-wrapper">
      <div className="notfound-box">

        <h1 className="notfound-code">404</h1>

        <h2 className="notfound-title">Oops! Page Not Found</h2>

        <p className="notfound-text">The page you’re looking for doesn’t exist</p>

        <div className="notfound-buttons">
          <Link to={hasTerminal ? ROUTE_PATH.TERMINAL : ROUTE_PATH.LIVERATE} className="primary-btn">Go to Home</Link>

          <button className="secondary-btn" onClick={() => navigate(HAS_TERMINAL ? -1 : "/")}>Go Back</button>
        </div>

      </div>
    </div>
  );
};

export default NotFound;
