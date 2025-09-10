import { z } from "zod";

export const upsertSupplierSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2, "Required"),
  email: z
    .string()
    .email()
    .optional()
    .or(z.literal("").transform(() => undefined)),
  phone: z.string().optional(),
  gstin: z.string().optional(),
  pan: z.string().optional(),
  address: z.string().optional(),
});
export type UpsertSupplierInput = z.infer<typeof upsertSupplierSchema>;
