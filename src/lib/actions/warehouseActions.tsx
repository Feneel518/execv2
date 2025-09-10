"use server";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { canCreateMaster } from "../authority/authCheck";
import { db } from "../prisma/db";
import { UpsertUomInput, upsertUomSchema } from "../validators/uomValidator";
import { revalidatePath } from "next/cache";
import {
  UpsertWarehouseInput,
  upsertWarehouseSchema,
} from "../validators/warehouseValidator";

export const listWarehouse = async () => {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }
  const rows = await db.warehouse.findMany({
    orderBy: {
      name: "asc",
    },
  });

  const warehouse = rows.map((u) => {
    return {
      id: u.id,
      name: u.name,
      code: u.code,
    };
  });
  return warehouse;
};

export const updateWarehouse = async (values: UpsertWarehouseInput) => {
  const user = await currentUser();

  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }

  const data = upsertWarehouseSchema.parse(values);

  const updated = await db.warehouse.update({
    where: { id: data.id },
    data: {
      name: data.name,
      code: data.code,
      isDefault: data.isDefault,
    },
  });

  revalidatePath("/dashboard/master/warehouses");
  return updated;
};

export const createWarehouse = async (values: UpsertWarehouseInput) => {
  const user = await currentUser();

  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }

  const data = upsertWarehouseSchema.parse(values);

  const updated = await db.warehouse.create({
    data: {
      name: data.name,
      code: data.code,
      isDefault: data.isDefault,
    },
  });

  revalidatePath("/dashboard/master/warehouses");
  return updated;
};

export const deleteWarehouses = async (id: string[]) => {
  const user = await currentUser();

  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }

  await db.warehouse.deleteMany({ where: { id: { in: id } } });
  revalidatePath("/dashboard/master/warehouses");
  return { success: true, count: id.length };
};
