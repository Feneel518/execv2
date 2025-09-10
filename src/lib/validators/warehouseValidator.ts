import { z } from "zod";
export const upsertWarehouseSchema = z.object({
  id: z.string().uuid().optional(),
  code: z.string().min(1, "Required").max(20),
  name: z.string().min(1, "Required").max(100),
  isDefault: z.coerce.boolean().optional(),
});
export type UpsertWarehouseInput = z.infer<typeof upsertWarehouseSchema>;
