import { Dialog, DialogContent } from "@/components/ui/dialog";
import CategoryForm from "./CategoryForm";
import { useMedia } from "react-use";
import { Drawer } from "vaul";

interface UpdateCategoryDialogProps {
  initialData: ITransactionCategory;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UpdateCategoryDialog({
  initialData,
  open,
  onOpenChange,
}: UpdateCategoryDialogProps) {
  const isMobile = useMedia("(max-width: 1024px)", false);

  if (isMobile) {
    return (
      <Drawer.Root open={open} onOpenChange={onOpenChange}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-black/40" />
          <Drawer.Content className="bg-white flex flex-col fixed bottom-0 left-0 right-0 max-h-[82vh] rounded-t-[10px] dark:bg-neutral-900">
            <div className="max-w-md w-full mx-auto overflow-auto p-4 rounded-t-[10px]">
              <Drawer.Handle />
              <div className="mt-8">
                <CategoryForm
                  initialData={initialData}
                  onOpenChange={onOpenChange}
                />
              </div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <CategoryForm
          initialData={initialData}
          onOpenChange={onOpenChange}
        />
      </DialogContent>
    </Dialog>
  );
}
