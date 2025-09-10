"use server";

import { revalidatePath } from "next/cache";
import { db } from "../prisma/db";
import {
  upsertCustomerSchema,
  UpsertCustomerValues,
} from "../validators/CustomerValidator";
import { customerParams } from "../queries/Customers/CustomerParams";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { canCreateMaster } from "../authority/authCheck";

export const upsertCustomer = async (values: UpsertCustomerValues) => {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }
  const data = upsertCustomerSchema.parse(values);

  // Upsert helper for Address
  async function upsertAddr(addr?: UpsertCustomerValues["billing"]) {
    if (!addr) return null;
    if (addr.id) {
      return db.address.update({
        where: { id: addr.id },
        data: {
          line1: addr.line1,
          line2: addr.line2 || null,
          city: addr.city,
          state: addr.state,
          pincode: addr.pincode,
          country: addr.country || "India",
        },
      });
    }
    return db.address.create({
      data: {
        line1: addr.line1,
        line2: addr.line2 || null,
        city: addr.city,
        state: addr.state,
        pincode: addr.pincode,
        country: addr.country || "India",
      },
    });
  }

  const billing = await upsertAddr(data.billing);
  const shipping = data.shipping ? await upsertAddr(data.shipping) : null;

  const customer = data.id
    ? await db.customer.update({
        where: { id: data.id },
        data: {
          displayName: data.displayName,
          contactName: data.contactName || null,
          email: data.email || null,
          phone: data.phone || null,
          gstNumber: data.gstNumber || null,
          panNumber: data.panNumber || null,
          notes: data.notes || null,
          billingId: billing?.id ?? null,
          shippingId: shipping?.id ?? null,
        },
        include: { billing: true, shipping: true },
      })
    : await db.customer.create({
        data: {
          displayName: data.displayName,
          contactName: data.contactName || null,
          email: data.email || null,
          phone: data.phone || null,
          gstNumber: data.gstNumber || null,
          panNumber: data.panNumber || null,
          notes: data.notes || null,
          billingId: billing?.id ?? null,
          shippingId: shipping?.id ?? null,
        },
        include: { billing: true, shipping: true },
      });

  revalidatePath("/dashboard/customers");
  return customer;
};

export const deleteCustomer = async (id: string) => {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  const email = user?.emailAddresses[0].emailAddress;

  if (!canCreateMaster(email)) {
    throw new Error("Forbidden: you are not allowed to create masters.");
  }

  const customer = await db.customer.findUnique({ where: { id } });

  if (!customer) return { success: false, message: "No product found." };

  await db.address.deleteMany({
    where: {
      OR: [
        {
          billedCustomers: {
            some: {
              id,
            },
          },
        },
        {
          shippedCustomers: {
            some: {
              id,
            },
          },
        },
      ],
    },
  });

  await db.customer.delete({
    where: {
      id,
    },
  });

  revalidatePath("/dashboard/customers");
  return { success: true };
};
