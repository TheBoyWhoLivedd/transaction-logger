// Start of Selection
import React from "react";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import { useGetCategoriesQuery } from "../categories/categoriesApiSlice";
import BudgetForm from "./components/budget-form";
import { useGetBudgetsQuery } from "./budgetsApiSlice";
import { PlusCircle } from "lucide-react";
import BudgetCard from "./components/budget-card";
import { Drawer } from "vaul";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useMedia } from "react-use";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export interface TransformedBudget {
  amount: number;
  categories: {
    label: string;
    value: string;
  }[];
  period: "DAILY" | "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY" | "CUSTOM";
  id: string;
  userId: string;
  name: string;
  startDate: Date;
  duration: number | null;
  isRecurring: boolean | null;
  createdAt: string;
  updatedAt: string;
  spentAmount: number;
  currentPeriod: {
    startDate: Date;
    endDate: Date;
  };
}

const BudgetList = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [selectedBudget, setSelectedBudget] =
    useState<TransformedBudget | null>(null);

  const { userId } = useAuth();
  const isMobile = useMedia("(max-width: 1024px)", false);

  const {
    data: budgets,
    isLoading: isLoadingBudgets,
    // isSuccess: isSuccessBudgets,
  } = useGetBudgetsQuery(
    { userId: userId || "" },
    { pollingInterval: 360000, skip: !userId }
  );

  const { data: categories, isLoading: isLoadingCategories } =
    useGetCategoriesQuery(
      { userId: userId || "" },
      { pollingInterval: 360000, skip: !userId }
    );

  if (isLoadingCategories || isLoadingBudgets) return <div>Loading...</div>;

  const transformedCategories =
    categories?.ids.map((categoryId) => {
      const category = categories?.entities[categoryId];
      return {
        label: category?.name || "",
        value: category?.id || "",
      };
    }) || [];

  const transformedBudgets = budgets?.ids.map((budgetId) => {
    const budget = budgets?.entities[budgetId];
    console.log("budget", budget);

    return {
      ...budget,
      amount: Number(budget.amount),
      spentAmount: Number(budget.spentAmount),
      categories: budget.categories?.map((cat) => ({
        label: cat.category.name,
        value: cat.categoryId,
      })),
    };
  });

  const handleEditClick = (
    budget: TransformedBudget,
    event: React.MouseEvent
  ) => {
    setSelectedBudget(budget);
    setIsSheetOpen(true);
    event.stopPropagation();
  };

  return (
    <div className="p-4 max-w-screen-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Budget List</h1>
      {transformedBudgets && transformedBudgets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {transformedBudgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onEdit={handleEditClick}
            />
          ))}
        </div>
      ) : (
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertCircle className="mr-2 h-4 w-4 text-muted-foreground" />
              No Budgets Found
            </CardTitle>
            <CardDescription>
              You haven't created any budgets yet.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Click the "Add Budget" button below to create your first budget
              and start managing your finances.
            </p>
          </CardContent>
        </Card>
      )}

      <Button
        className="fixed bottom-4 right-4"
        onClick={() => setIsDialogOpen(true)}
      >
        <PlusCircle className="mr-2 h-4 w-4" /> Add Budget
      </Button>

      {isMobile ? (
        <Drawer.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-black/40" />
            <Drawer.Content className="bg-white flex flex-col fixed bottom-0 left-0 right-0 max-h-[82vh] rounded-t-[10px] dark:bg-neutral-900">
              <div className="max-w-md w-full mx-auto overflow-auto p-4 rounded-t-[10px]">
                <Drawer.Handle />
                <div className="mt-8">
                  <BudgetForm
                    categories={transformedCategories}
                    onOpenChange={setIsDialogOpen}
                  />
                </div>
              </div>
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.Root>
      ) : (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <BudgetForm
              categories={transformedCategories}
              onOpenChange={setIsDialogOpen}
            />
          </DialogContent>
        </Dialog>
      )}

      {isMobile ? (
        <Drawer.Root open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-black/40" />
            <Drawer.Content className="bg-white flex flex-col fixed bottom-0 left-0 right-0 max-h-[82vh] rounded-t-[10px] dark:bg-neutral-900">
              <div className="max-w-md w-full mx-auto overflow-auto p-4 rounded-t-[10px]">
                <Drawer.Handle />
                <div className="mt-8">
                  <BudgetForm
                    categories={transformedCategories}
                    initialData={selectedBudget}
                    onOpenChange={setIsSheetOpen}
                  />
                </div>
              </div>
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.Root>
      ) : (
        <Dialog open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <DialogContent>
            <BudgetForm
              categories={transformedCategories}
              initialData={selectedBudget}
              onOpenChange={setIsSheetOpen}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default BudgetList;
