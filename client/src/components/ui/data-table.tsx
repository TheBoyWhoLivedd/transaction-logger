"use client";

import { flexRender, type Table as TanstackTable } from '@tanstack/react-table'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
// import { DataTableFacetedFilter } from "../data-table-faceted-filter";
// import { statuses } from "@/app/dashboard/admin/affiliates/components/columns";

import { Cross2Icon } from "@radix-ui/react-icons";
import { DataTablePagination } from "./data-table-pagination";
// import { DataTableFacetedFilter } from "./data-table-faceted-filter";
// import { priorities, statuses } from "@/features/tasks/components/columns";

interface DataTableProps<TData> {
  table: TanstackTable<TData>
  searchKey?: string
}

export function DataTable<TData>({ table, searchKey }: DataTableProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0
  // const doesColumnExist = (columnId: string) => {
  //   const column = table.getColumn(columnId);
  //   return column !== undefined;
  // };

  return (
    <div>
      <div className="flex items-center py-4 gap-2">
        {searchKey && (
          <Input
            placeholder="Search"
            value={(table.getColumn(searchKey)?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn(searchKey)?.setFilterValue(event.target.value)
          }
            className="max-w-sm"
          />
        )}
        {/* {doesColumnExist("status") && (
          <DataTableFacetedFilter
            column={table.getColumn("status")}
            title="Status"
            options={statuses}
          />
        )}
        {doesColumnExist("taskWeight") && (
          <DataTableFacetedFilter
            column={table.getColumn("taskWeight")}
            title="Priority"
            options={priorities}
          />
        )} */}
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-8 px-2 lg:px-3"
          >
            Reset
            <Cross2Icon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={table.getAllColumns().length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-col gap-2.5">
        <DataTablePagination table={table} />
      </div>
    </div>
  );
}
