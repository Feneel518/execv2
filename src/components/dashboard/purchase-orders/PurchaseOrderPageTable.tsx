import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Prisma } from "@/generated/prisma";
import { toINR } from "@/lib/utils";
import { FC } from "react";

interface PurchaseOrderPageTableProps {
  items: Prisma.PurchaseItemGetPayload<{
    include: {
      material: true;
    };
  }>[];
  totals: {
    subTotal: number | null;
    discountPct: number | null;
    netTotal: number | null;
    taxAmount: number | null;
    grandTotal: number | null;
  };
  lastIndex: boolean;
}

const PurchaseOrderPageTable: FC<PurchaseOrderPageTableProps> = ({
  items,
  lastIndex,
  totals,
}) => {
  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow className=" text-black">
            <TableHead className="w-[50px] text-black">#</TableHead>
            <TableHead className="w-[300px] text-black">Items</TableHead>
            <TableHead className="w-[50px] text-black">Quantity</TableHead>
            <TableHead className="text-right w-[50px] text-black">
              Unit Price
            </TableHead>
            <TableHead className="text-right w-[50px] text-black">
              Tax
            </TableHead>
            <TableHead className="text-right w-[100px] text-black">
              Net Price
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((it, index) => {
            return (
              <>
                <TableRow
                  key={it.id}
                  className="border-b! border-background/20">
                  <TableCell className="font-medium">{1 + index}</TableCell>
                  <TableCell>
                    <div className="">{it.material.name}</div>
                    <div className="">{it.description}</div>
                  </TableCell>
                  <TableCell className="text-right">{it.qtyOrdered}</TableCell>

                  <TableCell className="text-right">
                    {toINR(it.unitPrice)}
                  </TableCell>
                  <TableCell className="text-right">{it.taxPct}%</TableCell>
                  <TableCell className="text-right">
                    {toINR(it.qtyOrdered * it.unitPrice)}
                  </TableCell>
                </TableRow>
              </>
            );
          })}
        </TableBody>
      </Table>
      {lastIndex && (
        <div className="flex justify-end pt-2">
          <div className="w-full max-w-[200px] border-b space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Sub Total</span>
              <span>{toINR(totals.subTotal!)}</span>
            </div>
            {totals.discountPct !== 0 && totals.discountPct && (
              <div className="flex justify-between">
                <span>Discount</span>
                <span>{totals.discountPct}%</span>
              </div>
            )}
            {totals.discountPct !== 0 && totals.discountPct && (
              <div className="flex justify-between">
                <span>Net Total</span>
                <span>{toINR(totals.netTotal!)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Tax Total</span>
              <span>{toINR(totals.taxAmount!)}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Grand Total</span>
              <span>{toINR(totals.grandTotal!)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseOrderPageTable;
