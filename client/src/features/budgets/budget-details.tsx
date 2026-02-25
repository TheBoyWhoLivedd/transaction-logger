import { useAuth } from "@clerk/clerk-react";
import { useSearchParams } from "react-router-dom";
import {
  useGetBudgetsQuery,
  useGetBudgetTransactionsQuery,
} from "./budgetsApiSlice";
import { useEffect, useState } from "react";
import {
  format,
  addDays,
  subDays,
  startOfMonth,
  endOfMonth,
  parseISO,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addYears,
  subYears,
  addQuarters,
  subQuarters,
} from "date-fns";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import TransactionsTable from "./components/transactions-table";

const BudgetDetails = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { userId } = useAuth();
  const budgetId = searchParams.get("id");
  const initialFrom = searchParams.get("from");
  const initialTo = searchParams.get("to");

  const [currentPeriod, setCurrentPeriod] = useState(() => {
    if (initialFrom && initialTo) {
      return {
        start: parseISO(initialFrom),
        end: parseISO(initialTo),
      };
    }
    const now = new Date();
    return {
      start: startOfMonth(now),
      end: endOfMonth(now),
    };
  });

  useEffect(() => {
    setSearchParams({
      id: budgetId || "",
      from: currentPeriod.start.toISOString(),
      to: currentPeriod.end.toISOString(),
    });
  }, [currentPeriod, setSearchParams, budgetId]);

  const { budget } = useGetBudgetsQuery(
    { userId: userId || "" },
    {
      selectFromResult: ({ data }) => ({
        budget: budgetId ? data?.entities[budgetId] : undefined,
      }),
      skip: !userId || !budgetId,
    }
  );

  const { data: transactions, isLoading } = useGetBudgetTransactionsQuery(
    {
      budgetId: budgetId || "",
      startDate: currentPeriod.start.toISOString(),
      endDate: currentPeriod.end.toISOString(),
    },
    { skip: !budgetId }
  );

  console.log("transactions", transactions);
  console.log("budget period", budget?.period);

  const isCustomNonRecurring =
    budget?.period === "CUSTOM" && !budget?.isRecurring;

  const handlePreviousPeriod = () => {
    if (!isCustomNonRecurring) {
      setCurrentPeriod((prev) => calculatePreviousPeriod(prev, budget!));
    }
  };

  const handleNextPeriod = () => {
    if (!isCustomNonRecurring) {
      setCurrentPeriod((prev) => calculateNextPeriod(prev, budget!));
    }
  };

  if (!budget) return <div>Budget not found</div>;

  return (
    <div className="p-4 max-w-screen-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">{budget.name}</h1>
      <div className="flex items-center justify-between mb-4">
        <Button
          onClick={handlePreviousPeriod}
          variant="outline"
          disabled={isCustomNonRecurring}
        >
          <ChevronLeft className="mr-2 h-4 w-4" /> Previous
        </Button>
        <span className="text-lg font-semibold">
          {budget?.period === "DAILY"
            ? format(currentPeriod.end, "dd MMM yyyy")
            : `${format(currentPeriod.start, "dd MMM yyyy")} - ${format(currentPeriod.end, "dd MMM yyyy")}`}
        </span>
        <Button
          onClick={handleNextPeriod}
          variant="outline"
          disabled={isCustomNonRecurring}
        >
          Next <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
      {isLoading ? (
        <div>Loading transactions...</div>
      ) : (
        <TransactionsTable transactions={transactions?.transactions || []} spentAmount={transactions?.spentAmount || 0} />
      )}
    </div>
  );
};

function calculatePreviousPeriod(
  currentPeriod: { start: Date; end: Date },
  budget: IBudget
) {
  if (!budget) return currentPeriod;

  const { start, end } = currentPeriod;
  switch (budget.period) {
    case "DAILY":
      return { start: subDays(start, 1), end: subDays(end, 1) };
    case "WEEKLY":
      return {
        start: subWeeks(start, 1),
        end: subDays(addWeeks(subWeeks(start, 1), 1), 1),
      };
    case "MONTHLY":
      return {
        start: subMonths(start, 1),
        end: subDays(addMonths(subMonths(start, 1), 1), 1),
      };
    case "QUARTERLY":
      return {
        start: subQuarters(start, 1),
        end: subDays(addQuarters(subQuarters(start, 1), 1), 1),
      };
    case "YEARLY":
      return {
        start: subYears(start, 1),
        end: subDays(addYears(subYears(start, 1), 1), 1),
      };
    case "CUSTOM":
      if (budget.isRecurring) {
        return {
          start: subDays(start, budget.duration || 0),
          end: subDays(end, budget.duration || 0),
        };
      } else {
        return currentPeriod;
      }
    default:
      return currentPeriod;
  }
}

function calculateNextPeriod(
  currentPeriod: { start: Date; end: Date },
  budget: IBudget
) {
  if (!budget) return currentPeriod;

  const { start, end } = currentPeriod;
  switch (budget.period) {
    case "DAILY":
      return { start: addDays(start, 1), end: addDays(end, 1) };
    case "WEEKLY":
      return {
        start: addWeeks(start, 1),
        end: subDays(addWeeks(addWeeks(start, 1), 1), 1),
      };
    case "MONTHLY":
      return {
        start: addMonths(start, 1),
        end: subDays(addMonths(addMonths(start, 1), 1), 1),
      };
    case "QUARTERLY":
      return {
        start: addQuarters(start, 1),
        end: subDays(addQuarters(addQuarters(start, 1), 1), 1),
      };
    case "YEARLY":
      return {
        start: addYears(start, 1),
        end: subDays(addYears(addYears(start, 1), 1), 1),
      };
    case "CUSTOM":
      if (budget.isRecurring) {
        return {
          start: addDays(start, budget.duration || 0),
          end: addDays(end, budget.duration || 0),
        };
      } else {
        return currentPeriod;
      }
    default:
      return currentPeriod;
  }
}

export default BudgetDetails;
