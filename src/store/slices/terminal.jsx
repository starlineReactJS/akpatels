import { createSlice } from "@reduxjs/toolkit";

const terminalSlice = createSlice({
  name: "terminal",
  initialState: {
    isLight: true,
    collapsed: false,
    changePasswordModal: false,
    tradeModal: false,
    editOrderModal: false,
    selectedSymbol: {},
    groupDetails: [],
    actionPosition: {},
  },
  reducers: {
      setGroupDetails: (state, action) => {
      state.groupDetails = action.payload;
    },

    setIsLight: (state, action) => {
      state.isLight = action.payload;
    },
    setCollapsed: (state, action) => {
      state.collapsed = action.payload;
    },
    setChangePasswordModal: (state, action) => {
      state.changePasswordModal = action.payload;
    },
    setTradeModal: (state, action) => {
      state.tradeModal = action.payload;
    },
    setEditOrderModal: (state, action) => {
      state.editOrderModal = action.payload;
    },
    setSelectSymbol: (state, action) => {
      state.selectedSymbol = action.payload;
    },
    setActionPosition: (state, action) => {
      state.actionPosition = action.payload;
    },
   
  },
});

export const { setIsLight, setCollapsed, setChangePasswordModal, setTradeModal, setEditOrderModal, setSelectSymbol, setGroupDetails, setActionPosition } = terminalSlice.actions;
export default terminalSlice.reducer;