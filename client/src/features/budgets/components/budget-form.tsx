import * as z from "zod";
import { MultiSelect, Option } from "@/components/ui/multiple-selector";
import {
  useAddNewBudgetMutation,
  useDeleteBudgetMutation,
  useUpdateBudgetMutation,
} from "../budgetsApiSlice";
import { DefaultValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { DatePickerSimple } from "@/components/ui/date-picker-simple";
import { Button } from "@/components/ui/button";
import { ReloadIcon } from "@radix-ui/react-icons";
import { useAuth } from "@clerk/clerk-react";
import { Separator } from "@/components/ui/separator";
import { TrashIcon } from "lucide-react";
import { AlertModal } from "@/components/modals/alert-modal";
import { useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useAddNewCategoryMutation } from "@/features/categories/categoriesApiSlice";
import { Heading } from "@/components/ui/heading";

const schema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  amount: z.number().min(0),
  startDate: z.date(),
  period: z.enum([
    "DAILY",
    "WEEKLY",
    "MONTHLY",
    "QUARTERLY",
    "YEARLY",
    "CUSTOM",
  ]),
  duration: z.number().nullable(),
  isRecurring: z.boolean().nullable(),
  categories: z.array(
    z.object({
      label: z.string(),
      value: z.string(),
    })
  ),
});

type BudgetFormValues = z.infer<typeof schema>;

interface BudgetFormProps {
  initialData?: BudgetFormValues | null;
  categories: Option[];
  onOpenChange?: (arg: boolean) => void;
}

const BudgetForm: React.FC<BudgetFormProps> = ({
  initialData,
  categories,
  onOpenChange,
}) => {
  const [addNewBudget, { isLoading }] = useAddNewBudgetMutation();
  const [updateBudget, { isLoading: isUpdateLoading }] =
    useUpdateBudgetMutation();
  const [deleteBudget, { isLoading: isDeleteLoading }] =
    useDeleteBudgetMutation();
  const [open, setOpen] = useState(false);
  const { userId } = useAuth();

  const title = initialData ? "Edit Budget" : "Add Budget";
  const description = initialData ? "Edit a Budget." : "Add a new Budget";
  const action = initialData ? "Save changes" : "Create";

  const defaultValues: DefaultValues<BudgetFormValues> = initialData
    ? {
        ...initialData,
        amount: Number(initialData.amount),
        startDate: new Date(initialData.startDate),
      }
    : {
        name: "",
        amount: 0,
        startDate: new Date(),
        period: "MONTHLY",
        categories: [],
        duration: null,
        isRecurring: null,
      };

  const [addNewCategory] = useAddNewCategoryMutation();

  const form = useForm<BudgetFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
    shouldUnregister: true,
  });

  const period = form.watch("period");

  useEffect(() => {
    if (period !== "CUSTOM") {
      form.setValue("duration", null);
      form.setValue("isRecurring", null);
    }
  }, [period]);

  let toastId: string | number;

  const handleCategoryCreate = async (name: string) => {
    try {
      toastId = toast.loading("Creating Category");
      const response = await addNewCategory({ name, clerkId: userId }).unwrap();
      toast.success(`Category "${name}" created!`, {
        id: toastId,
      });
      const newCategory: Option = { value: response.id, label: name };

      const currentCategories = form.getValues("categories") || [];
      form.setValue("categories", [...currentCategories, newCategory]);
    } catch (error) {
      toast.dismiss(toastId);
      console.error("Failed to create category:", error);
    }
  };
  async function onSubmit(data: z.infer<typeof schema>) {
    console.log("data", data);

    const finalData = {
      ...data,
      startDate: data.startDate
        .toLocaleDateString("en-US", {
          month: "2-digit",
          day: "2-digit",
          year: "numeric",
        })
        .replace(/\//g, "/"),
      categories: data.categories.map((category) => category.value),
      clerkId: userId,
    };
    if (!initialData) {
      try {
        toastId = toast.loading("Adding Budget");
        const response = await addNewBudget({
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
        toastId = toast.loading("Updating Budget");
        const response = await updateBudget({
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
      toastId = toast.loading("Deleting Budget");
      const deleteResponse = await deleteBudget({
        id: initialData!.id,
        clerkId: userId,
      });
      if ("data" in deleteResponse && deleteResponse.data) {
        toast.success(`${deleteResponse.data.message}`, {
          id: toastId,
        });
      }
      onOpenChange && onOpenChange(false);
    } catch (error) {
      toast.dismiss(toastId);
      console.log(error);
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
      <div className="flex items-center justify-between mt-3">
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
      <Separator />
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid grid-cols-1 gap-6 mt-4"
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Name" {...field} />
                </FormControl>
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
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="period"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Period</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a period" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="DAILY">Daily</SelectItem>
                    <SelectItem value="WEEKLY">Weekly</SelectItem>
                    <SelectItem value="MONTHLY">Monthly</SelectItem>
                    <SelectItem value="QUARTERLY">Quarterly</SelectItem>
                    <SelectItem value="YEARLY">Yearly</SelectItem>
                    <SelectItem value="CUSTOM">Custom</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          {period === "CUSTOM" && (
            <>
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration (in days)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Enter Duration"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="isRecurring"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">
                        Recurring Budget
                      </FormLabel>
                      <FormDescription>
                        Is this a recurring budget?
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value ?? false}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </>
          )}
          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start Date</FormLabel>
                <FormControl>
                  <DatePickerSimple
                    value={field.value}
                    onChange={(date) => field.onChange(date)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="categories"
            render={({ field }) => {
              return (
                <FormItem>
                  <FormLabel>Categories</FormLabel>
                  <FormControl>
                    <MultiSelect
                      options={categories}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select Categories... (Type to search)"
                      onCreate={handleCategoryCreate}
                      emptyIndicator={
                        <p className="text-center text-lg leading-10 text-gray-600 dark:text-gray-400">
                          No Categories found.
                        </p>
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              );
            }}
          />
        </form>
      </Form>
    </>
  );
};

export default BudgetForm;
