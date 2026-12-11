import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: true, // true until we know if the visitor is logged in
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    userLoggedIn: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isLoading = false;
    },
    userLoggedOut: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isLoading = false;
    },
    // login check finished and nobody is logged in
    authChecked: (state) => {
      state.isLoading = false;
    },
    userUpdated: (state, action) => {
      state.user = action.payload;
    },
    setWishlist: (state, action) => {
      if (state.user) {
        state.user.wishlist = action.payload;
      }
    },
  },
});

export const { userLoggedIn, userLoggedOut, authChecked, userUpdated, setWishlist } =
  authSlice.actions;
export default authSlice.reducer;
