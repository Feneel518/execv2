"use server";

import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { canCreateMaster } from "../authority/authCheck";
import { db } from "../prisma/db";
import {
  UpsertRawMaterialInput,
  upsertRawMaterialSchema,
} from "../validators/RawMaterialValidator";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma";
import { ActionResult } from "next/dist/server/app-render/types";
import z from "zod";

export const upsertRawMaterial = async (values: UpsertRawMaterialInput) => {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }

  try {
    const parsed = upsertRawMaterialSchema.parse(values);
    console.log(parsed);

    const response = await db.rawMaterial.upsert({
      where: {
        id: values.id,
      },
      create: {
        ...parsed,
      },
      update: {
        ...parsed,
      },
    });

    revalidatePath("/dashboard/master/raw-material");
    return { ok: true };
  } catch (error: any) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          ok: false,
          message: "Duplicate field",
          fieldErrors: { sku: "SKU already exists" },
        };
      }
    }
    return { ok: false, message: error?.message ?? "Something went wrong" };
  }
};

export async function deleteRawMaterialAction(
  id: string
): Promise<ActionResult> {
  try {
    await db.rawMaterial.delete({ where: { id } });
    revalidatePath("/masters/materials");
    return { ok: true, message: "Deleted" };
  } catch (err: any) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2003") {
        return {
          ok: false,
          message: "Cannot delete: material is referenced in other records",
        };
      }
    }
    return { ok: false, message: err?.message ?? "Delete failed" };
  }
}

export const getRawMaterialBasedOnId = async (id: string) => {
  try {
    const response = await db.rawMaterial.findUnique({ where: { id } });

    if (!response) {
      return {
        ok: false,
        code: "NOT_FOUND",
        message: "Raw material not found.",
      };
    }

    return { ok: true, response };
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return { ok: false, code: "INVALID_ID", message: "Invalid id format." };
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return {
        ok: false,
        code: "DB_ERROR",
        message: `Database error (${error.code}).`,
      };
    }
    return {
      ok: false,
      code: "DB_ERROR",
      message: "Unexpected error while fetching raw material.",
    };
  }
};
