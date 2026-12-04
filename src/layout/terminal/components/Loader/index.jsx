import "./style.css";
import { Spin } from "antd";

export const PageSpinner = () => {
  return (
    <div className="spinner-cover"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        width: "100%",
        background: "#ffffff28",
      }}
    >
      <div className="text-center">
        <Spin size="medium" />
        
        <p
          style={{
            marginTop: 12,
            fontSize: 14,
            color: "#555",
            textAlign: "center",
          }}
        >
          <strong>Loading...</strong>
        </p>
      </div>
    </div>
  );
};