"use server";

import { buildPrefixFromName } from "../constants/SKU";
import { db } from "../prisma/db";

export const allocateSkuForName = async (name: string) => {
  const prefix = buildPrefixFromName(name);

  const row = await db.skuCounter.upsert({
    where: { prefix },
    create: { prefix, seq: 1 },
    update: { seq: { increment: 1 } },
    select: { seq: true },
  });

  const sku = `${prefix}-${String(row.seq).padStart(3, "0")}`;
  return sku;
};

export async function allocateSkuForName_NoCounter(name: string) {
  const prefix = buildPrefixFromName(name);
  let n = 1;
  while (true) {
    const sku = `${prefix}-${String(n).padStart(3, "0")}`;
    const exists = await db.rawMaterial.findFirst({
      where: { sku },
      select: { id: true },
    });
    if (!exists) return sku;
    n++;
  }
}
