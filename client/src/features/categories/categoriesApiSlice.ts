import { createEntityAdapter, EntityState } from "@reduxjs/toolkit";
import { apiSlice } from "../../app/api/apiSlice";

const categoriesAdapter = createEntityAdapter<ITransactionCategory>({});

const initialState = categoriesAdapter.getInitialState();

export const categoriesApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<
      EntityState<ITransactionCategory, string>,
      { userId: string }
    >({
      query: ({ userId }) => ({
        url: `/categories/${userId}`,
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
      transformResponse: (responseData: ITransactionCategory[]) => {
        // const loadedUsers = responseData.map((user) => {
        //   user.id = user._id;
        //   return user;
        // });
        return categoriesAdapter.setAll(initialState, responseData);
      },
      providesTags: (
        result: EntityState<ITransactionCategory, string> | undefined
      ) => {
        if (result?.ids) {
          return [
            { type: "Category", id: "LIST" },
            ...result.ids.map((id) => ({ type: "Category" as const, id })),
          ];
        } else return [{ type: "Category", id: "LIST" }];
      },
    }),
    addNewCategory: builder.mutation({
      query: (initialUserData) => ({
        url: "/categories",
        method: "POST",
        body: {
          ...initialUserData,
        },
      }),
      invalidatesTags: [{ type: "Category", id: "LIST" }],
    }),
    updateCategory: builder.mutation({
      query: ({ id, ...initialUserData }) => ({
        url: `/categories/${id}`,
        method: "PUT",
        body: {
          ...initialUserData,
        },
      }),
      invalidatesTags: (_result, _error, arg) => [
        { type: "Category", id: arg.id },
      ],
    }),
    deleteCategory: builder.mutation({
      query: (data) => ({
        url: `/categories/${data.id}`,
        method: "DELETE",
        body: data,
      }),
      invalidatesTags: (_result, _error, arg) => [
        { type: "Category", id: arg.id },
      ],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useAddNewCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoriesApiSlice;
