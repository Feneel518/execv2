import { z } from "zod";

export const purchaseItemInput = z.object({
  id: z.string().uuid().optional(), // present for existing lines
  materialId: z.string().uuid(),
  description: z.string().optional(),
  qtyOrdered: z
    .union([z.number(), z.string()])
    .transform(Number)
    .refine((v) => v > 0, "Qty > 0"),
  unitPrice: z
    .union([z.number(), z.string()])
    .transform(Number)
    .refine((v) => v >= 0, "Price ≥ 0"),
  taxPct: z
    .union([z.number(), z.string()])
    .transform((v) => (v === "" ? 0 : Number(v)))
    .optional(),
});

export const createPOInput = z.object({
  id: z.string().uuid(),
  supplierId: z.string().uuid(),
  orderDate: z.coerce.date().default(new Date()),
  expectedDate: z.date().optional(),
  notes: z.string().optional(),
  items: z.array(purchaseItemInput).min(1, "At least one item"),
  discount: z.coerce.number().min(0).default(0),
  transitionTo: z
    .enum(["DRAFT", "APPROVED", "PARTIAL", "RECEIVED", "CANCELLED", "REVISED"])
    .optional(),
});

export type CreatePOInput = z.infer<typeof createPOInput>;
export type PurchaseItemInput = z.infer<typeof purchaseItemInput>;
