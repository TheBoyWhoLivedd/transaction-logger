import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import React from "react";
import TransactionForm from "./TransactionsForm";
import { useMedia } from "react-use";
import { Drawer } from "vaul";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";

interface CreateTransactionDialogProps {
  categories: ITransactionCategory[];
}

export function CreateTransactionDialog({
  categories,
}: CreateTransactionDialogProps) {
  const [open, setOpen] = React.useState(false);

  const isMobile = useMedia("(max-width: 1024px)", false);

  if (isMobile) {
    return (
      <Drawer.Root open={open} onOpenChange={setOpen}>
        <Drawer.Trigger asChild>
          <Button>Create Transaction</Button>
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay>
            <div className="fixed inset-0 bg-gray-900/40 dark:bg-black/40" />
          </Drawer.Overlay>
          <Drawer.Content className="bg-background flex flex-col rounded-t-[10px] mt-24 h-[85vh] fixed bottom-0 left-0 right-0 outline-none">
            <div className=" pt-0 bg-background rounded-t-[10px] flex-1 overflow-y-auto">
              <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-gray-300 dark:bg-neutral-700 mb-8" />
              <div className="p-2 mx-auto">
                <TransactionForm
                  initialData={null}
                  categories={categories}
                  onOpenChange={setOpen}
                />
              </div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button>Create Transaction</Button>
      </DialogTrigger>
      <DialogContent>
        <VisuallyHidden.Root>
          <DialogHeader>
            <DialogTitle>Create Transaction</DialogTitle>
            <DialogDescription id="transaction-form-description">
              Form to create a new transaction
            </DialogDescription>
          </DialogHeader>
        </VisuallyHidden.Root>
        <TransactionForm
          initialData={null}
          categories={categories}
          onOpenChange={setOpen}
        />
      </DialogContent>
    </Dialog>
  );
}
