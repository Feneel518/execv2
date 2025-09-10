"use server";

import { Prisma, PrismaClient, PurchaseStatus } from "@/generated/prisma";
import { getFinancialYearStart } from "../constants/financialYear";
import { db } from "../prisma/db";
import { canMove, nextSeq } from "../utils";
import {
  createPOInput,
  CreatePOInput,
} from "../validators/PurchaseOrderValidator";
function D(n: number) {
  return new Prisma.Decimal(n);
}

export const createDraftPOAction = async ({
  notes,
  orderDate,
  supplierId,
}: {
  supplierId?: string | null;
  orderDate?: Date | null;
  notes?: string | null;
}) => {
  const orderDateManual = orderDate ?? new Date();
  const fy = getFinancialYearStart(orderDateManual);

  try {
    const res = await db.$transaction(async (tx) => {
      const poNo = await nextSeq(tx as PrismaClient, "PO", fy);
      const po = await tx.purchaseOrder.create({
        data: {
          poNo,
          year: fy,
          supplierId:
            supplierId ?? (await tx.supplier.findFirst().then((s) => s?.id))!,
          orderDate: orderDateManual,
          discount: 0,
          expectedDate: null,
          notes: notes ?? null,
          status: "DRAFT",
          subTotal: 0,
          taxTotal: 0,
          grandTotal: 0,
        },
        select: { id: true },
      });

      return po;
    });

    return { ok: true as const, id: res.id };
  } catch (error: any) {
    console.error("createDraftPOAction error", error);
    return {
      ok: false as const,
      error: error?.message ?? "Failed to create draft",
    };
  }
};

export const updatePOAction = async (values: CreatePOInput) => {
  const data = createPOInput.parse(values);

  try {
    const response = await db.$transaction(async (tx) => {
      let poID = data.id ?? null;

      if (!poID) {
        const fy = getFinancialYearStart(data.orderDate ?? new Date());
        const poNo = await nextSeq(tx as PrismaClient, "PO", fy);
        const created = await tx.purchaseOrder.create({
          data: {
            poNo,
            year: fy,
            supplierId: data.supplierId,
            orderDate: data.orderDate,
            expectedDate: data.expectedDate ?? null,
            notes: data.notes ?? null,
            status: "DRAFT",
            discount: 0,
            subTotal: 0,
            taxTotal: 0,
            grandTotal: 0,
          },
          select: { id: true },
        });
        poID = created.id;
      } else {
        // Ensure the PO exists
        const exists = await tx.purchaseOrder.findUnique({
          where: { id: poID },
          select: { status: true },
        });
        if (!exists) throw new Error("PO not found");
      }

      await tx.purchaseOrder.update({
        where: { id: poID },
        data: {
          supplierId: data.supplierId,
          orderDate: data.orderDate,
          expectedDate: data.expectedDate ?? null,
          notes: data.notes ?? null,
          status: data.transitionTo as PurchaseStatus,
        },
      });

      // 3) Sync items (delete removed, upsert current, renumber lineNo)
      const existing = await tx.purchaseItem.findMany({
        where: { purchaseId: poID },
        select: { id: true },
      });

      const existingIds = new Set(existing.map((x) => x.id));
      const incomingIds = new Set(
        data.items.filter((i) => i.id).map((i) => i.id!)
      );

      const toDelete = [...existingIds].filter((x) => !incomingIds.has(x));

      if (toDelete.length > 0) {
        await tx.purchaseItem.deleteMany({ where: { id: { in: toDelete } } });
      }

      for (let i = 0; i < data.items.length; i++) {
        const it = data.items[i];
        const qty = it.qtyOrdered;
        const price = it.unitPrice;
        const base = qty * price;
        const t = Number(it.taxPct || 0);
        const lineTax = t ? (base * t) / 100 : 0;
        const lineTotal = Number((base + lineTax).toFixed(2));

        if (it.id) {
          await tx.purchaseItem.update({
            where: { id: it.id },
            data: {
              lineNo: i + 1,
              materialId: it.materialId,
              description: it.description ?? null,
              qtyOrdered: qty,
              unitPrice: price,
              taxPct: t || null,
              lineTotal,
            },
          });
        } else {
          await tx.purchaseItem.create({
            data: {
              purchaseId: poID,
              lineNo: i + 1,
              materialId: it.materialId,
              description: it.description ?? null,
              qtyOrdered: qty,
              qtyReceived: 0,
              unitPrice: price,
              taxPct: t || null,
              lineTotal,
            },
          });
        }
      }

      // 4) Recompute totals
      const lines = await tx.purchaseItem.findMany({
        where: { purchaseId: poID },
      });
      let sub = D(0),
        tax = D(0);
      const discountPct = D(Number(data.discount ?? 0)); // % from form
      const discountRatio = discountPct.greaterThan(0)
        ? discountPct.div(100)
        : D(0);

      for (const li of lines) sub = sub.add(D(li.qtyOrdered).mul(li.unitPrice));

      const usableDiscount = sub.mul(discountRatio); // ₹ discount computed from %

      for (const li of lines) {
        const base = D(li.qtyOrdered).mul(li.unitPrice);
        const baseAfterDiscount = base.sub(base.mul(discountRatio));
        const t = li.taxPct ? D(li.taxPct).div(100) : D(0);
        tax = tax.add(baseAfterDiscount.mul(t));
      }

      const taxable = sub.sub(usableDiscount);
      const grand = taxable.add(tax);

      await tx.purchaseOrder.update({
        where: { id: poID },
        data: {
          subTotal: Number(sub.toFixed(2)),
          taxTotal: Number(tax.toFixed(2)),
          grandTotal: Number(grand.toFixed(2)),
        },
      });

      const final = await tx.purchaseOrder.findUnique({
        where: { id: poID },
        select: { id: true, poNo: true, year: true, status: true },
      });

      return {
        id: final!.id,
        poNo: final!.poNo,
        year: final!.year,
        status: final!.status,
      };
    });
  } catch (error: any) {
    console.error("savePurchaseOrderAction error:", error);
    return { ok: false as const, error: error?.message ?? "Failed to save PO" };
  }
};

export const deletePurchaseOrder = async (id: string) => {
  const response = await db.$transaction(async (tx) => {
    const po = await tx.purchaseOrder.findUnique({
      where: { id: id },
      select: { id: true, status: true },
    });
    if (!po) throw new Error("PO not found");
    if (po.status === "CANCELLED" || po.status === "RECEIVED")
      throw new Error(`Cannot cancel when status is ${po.status}`);

    const hasGRN = await tx.goodsReceipt.count({
      where: { purchaseId: po.id },
    });
    if (hasGRN) throw new Error("PO has GRNs; reverse GRNs before cancelling");

    await tx.purchaseOrder.update({
      where: { id: po.id },
      data: {
        status: "CANCELLED",
      },
    });
  });
  return { ok: true as const };
};
