import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
// import Cleave from "cleave.js/react";
import {
  useAddNewTransactionMutation,
  useDeleteTransactionMutation,
  useUpdateTransactionMutation,
} from "../transactionsApiSlice";

import { AlertModal } from "@/components/modals/alert-modal";
import { Heading } from "@/components/ui/heading";
import { ReloadIcon, TrashIcon } from "@radix-ui/react-icons";
import { useState } from "react";
import { Separator } from "@/components/ui/separator";
import {
  useAddNewCategoryMutation,
  useDeleteCategoryMutation,
} from "../../categories/categoriesApiSlice";
import { Combobox, Option } from "@/components/ui/combobox";
import { useAuth } from "@clerk/clerk-react";
import { DatePickerSimple } from "@/components/ui/date-picker-simple";
import { useMedia } from "react-use";

const schema = z.object({
  amount: z.coerce.number().min(0),
  description: z.string().min(3),
  type: z.string().min(3).max(20),
  categoryId: z.string().nullable().optional(),
  transactionDate: z.date(),
});

type TransactionFormValues = z.infer<typeof schema>;

interface TransactionFormProps {
  initialData: ITransaction | null;
  categories: ITransactionCategory[];
  onOpenChange?: (arg: boolean) => void;
}

const TransactionForm: React.FC<TransactionFormProps> = ({
  initialData,
  categories,
  onOpenChange,
}) => {
  const [addNewTransaction, { isLoading }] = useAddNewTransactionMutation();
  const [updateTransaction, { isLoading: isUpdateLoading }] =
    useUpdateTransactionMutation();
  const [deleteTransaction, { isLoading: isDeleteLoading }] =
    useDeleteTransactionMutation();

  const [addNewCategory] = useAddNewCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const [open, setOpen] = useState(false);

  const { userId } = useAuth();

  console.log("date in transaction form", initialData?.transactionDate);

  const isMobile = useMedia("(max-width: 1024px)");

  const title = initialData ? "Edit Transaction" : "Add Transaction";
  const description = initialData
    ? "Update the transaction details"
    : "Add a new Transaction";
  const action = initialData ? "Save changes" : "Create";

  const defaultValues = initialData
    ? {
        ...initialData,
        transactionDate: new Date(initialData.transactionDate),
      }
    : {
        amount: 0,
        description: "",
        type: "",
        categoryId: "",
        transactionDate: new Date(),
      };

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
    shouldUnregister: true,
  });

  let toastId: string | number;
  async function onSubmit(data: z.infer<typeof schema>) {
    console.log("data", data);
 

    const finalData = {
      ...data,
      clerkId: userId,
      transactionDate: data.transactionDate.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }).replace(/\//g, '/'),
    };

    console.log("date in onSubmit", finalData.transactionDate);
    if (!initialData) {
      try {
        toastId = toast.loading("Adding Transaction");
        const response = await addNewTransaction({
          ...finalData,
        }).unwrap();
        toast.success(`${response.message}`, {
          id: toastId,
        });
        form.reset();
        onOpenChange && onOpenChange(false);
      } catch (error) {
        toast.dismiss(toastId);
      }
    } else {
      try {
        toastId = toast.loading("Updating Transaction");
        const response = await updateTransaction({
          id: initialData.id,
          ...finalData,
        }).unwrap();
        toast.success(`${response.message}`, {
          id: toastId,
        });
        onOpenChange && onOpenChange(false);
      } catch (error) {
        toast.dismiss(toastId);
      }
    }
  }
  const onDelete = async () => {
    try {
      toastId = toast.loading("Deleting Transaction");
      const deleteResponse = await deleteTransaction({
        id: initialData!.id,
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
    }
  };

  const handleCategorySelect = (option?: Option) => {
    form.setValue("categoryId", option?.id || "");
  };

  const handleCategoryCreate = async (name: string) => {
    try {
      toastId = toast.loading("Creating Category");
      const response = await addNewCategory({ name, clerkId: userId }).unwrap();
      console.log("Add category response", response);
      toast.success(`Category "${name}" created!`, {
        id: toastId,
      });
      // form.setValue("category_id", response.id);
    } catch (error) {
      toast.dismiss(toastId);
      console.error("Failed to create category:", error);
    }
  };

  const handleCategoryRemove = async () => {
    const categoryId = form.getValues("categoryId");
    if (!categoryId) return;

    try {
      toastId = toast.loading("Deleting Category");
      const response = await deleteCategory({
        id: categoryId,
        clerkId: userId,
      }).unwrap();
      if (response && response.success) {
        toast.success("Category deleted successfully", {
          id: toastId,
        });
        form.setValue("categoryId", "");
      }
    } catch (error) {
      toast.dismiss(toastId);
      console.error("Failed to delete category:", error);
    }
  };
  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={onDelete}
        loading={isDeleteLoading}
      />
      <div className="sticky top-0 bg-background z-10 px-4 pb-4">
        <div className="flex items-center justify-between pt-3 backdrop-blur-sm">
          <Heading title={title} description={description} />
          <div className="flex space-x-2">
            <Button
              disabled={isLoading || isUpdateLoading}
              onClick={form.handleSubmit(onSubmit)}
              size="sm"
            >
              {isLoading || isUpdateLoading ? (
                <ReloadIcon className="mr-2 w-4 h-4 animate-spin" />
              ) : null}
              {action}
            </Button>
            {initialData && (
              <Button
                disabled={isUpdateLoading || isLoading}
                variant="destructive"
                size="sm"
                onClick={() => setOpen(true)}
              >
                <TrashIcon className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
        <Separator className="mt-4" />
      </div>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className={`grid grid-cols-1 gap-6 mt-4 ${isMobile ? "p-4" : "p-0"}`}
        >
          <FormField
            control={form.control}
            name="transactionDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Transaction Date</FormLabel>
                <FormControl>
                  <DatePickerSimple
                    value={field.value}
                    onChange={(date) => field.onChange(date)}
                    validate={(date) =>
                      date > new Date() || date < new Date("1900-01-01")
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Description" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose Type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {["Income", "Expense"].map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Enter Amount"
                    {...field}
                    value={Number(field.value)}
                    onChange={(e) => field.onChange(e.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <FormControl>
                  <Combobox
                    options={categories.map((category) => ({
                      id: category.id,
                      name: category.name,
                    }))}
                    value={categories
                      .map((category) => ({
                        id: category.id,
                        name: category.name,
                      }))
                      .find((c) => c.id === field.value)}
                    onSelect={handleCategorySelect}
                    onCreate={handleCategoryCreate}
                    onRemove={handleCategoryRemove}
                    placeholder="Select or create a category"
                    emptyMessage="No Category Found"
                    autoFocus
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </form>
      </Form>
    </>
  );
};

export default TransactionForm;
