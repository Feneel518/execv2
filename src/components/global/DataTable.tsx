"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";

export function DataTable<TData, TValue>({
  columns,
  data,
  manualPagination,
  manualSorting,
  pageIndex,
  pageSize,
  onPaginationChange,
  onSortingChange,
  pageCount,
}: {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  manualPagination?: boolean;
  manualSorting?: boolean;
  pageIndex?: number;
  pageSize?: number;
  onPaginationChange?: (p: { pageIndex: number; pageSize: number }) => void;
  onSortingChange?: (
    updater: SortingState | ((old: SortingState) => SortingState)
  ) => void;
  pageCount?: number;
}) {
  const [sorting, setSorting] = React.useState<SortingState>([]);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      pagination: { pageIndex: pageIndex ?? 0, pageSize: pageSize ?? 10 },
    },
    manualPagination: !!manualPagination,
    manualSorting: !!manualSorting,
    pageCount: manualPagination ? pageCount : undefined,
    onPaginationChange: (updater) => {
      const current = { pageIndex: pageIndex ?? 0, pageSize: pageSize ?? 10 };
      const next = typeof updater === "function" ? updater(current) : updater;
      onPaginationChange?.(next);
    },
    onSortingChange: (updater) => {
      setSorting((prev) =>
        typeof updater === "function" ? updater(prev) : updater
      );
      onSortingChange?.(updater);
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="rounded-xl border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50">
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((h) => (
                <th key={h.id} className="px-3 py-2 text-left font-medium">
                  {h.isPlaceholder
                    ? null
                    : flexRender(h.column.columnDef.header, h.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((r) => (
            <tr key={r.id} className="border-t">
              {r.getVisibleCells().map((c) => (
                <td key={c.id} className="px-3 py-2">
                  {flexRender(c.column.columnDef.cell, c.getContext())}
                </td>
              ))}
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td
                colSpan={columns.length}
                className="px-3 py-10 text-center text-muted-foreground"
              >
                No data
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
