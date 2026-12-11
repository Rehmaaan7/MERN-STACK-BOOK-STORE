import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery } from "./baseQuery";

export const couponApi = createApi({
  reducerPath: "couponApi",
  baseQuery: createBaseQuery("coupon"),
  tagTypes: ["Coupon"],
  endpoints: (builder) => ({
    validateCoupon: builder.mutation({
      query: (inputData) => ({ url: "/validate", method: "POST", body: inputData }),
    }),

    getAllCoupons: builder.query({
      query: () => ({ url: "/get/all", method: "GET" }),
      providesTags: ["Coupon"],
    }),

    addCoupon: builder.mutation({
      query: (inputData) => ({ url: "/add/new", method: "POST", body: inputData }),
      invalidatesTags: ["Coupon"],
    }),

    updateCoupon: builder.mutation({
      query: ({ id, ...inputData }) => ({ url: `/update/${id}`, method: "PUT", body: inputData }),
      invalidatesTags: ["Coupon"],
    }),

    deleteCoupon: builder.mutation({
      query: (id) => ({ url: `/delete/${id}`, method: "DELETE" }),
      invalidatesTags: ["Coupon"],
    }),
  }),
});

export const {
  useValidateCouponMutation,
  useGetAllCouponsQuery,
  useAddCouponMutation,
  useUpdateCouponMutation,
  useDeleteCouponMutation,
} = couponApi;
