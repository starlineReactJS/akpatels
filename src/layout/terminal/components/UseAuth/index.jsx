import { createContext, useContext, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { setIsLight } from "../../../../store/slices/terminal";
import { ROUTE_PATH } from "../../../../Config";

const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [loginResponse, setLoginResponse] = useState(() => {
        const saved = localStorage.getItem("loginResponse");
        return saved ? JSON.parse(saved) : null;
    });
    const navigate = useNavigate()
    const dispatch = useDispatch()

    useEffect(() => {
        const syncToken = () => setToken(localStorage.getItem("token"));
        const syncLoginResponse = () => setLoginResponse(localStorage.getItem("loginResponse"));

        window.addEventListener("storage", syncToken);
        window.addEventListener("storage", syncLoginResponse);
        return () => {
            window.removeEventListener("storage", syncToken)
            window.removeEventListener("storage", syncLoginResponse)
        };
    }, []);

    useEffect(() => {
        const redirectToBullionWhenLoggedOut = () => {
            const path = window.location.pathname;
            const isTerminalPage = path === ROUTE_PATH.TERMINAL || path.startsWith(`${ROUTE_PATH.TERMINAL}/`);

            if (
                !localStorage.getItem("token") &&
                isTerminalPage &&
                path !== ROUTE_PATH.TERMINAL_LOGIN
            ) {
                navigate(ROUTE_PATH.LIVERATE, { replace: true });
            }
        };
        const handlePageShow = (event) => {
            if (event.persisted) {
                redirectToBullionWhenLoggedOut();
            }
        };

        window.addEventListener("popstate", redirectToBullionWhenLoggedOut);
        window.addEventListener("pageshow", handlePageShow);

        return () => {
            window.removeEventListener("popstate", redirectToBullionWhenLoggedOut);
            window.removeEventListener("pageshow", handlePageShow);
        };
    }, [navigate]);

    const logout = (msg, type = "success") => {
        localStorage.removeItem("token")
        localStorage.removeItem("loginResponse")
        setToken(null);
        setLoginResponse(null);
        toast[type](msg || "Logged out successfully.")
        document.documentElement.removeAttribute("data-theme");
        localStorage.removeItem("isLightTheme")
        dispatch(setIsLight(true))
        navigate(ROUTE_PATH.LIVERATE, { replace: true });
    }

    const value = {
        token,
        loginResponse,
        setToken,
        setLoginResponse,
        logout: logout
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);