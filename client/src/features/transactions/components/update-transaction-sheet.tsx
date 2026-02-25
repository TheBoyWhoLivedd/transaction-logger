"use client";

import { Drawer } from "vaul";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import TransactionForm from "./TransactionsForm";
import { useGetCategoriesQuery } from "../../categories/categoriesApiSlice";
import { useAuth } from "@clerk/clerk-react";
import { useMedia } from "react-use";

interface UpdateTransactionDrawerProps {
  initialData: ITransaction;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UpdateTransactionSheet({
  initialData,
  open,
  onOpenChange,
}: UpdateTransactionDrawerProps) {
  const { userId } = useAuth();
  const { data: categories, isLoading } = useGetCategoriesQuery(
    { userId: userId || "" },
    {
      skip: !userId,
    }
  );

  const isMobile = useMedia("(max-width: 1024px)");

  if (isLoading || !categories) return <p>Loading...</p>;

  const transformedCategories = categories.ids.map(
    (categoryId) => categories.entities[categoryId]
  );

  return isMobile ? (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40" />
        <Drawer.Content className="bg-white flex flex-col fixed bottom-0 left-0 right-0 max-h-[82vh] rounded-t-[10px] dark:bg-neutral-900">
          <div className=" w-full mx-auto overflow-auto rounded-t-[10px]">
            <Drawer.Handle />
            <div className="mt-8">
              <TransactionForm
                initialData={initialData}
                categories={transformedCategories}
                onOpenChange={onOpenChange}
              />
            </div>
            {/* </div> */}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  ) : (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <TransactionForm
          initialData={initialData}
          categories={transformedCategories}
          onOpenChange={onOpenChange}
        />
      </DialogContent>
    </Dialog>
  );
}
