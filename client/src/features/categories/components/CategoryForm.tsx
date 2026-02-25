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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  useAddNewCategoryMutation,
  useUpdateCategoryMutation,
} from "../categoriesApiSlice";
import { AlertModal } from "@/components/modals/alert-modal";
import { Heading } from "@/components/ui/heading";
import { ReloadIcon } from "@radix-ui/react-icons";
import { useState } from "react";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@clerk/clerk-react";

const schema = z.object({
  name: z.string().min(3),
});

type CategoryFormValues = z.infer<typeof schema>;

interface CategoryFormProps {
  initialData: ITransactionCategory | null;
  onOpenChange?: (arg: boolean) => void;
}

const CategoryForm: React.FC<CategoryFormProps> = ({
  initialData,
  onOpenChange,
}) => {
  const [addNewCategory, { isLoading }] = useAddNewCategoryMutation();
  const [updateCategory, { isLoading: isUpdateLoading }] =
    useUpdateCategoryMutation();

  const [open, setOpen] = useState(false);

  const { userId } = useAuth();

  const title = initialData ? "Edit Category" : "Add Category";
  const description = initialData
    ? "Update the category details"
    : "Add a new Category";
  const action = initialData ? "Save changes" : "Create";

  const defaultValues = initialData ? { ...initialData } : { name: "" };

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  let toastId: string | number;
  async function onSubmit(data: z.infer<typeof schema>) {
    const finalData = {
      ...data,
      clerkId: userId,
    };
    if (!initialData) {
      try {
        toastId = toast.loading("Adding Category");
        const response = await addNewCategory({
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
        toastId = toast.loading("Updating Category");
        const response = await updateCategory({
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

  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={() => {}}
        loading={false}
      />
      <div className="sticky top-0 bg-background z-10 pb-4">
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
          </div>
        </div>
        <Separator className="mt-4" />
      </div>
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
                  <Input placeholder="Enter Category Name" {...field} />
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

export default CategoryForm;
