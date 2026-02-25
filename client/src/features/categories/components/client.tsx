
import { categoryColumns } from "./columns";
import { CreateCategoryDialog } from "./create-category-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoriesDataTable } from "./categories-data-table";

interface CategoriesClientProps {
  data: ITransactionCategory[];
}

export const CategoriesClient: React.FC<CategoriesClientProps> = ({ data }) => {
  return (
    <Card className="border-none drop-shadow-sm">
      <CardHeader className="gap-y-2 md:flex-row md:items-center md:justify-between">
        <CardTitle className="line-clamp-1 text-xl">
          Categories ({data.length})
        </CardTitle>
        <div className="flex flex-col items-start md:items-center gap-x-2 gap-y-2 md:flex-row">
          <CreateCategoryDialog />
        </div>
      </CardHeader>
      <CardContent>
        <CategoriesDataTable
          searchKey="name"
          columns={categoryColumns}
          data={data}
        />
      </CardContent>
    </Card>
  );
};