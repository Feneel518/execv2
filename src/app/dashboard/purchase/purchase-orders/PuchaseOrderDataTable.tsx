"use client";

import PurchaseOrderDeleteAlert from "@/components/dashboard/purchase-orders/PurchaseOrderDeleteAlert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { $Enums } from "@/generated/prisma";
import { Decimal } from "@/generated/prisma/runtime/library";
import { formatPONumber } from "@/lib/constants/financialYear";
import {
  pageParam,
  pageSizeParam,
  sortByParam,
  sortDirParam,
} from "@/lib/queries/Products/productParams";
import { useDebounced } from "@/lib/utils";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Edit,
  FileText,
  Loader2,
  Trash2,
  View,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import React, { FC } from "react";

interface PuchaseOrderDataTableProps {
  data: {
    id: string;
    supplier: {
      id: string;
      name: string;
    };
    poNo: number;
    year: number;
    status: $Enums.PurchaseStatus;
    orderDate: Date;
    expectedDate: Date | null;
    grandTotal: number | null;
  }[];
  total: number;
  page: number;
  pageSize: number;
  search: string;
  sortBy: string;
  sortDir: "asc" | "desc";
}

const PuchaseOrderDataTable: FC<PuchaseOrderDataTableProps> = (props) => {
  // Bind URL params with defaults (client-only)

  const router = useRouter();

  const [page, setPage] = useQueryState("page", pageParam);
  const [pageSize, setPageSize] = useQueryState("pageSize", pageSizeParam);
  const [search, setSearch] = useQueryState("search", {
    shallow: false,
    history: "push",
    defaultValue: "",
  });
  const [sortBy, setSortBy] = useQueryState("sortBy", sortByParam);
  const [sortDir, setSortDir] = useQueryState("sortDir", sortDirParam);

  // Local input state for search + debounce
  // / 👇 Track pending navigation
  const [isPending, startTransition] = React.useTransition();
  const [localSearch, setLocalSearch] = React.useState(props.search ?? "");
  const debouncedSearch = useDebounced(localSearch, 450);

  // Push debounced search to URL and reset to page 1
  React.useEffect(() => {
    const id = setTimeout(() => {
      startTransition(() => {
        void setSearch(localSearch || "");
        void setPage(1);
      });
    }, 400);
    return () => clearTimeout(id);
  }, [localSearch, setSearch, setPage]);

  // Initialize URL params from first server render (avoid loops)
  React.useEffect(() => {
    if ((page ?? 1) !== props.page) void setPage(props.page);
    if ((pageSize ?? 10) !== props.pageSize) void setPageSize(props.pageSize);
    if ((sortBy ?? "createdAt") !== props.sortBy) void setSortBy(props.sortBy);
    if ((sortDir ?? "desc") !== props.sortDir) void setSortDir(props.sortDir);
    if (props.search !== (search ?? "")) void setSearch(props.search ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once

  const totalPages = Math.max(1, Math.ceil(props.total / (pageSize ?? 10)));

  const toggleSort = (key: string) => {
    const currentKey = sortBy ?? "createdAt";
    const currentDir = (sortDir ?? "desc") as "asc" | "desc";
    const nextDir: "asc" | "desc" =
      currentKey === key ? (currentDir === "asc" ? "desc" : "asc") : "asc";

    void setSortBy(key);
    void setSortDir(nextDir);
    void setPage(1);
  };
  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Search purchase orders..."
          className="w-[260px]"
        />
        <div className="flex items-center gap-2">
          <label className="text-sm">Rows:</label>
          <select
            className="h-9 rounded-md border bg-background px-2 text-sm"
            value={pageSize ?? 10}
            onChange={(e) => {
              const next = Number(e.target.value);
              void setPageSize(next);
              void setPage(1);
            }}>
            {[10, 20, 30, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              disabled={(page ?? 1) <= 1}
              onClick={() => void setPage(Math.max(1, (page ?? 1) - 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="px-2 text-sm">
              Page {page ?? 1} / {totalPages}
            </div>
            <Button
              variant="outline"
              size="icon"
              disabled={(page ?? 1) >= totalPages}
              onClick={() =>
                void setPage(Math.min(totalPages, (page ?? 1) + 1))
              }>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      {/* Table */}
      <div className="rounded-2xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <button className="inline-flex items-center gap-1">
                  PO Number <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                </button>
              </TableHead>
              <TableHead>
                <button className="inline-flex items-center gap-1">
                  Supplier <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                </button>
              </TableHead>
              <TableHead>
                <button className="inline-flex items-center gap-1">
                  Order Date <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                </button>
              </TableHead>
              <TableHead>
                <button className="inline-flex items-center gap-1">
                  Expected Date{" "}
                  <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                </button>
              </TableHead>
              <TableHead>
                <button className="inline-flex items-center gap-1">
                  Total
                  <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                </button>
              </TableHead>
              <TableHead>
                <button className="inline-flex items-center gap-1">
                  Status
                </button>
              </TableHead>
              <TableHead className="w-32">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isPending && (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
                  <div className="flex items-center justify-center gap-2 py-6 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Loading</span>
                  </div>
                </TableCell>
              </TableRow>
            )}

            {!isPending &&
              props.data.map((p) => {
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">
                      {formatPONumber(p.poNo, p.year)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {p.supplier.name}
                    </TableCell>

                    <TableCell>
                      {new Date(p.orderDate).toLocaleDateString() ?? "—"}
                    </TableCell>
                    <TableCell>
                      {p.expectedDate
                        ? new Date(p.expectedDate).toLocaleDateString()
                        : "-"}
                    </TableCell>
                    <TableCell>{p.grandTotal?.toString() ?? "-"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          p.status === "APPROVED" || p.status === "REVISED"
                            ? "default"
                            : p.status === "CANCELLED"
                            ? "destructive"
                            : "secondary"
                        }>
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex  gap-2">
                        {p.status !== "CANCELLED" && (
                          <div className="flex gap-2">
                            <Button
                              onClick={() =>
                                router.push(
                                  `/dashboard/purchase/purchase-orders/${p.id}/edit`
                                )
                              }
                              variant="outline"
                              size="icon">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <PurchaseOrderDeleteAlert id={p.id}>
                              <Button variant="destructive" size="icon">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </PurchaseOrderDeleteAlert>
                          </div>
                        )}
                        <Button
                          onClick={() =>
                            router.push(
                              `/dashboard/purchase/purchase-orders/${p.id}/view`
                            )
                          }
                          className=""
                          variant="outline"
                          size="icon">
                          <FileText />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}

            {!isPending && props.data.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center text-sm text-muted-foreground">
                  No purchase orders found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default PuchaseOrderDataTable;
