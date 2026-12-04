import { lazy } from "react";
import { FEATURES, HAS_TERMINAL, ROUTE_PATH } from "../../Config";
import { CoinRateService, LiveRateService, ReferenceRate } from "../../services/signalR/service";
import { useSelector } from "react-redux";
import TerminalPageProvider from "./TerminalPageProvider";
const TDS_TCS_Calculator = lazy(() => import("./pages/TDS_TCS_Calculator"))
const Orders = lazy(() => import("../terminal/components/Orders"))
const Terminal = lazy(() => import("../terminal/pages/Terminal"))
const Kyc = lazy(() => import("./pages/Kyc"))
const About_Us = lazy(() => import("./pages/About_Us"))
const Bank_Details = lazy(() => import("./pages/Bank_Details"))
const Calculator = lazy(() => import("./pages/Calculator"))
const Coin = lazy(() => import("./pages/Coin"))
const Contact_Us = lazy(() => import("./pages/Contact_Us"))
const Economic_Calendar = lazy(() => import("./pages/Economic_Calendar"))
const Jewellery = lazy(() => import("./pages/Jewellery"))
const Liverate = lazy(() => import("./pages/Liverate"))
const Otr = lazy(() => import("./pages/Otr"))
const Update = lazy(() => import("./pages/Update"))



export const useAppRoutes = () => {
    const categories = useSelector(state => state.user.categoryData);
    const isAuth = Boolean(
        localStorage.getItem("loginResponse") &&
        localStorage.getItem("token")
    );
    const routes = [

        {
            id: 1,
            path: ROUTE_PATH.LIVERATE,
            isView: isAuth ? HAS_TERMINAL : true,
            element: isAuth ? (
                <TerminalPageProvider>
                    <ReferenceRate>
                        <LiveRateService>
                            <Liverate />
                        </LiveRateService>
                    </ReferenceRate>
                </TerminalPageProvider>
            ) : (
                <LiveRateService>
                    <ReferenceRate>
                        <Liverate />
                    </ReferenceRate>
                </LiveRateService>
            ),
            hasHeader: true,
            name: "Liverate",
            openInNewTab: false,
            requiresTerminalAuth: (isAuth && HAS_TERMINAL) ? true : false,
        },

          {
            id: 15,
            path: ROUTE_PATH.BULLION_ORDERS,
            isView: HAS_TERMINAL,
            requiresTerminalAuth: true,
            element: (
                <TerminalPageProvider>
                    <LiveRateService><Orders /></LiveRateService>
                </TerminalPageProvider>
            ),
            hasHeader: true,
            name: "Orders",
            openInNewTab: false
        },
        
        {
            id: 8,
            path: ROUTE_PATH.COIN,
            isView: FEATURES.HAS_COIN,
            element: <CoinRateService><Coin /></CoinRateService>,
            hasHeader: true,
            name: "Coin",
            openInNewTab: false
        },
        {
            id: 3,
            path: ROUTE_PATH.UPDATE,
            isView: true,
            element: <Update />,
            hasHeader: true,
            name: "Update",
            openInNewTab: false
        },
        {
            id: 4,
            path: ROUTE_PATH.BANK,
            isView: true,
            element: <Bank_Details />,
            hasHeader: true,
            name: "Bank Details",
            openInNewTab: false
        },
        {
            id: 5,
            path: ROUTE_PATH.ECONEMIC_CALENDAR,
            isView: true,
            element: <Economic_Calendar />,
            hasHeader: true,
            name: "Calendar",
            openInNewTab: false
        },
        {
            id: 6,
            path: ROUTE_PATH.CONTACT_US,
            isView: true,
            element: <Contact_Us />,
            hasHeader: true,
            name: "Contact Us",
            openInNewTab: false
        },
        {
            id: 7,
            path: ROUTE_PATH.CALCULATOR,
            isView: FEATURES.HAS_CALCULATOR,
            element: <LiveRateService><Calculator /></LiveRateService>,
            hasHeader: true,
            name: "Calculator",
            openInNewTab: false
        },

        {
            id: 9,
            path: ROUTE_PATH.JEWELLERY,
            isView: FEATURES.HAS_JEWELLERY,
            element: <Jewellery />,
            hasHeader: true,
            name: "Jewellery",
            openInNewTab: false,
            children: FEATURES.HAS_JEWELLERY_WITH_CAT_SUB ? categories : [],
        },
        {
            id: 10,
            path: ROUTE_PATH.KYC,
            isView: FEATURES.HAS_KYC,
            element: <Kyc />,
            hasHeader: true,
            name: "KYC",
            openInNewTab: false
        },
        // {
        //     id: 11,
        //     path: ROUTE_PATH.OTR,
        //     isView: FEATURES.HAS_OTR,
        //     element: <Otr />,
        //     hasHeader: false,
        //     name: "",
        //     openInNewTab: false
        // },
        {
            id: 12,
            path: ROUTE_PATH.TDS_TCS_CALCULATOR,
            isView: FEATURES.HAS_TDS_TCS_CALCULATOR,
            element: <TDS_TCS_Calculator />,
            hasHeader: true,
            name: "Calculator",
            openInNewTab: false
        },
      
                {
            id: 2,
            path: ROUTE_PATH.ABOUT_US,
            isView: true,
            element: <About_Us />,
            hasHeader: true,
            name: "About Us",
            openInNewTab: false
        },
    ]
    return routes
}
