import RawMaterialDataTable from "@/components/dashboard/raw-materials/RawMaterialDataTable";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { db } from "@/lib/prisma/db";
import { productParams } from "@/lib/queries/Products/productParams";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import Link from "next/link";
import { FC } from "react";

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
  const allowedSorts = new Set(["createdAt", "name"]);
  const sortBy = allowedSorts.has(qp.sortBy) ? qp.sortBy : "createdAt";
  const sortDir = qp.sortDir === "asc" ? "asc" : "desc";
  const orderBy = { [sortBy]: sortDir } as const;

  const [rows, total] = await Promise.all([
    db.rawMaterial.findMany({
      where:
        qp.search.trim().length > 0
          ? {
              OR: [{ name: { contains: qp.search, mode: "insensitive" } }],
            }
          : {},
      orderBy,
      skip,
      take: pageSize,
      select: {
        id: true,
        name: true,
        defaultCost: true,
        gstRate: true,
        hsnCode: true,
        createdAt: true,
      },
    }),
    db.rawMaterial.count({
      where:
        qp.search.trim().length > 0
          ? {
              OR: [{ name: { contains: qp.search, mode: "insensitive" } }],
            }
          : {},
    }),
  ]);

  const rawMaterials = rows.map((p) => {
    return {
      id: p.id,
      name: p.name,
      defaultCost: p.defaultCost,
      gstRate: p.gstRate,
      hsnCode: p.hsnCode,
      createdAt: p.createdAt,
    };
  });
  return (
    <Card className="space-y-6 font-thin ">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight">
              Raw Materials
            </h1>
            <p className="text-sm text-muted-foreground">
              Create and manage raw-materials.
            </p>
          </div>
          <Link
            href={"/dashboard/master/raw-materials/new"}
            className={cn(buttonVariants(), "flex items-center")}>
            <Plus></Plus> Create Raw Material
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <RawMaterialDataTable
          data={rawMaterials}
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
