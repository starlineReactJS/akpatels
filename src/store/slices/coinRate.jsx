import { createSlice } from "@reduxjs/toolkit";

const coinRateSlice = createSlice({
  name: "coinRate",
  initialState: {
    rate: [],
  },
  reducers: {
    setCoinProduct: (state, action) => {
      state.rate = action.payload;
    },
  },
});

export const { setCoinProduct } = coinRateSlice.actions;
export default coinRateSlice.reducer;