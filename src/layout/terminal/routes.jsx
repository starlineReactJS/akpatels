import { useMediaQuery } from "react-responsive";
import { FEATURES, HAS_TERMINAL, ROUTE_PATH, TERMINAL_FEATURE } from "../../Config";
import { CoinRateService, LiveRateService } from "../../services/signalR/service";
import { lazy } from "react";
import { responsiveDevice } from "./Global";
import { AppstoreOutlined, DollarCircleOutlined, InfoCircleOutlined, LineChartOutlined, PlusOutlined, ShoppingCartOutlined } from "@ant-design/icons";
const ProfileInfor = lazy(() => import("./components/ProfileInfo"))
const SidebarSymbol = lazy(() => import("./components/SidebarSymbol"))
const Orders = lazy(() => import("./components/Orders"))
const Terminal = lazy(() => import("./pages/Terminal"))
const Coin = lazy(() => import("./pages/Coin"))
const MarketWatch = lazy(() => import("./pages/Market-Watch"))



export const useAppRoutes = () => {
    const { mdDevice } = responsiveDevice()
    // const mobileRout = [
    //     {
    //         id: 1,
    //         path: ROUTE_PATH.TERMINAL,
    //         isView: HAS_TERMINAL,
    //         isHeader: true,
    //         element: <LiveRateService><SidebarSymbol /></LiveRateService>,
    //         name: "Symbol",
    //         icon: <AppstoreOutlined />,
    //     },
    //     {
    //         id: 2,
    //         path: ROUTE_PATH.TERMINAL_ORDERS,
    //         isView: true,
    //         isHeader: true,
    //         element: <LiveRateService><Orders /></LiveRateService>,
    //         name: "Orders",
    //         icon: <ShoppingCartOutlined />,
    //     },
    //     {
    //         id: 3,
    //         path: ROUTE_PATH.TERMINAL_INFO,
    //         isView: true,
    //         isHeader: true,
    //         element: <LiveRateService><ProfileInfor /></LiveRateService>,
    //         name: "Info",
    //         icon: <InfoCircleOutlined />,
    //     },
    //     {
    //         id: 4,
    //         path: ROUTE_PATH.TERMINAL_INFO,
    //         isView: true,
    //         isHeader: true,
    //         element: <LiveRateService><ProfileInfor /></LiveRateService>,
    //         name: "Info",
    //         icon: <InfoCircleOutlined />,
    //     },
    // ]
    const routes = [
        // ...(mdDevice ? (mobileRout) : (
        //     [
        {
            id: 4,
            path: ROUTE_PATH.TERMINAL,
            isView: HAS_TERMINAL,
            isHeader: true,
            element: <LiveRateService>
                <Terminal />
            </LiveRateService>,
            name: "Dashboard"
        },
        //     ]
        // )),
        {
            id: 5,
            path: ROUTE_PATH.TERMINAL_MARKET_WATCH,
            isView: TERMINAL_FEATURE.HAS_MARKET_WATCH,
            isHeader: true,
            element: <LiveRateService> <MarketWatch /></LiveRateService>,
            name: "Market Watch",
            icon: <LineChartOutlined />,
        },
        {
            id: 6,
            path: ROUTE_PATH.TERMINAL_COIN,
            isView: TERMINAL_FEATURE.HAS_TERMINAL_COIN,
            isHeader: true,
            element: <CoinRateService> <Coin /></CoinRateService>,
            name: "Coin",
            icon: <DollarCircleOutlined />,
        },
        {
            id: 7,
            path: ROUTE_PATH.TERMINAL_ORDERS,
            isView: true,
            isHeader: true,
            element: <LiveRateService><Orders /></LiveRateService>,
            name: "Orders",
            icon: <ShoppingCartOutlined />,
        },

    ]
    return routes
}