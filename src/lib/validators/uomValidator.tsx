import { z } from "zod";

export const upsertUomSchema = z.object({
  id: z.string().uuid().optional(),
  code: z.string().min(1, "Required").max(10),
  name: z.string().min(1, "Required").max(50),
});
export type UpsertUomInput = z.infer<typeof upsertUomSchema>;
