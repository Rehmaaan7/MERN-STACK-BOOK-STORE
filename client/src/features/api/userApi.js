import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery } from "./baseQuery";
import { authChecked, setWishlist, userLoggedIn, userLoggedOut, userUpdated } from "../authSlice";

export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: createBaseQuery("user"),
  tagTypes: ["Wishlist", "Users"],
  endpoints: (builder) => ({
    registerUser: builder.mutation({
      query: (inputData) => ({ url: "/register", method: "POST", body: inputData }),
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          dispatch(userLoggedIn(result.data.user));
        } catch {
          // the page shows the error
        }
      },
    }),

    logIn: builder.mutation({
      query: (inputData) => ({ url: "/login", method: "POST", body: inputData }),
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          dispatch(userLoggedIn(result.data.user));
        } catch {
          // the page shows the error
        }
      },
    }),

    logOut: builder.mutation({
  query: () => ({ url: "/logout", method: "POST" }),
  async onQueryStarted(arg, { queryFulfilled, dispatch }) {
    try {
      await queryFulfilled;
    } finally {
      dispatch(userLoggedOut());
      dispatch(
        userApi.util.updateQueryData("getCurrentUser", undefined, () => null),
      );
    }
  },
}),

    getCurrentUser: builder.query({
      query: () => ({ url: "/current/profile", method: "GET" }),
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          dispatch(userLoggedIn(result.data.user));
        } catch {
          dispatch(authChecked());
        }
      },
    }),

    updateProfile: builder.mutation({
      query: (inputData) => ({ url: "/update/profile", method: "PUT", body: inputData }),
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          dispatch(userUpdated(result.data.user));
        } catch {
          // the page shows the error
        }
      },
    }),

    changePassword: builder.mutation({
      query: (inputData) => ({ url: "/update/password", method: "PUT", body: inputData }),
    }),

    forgotPassword: builder.mutation({
      query: (inputData) => ({ url: "/forgot/password", method: "POST", body: inputData }),
    }),

    resetPassword: builder.mutation({
      query: ({ token, ...inputData }) => ({
        url: `/reset/password/${token}`,
        method: "POST",
        body: inputData,
      }),
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          dispatch(userLoggedIn(result.data.user));
        } catch {
          // the page shows the error
        }
      },
    }),

    getWishlist: builder.query({
      query: () => ({ url: "/get/wishlist", method: "GET" }),
      providesTags: ["Wishlist"],
    }),

    // the heart changes at once (optimistic) and goes back if the server says no
    toggleWishlist: builder.mutation({
      query: (bookId) => ({ url: `/toggle/wishlist/${bookId}`, method: "POST" }),
      async onQueryStarted(bookId, { queryFulfilled, dispatch, getState }) {
        const before = getState().auth.user?.wishlist || [];
        const after = before.includes(bookId)
          ? before.filter((id) => id !== bookId)
          : [...before, bookId];
        dispatch(setWishlist(after));

        try {
          const result = await queryFulfilled;
          dispatch(setWishlist(result.data.wishlist));
          dispatch(userApi.util.invalidateTags(["Wishlist"]));
        } catch {
          dispatch(setWishlist(before));
        }
      },
    }),

    // admin
    getAllUsers: builder.query({
      query: () => ({ url: "/get/all/users", method: "GET" }),
      providesTags: ["Users"],
    }),

    updateUserRole: builder.mutation({
      query: ({ id, role }) => ({ url: `/update/role/${id}`, method: "PUT", body: { role } }),
      invalidatesTags: ["Users"],
    }),

    toggleBlockUser: builder.mutation({
      query: (id) => ({ url: `/block/${id}`, method: "PUT" }),
      invalidatesTags: ["Users"],
    }),
  }),
});

export const {
  useRegisterUserMutation,
  useLogInMutation,
  useLogOutMutation,
  useGetCurrentUserQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useGetWishlistQuery,
  useToggleWishlistMutation,
  useGetAllUsersQuery,
  useUpdateUserRoleMutation,
  useToggleBlockUserMutation,
} = userApi;
