import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Utensils, Edit2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { TransformedBudget } from "../budget-list";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";

const getProgressColor = (progress: number) => {
  if (progress < 50) return "bg-green-500";
  if (progress < 80) return "bg-yellow-500";
  return "bg-red-500";
};

interface BudgetCardProps {
  budget: TransformedBudget;
  onEdit: (budget: TransformedBudget, event: React.MouseEvent) => void;
}

const BudgetCard: React.FC<BudgetCardProps> = ({ budget, onEdit }) => {
  const progress = (Number(budget.spentAmount) / Number(budget.amount)) * 100;
  const progressColor = getProgressColor(progress);
  const startDateString = format(
    new Date(budget.currentPeriod.startDate),
    "dd/MM/yyyy"
  );
  const endDateString = format(
    new Date(budget.currentPeriod.endDate),
    "dd/MM/yyyy"
  );

  const navigate = useNavigate();
  return (
    <Card
      className="w-full max-w-md mb-4 overflow-hidden transition-shadow hover:shadow-lg group"
      onClick={() => navigate(`/dash/budgets/details?id=${budget.id}&from=${budget.currentPeriod.startDate}&to=${budget.currentPeriod.endDate}`)}
    >
      <div className={`h-1 ${progressColor}`}></div>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-7 pb-2 relative">
        <CardTitle className="text-sm font-medium">
          <div className="flex items-center space-x-2">
            <Utensils className="w-4 h-4" />
            <span>{budget.name}</span>
          </div>
        </CardTitle>
        <span className="text-xs text-muted-foreground">
          {startDateString} - {endDateString}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="absolute right-2 top-0 opacity-0 group-hover:opacity-100 transition-opacity md:block hidden"
          onClick={(e) => onEdit(budget, e)}
        >
          <Edit2 className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="relative p-7 pt-0">
        <div className="text-2xl font-bold">
          {formatCurrency(budget.spentAmount)}{" "}
          <span className="text-sm font-normal text-muted-foreground">
            / {formatCurrency(budget.amount)}
          </span>
        </div>
        <Progress
          value={progress}
          indicatorClassName={progressColor}
          className="mt-2"
        />
        <div className="mt-2 text-xs text-muted-foreground flex justify-between">
          <span>Spent: {progress.toFixed(0)}%</span>
          <span>
            Balance:{" "}
            {formatCurrency(Number(budget.amount) - Number(budget.spentAmount))}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="absolute right-2 bottom-0 md:hidden"
          onClick={(e) => onEdit(budget, e)}
        >
          <Edit2 className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
};

export default BudgetCard;
