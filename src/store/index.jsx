import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./slices/userSlice";
import liveRateReducer from "./slices/liveRate";
import coinRateReducer from "./slices/coinRate";
import referenceRateReducer from "./slices/referenceRate";
import terminalReducer from "./slices/terminal";
import { FEATURES, HAS_TERMINAL } from "../Config";

const store = configureStore({
  reducer: {
    "user": userReducer,
    "liveRate": liveRateReducer,
    "referenceRate": referenceRateReducer,
    ...(FEATURES.HAS_COIN && {"coinRate": coinRateReducer}),
    ...(HAS_TERMINAL && {"terminal": terminalReducer})
  },
});

export default store;