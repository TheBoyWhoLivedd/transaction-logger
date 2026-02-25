import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertModal } from "@/components/modals/alert-modal";
import {
  CopyIcon,
  Pencil1Icon,
  TrashIcon,
} from "@radix-ui/react-icons";
import { toast } from "sonner";
import { useDeleteTransactionMutation } from "../transactionsApiSlice";
import { UpdateTransactionSheet } from "./update-transaction-sheet";
import { useAuth } from "@clerk/clerk-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CellActionProps {
  data: ITransaction;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [deleteTransaction, { isLoading: isDeleteLoading }] =
    useDeleteTransactionMutation();

  const [open, setOpen] = useState(false);
  const { userId } = useAuth();

  const [showUpdateTransactionSheet, setShowUpdateTransactionSheet] =
    useState(false);

  let toastId: string | number;

  const onConfirm = async () => {
    try {
      toastId = toast.loading("Deleting Transaction");
      const deleteResponse = await deleteTransaction({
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
      toast.error("Failed to delete the transaction.", { id: toastId });
    }
  };

  const onCopy = (id: string) => {
    navigator.clipboard.writeText(id);
    toast.success("Transaction ID copied to clipboard!");
  };

  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={onConfirm}
        loading={isDeleteLoading}
      />
      {showUpdateTransactionSheet && (
         <div className="flex flex-col items-start md:items-center gap-x-2 gap-y-2 md:flex-row">

           <UpdateTransactionSheet
             open={showUpdateTransactionSheet}
             onOpenChange={setShowUpdateTransactionSheet}
             initialData={data}
           />
         </div>
      )}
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
                onClick={() => setShowUpdateTransactionSheet(true)}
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
