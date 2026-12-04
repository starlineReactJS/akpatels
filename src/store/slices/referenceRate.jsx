import { createSlice } from "@reduxjs/toolkit";

const referenceRateSlice = createSlice({
  name: "referenceRate",
  initialState: {
    rates: [],
  },
  reducers: {
    setReferenceRate: (state, action) => {
      state.rates = action.payload;
    },
  },
});

export const { setReferenceRate } = referenceRateSlice.actions;
export default referenceRateSlice.reducer;