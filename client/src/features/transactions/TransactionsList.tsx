import { useEffect, useState } from "react";
import { PaginationState, Updater } from "@tanstack/react-table";
import { useAuth } from "@clerk/clerk-react";
import { useGetCategoriesQuery } from "../categories/categoriesApiSlice";
import { TransactionsClient } from "./components/client";
import { useGetTransactionsQuery } from "./transactionsApiSlice";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useDataTable } from "@/hooks/use-data-table";
import {
  mobileTransactionColumns,
  desktopTransactionColumns,
} from "./components/columns";
import { useMedia } from "react-use";
import { useSearchParams } from "react-router-dom";

const TransactionsList = () => {
  const { userId } = useAuth();
  const isMobile = useMedia("(max-width: 1024px)", false);

  const { data: categories, isLoading: isLoadingCategories } =
    useGetCategoriesQuery(
      { userId: userId || "" },
      { pollingInterval: 360000, skip: !userId }
    );

  const [searchParams, setSearchParams] = useSearchParams();

  // Get initial values from URL parameters
  const initialPageIndex = parseInt(searchParams.get("page") ?? "1") - 1 || 0;
  const initialPageSize = parseInt(searchParams.get("size") ?? "10") || 10;

  const [pagination, setPagination] = useState({
    pageIndex: initialPageIndex,
    pageSize: initialPageSize,
  });

  useEffect(() => {
    setSearchParams({
      page: (pagination.pageIndex + 1).toString(),
      size: pagination.pageSize.toString(),
    });
  }, [pagination, setSearchParams]);

  const handlePaginationChange = (updater: Updater<PaginationState>) => {
    const newPagination =
      typeof updater === "function" ? updater(pagination) : updater;
    setPagination(newPagination);
  };

  const {
    data: transactionsData,
    isLoading: isLoadingTransactions,
    isSuccess: isSuccessTransactions,
  } = useGetTransactionsQuery(
    {
      userId: userId || "",
      page: pagination.pageIndex + 1,
      size: pagination.pageSize,
    },
    { pollingInterval: 360000 }
  );

  const transformedCategories =
    categories?.ids.map((categoryId) => {
      const category = categories.entities[categoryId];
      return {
        ...category,
      };
    }) || [];

  const transformedTransactions =
    transactionsData?.transactions.ids.map((transactionId) => {
      const transaction = transactionsData.transactions.entities[transactionId];
      const category = categories?.entities[transaction.categoryId];

      return {
        ...transaction,
        category: category ? category.name : "Uncategorized",
      };
    }) || [];

  const { table } = useDataTable({
    data: transformedTransactions,
    columns: isMobile ? mobileTransactionColumns : desktopTransactionColumns,
    pageCount: transactionsData?.pageInfo.totalPages || -1,
    pagination,
    onPaginationChange: handlePaginationChange,
  });

  if (isLoadingTransactions || isLoadingCategories)
    return (
      <div className="mx-auto -mt-6 w-full max-w-screen-2xl pb-10">
        <Card className="border-none drop-shadow-sm">
          <CardHeader>
            <Skeleton className="h-8 w-48" />
          </CardHeader>

          <CardContent>
            <div className="flex h-[500px] w-full items-center justify-center">
              <Loader2 className="size-6 animate-spin text-slate-300" />
            </div>
          </CardContent>
        </Card>
      </div>
    );

  if (isSuccessTransactions && categories) {
    console.log("categories", categories);
    console.log("transactions", transactionsData);

    return (
      <div className="mx-auto -mt-6 w-full max-w-screen-2xl pb-10">
        <TransactionsClient table={table} categories={transformedCategories} />
        {/* Smart Upload handled via AiUploadDialog inside TransactionsClient */}
      </div>
    );
  }

  return null;
};

export default TransactionsList;
