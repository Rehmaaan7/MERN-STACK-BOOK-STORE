import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery } from "./baseQuery";

export const statsApi = createApi({
  reducerPath: "statsApi",
  baseQuery: createBaseQuery("stats"),
  tagTypes: ["Stats"],
  endpoints: (builder) => ({
    getAdminStats: builder.query({
      query: () => ({ url: "/admin", method: "GET" }),
      providesTags: ["Stats"],
    }),

    getSellerStats: builder.query({
      query: () => ({ url: "/seller", method: "GET" }),
      providesTags: ["Stats"],
    }),
  }),
});

export const { useGetAdminStatsQuery, useGetSellerStatsQuery } = statsApi;
