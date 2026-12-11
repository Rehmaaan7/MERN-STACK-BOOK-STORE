import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery } from "./baseQuery";
import { bookApi } from "./bookApi";
import { statsApi } from "./statsApi";

export const orderApi = createApi({
  reducerPath: "orderApi",
  baseQuery: createBaseQuery("order"),
  tagTypes: ["Order"],
  endpoints: (builder) => ({
    // customer
    getQuote: builder.mutation({
      query: (inputData) => ({ url: "/quote", method: "POST", body: inputData }),
    }),

    placeOrder: builder.mutation({
      query: (inputData) => ({ url: "/place/new", method: "POST", body: inputData }),
      invalidatesTags: ["Order"],
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          await queryFulfilled;
          // stock and sales numbers changed
          dispatch(bookApi.util.invalidateTags(["Book"]));
          dispatch(statsApi.util.invalidateTags(["Stats"]));
        } catch {
          // the page shows the error
        }
      },
    }),

    getMyOrders: builder.query({
      query: () => ({ url: "/get/mine", method: "GET" }),
      providesTags: ["Order"],
    }),

    getSingleOrder: builder.query({
      query: (id) => ({ url: `/single/${id}`, method: "GET" }),
      providesTags: ["Order"],
    }),

    cancelOrder: builder.mutation({
      query: (id) => ({ url: `/cancel/${id}`, method: "PUT" }),
      invalidatesTags: ["Order"],
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          await queryFulfilled;
          dispatch(bookApi.util.invalidateTags(["Book"]));
        } catch {
          // the page shows the error
        }
      },
    }),

    // seller
    getSellerOrders: builder.query({
      query: () => ({ url: "/get/seller", method: "GET" }),
      providesTags: ["Order"],
    }),

    // admin
    getAllOrders: builder.query({
      query: ({ status = "all", q = "", page = 1 }) => ({
        url: `/get/all?status=${status}&q=${encodeURIComponent(q)}&page=${page}`,
        method: "GET",
      }),
      providesTags: ["Order"],
    }),

    updateOrder: builder.mutation({
      query: ({ id, ...inputData }) => ({ url: `/update/${id}`, method: "PUT", body: inputData }),
      invalidatesTags: ["Order"],
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          await queryFulfilled;
          dispatch(bookApi.util.invalidateTags(["Book"]));
          dispatch(statsApi.util.invalidateTags(["Stats"]));
        } catch {
          // the page shows the error
        }
      },
    }),
  }),
});

export const {
  useGetQuoteMutation,
  usePlaceOrderMutation,
  useGetMyOrdersQuery,
  useGetSingleOrderQuery,
  useCancelOrderMutation,
  useGetSellerOrdersQuery,
  useGetAllOrdersQuery,
  useUpdateOrderMutation,
} = orderApi;
