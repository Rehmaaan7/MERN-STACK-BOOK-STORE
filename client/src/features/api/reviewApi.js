import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery } from "./baseQuery";
import { bookApi } from "./bookApi";

export const reviewApi = createApi({
  reducerPath: "reviewApi",
  baseQuery: createBaseQuery("review"),
  tagTypes: ["Review"],
  endpoints: (builder) => ({
    getBookReviews: builder.query({
      query: (bookId) => ({ url: `/get/${bookId}`, method: "GET" }),
      providesTags: ["Review"],
    }),

    addReview: builder.mutation({
      query: ({ bookId, ...inputData }) => ({
        url: `/add/${bookId}`,
        method: "POST",
        body: inputData,
      }),
      invalidatesTags: ["Review"],
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          await queryFulfilled;
          // the rating of the book changed
          dispatch(bookApi.util.invalidateTags(["Book"]));
        } catch {
          // the page shows the error
        }
      },
    }),

    deleteReview: builder.mutation({
      query: (id) => ({ url: `/delete/${id}`, method: "DELETE" }),
      invalidatesTags: ["Review"],
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          await queryFulfilled;
          dispatch(bookApi.util.invalidateTags(["Book"]));
        } catch {
          // the page shows the error
        }
      },
    }),
  }),
});

export const {
  useGetBookReviewsQuery,
  useAddReviewMutation,
  useDeleteReviewMutation,
} = reviewApi;
