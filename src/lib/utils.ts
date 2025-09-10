import { PrismaClient, PurchaseStatus } from "@/generated/prisma";
import { clsx, type ClassValue } from "clsx";
import React from "react";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[\s\_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-");
}
export function useDebounced<T>(value: T, delay = 400) {
  const [v, setV] = React.useState(value);
  React.useEffect(() => {
    const id = setTimeout(() => setV(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return v;
}

const can: Record<PurchaseStatus, PurchaseStatus[]> = {
  DRAFT: ["APPROVED", "CANCELLED"],
  APPROVED: ["PARTIAL", "RECEIVED", "CANCELLED"],
  PARTIAL: ["RECEIVED", "CANCELLED"],
  RECEIVED: [], // terminal
  CANCELLED: [], // terminal
  REVISED: [],
};
export function canMove(from: PurchaseStatus, to: PurchaseStatus) {
  return can[from]?.includes(to) ?? false;
}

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

export function toINR(num: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(num);
}
