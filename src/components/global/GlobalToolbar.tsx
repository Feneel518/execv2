import { FC } from "react";
import UpsertWarehouseDialog from "../dashboard/warehouse/UpsertWarehouseDialog";
import { Plus } from "lucide-react";
import { Button } from "../ui/button";
import { Table } from "@tanstack/react-table";
import DeleteWarehouseAlert from "../dashboard/warehouse/DeleteWarehouseAlert";

interface GlobalToolbarProps {
  page: "warehouses" | "warehouseColumn";
  table: any;
}

const GlobalToolbar: FC<GlobalToolbarProps> = ({ page, table }) => {
  const selected = table.getFilteredSelectedRowModel().rows;
  const ids = selected.map((r: any) => r.original.id) as string[];
  let content;
  switch (page) {
    case "warehouses":
      content = (
        <div className="flex items-center gap-2">
          <UpsertWarehouseDialog
            trigger={
              <Button variant="outline">
                <Plus></Plus>New {page}
              </Button>
            }></UpsertWarehouseDialog>

          {ids.length > 0 && (
            <DeleteWarehouseAlert ids={ids}>
              <Button variant="destructive">Delete {ids.length}</Button>
            </DeleteWarehouseAlert>
          )}
        </div>
      );
  }
  return <div>{content}</div>;
};

export default GlobalToolbar;
