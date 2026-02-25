import { createEntityAdapter, EntityState } from "@reduxjs/toolkit";
import { apiSlice } from "../../app/api/apiSlice";
import { TransactionsData } from "./components/transactions-table";

const budgetsAdapter = createEntityAdapter<IBudget>({});

const initialState = budgetsAdapter.getInitialState();

export const budgetsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getBudgets: builder.query<EntityState<IBudget, string>, { userId: string }>(
      {
        query: ({ userId }) => ({
          url: `/budgets/${userId}`,
          validateStatus: (response, result) => {
            if (result && result.isError) return false;
            if (response.status >= 200 && response.status < 300) return true;
            if (response.status >= 400 && response.status < 500) return false;
            return false;
          },
        }),
        keepUnusedDataFor: 60,
        transformResponse: (responseData: IBudget[]) => {
          return budgetsAdapter.setAll(initialState, responseData);
        },
        providesTags: (result: EntityState<IBudget, string> | undefined) => {
          if (result?.ids) {
            return [
              { type: "Budget", id: "LIST" },
              ...result.ids.map((id) => ({ type: "Budget" as const, id })),
            ];
          } else return [{ type: "Budget", id: "LIST" }];
        },
      }
    ),
    addNewBudget: builder.mutation({
      query: (initialBudgetData) => ({
        url: "/budgets",
        method: "POST",
        body: {
          ...initialBudgetData,
        },
      }),
      invalidatesTags: [{ type: "Budget", id: "LIST" }],
    }),
    updateBudget: builder.mutation({
      query: ({ id, ...updateData }) => ({
        url: `/budgets/${id}`,
        method: "PUT",
        body: {
          ...updateData,
        },
      }),
      invalidatesTags: (_result, _error, arg) => [
        { type: "Budget", id: arg.id },
      ],
    }),
    deleteBudget: builder.mutation({
      query: (data) => ({
        url: `/budgets/${data.id}`,
        method: "DELETE",
        body: { ...data },
      }),
      invalidatesTags: (_result, _error, arg) => [
        { type: "Budget", id: arg.id },
      ],
    }),
    getBudgetTransactions: builder.query<TransactionsData, { budgetId: string; startDate: string; endDate: string }>({
      query: ({ budgetId, startDate, endDate }) => ({
        url: `/budgets/details`,
        params: { id: budgetId, from: startDate, to: endDate },
      }),
      providesTags: [{ type: "BudgetDetails", id: "LIST" }],
    }),
  }),
});

export const {
  useGetBudgetsQuery,
  useAddNewBudgetMutation,
  useUpdateBudgetMutation,
  useDeleteBudgetMutation,
  useGetBudgetTransactionsQuery,
} = budgetsApiSlice;
