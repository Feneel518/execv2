"use server";

import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { canCreateMaster } from "../authority/authCheck";
import { db } from "../prisma/db";
import {
  UpsertSupplierInput,
  upsertSupplierSchema,
} from "../validators/SupplierValidator";
import { revalidatePath } from "next/cache";

export const listSupplier = async () => {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }

  const rows = await db.supplier.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  return rows;
};

export const upsertSupplier = async (values: UpsertSupplierInput) => {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }

  const data = upsertSupplierSchema.parse(values);

  const response = await db.supplier.upsert({
    where: { id: data.id },
    create: {
      name: data.name,
      address: data.address,
      email: data.email,
      pan: data.pan,
      gstin: data.gstin,
      phone: data.phone,
    },
    update: {
      id: data.id,
      name: data.name,
      address: data.address,
      email: data.email,
      pan: data.pan,
      gstin: data.gstin,
      phone: data.phone,
    },
  });

  revalidatePath("/dashboard/master/suppliers");
  return response;
};

export const deleteSuppliers = async (id: string) => {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }

  const response = await db.supplier.deleteMany({ where: { id } });

  revalidatePath("/dashboard/master/suppliers");
  return { success: true };
};
