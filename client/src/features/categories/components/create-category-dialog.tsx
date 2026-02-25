import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import React from "react";
import CategoryForm from "./CategoryForm";
import { useMedia } from "react-use";
import { Drawer } from "vaul";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";

export function CreateCategoryDialog() {
  const [open, setOpen] = React.useState(false);

  const isMobile = useMedia("(max-width: 1024px)", false);

  if (isMobile) {
    return (
      <Drawer.Root open={open} onOpenChange={setOpen}>
        <Drawer.Trigger asChild>
          <Button>Create Category</Button>
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay>
            <div className="fixed inset-0 bg-gray-900/40 dark:bg-black/40" />
          </Drawer.Overlay>
          <Drawer.Content className="bg-background flex flex-col rounded-t-[10px] mt-24 h-[85vh] fixed bottom-0 left-0 right-0 outline-none">
            <div className="p-4 pt-0 bg-background rounded-t-[10px] flex-1 overflow-y-auto">
              <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-gray-300 dark:bg-neutral-700 mb-8" />
              <div className="p-2 mx-auto">
                <CategoryForm
                  initialData={null}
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
        <Button>Create Category</Button>
      </DialogTrigger>
      <DialogContent>
        <VisuallyHidden.Root>
          <DialogHeader>
            <DialogTitle>Create Category</DialogTitle>
            <DialogDescription id="category-form-description">
              Form to create a new category
            </DialogDescription>
          </DialogHeader>
        </VisuallyHidden.Root>
        <CategoryForm
          initialData={null}
          onOpenChange={setOpen}
        />
      </DialogContent>
    </Dialog>
  );
}
