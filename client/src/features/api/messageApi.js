import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery } from "./baseQuery";

export const messageApi = createApi({
  reducerPath: "messageApi",
  baseQuery: createBaseQuery("message"),
  tagTypes: ["Message"],
  endpoints: (builder) => ({
    sendMessage: builder.mutation({
      query: (inputData) => ({ url: "/send", method: "POST", body: inputData }),
      invalidatesTags: ["Message"],
    }),

    getAllMessages: builder.query({
      query: () => ({ url: "/get/all", method: "GET" }),
      providesTags: ["Message"],
    }),

    readMessage: builder.mutation({
      query: ({ id, read }) => ({ url: `/read/${id}`, method: "PUT", body: { read } }),
      invalidatesTags: ["Message"],
    }),

    deleteMessage: builder.mutation({
      query: (id) => ({ url: `/delete/${id}`, method: "DELETE" }),
      invalidatesTags: ["Message"],
    }),
  }),
});

export const {
  useSendMessageMutation,
  useGetAllMessagesQuery,
  useReadMessageMutation,
  useDeleteMessageMutation,
} = messageApi;
