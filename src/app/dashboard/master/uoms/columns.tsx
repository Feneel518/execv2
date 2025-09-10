// src/app/(dashboard)/categories/_components/columns.tsx
"use client";

import DeleteAlert from "@/components/dashboard/categories/DeleteAlert";
import StatusBadge from "@/components/dashboard/categories/StatusBadge";
import UpsertDialog from "@/components/dashboard/categories/UpsertDialog";
import DeleteUomAlert from "@/components/dashboard/uoms/DeleteUomAlert";
import UpsertUomDialog from "@/components/dashboard/uoms/UpsertUomDialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Edit, Trash2 } from "lucide-react";

export type CategoryRow = {
  id: string;
  name: string;
  code: string;
};

export const columns: ColumnDef<CategoryRow>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(v) => row.toggleSelected(!!v)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 10,
  },

  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        className="-ml-3"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Name <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "code",
    header: "Code",
    cell: ({ row }) => (
      <span className="line-clamp-2">{row.original.code || "—"}</span>
    ),
  },

  {
    id: "actions",
    header: "",
    cell: ({ row }) => {
      const item = row.original;
      return (
        <div className="flex justify-end gap-2">
          <UpsertUomDialog
            initial={item}
            trigger={
              <Button variant="outline" size="icon">
                <Edit className="h-4 w-4" />
              </Button>
            }
          />
          <DeleteUomAlert ids={[item.id]}>
            <Button variant="destructive" size="icon">
              <Trash2 className="h-4 w-4" />
            </Button>
          </DeleteUomAlert>
        </div>
      );
    },
    enableHiding: false,
  },
];
