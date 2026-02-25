import { DataTable } from "@/components/ui/data-table";
import { type Table as TanstackTable } from "@tanstack/react-table";

import { CreateTransactionDialog } from "./create-transaction-dialog";
import { AiUploadDialog } from "./ai-upload-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TransactionsClientProps {
  categories: ITransactionCategory[];
  table: TanstackTable<ITransaction>;
}

export const TransactionsClient: React.FC<TransactionsClientProps> = ({
  categories,
  table,
}) => {
  return (
    <Card className="border-none drop-shadow-sm">
      <CardHeader className="gap-y-2 md:flex-row md:items-center md:justify-between">
        <CardTitle className="line-clamp-1 text-xl">
          Transactions ({table.getFilteredRowModel().rows.length})
        </CardTitle>

        <div className="flex flex-col items-start md:items-center gap-x-2 gap-y-2 md:flex-row">
          <CreateTransactionDialog categories={categories} />
          <AiUploadDialog />
        </div>
      </CardHeader>
      <CardContent>
        <DataTable searchKey="description" table={table} />
      </CardContent>
    </Card>
  );
};
