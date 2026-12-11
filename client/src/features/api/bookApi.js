import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQuery } from "./baseQuery";

export const bookApi = createApi({
  reducerPath: "bookApi",
  baseQuery: createBaseQuery("book"),
  tagTypes: ["Book"],
  endpoints: (builder) => ({
    // params = "q=dune&category=Fantasy&page=2" (the page url search text)
    getAllBooks: builder.query({
      query: (params = "") => ({ url: `/get/all?${params}`, method: "GET" }),
      providesTags: ["Book"],
    }),

    getBookMeta: builder.query({
      query: () => ({ url: "/get/meta", method: "GET" }),
      providesTags: ["Book"],
    }),

    getHomeBooks: builder.query({
      query: () => ({ url: "/get/home", method: "GET" }),
      providesTags: ["Book"],
    }),

    getSingleBook: builder.query({
      query: (id) => ({ url: `/single/${id}`, method: "GET" }),
      providesTags: ["Book"],
    }),

    // seller: own books, admin: all books
    getMyBooks: builder.query({
      query: ({ q = "", page = 1 }) => ({
        url: `/get/mine?q=${encodeURIComponent(q)}&page=${page}&limit=15`,
        method: "GET",
      }),
      providesTags: ["Book"],
    }),

    // inputData is FormData (it can carry the cover image)
    addNewBook: builder.mutation({
      query: (inputData) => ({ url: "/add/new", method: "POST", body: inputData }),
      invalidatesTags: ["Book"],
    }),

    updateBook: builder.mutation({
      query: ({ id, inputData }) => ({ url: `/update/${id}`, method: "PUT", body: inputData }),
      invalidatesTags: ["Book"],
    }),

    deleteBook: builder.mutation({
      query: (id) => ({ url: `/delete/${id}`, method: "DELETE" }),
      invalidatesTags: ["Book"],
    }),
  }),
});

export const {
  useGetAllBooksQuery,
  useGetBookMetaQuery,
  useGetHomeBooksQuery,
  useGetSingleBookQuery,
  useGetMyBooksQuery,
  useAddNewBookMutation,
  useUpdateBookMutation,
  useDeleteBookMutation,
} = bookApi;
