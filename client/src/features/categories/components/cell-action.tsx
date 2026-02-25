import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertModal } from "@/components/modals/alert-modal";
import {
  CopyIcon,
  Pencil1Icon,
  TrashIcon,
} from "@radix-ui/react-icons";
import { toast } from "sonner";
import { useDeleteCategoryMutation } from "../categoriesApiSlice";
import { UpdateCategoryDialog } from "./update-category-dialog";
import { useAuth } from "@clerk/clerk-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CellActionProps {
  data: ITransactionCategory;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [deleteCategory, { isLoading: isDeleteLoading }] =
    useDeleteCategoryMutation();

  const [open, setOpen] = useState(false);
  const { userId } = useAuth();

  const [showUpdateCategoryDialog, setShowUpdateCategoryDialog] =
    useState(false);

  let toastId: string | number;

  const onConfirm = async () => {
    try {
      toastId = toast.loading("Deleting Category");
      const deleteResponse = await deleteCategory({
        id: data.id,
        clerkId: userId,
      });
      if ("data" in deleteResponse && deleteResponse.data) {
        toast.success(`${deleteResponse.data.message}`, {
          id: toastId,
        });
      }
      setOpen(false);
    } catch (error) {
      toast.dismiss(toastId);
      console.log(error);
      toast.error("Failed to delete the category.", { id: toastId });
    }
  };

  const onCopy = (id: string) => {
    navigator.clipboard.writeText(id);
    toast.success("Category ID copied to clipboard!");
  };

  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={onConfirm}
        loading={isDeleteLoading}
      />
      <UpdateCategoryDialog
        open={showUpdateCategoryDialog}
        onOpenChange={setShowUpdateCategoryDialog}
        initialData={data}
      />
      <TooltipProvider>
        <div className="flex items-center space-x-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className="size-8 p-0 hover:bg-gray-200"
                onClick={() => onCopy(data.id)}
              >
                <CopyIcon className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Copy Id</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className="size-8 p-0 hover:bg-gray-200"
                onClick={() => setShowUpdateCategoryDialog(true)}
              >
                <Pencil1Icon className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Update</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className="size-8 p-0 hover:bg-gray-200"
                onClick={() => setOpen(true)}
              >
                <TrashIcon className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Delete</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </>
  );
};
