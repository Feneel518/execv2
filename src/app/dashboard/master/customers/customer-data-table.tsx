"use client";

import CustomerDeleteAlert from "@/components/dashboard/customers/CustomerDeleteAlert";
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
import {
  customerPageParams,
  customerPageSizeParams,
  customerSortByParams,
  customerSortDirParams,
} from "@/lib/queries/Customers/CustomerParams";
import { useDebounced } from "@/lib/utils";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Edit,
  Loader2,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import React, { FC } from "react";

type customerRow = {
  id: string;
  displayName: string;
  email: string | null;
  phone: string | null;
  gstNumber: string | null;
  createdAt: Date; // serialized ISO from server
};

interface CustomerDataTableProps {
  data: customerRow[];
  total: number;
  page: number;
  pageSize: number;
  search: string;
  sortBy: "createdAt" | "displayName";
  sortDir: "asc" | "desc";
}

const CustomerDataTable: FC<CustomerDataTableProps> = (props) => {
  const router = useRouter();

  const [page, setPage] = useQueryState("pageParams", customerPageParams);
  const [pageSize, setPageSize] = useQueryState(
    "pageSizeParams",
    customerPageSizeParams
  );
  const [search, setSearch] = useQueryState("searchParams", {
    shallow: false,
    history: "push",
    defaultValue: "",
  });
  const [sortBy, setSortBy] = useQueryState(
    "sortByParams",
    customerSortByParams
  );
  const [sortDir, setSortDir] = useQueryState(
    "sortDirParams",
    customerSortDirParams
  );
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

    void setSortBy(key as "createdAt" | "displayName");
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
          placeholder="Search customers..."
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
                <button
                  className="inline-flex items-center gap-1"
                  onClick={() => toggleSort("displayName")}>
                  Name <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                </button>
              </TableHead>
              <TableHead>
                <button className="inline-flex items-center gap-1">
                  Email
                </button>
              </TableHead>
              <TableHead>
                <button className="inline-flex items-center gap-1">
                  Phone Number
                </button>
              </TableHead>
              <TableHead>
                <button className="inline-flex items-center gap-1">
                  GST Number
                </button>
              </TableHead>
              <TableHead>
                <button
                  className="inline-flex items-center gap-1"
                  onClick={() => toggleSort("createdAt")}>
                  Created <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                </button>
              </TableHead>
              <TableHead>Actions</TableHead>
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
              props.data.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.displayName}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {p.email}
                  </TableCell>
                  <TableCell>{p.phone ?? "—"}</TableCell>
                  <TableCell>{p.gstNumber ?? "—"}</TableCell>
                  <TableCell>
                    {new Date(p.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex  gap-2">
                      <Button
                        onClick={() =>
                          router.push(`/dashboard/customers/${p.id}`)
                        }
                        variant="outline"
                        size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <CustomerDeleteAlert id={p.id}>
                        <Button variant="destructive" size="icon">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </CustomerDeleteAlert>
                    </div>
                  </TableCell>
                </TableRow>
              ))}

            {!isPending && props.data.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-24 text-center text-sm text-muted-foreground">
                  No Customers found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default CustomerDataTable;
