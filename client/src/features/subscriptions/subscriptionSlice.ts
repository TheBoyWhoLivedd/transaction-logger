import { createSlice } from "@reduxjs/toolkit";

interface SubscriptionModalState {
  isOpen: boolean;
}

const initialState: SubscriptionModalState = {
  isOpen: false,
};

const subscriptionSlice = createSlice({
  name: "subscriptionModal",
  initialState,
  reducers: {
    openModal: (state) => {
      state.isOpen = true;
    },
    closeModal: (state) => {
      state.isOpen = false;
    },
  },
});

export const { openModal, closeModal } = subscriptionSlice.actions;
export default subscriptionSlice.reducer;
