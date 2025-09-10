import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { db } from "@/lib/prisma/db";
import { productParams } from "@/lib/queries/Products/productParams";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import Link from "next/link";
import { FC } from "react";
import PuchaseOrderDataTable from "./PuchaseOrderDataTable";

interface pageProps {
  searchParams: Record<string, string | string[] | undefined>;
}

const page: FC<pageProps> = async ({ searchParams }) => {
  const sp = await searchParams;

  // Parse and normalize URL params safely (typed + defaults from nuqs)
  const qp = productParams.parse(sp);

  const page = Math.max(1, qp.page);
  const pageSize = Math.min(Math.max(1, qp.pageSize), 100);
  const skip = (page - 1) * pageSize;
  // Guard sortBy to allowed columns only, fall back to createdAt
  const allowedSorts = new Set(["createdAt", "name", "slug", "typeNumber"]);
  const sortBy = allowedSorts.has(qp.sortBy) ? qp.sortBy : "createdAt";
  const sortDir = qp.sortDir === "asc" ? "asc" : "desc";
  const orderBy = { [sortBy]: sortDir } as const;

  const [rows, total] = await Promise.all([
    db.purchaseOrder.findMany({
      where:
        qp.search.trim().length > 0
          ? {
              OR: [
                {
                  supplier: {
                    name: { contains: qp.search, mode: "insensitive" },
                  },
                },
                { notes: { contains: qp.search, mode: "insensitive" } },
                {
                  poNo: Number.isFinite(Number(qp.search))
                    ? Number(qp.search)
                    : undefined,
                },
              ].filter(Boolean) as any,
            }
          : {},
      orderBy,
      skip,
      take: pageSize,
      select: {
        id: true,
        poNo: true,
        year: true,
        status: true,
        orderDate: true,
        expectedDate: true,
        grandTotal: true,
        supplier: { select: { id: true, name: true } },
      },
    }),
    db.product.count({
      where:
        qp.search.trim().length > 0
          ? {
              OR: [
                {
                  supplier: {
                    name: { contains: qp.search, mode: "insensitive" },
                  },
                },
                { notes: { contains: qp.search, mode: "insensitive" } },
                {
                  poNo: Number.isFinite(Number(qp.search))
                    ? Number(qp.search)
                    : undefined,
                },
              ].filter(Boolean) as any,
            }
          : {},
    }),
  ]);

  return (
    <Card className="space-y-6 font-thin ">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight">
              Purchase Orders
            </h1>
            <p className="text-sm text-muted-foreground">
              Create and manage purchase orders.
            </p>
          </div>
          <Link
            href={"/dashboard/purchase/purchase-orders/new"}
            className={cn(buttonVariants(), "flex items-center")}>
            <Plus></Plus> Create New Purchase Order
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <PuchaseOrderDataTable
          data={rows}
          total={total}
          page={page}
          pageSize={pageSize}
          search={qp.search}
          sortBy={sortBy}
          sortDir={sortDir}
        />
      </CardContent>
    </Card>
  );
};

export default page;
