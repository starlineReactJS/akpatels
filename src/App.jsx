import { ToastContainer } from "react-toastify"
import { BrowserRouter, Routes, Route } from "react-router-dom";
// import Terminal_App from "./layout/terminal/App";
import Bullion_App from "./layout/bullion/App";
import './App.css'
import Connection from "./services/signalR/connection";
import NetworkChecker from "./components/NetWorkChecker";
import { AuthProvider } from "./layout/terminal/components/UseAuth";

const App = () => {


  return (
    <>
      <NetworkChecker />
      <ToastContainer position="top-right" />
      <Connection>
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/*" element={<Bullion_App />} />
              {/* <Route path="/terminal/*" element={<Terminal_App />} /> */}
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </Connection>
    </>
  )
}

export default App