import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { FC } from "react";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import { listWarehouse } from "@/lib/actions/warehouseActions";

interface pageProps {}

const page: FC<pageProps> = async ({}) => {
  const data = await listWarehouse();
  return (
    <Card className="space-y-6 font-thin ">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight">Warehouses</h1>
            <p className="text-sm text-muted-foreground">
              Create and manage warehouses.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <DataTable columns={columns} data={data} page="warehouse" />
      </CardContent>
    </Card>
  );
};

export default page;
