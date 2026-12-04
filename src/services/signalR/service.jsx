import { useContext, useEffect, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import { SignalRContaxt } from "./connection"
import { FEATURES, TERMINAL_FEATURE, HAS_TERMINAL, PROJECT_NAME, SIGNALR_EVENT_KEY, SOCKET_EVENT_KEY, USE_SIGNAL_R } from "../../Config"
import { setAccountDetails, setAlertDetails, setCityDetails, setContactDetails, setReferenceDetails } from "../../store/slices/userSlice"
import { convertToObject, DecryptData } from "../../utils/helper"
import { setMainProduct } from "../../store/slices/liveRate"
import { setCoinProduct } from "../../store/slices/coinRate"
import { setReferenceRate } from "../../store/slices/referenceRate"
import { handleForceLogout } from "../../components/ReUseComponent"
import { setGroupDetails } from "../../store/slices/terminal"
import { useLocation } from "react-router-dom"
import { useAuth } from "../../layout/terminal/components/UseAuth"

export const SignalRServices = ({ children }) => {
  const dispatch = useDispatch()
  const signalRStatus = useSelector((state) => state.user.signalRStatus)
  const signalR = useContext(SignalRContaxt)
  const { CLIENT_INVOKE, CONTACT_DETAILS, ALERT_DETAILS, ACCOUNT_DETAILS, ENDUSER_INVOKE, GROUP_DETAILS, REFERENCE_DETAILS, FORCE_LOGIN, CITY, TERMINAL_SINGLE_LOGIN } = SIGNALR_EVENT_KEY
  const { HAS_REFERENCE, HAS_FORCE_LOGIN, HAS_CITY } = FEATURES
  const { HAS_TERMINAL_SINGLE_LOGIN } = TERMINAL_FEATURE

  const { loginResponse, token, logout } = useAuth()
  const loginRes = loginResponse ?? JSON.parse(localStorage.getItem("loginResponse") ?? "null")
  const forceLoginRes = JSON.parse(localStorage.getItem("force_login") ?? "null")
  const { accountId, groupId } = loginRes ?? {};

  useEffect(() => {
    if (!signalRStatus) return;

    signalR.on(CONTACT_DETAILS, handleContactDetails)
    signalR.on(ALERT_DETAILS, handleAlertDetails)
    if (HAS_CITY) signalR.on(CITY, handleCityDetails)
    if (HAS_TERMINAL_SINGLE_LOGIN) signalR.on(TERMINAL_SINGLE_LOGIN, handleTerminalSingleLogin)

    if (HAS_FORCE_LOGIN) {
      signalR.on(FORCE_LOGIN, handleForceLogin)
    }


    if (HAS_REFERENCE) {
      signalR.on(REFERENCE_DETAILS, handleReferencetDetails)
    }

    // ========== TERMINAL SOCKET ON ==========
    if (HAS_TERMINAL && loginRes) {
      signalR.on(ACCOUNT_DETAILS, handleAccountDetails);
      signalR.on(GROUP_DETAILS, handleGroupDetails);

      if (USE_SIGNAL_R) {
        signalR.invoke(ENDUSER_INVOKE, accountId?.toString(), groupId?.toString()).catch((err) => console.log(`❌ ${ENDUSER_INVOKE} invoke error:`, err));
      }
    }

    if (USE_SIGNAL_R) {
      signalR.invoke(CLIENT_INVOKE, PROJECT_NAME).catch((err) => console.log("❌ invoke error:", err));
      if (HAS_TERMINAL_SINGLE_LOGIN) signalR.invoke(TERMINAL_SINGLE_LOGIN, PROJECT_NAME, loginRes?.loginId);
      if (HAS_FORCE_LOGIN && forceLoginRes?.mobile) {
        signalR.invoke(FORCE_LOGIN, PROJECT_NAME, forceLoginRes?.mobile).catch((err) => console.log("❌ invoke error:", err));
      }
    } else {
      signalR.on(SOCKET_EVENT_KEY.CONNECT, () => {
        signalR.emit(SOCKET_EVENT_KEY.EMIT_CLIENT, PROJECT_NAME)
      })
      if (HAS_TERMINAL && loginRes) {
        signalR.emit(SOCKET_EVENT_KEY.END_USER, accountId, groupId)
      }
    }


    return () => {
      signalR.off(CONTACT_DETAILS, handleContactDetails);
      signalR.off(ALERT_DETAILS, handleAlertDetails);

      if (HAS_REFERENCE) {
        signalR.off(REFERENCE_DETAILS, handleReferencetDetails);
      }

      // ========== TERMINAL SOCKET OFF ==========
      signalR.off(ACCOUNT_DETAILS, handleAccountDetails);
      signalR.off(GROUP_DETAILS, handleGroupDetails);

    }
  }, [signalRStatus, USE_SIGNAL_R, forceLoginRes?.mobile, loginRes?.accountId, loginRes?.groupId, loginRes?.mac])


  const handleContactDetails = (data) => {
    try {
      if (data) {
        const compress = DecryptData(data)
        // if (compress[0]?.isLogin === false && (window.location.pathname).includes("terminal")) {
        if (compress[0]?.isLogin === false && token) {
          logout("Account is inactive", "error");
          return null
        }
        dispatch(setContactDetails(compress[0] ?? {}))
      } else {
        dispatch(setContactDetails({}))
      }

    } catch (error) {
      console.log(`❌ error an ${CONTACT_DETAILS}`, error)
    }
  }
  const handleCityDetails = (data) => {
    try {
      if (data) {
        const compress = DecryptData(data)
        dispatch(setCityDetails(compress ?? []))
      } else {
        dispatch(setCityDetails([]))
      }

    } catch (error) {
      console.log(`❌ error an ${CITY}`, error)
    }
  }
  const handleAlertDetails = (data) => {
    try {
      if (data) {
        const compress = DecryptData(data)
        dispatch(setAlertDetails(compress ?? {}))
      } else {
        dispatch(setAlertDetails({}))
      }

    } catch (error) {
      console.log(`❌ error an ${ALERT_DETAILS}`, error)
    }
  }
  const handleReferencetDetails = (data) => {
    try {
      if (data) {
        const compress = DecryptData(data)
        dispatch(setReferenceDetails(compress ?? []))
      } else {
        dispatch(setReferenceDetails([]))
      }

    } catch (error) {
      console.log(`❌ error an ${REFERENCE_DETAILS}`, error)
    }
  }
  const handleForceLogin = (data) => {
    try {
      if (data === false) {
        handleForceLogout()
      }

    } catch (error) {
      console.log(`❌ error an ${FORCE_LOGIN}`, error)
    }
  }

  // ========== TERMINAL HNADLER START ==========

  const handleAccountDetails = (validUser, data) => {
    try {
      // if (validUser?.status === false && (window.location.pathname).includes("terminal")) {
      if (validUser?.status === false && token) {
        logout("Account is inactive", "error");
      } else if (data) {
        const compress = DecryptData(data);
        const newAcc = compress[0] ?? {};
        dispatch(setAccountDetails(newAcc));
        if (newAcc.groupId && newAcc.gId !== groupId) {
          const updatedLoginRes = { ...loginRes, groupId: newAcc.gId, accountId: newAcc.id };
          localStorage.setItem("loginResponse", JSON.stringify(updatedLoginRes));
          if (!USE_SIGNAL_R && signalR?.connected) {
            signalR.emit(SOCKET_EVENT_KEY.END_USER, updatedLoginRes.accountId, updatedLoginRes.groupId);
          }
        }
      } else {
        dispatch(setAccountDetails({}));
      }

    } catch (error) {
      console.log(`❌ error an ${ACCOUNT_DETAILS}`, error);
    }
  };
  const handleGroupDetails = (data) => {
    try {
      if (data) {
        const compress = DecryptData(data);
        dispatch(setGroupDetails(compress ?? []))
      } else {
        dispatch(setGroupDetails([]))
      }

    } catch (error) {
      console.log(`❌ error an ${GROUP_DETAILS}`, error)
    }
  }
  const handleTerminalSingleLogin = (data) => {
    try {
      if (data) {
        const compress = DecryptData(data);
        if (compress[0]?.mac !== loginRes.mac) {
          localStorage.removeItem("token")
          localStorage.removeItem("loginResponse")
          localStorage.removeItem("isLightTheme")

          setTimeout(() => {
            window.location.reload()
          }, 700);
        }
      } else {

      }

    } catch (error) {
      console.log(`❌ error an ${GROUP_DETAILS}`, error)
    }
  }

  // ========== TERMINAL HNADLER END ==========


  return null
}

// ================= LIVE DATA WRAP COMPONENT ↓ =================
export const LiveRateService = ({ children }) => {
  const dispatch = useDispatch()
  const signalRStatus = useSelector((state) => state.user.signalRStatus);
  const signalR = useContext(SignalRContaxt)
  const { MAIN_PRODUCT } = SIGNALR_EVENT_KEY;


  useEffect(() => {
    if (!signalRStatus || !signalRStatus) return

    signalR.on(MAIN_PRODUCT, getData)

    return () => {
      signalR.off(MAIN_PRODUCT, getData);
      dispatch(setMainProduct([]))
    }
  }, [signalRStatus, MAIN_PRODUCT])


  const getData = (data) => {
    try {
      if (data) {
        const compress = DecryptData(data);
        if (USE_SIGNAL_R) {
          const products = compress?.products || [];
          dispatch(setMainProduct(products ?? []))
          dispatch(setReferenceRate(compress?.refProduct ?? []))
          if (!FEATURES.HAS_REFERENCE) dispatch(setReferenceDetails(compress?.refDetails ?? []))
        } else {
          dispatch(setMainProduct(compress ?? []))
        }

      } else {
        dispatch(setMainProduct([]))
      }

    } catch (error) {
      console.log(`❌ error an ${MAIN_PRODUCT}`, error)
    }
  }

  return children
}

export const ReferenceRate = ({ children }) => {
  const dispatch = useDispatch()
  const signalRStatus = useSelector((state) => state.user.signalRStatus)
  const signalR = useContext(SignalRContaxt)
  const { REFERENCE_RATE } = SIGNALR_EVENT_KEY;


  useEffect(() => {
    if (!signalRStatus) return

    signalR.on(REFERENCE_RATE, getData)

    return () => {
      signalR.off(REFERENCE_RATE, getData);
      dispatch(setReferenceRate([]))
    }
  }, [signalRStatus])


  const getData = (data) => {
    try {
      if (data) {
        const compress = DecryptData(data)
        dispatch(setReferenceRate(compress ?? []))

      } else {
        dispatch(setReferenceRate([]))
      }

    } catch (error) {
      console.log(`❌ error an ${REFERENCE_RATE}`, error)
    }
  }

  return children
}

export const CoinRateService = ({ children }) => {
  const dispatch = useDispatch()
  const signalRStatus = useSelector((state) => state.user.signalRStatus)
  const signalR = useContext(SignalRContaxt)
  const { COIN_RATE } = SIGNALR_EVENT_KEY;
  const hasCoin = FEATURES.HAS_COIN;
  const COIN_KEY = COIN_RATE;




  useEffect(() => {
    if ((!signalRStatus) && hasCoin) return;

    signalR.on(COIN_KEY, getData)

    return () => {
      signalR.off(COIN_KEY, getData);
      dispatch(setCoinProduct([]))
    }
  }, [signalRStatus, hasCoin])


  const getData = (data) => {
    try {
      if (data) {
        const compress = DecryptData(data)
        dispatch(setCoinProduct(compress?.products ?? []))
      } else {
        dispatch(setCoinProduct([]))
      }

    } catch (error) {
      console.log(`❌ error an ${COIN_KEY}`, error)
    }
  }

  return children
}