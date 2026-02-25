import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";

const baseQuery = fetchBaseQuery({
  baseUrl: apiUrl,
  validateStatus: (response, result) => {
    // console.log(response)
    // First, check if there's an error flag in the result
    if (result && result.isError) return false;

    // Treat status 200-299 as success
    if (response.status >= 200 && response.status <= 300) return true;

    if (response.status >= 400 && response.status <= 500) return false;

    return false;
  },
  credentials: "include",
  prepareHeaders: async (headers) => {
    headers.set(
      "authorization",
      `Bearer ${await window.Clerk.session.getToken()}`
    );

    return headers;
  },
});

export const apiSlice = createApi({
  baseQuery,
  tagTypes: ["User", "LifeGroup", "Location", "Transaction", "Category", "Budget", "BudgetCategory", "BudgetDetails", "Subscription"],
  endpoints: (builder) => ({
    exampleEndpoint: builder.query({
      query: () => `/example`,
    }),
  }),
});
