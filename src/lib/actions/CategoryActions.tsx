"use server";

import { revalidatePath } from "next/cache";
import { db } from "../prisma/db";
import { slugify } from "../utils";
import {
  CategoryUpsertInput,
  categoryUpsertSchema,
} from "../validators/CategoryValidator";
import z from "zod";
import { canCreateMaster } from "../authority/authCheck";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

const idArraySchema = z.array(z.string().uuid()).min(1);

export async function listCategories() {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }
  const rows = await db.category.findMany({
    orderBy: [{ createdAt: "desc" }],
  });
  return rows;
}

export async function createCategory(input: CategoryUpsertInput) {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }
  const data = categoryUpsertSchema.parse(input);
  const slug = slugify(data.name);

  const created = await db.category.create({
    data: {
      name: data.name,
      slug,
      description: data.description || null,
      isActive: data.isActive,
      image: data.imageUrl || "",
    },
  });

  revalidatePath("/dashboard/master/categories");
  return created;
}
export async function updateCategory(input: CategoryUpsertInput) {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }
  const data = categoryUpsertSchema
    .extend({ id: z.string().uuid() })
    .parse(input);
  const slug = slugify(data.name);

  const updated = await db.category.update({
    where: { id: data.id },
    data: {
      name: data.name,
      slug,
      description: data.description || null,
      isActive: data.isActive,
      image: data.imageUrl || "",
    },
  });

  revalidatePath("/dashboard/master/categories");
  return updated;
}

export async function deleteCategories(ids: unknown) {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }
  const parsed = idArraySchema.parse(ids);
  await db.category.deleteMany({ where: { id: { in: parsed } } });
  revalidatePath("/dashboard/master/categories");
  return { success: true, count: parsed.length };
}

export async function toggleActive(id: string, isActive: boolean) {
  const updated = await db.category.update({
    where: { id },
    data: { isActive },
  });
  revalidatePath("/dashboard/master/categories");
  return updated;
}
