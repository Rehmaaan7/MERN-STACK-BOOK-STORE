import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery } from "./baseQuery";

export const subscriberApi = createApi({
  reducerPath: "subscriberApi",
  baseQuery: createBaseQuery("subscriber"),
  tagTypes: ["Subscriber"],
  endpoints: (builder) => ({
    subscribe: builder.mutation({
      query: (inputData) => ({ url: "/subscribe", method: "POST", body: inputData }),
      invalidatesTags: ["Subscriber"],
    }),

    getAllSubscribers: builder.query({
      query: () => ({ url: "/get/all", method: "GET" }),
      providesTags: ["Subscriber"],
    }),
  }),
});

export const { useSubscribeMutation, useGetAllSubscribersQuery } = subscriberApi;
