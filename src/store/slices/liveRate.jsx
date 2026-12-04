import { createSlice } from "@reduxjs/toolkit";

const liveRateSlice = createSlice({
  name: "liveRate",
  initialState: {
    rates: [],
  },
  reducers: {
    setMainProduct: (state, action) => {
      state.rates = action.payload;
    },
  },
});

export const { setMainProduct } = liveRateSlice.actions;
export default liveRateSlice.reducer;