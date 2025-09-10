import { z } from "zod";

export const upsertRawMaterialSchema = z.object({
  id: z.string().uuid().optional(),
  sku: z.string().min(1, "Required"),
  name: z.string().min(1, "Required"),
  uomId: z.string().uuid("Select UOM"),
  hsnCode: z.string().optional(),
  gstRate: z.coerce.number().min(0).max(100).optional(),
  defaultCost: z.coerce.number().min(0).optional(),
  minStock: z.coerce.number().min(0).optional(),
  isSerialTracked: z.coerce.boolean().default(false).optional(), // keep for future; default off
  isBatchTracked: z.coerce.boolean().default(false).optional(), // keep for future; default off
  isActive: z.coerce.boolean(),
});

export type UpsertRawMaterialInput = z.infer<typeof upsertRawMaterialSchema>;
