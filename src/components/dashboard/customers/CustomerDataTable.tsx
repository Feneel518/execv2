"use client";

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
import { useCustomerQuery } from "@/lib/queries/Customers/CustomerQueries";
import { UpsertCustomerValues } from "@/lib/validators/CustomerValidator";
import { ChevronLeft, ChevronRight, Pencil, Plus } from "lucide-react";
import React, { FC } from "react";

type customerRow = {
  id: string;
  displayName: string;
  email: string;
  phone: string;
  gstNumber: string;
  createdAt: Date; // serialized ISO from server
};

interface CustomerDataTableProps {
  data:customerRow[];
   total: number;
  page: number;
  pageSize: number;
  search: string;
  sortBy: string;
  sortDir: "asc" | "desc";
}


function useDebounced<T>(value: T, delay = 400) {
  const [v, setV] = React.useState(value);
  React.useEffect(() => {
    const id = setTimeout(() => setV(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return v;
}

const CustomerDataTable: FC<CustomerDataTableProps> = ({  }) => {
  const [{ page, pageSize, search, sortBy, sortDir }, setQuery] =
    useCustomerQuery();
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<UpsertCustomerValues | null>(
    null
  );

  const onSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery({ search: e.target.value, page: 1 });
  };

  const next = () =>
    setQuery({ page: Math.min(serverData.pageCount, page + 1) });
  const prev = () => setQuery({ page: Math.max(1, page - 1) });

  return (
    <div className="space-y-4">
      <div className="flex gap-2 items-center">
        <Input
          placeholder="Search name, email, phone, GSTIN…"
          value={search}
          onChange={onSearch}
          className="max-w-sm"
        />
        <Button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}>
          <Plus className="mr-2 h-4 w-4" /> New Customer
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead
                className="cursor-pointer"
                onClick={() =>
                  setQuery({
                    sortBy: "displayName",
                    sortDir:
                      sortBy === "displayName" && sortDir === "asc"
                        ? "desc"
                        : "asc",
                  })
                }>
                Name
              </TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>GSTIN / PAN</TableHead>
              <TableHead>Email / Phone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[120px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {serverData.rows.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.displayName}</TableCell>
                <TableCell>{c.contactName ?? "-"}</TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{c.gstNumber ?? "-"}</span>
                    <span className="text-xs text-muted-foreground">
                      {c.panNumber ?? ""}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{c.email ?? "-"}</span>
                    <span className="text-xs text-muted-foreground">
                      {c.phone ?? ""}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  {c.isActive ? (
                    <Badge>Active</Badge>
                  ) : (
                    <Badge variant="secondary">Inactive</Badge>
                  )}
                </TableCell>
                <TableCell className="flex gap-2">
                  <Button size="icon" variant="ghost">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {serverData.rows.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-muted-foreground">
                  No customers found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Page {serverData.pageParams} / {serverData.pageCount} •{" "}
          {serverData.total} total
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={prev} disabled={page <= 1}>
            <ChevronLeft className="mr-2 h-4 w-4" /> Prev
          </Button>
          <Button
            variant="outline"
            onClick={next}
            disabled={page >= serverData.pageCount}>
            Next <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* <CustomerFormDialog
        open={open}
        onOpenChange={setOpen}
        defaultValues={editing ?? undefined}
      /> */}
    </div>
  );
};

export default CustomerDataTable;
