import { useSearchParams } from "react-router-dom";
import DataCharts from "../data-charts";
import DataGrid from "../data-grid";
import { useAuth } from "@clerk/clerk-react";
import { useGetSummaryQuery } from "@/features/transactions/transactionsApiSlice";
import { formatDateRange } from "@/lib/utils";
import { DataCardLoading } from "../data-card";
import { ChartLoading } from "../chart";
import { SpendingPieLoading } from "../spending-pie";

export default function DashboardPage() {
  const [searchParams] = useSearchParams();
  const { userId } = useAuth();
  const to = searchParams.get("to") || undefined;
  const from = searchParams.get("from") || undefined;
  const { data: summary, isLoading } = useGetSummaryQuery(
    { userId: userId || "", from, to },
    { skip: !userId }
  );
  const dateRangeLabel = formatDateRange({ to, from });

  if (isLoading)
    return (
      <div className="max-w-screen-2xl mx-auto w-full pb-10 lg:-mt-24 -mt-4">
        <div className="mb-8 grid grid-cols-1 gap-8 pb-2 lg:grid-cols-3">
          <DataCardLoading />
          <DataCardLoading />
          <DataCardLoading />
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-6">
          <div className="col-span-1 lg:col-span-3 xl:col-span-4">
            <ChartLoading />
          </div>

          <div className="col-span-1 lg:col-span-3 xl:col-span-2">
            <SpendingPieLoading />
          </div>
        </div>
      </div>
    );
  return (
    <div className="max-w-screen-2xl mx-auto w-full pb-10 lg:-mt-24 -mt-4">
      <DataGrid data={summary} dateRangeLabel={dateRangeLabel} />
      <DataCharts data={summary} />
    </div>
  );
}
