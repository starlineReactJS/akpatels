import "./style.css";
import logo from '../../assets/images/logo.png'
import { Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";
const Loader = () => {
    
  return (
    <>
    <div className="loader-page">
      <div className="loader-center">
        <img src={logo} alt="Loading" className="loader-logo" />
        <h4 className="loader-text">Loading...</h4>
      </div>
    </div>
    </>
  )
}

export default Loader



const antIcon = <LoadingOutlined style={{ fontSize: 48,color:"#b67b25" }} spin />;


export const PageSpinner = () => {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
      <div className="text-center">
       <Spin indicator={antIcon} />
        <p style={{ marginTop: 12, fontSize: 14, color: "#555" }}>
        <strong>Loading...</strong>
      </p>
      </div>
    </div>
  );
};
