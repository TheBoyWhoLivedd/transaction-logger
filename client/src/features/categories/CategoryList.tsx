import { useAuth } from "@clerk/clerk-react";
import { useGetCategoriesQuery } from "./categoriesApiSlice";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoriesClient } from "./components/client";

const CategoryList = () => {
  const { userId } = useAuth();
  const {
    data: categories,
    isLoading,
    isSuccess,
  } = useGetCategoriesQuery(
    { userId: userId || "" },
    { pollingInterval: 360000, skip: !userId }
  );

  if (isLoading)
    return (
      <div className="mx-auto -mt-6 w-full max-w-screen-2xl pb-10">
        <Card className="border-none drop-shadow-sm">
          <CardHeader>
            <Skeleton className="h-8 w-48" />
          </CardHeader>
          <CardContent>
            <div className="flex h-[500px] w-full items-center justify-center">
              <Loader2 className="size-6 animate-spin text-slate-300" />
            </div>
          </CardContent>
        </Card>
      </div>
    );

  if (isSuccess) {
    const transformedCategories = categories.ids.map(
      (categoryId) => categories.entities[categoryId]
    );

    return (
      <div className="mx-auto -mt-6 w-full max-w-screen-2xl pb-10">
        <CategoriesClient data={transformedCategories} />
      </div>
    );
  }

  return null;
};

export default CategoryList;