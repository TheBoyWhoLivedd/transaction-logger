import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { format } from "date-fns";

interface ITransaction {
  id: string;
  categoryId: string;
  amount: string;
  transactionDate: string;
  createdAt: string;
  description: string;
  type: string;
  userId: string;
  category: {
    id: string;
    name: string;
    description: string | null;
    userId: string;
  };
}

export interface TransactionsData {
  transactions: ITransaction[];
  spentAmount: number;
}

const columns: ColumnDef<ITransaction>[] = [
  {
    accessorKey: "transactionDate",
    header: "Date",
    cell: ({ row }) =>
      format(new Date(row.original.transactionDate), "dd/MM/yyyy"),
  },
  {
    accessorKey: "description",
    header: "Description",
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => `UGX ${Number(row.original.amount).toLocaleString()}`,
  },
  {
    accessorKey: "category.name",
    header: "Category",
  },
  {
    accessorKey: "type",
    header: "Type",
  },
];

const TransactionsTable: React.FC<TransactionsData> = ({ transactions, spentAmount }) => {
  console.log("Received transactions", transactions);

  const table = useReactTable({
    data: transactions,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <>
      <div className="mb-4">
        <strong>Total Spent:  </strong> 
        {`UGX ${Number(spentAmount).toLocaleString()}`}
      </div>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext()
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
};

export default TransactionsTable;
