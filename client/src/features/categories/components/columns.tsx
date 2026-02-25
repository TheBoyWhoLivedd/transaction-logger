import { ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";

export const categoryColumns: ColumnDef<ITransactionCategory>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    id: "actions",
    cell: ({ row }) => <CellAction data={row.original} />,
  },
];
