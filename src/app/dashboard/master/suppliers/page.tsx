import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { FC } from "react";
import { DataTable } from "../warehouses/data-table";
import SupplierDataTable from "./supplier-data-table";
import { supplierParams } from "@/lib/queries/Suppliers/SupplierParams";
import { db } from "@/lib/prisma/db";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import UpsertSupplierDialog from "@/components/dashboard/Supplier/UpsertSupplierDialog";

interface pageProps {
  searchParams: Record<string, string | string[] | undefined>;
}

const page: FC<pageProps> = async ({ searchParams }) => {
  const sp = await searchParams;

  // Parse and normalize URL params safely (typed + defaults from nuqs)
  const qp = supplierParams.parse(sp);

  const page = Math.max(1, qp.page);
  const pageSize = Math.min(Math.max(1, qp.pageSize), 100);
  const skip = (page - 1) * pageSize;

  const where =
    qp.search.trim().length > 0
      ? {
          OR: [
            { name: { contains: qp.search, mode: "insensitive" } },
            { slug: { contains: qp.search, mode: "insensitive" } },
            { typeNumber: { contains: qp.search, mode: "insensitive" } },
          ],
        }
      : {};

  // Guard sortBy to allowed columns only, fall back to createdAt
  const allowedSorts = new Set(["createdAt", "name", "slug", "typeNumber"]);
  const sortBy = allowedSorts.has(qp.sortBy) ? qp.sortBy : "createdAt";
  const sortDir = qp.sortDir === "asc" ? "asc" : "desc";
  const orderBy = { [sortBy]: sortDir } as const;

  const [rows, total] = await Promise.all([
    db.supplier.findMany({
      where:
        qp.search.trim().length > 0
          ? {
              OR: [
                { name: { contains: qp.search, mode: "insensitive" } },
                { gstin: { contains: qp.search, mode: "insensitive" } },
                { email: { contains: qp.search, mode: "insensitive" } },
              ],
            }
          : {},
      orderBy,
      skip,
      take: pageSize,
    }),
    db.supplier.count({
      where:
        qp.search.trim().length > 0
          ? {
              OR: [
                { name: { contains: qp.search, mode: "insensitive" } },
                { gstin: { contains: qp.search, mode: "insensitive" } },
                { email: { contains: qp.search, mode: "insensitive" } },
              ],
            }
          : {},
    }),
  ]);

  return (
    <Card className="space-y-6 font-thin ">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight">Suppliers</h1>
            <p className="text-sm text-muted-foreground">
              Create and manage suppliers.
            </p>
          </div>
          <div className="">
            <UpsertSupplierDialog
              trigger={
                <Button variant="outline">
                  <Plus></Plus>New Supplier
                </Button>
              }
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <SupplierDataTable
          data={rows}
          total={total}
          page={page}
          search={qp.search}
          pageSize={pageSize}
          sortBy={sortBy as "createdAt"}
          sortDir={(sortDir as "asc") || "desc"}></SupplierDataTable>
      </CardContent>
    </Card>
  );
};

export default page;
