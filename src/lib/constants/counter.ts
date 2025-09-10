import { PrismaClient } from "@/generated/prisma";

export async function nextSeq(
  tx: PrismaClient,
  prefix: string,
  year: number
): Promise<number> {
  const row = await tx.skuCounter.upsert({
    where: { prefix_year: { prefix, year } }, // composite PK
    update: { seq: { increment: 1 } },
    create: { prefix, year, seq: 1 },
    select: { seq: true },
  });
  return row.seq;
}
