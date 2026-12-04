import { ConfigProvider, notification, theme, Layout as AntLayout } from 'antd';
import React, { createContext } from 'react'
import Header from '../components/Header';
import { BUY, fontFamily, responsiveDevice, SELL, THEME_COLOR, themeConfig } from '../Global';
import Terminal from '../pages/Terminal';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet } from 'react-router-dom';
import ChangePassword from '../modals/ChangePass';
import { setChangePasswordModal, setTradeModal } from '../../../store/slices/terminal';
import TradeModal from '../modals/Trade';
import ActionPosition from '../modals/Action_Position';
import { TERMINAL_FEATURE } from '../../../Config';
import { SignalRServices } from '../../../services/signalR/service';

export const NotificationApi = createContext()

const Layout = () => {
  const [api, ctx] = notification.useNotification();
  const isLight = useSelector(state => state.terminal.isLight);
  const changePasswordModal = useSelector(state => state.terminal?.changePasswordModal);
  const tradeModal = useSelector(state => state.terminal?.tradeModal);
  const selectedSymbol = useSelector(state => state.terminal?.selectedSymbol);
  const T = themeConfig();
  const dispatch= useDispatch()
  const {mdDevice} = responsiveDevice()

  
  return (
    <>
      <NotificationApi.Provider value={api}>
        <SignalRServices/>
          {ctx}
            {mdDevice && <Header />} 
          <AntLayout style={{  background: T.bgBase, fontFamily: "var(--t-font-family)" }}>
            {!mdDevice && <Header />} 
            <Outlet />
            <ChangePassword/>
            <TradeModal/>
            <ActionPosition/>
          </AntLayout>
      </NotificationApi.Provider>
      
    </>
  )
}

export default Layout