import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { db } from "@/lib/prisma/db";
import { productParams } from "@/lib/queries/Products/productParams";
import { FC } from "react";
import ProductDataTable from "./product-data-table";
import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PageProps {
  searchParams: Record<string, string | string[] | undefined>;
}

export const dynamic = "force-dynamic";

const Page: FC<PageProps> = async ({ searchParams }) => {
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
  const allowedSorts = new Set(["createdAt", "name", "slug", "typeNumber"]);
  const sortBy = allowedSorts.has(qp.sortBy) ? qp.sortBy : "createdAt";
  const sortDir = qp.sortDir === "asc" ? "asc" : "desc";
  const orderBy = { [sortBy]: sortDir } as const;

  const [rows, total] = await Promise.all([
    db.product.findMany({
      where:
        qp.search.trim().length > 0
          ? {
              OR: [
                { name: { contains: qp.search, mode: "insensitive" } },
                { slug: { contains: qp.search, mode: "insensitive" } },
                { typeNumber: { contains: qp.search, mode: "insensitive" } },
              ],
            }
          : {},
      orderBy,
      skip,
      take: pageSize,
      select: {
        id: true,
        name: true,
        slug: true,
        variants: {
          select: {
            id: true,
          },
        },
        category: {
          select: {
            name: true,
          },
        },
        image: true,
        createdAt: true,
      },
    }),
    db.product.count({
      where:
        qp.search.trim().length > 0
          ? {
              OR: [
                { name: { contains: qp.search, mode: "insensitive" } },
                { slug: { contains: qp.search, mode: "insensitive" } },
                { typeNumber: { contains: qp.search, mode: "insensitive" } },
              ],
            }
          : {},
    }),
  ]);

  const products = rows.map((p) => {
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      variants: p.variants.length,
      image: p.image,
      createdAt: p.createdAt,
      categoryName: p.category.name, // serialized ISO from server
    };
  });

  return (
    <Card className="space-y-6 font-thin ">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight">Products</h1>
            <p className="text-sm text-muted-foreground">
              Create and manage products.
            </p>
          </div>
          <Link
            href={"/dashboard/products/new"}
            className={cn(buttonVariants(), "flex items-center")}>
            <Plus></Plus> Create Product
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <ProductDataTable
          data={products}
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

export default Page;
