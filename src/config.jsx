let cfg = {};

const fetchConfig = async () => {
  const response = await fetch('/config.json');
  const config = await response.json();
  cfg = config;
  return config;
};

await fetchConfig();

export const DOMAIN = cfg.baseUrl;
export const HAS_TERMINAL = cfg.hasTerminal;
export const PROJECT_NAME = cfg.prjName;
export const CLIENT_ID = cfg.clientId;
export const USE_SIGNAL_R = true;

export const API_URL = {
  BULLION: `${DOMAIN}${cfg.apiPort}${cfg.bullionEndPoint}`,
  TERMINAL: `${DOMAIN}${cfg.apiPort}${cfg.terminalEndPoint}`,
};

export const SOCKET_URL = {
  IO: `${DOMAIN}${cfg.signalRPort}`,
  SIGNALR: `${DOMAIN}${cfg.signalRPort}`,
};

export const MOBILE_URL = {
  ANDROID: cfg.androidUrl,
  IOS: cfg.iosUrl,
};

export const FEATURES = {
  HAS_TERMINAL: HAS_TERMINAL,
  HAS_SLIDER: false,
  HAS_REFERENCE: false,
  HAS_GOLD_SILVER_TAB: false,
  HAS_KYC: true,
  HAS_COIN: false,
  HAS_COIN_VIEW: false,
  HAS_JEWELLERY: false,
  HAS_JEWELLERY_WITH_CAT_SUB: false,
  HAS_CALCULATOR: false,

  HAS_FORCE_LOGIN: false,
  HAS_OTR: false,
  HAS_OTR_SKIP: false,
  HAS_OTR_WITH_OTP: false,

  HAS_COIN_TRADE: false,


  HAS_TDS_TCS_CALCULATOR: false,
  HAS_CITY: false,

};

export const TERMINAL_FEATURE = {
  HAS_FORGOT_PASS: false,
  HAS_REGISTER_WITH_OTP: false,
  HAS_TERMINAL: false,
  HAS_MARKET_WATCH: false,
  HAS_TERMINAL_COIN: false,
  HAS_SQUARE_OFF: false,
  HAS_FIX: false,
  HAS_UN_FIX: false,
  HAS_UN_FIX_HISTORY: false,
  HAS_DELIVERED: false,
  HAS_TERMINAL_SINGLE_LOGIN: false,
}

export const STATIC_URL = {
  ECONOMIC_CALENDAR: cfg.economicCalendar,
  COIN_IMAGE: "https://www.starlinejewellers.co.in/images/coin/",
};

export const SIGNALR_EVENT_KEY = Object.freeze({
  MAIN_PRODUCT: USE_SIGNAL_R ? "workerPublish" : "mainProducts",
  REFERENCE_DETAILS: "referanceDetails",
  COIN_RATE: "workerPublishCoin",
  CONTACT_DETAILS: "contactDetails",
  ACCOUNT_DETAILS: "accountDetails",
  GROUP_DETAILS: "groupDetails",
  ALERT_DETAILS: "alertDetails",
  CLIENT_INVOKE: "client",
  ENDUSER_INVOKE: "endUser",
  FORCE_LOGIN: "isLogin",
  CALL_ORDER: "orderDetails",
  REFERENCE_RATE: "referanceProducts",
  CITY: "cityDetails",
  TERMINAL_SINGLE_LOGIN: "singleLoginDetails",
});

export const SOCKET_EVENT_KEY = Object.freeze({
  CONNECT: "connect",
  EMIT_CLIENT: "client",
  SOCKET_MAIN_PRODUCT: "mainProducts",
  SOCKET_COIN: "mainProducts",
  END_USER: "endUser",
  // REFERENCE_RATE: "referanceProducts",
});

export const SIGNALR_CONNECTION_URL = `${SOCKET_URL.SIGNALR}/bullion?user=${PROJECT_NAME}&auth=1&type=web`

export const ROUTE_PATH = {
  LIVERATE: "/",
  OTR: "/",
  UPDATE: "/update",
  ABOUT_US: "/about-us",
  CONTACT_US: "/contact-us",
  ECONEMIC_CALENDAR: "/calendar",
  BANK: "/bank",
  CALCULATOR: "/calculator",
  TDS_TCS_CALCULATOR: "/tds-tcs-calculator",
  JEWELLERY: "/jewellery",
  COIN: "/coin",
  KYC: "/kyc",
  TERMINAL_LOGIN: "/terminal/login",
  LOGIN_PATH: "/login",


  TERMINAL: "/terminal",
  BULLION_ORDERS: "/orders",
  TERMINAL_ORDERS: "orders",
  TERMINAL_INFO: "info",
  TERMINAL_MARKET_WATCH: "market-watch",
  TERMINAL_COIN: "coin",
}

export const API_ENDPOINT = {
  // ==> BULLION API ENDPOINT <==
  GET_UPDATE: "updateDetails",
  GET_SLIDER: "getSlider",
  GET_BANK: "bankDetails",
  POST_FEEDBACK: "feedbackDetails",
  OTR_SUBMIT: "otrDetails",
  OTR_OTP_SUBMIT: "verifyOTP",
  KYC_SUBMIT: "kycDetails",
  GET_CATEGORY: "category",
  GET_SUB_CATEGORY: "subCategory",
  FORCE_LOGIN: "login",
  GET_JEWELLERY: FEATURES.HAS_JEWELLERY_WITH_CAT_SUB ? "jewellery" : "getJewelleryByUser",

  // TERMINAL API ENDPOINT
  LOGIN: "login",
  REGISTER: "register",
  REGISTER_OTP_VERIFY: "verifyOtpForRegister",
  FORGOT_MOBILE_VERIFY: "forgotPassword",
  FORGOT_OTP_VERIFY: "verifyOTP",
  FORGOT_GENERATE_PASSWORD: "UpdatePassword",

  PLACE_ORDER: "placeOrder",
  ORDER_SQUARE_OFFF: "orderSquareOff",
  ORDER_LIST: "orderList",
  UPDATE_PENDING_ORDER: "updatePendingOrder",
  PROFILE_INFO: "terminalInfo",
  DELETE_PENDING_ORDER: "deletePendingOrder",
  CHANGE_PASSWORD: "changePassword",

  // COIN ENDPOINT
  TERMIANL_COIN_TRADE: "InsertCoinOpenOrderDetailWithRegID",
  COIN_OPEN_TYPE: "GetCoinsOpenOrderDetails",
  COIN_CLOSE_TYPE: "GetCloseOrderCoinDetails",
  COIN_DELETE_TYPE: "GetDeleteOrderCoinDetails",
}



export const localStorageKey = {
  FORCE_LOGIN: "force_login",
  OTR: "otr_done",
  TERMINAL_LOGIN_MODAL_OPEN: "terminal_login_modal_open",
}
