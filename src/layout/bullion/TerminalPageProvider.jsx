import { notification } from "antd";
import { NotificationApi } from "../terminal/layout";
import ThemeConfigProvider from "../terminal/components/ThemeConfigProvider";
import TradeModal from "../terminal/modals/Trade";
import ActionPosition from "../terminal/modals/Action_Position";

const TerminalPageProvider = ({ children }) => {
  const [api, contextHolder] = notification.useNotification();

  return (
    <ThemeConfigProvider>
      <NotificationApi.Provider value={api}>
        {contextHolder}
        {children}
        <TradeModal />
        <ActionPosition />
      </NotificationApi.Provider>
    </ThemeConfigProvider>
  );
};

export default TerminalPageProvider;
