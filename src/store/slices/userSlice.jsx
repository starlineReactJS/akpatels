import { createSlice } from "@reduxjs/toolkit";
import { FEATURES, HAS_TERMINAL, USE_SIGNAL_R } from "../../Config";

const userSlice = createSlice({
  name: "user",
  initialState: {
    signalRStatus: false,
    contactDetails: {},
    alertDetails: {},

    ...(FEATURES.HAS_CITY && {
      cityDetails: [],
    }),

    ...(HAS_TERMINAL && {
      accountDetails: {},
      groupDetails: []
    }),

    ...(!USE_SIGNAL_R || FEATURES.HAS_REFERENCE && {
      referenceDetails: [],
    }),
    ...(FEATURES.HAS_JEWELLERY_WITH_CAT_SUB && {
      categoryData: [],
    })
  },
  reducers: {
    setSignalRStatus: (state, action) => {
      state.signalRStatus = action.payload;
    },
    setCityDetails: (state, action) => {
      state.cityDetails = action.payload;
    },
    setContactDetails: (state, action) => {
      state.contactDetails = action.payload;
    },
    setAlertDetails: (state, action) => {
      state.alertDetails = action.payload;
    },
    setReferenceDetails: (state, action) => {
      state.referenceDetails = action.payload;
    },
    setAccountDetails: (state, action) => {
      state.accountDetails = action.payload;
    },
    setCategoryData: (state, action) => {
      state.categoryData = action.payload;
    },
  },
});

export default userSlice.reducer;
export const {
  setSignalRStatus,
  setContactDetails,
  setAlertDetails,
  setAccountDetails,
  setReferenceDetails,
  setCategoryData,
  setCityDetails,
} = userSlice.actions;
