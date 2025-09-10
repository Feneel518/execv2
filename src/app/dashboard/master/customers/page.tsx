import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { customerParams } from "@/lib/queries/Customers/CustomerParams";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import Link from "next/link";
import { FC } from "react";
import CustomerDataTable from "./customer-data-table";
import { db } from "@/lib/prisma/db";

interface pageProps {
  searchParams: Record<string, string | string[] | undefined>;
}

const page: FC<pageProps> = async ({ searchParams }) => {
  const sp = await searchParams;

  // const { page, pageSize, search, sortBy, sortDir } = customerParams.parse(sp);
  // Parse and normalize URL params safely (typed + defaults from nuqs)
  const qp = customerParams.parse(sp);

  const page = Math.max(1, qp.pageParams);
  const pageSize = Math.min(Math.max(1, qp.pageSizeParams), 100);
  const skip = (page - 1) * pageSize;

  // Guard sortBy to allowed columns only, fall back to createdAt
  const allowedSorts = new Set(["createdAt", "displayName"]);
  const sortBy = allowedSorts.has(qp.sortByParams)
    ? qp.sortByParams
    : "createdAt";
  const sortDir = qp.sortDirParams === "asc" ? "asc" : "desc";
  const orderBy = { [sortBy]: sortDir } as const;

  const [rows, total] = await Promise.all([
    db.customer.findMany({
      where:
        qp.searchParams && qp.searchParams.trim().length > 0
          ? {
              OR: [
                {
                  displayName: {
                    contains: qp.searchParams,
                    mode: "insensitive",
                  },
                },
                {
                  contactName: {
                    contains: qp.searchParams,
                    mode: "insensitive",
                  },
                },
                {
                  email: {
                    contains: qp.searchParams,
                    mode: "insensitive",
                  },
                },
                {
                  phone: {
                    contains: qp.searchParams,
                    mode: "insensitive",
                  },
                },
                {
                  gstNumber: {
                    contains: qp.searchParams,
                    mode: "insensitive",
                  },
                },
              ],
            }
          : {},
      orderBy,
      skip,
      take: pageSize,
      select: {
        displayName: true,
        gstNumber: true,
        phone: true,
        email: true,
        id: true,
        createdAt: true,
      },
    }),
    db.customer.count({
      where:
        qp.searchParams && qp.searchParams.trim().length > 0
          ? {
              OR: [
                {
                  displayName: {
                    contains: qp.searchParams,
                    mode: "insensitive",
                  },
                },
                {
                  contactName: {
                    contains: qp.searchParams,
                    mode: "insensitive",
                  },
                },
                {
                  email: {
                    contains: qp.searchParams,
                    mode: "insensitive",
                  },
                },
                {
                  phone: {
                    contains: qp.searchParams,
                    mode: "insensitive",
                  },
                },
                {
                  gstNumber: {
                    contains: qp.searchParams,
                    mode: "insensitive",
                  },
                },
              ],
            }
          : {},
    }),
  ]);

  const customers = rows.map((c) => {
    return {
      id: c.id,
      displayName: c.displayName,
      email: c.email,
      phone: c.phone,
      gstNumber: c.gstNumber,
      createdAt: c.createdAt,
    };
  });

  return (
    <Card className="space-y-6 font-thin ">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight">Customers</h1>
            <p className="text-sm text-muted-foreground">
              Create and manage customers.
            </p>
          </div>
          <Link
            href={"/dashboard/customers/new"}
            className={cn(buttonVariants(), "flex items-center")}>
            <Plus></Plus> Add New Customer
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <CustomerDataTable
          data={customers}
          total={total}
          page={page}
          search={qp.searchParams}
          pageSize={pageSize}
          sortBy={sortBy}
          sortDir={(sortDir as "asc") || "desc"}></CustomerDataTable>
      
      </CardContent>
    </Card>
  );
};

export default page;
