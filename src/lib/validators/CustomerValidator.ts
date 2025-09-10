// src/lib/validators/customer.ts
import { z } from "zod";

export const addressSchema = z.object({
  id: z.string().uuid().optional(),
  line1: z.string().min(1, "Required"),
  line2: z.string().optional(),
  city: z.string().min(1, "Required"),
  state: z.string().min(1, "Required"),
  pincode: z.string().regex(/^\d{6}$/, "Enter 6-digit PIN"),
  country: z.string().min(2).default("India"),
});

const GSTIN_REGEX =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i;
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i;

export const upsertCustomerSchema = z.object({
  id: z.string().uuid().optional(),
  displayName: z.string().min(2, "Display name is required"),
  contactName: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z
    .string()
    .regex(/^\+?[\d\s\-()]{7,15}$/, "Invalid phone")
    .optional()
    .or(z.literal("")),
  gstNumber: z
    .string()
    .toUpperCase()
    .regex(GSTIN_REGEX, "Invalid GSTIN")
    .optional()
    .or(z.literal("")),
  panNumber: z
    .string()
    .toUpperCase()
    .regex(PAN_REGEX, "Invalid PAN")
    .optional()
    .or(z.literal("")),
  notes: z.string().max(2000).optional().or(z.literal("")),

  billing: addressSchema.optional(),
  shipping: addressSchema.optional(),
  isActive: z.boolean().default(true),
});

export type UpsertCustomerValues = z.infer<typeof upsertCustomerSchema>;
