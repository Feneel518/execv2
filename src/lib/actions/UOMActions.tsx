"use server";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { canCreateMaster } from "../authority/authCheck";
import { db } from "../prisma/db";
import { UpsertUomInput, upsertUomSchema } from "../validators/uomValidator";
import { revalidatePath } from "next/cache";

export const listUoms = async () => {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }
  const rows = await db.unitOfMeasure.findMany({
    orderBy: {
      name: "asc",
    },
  });

  const uom = rows.map((u) => {
    return {
      id: u.id,
      name: u.name,
      code: u.code,
    };
  });
  return rows;
};

export const updateUOM = async (values: UpsertUomInput) => {
  const user = await currentUser();

  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }

  const data = upsertUomSchema.parse(values);

  const updated = await db.unitOfMeasure.update({
    where: { id: data.id },
    data: {
      name: data.name,
      code: data.code,
    },
  });

  revalidatePath("/dashboard/master/uoms");
  return updated;
};

export const createUOM = async (values: UpsertUomInput) => {
  const user = await currentUser();

  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }

  const data = upsertUomSchema.parse(values);

  const updated = await db.unitOfMeasure.create({
    data: {
      name: data.name,
      code: data.code,
    },
  });

  revalidatePath("/dashboard/master/uoms");
  return updated;
};

export const deleteUOMS = async (id: string[]) => {
  const user = await currentUser();

  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }

  await db.unitOfMeasure.deleteMany({ where: { id: { in: id } } });
  revalidatePath("/dashboard/masteer/uoms");
  return { success: true, count: id.length };
};
