import { notification } from "antd"
import { Outlet } from "react-router-dom"
import Header from "../components/header"
import './style.css'
import Footer from "../components/footer"
import Notification from "../components/notification"
import { SignalRServices } from "../../../services/signalR/service"
import { NotificationApi } from "../../terminal/layout"
import ChangePassword from "../../terminal/modals/ChangePass"

const Layout = () => {
  const [api, contextHolder] = notification.useNotification()

  return (
    <NotificationApi.Provider value={api}>
      {contextHolder}
      <SignalRServices />
      <Notification />
      <Header />
      <Outlet />
      <Footer />
      <ChangePassword />
    </NotificationApi.Provider>
  )
}

export default Layout
