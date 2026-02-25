import { createEntityAdapter, EntityState } from "@reduxjs/toolkit";
import { apiSlice } from "../../app/api/apiSlice";

const transactionsAdapter = createEntityAdapter<ITransaction>({});

const initialState = transactionsAdapter.getInitialState();

export const transactionsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTransactions: builder.query<
      { transactions: EntityState<ITransaction, string>; pageInfo: IPageInfo },
      { userId: string; page: number; size: number }
    >({
      query: ({ userId, page = 1, size = 10 }) => ({
        url: `/transactions/${userId}?page=${page}&size=${size}`,
        validateStatus: (response, result) => {
          // First, check if there's an error flag in the result
          if (result && result.isError) return false;

          // Treat status 200-299 as success
          if (response.status >= 200 && response.status < 300) return true;

          if (response.status >= 400 && response.status < 500) return false;

          return false;
        },
      }),
      keepUnusedDataFor: 60,
      transformResponse: (responseData: { transactions: ITransaction[]; pageInfo: IPageInfo }) => {
        return {
          transactions: transactionsAdapter.setAll(initialState, responseData.transactions),
          pageInfo: responseData.pageInfo,
        };
      },
      providesTags: (result) => {
        if (result?.transactions.ids) {
          return [
            { type: "Transaction", id: "LIST" },
            ...result.transactions.ids.map((id) => ({ type: "Transaction" as const, id })),
          ];
        } else return [{ type: "Transaction", id: "LIST" }];
      },
    }),
    addNewTransaction: builder.mutation({
      query: (initialUserData) => ({
        url: "/transactions",
        method: "POST",
        body: {
          ...initialUserData,
        },
      }),
      invalidatesTags: [
        { type: "Transaction", id: "LIST" },
        { type: "Budget", id: "LIST" },
      ],
    }),
    updateTransaction: builder.mutation({
      query: ({ id, ...initialUserData }) => ({
        url: `/transactions/${id}`,
        method: "PUT",
        body: {
          ...initialUserData,
        },
      }),
      invalidatesTags: (_result, _error, arg) => [
        { type: "Transaction", id: arg.id },
        { type: "Budget", id: "LIST" },
      ],
    }),
    deleteTransaction: builder.mutation({
      query: (data) => ({
        url: `/transactions/${data.id}`,
        method: "DELETE",
        body: { ...data },
      }),
      invalidatesTags: (_result, _error, arg) => [
        { type: "Transaction", id: arg.id },
        { type: "Budget", id: "LIST" },
      ],
    }),
    getSummary: builder.query<ISummaryResponse, { userId: string; from?: string; to?: string }>({
      query: ({ userId, from, to }) => ({
        url: `/transactions/summary/${userId}`,
        params: { from, to },
      }),
    }),
    uploadAudio: builder.mutation({
      query: (data: FormData) => {
        return {
          url: "/ai/voice",
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: [
        { type: "Transaction", id: "LIST" },
        { type: "Category", id: "LIST" },
      ],
    }),
    uploadFiles: builder.mutation({
      query: (data: FormData) => {
        return {
          url: "/ai",
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: [
        { type: "Transaction", id: "LIST" },
        { type: "Category", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetTransactionsQuery,
  useUploadAudioMutation,
  useUploadFilesMutation,
  useGetSummaryQuery,
  useAddNewTransactionMutation,
  useUpdateTransactionMutation,
  useDeleteTransactionMutation,
} = transactionsApiSlice;
