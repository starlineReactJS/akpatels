import { inflate, ungzip } from "pako";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { API_URL, localStorageKey, ROUTE_PATH, USE_SIGNAL_R } from "../Config";


export const usePreviousRate = (rate = [], key) => {
    const ref = useRef(null);

    useEffect(() => {
        if (rate?.length) {
            ref.current = rate;
        }
    }, [rate]);

    if (!ref.current || !key) return null;

    const mapped = ref.current.reduce((acc, curr) => {
        acc[curr[key]] = curr;
        return acc;
    }, {});

    return mapped;
};

export const convertToObject = (data = [], key) => {

    if (!data.length) return {};
    const mapped = data.reduce((acc, curr) => {
        acc[curr[key]] = curr;
        return acc;
    }, {});

    return mapped;
};

export const DecryptData = (d) => {
    if(USE_SIGNAL_R){
    const compressed = Uint8Array.from(atob(d), (c) => c.charCodeAt(0));
    return JSON.parse(ungzip(compressed, { to: "string" }));
    }else{
        return JSON.parse(inflate(d, { to: "string" }));
    }
};

export const logOut = (msg, type = "error") => {

    const toastType = toast[type] ? type : "error";

    if(msg) toast[toastType](msg || "Log out successfully");

    localStorage.removeItem("loginResponse");
    localStorage.removeItem("token");
    localStorage.removeItem("isLightTheme")
    setTimeout(() => {
        window.location.href = ROUTE_PATH.TERMINAL_LOGIN;
    }, 700);
};

export const getBgClass = (current, previous) => {
    if (current > previous) return "h";
    if (current < previous) return "l";

    return "e";

};

export const BASE_API_URL = () => {
  const pathname = window.location.pathname;
  const loginModalOpen = localStorage.getItem(localStorageKey.TERMINAL_LOGIN_MODAL_OPEN) === "true";
  const isAuthenticated = Boolean(localStorage.getItem("token") && localStorage.getItem("loginResponse"));
  const terminalPaths = [ROUTE_PATH.LIVERATE, ROUTE_PATH.BULLION_ORDERS];

  return loginModalOpen || (isAuthenticated && terminalPaths.includes(pathname))
    ? API_URL.TERMINAL
    : API_URL.BULLION;
};

export const useResponsive = (breakpoint = 991) => {
    const getMatches = () => window.innerWidth <= breakpoint;

    const [isMobile, setIsMobile] = useState(getMatches);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(getMatches());
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [breakpoint]);

    return isMobile;
};
