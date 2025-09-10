// src/app/dashboard/customers/_hooks/use-customer-query.ts
"use client";
import {
  useQueryStates,
  parseAsString,
  parseAsInteger,
  parseAsStringEnum,
} from "nuqs";

export function useCustomerQuery() {
  return useQueryStates({
    page: parseAsInteger.withDefault(1),
    pageSize: parseAsInteger.withDefault(10),
    search: parseAsString.withDefault(""),
    sortBy: parseAsStringEnum([
      "displayName",
      "createdAt",
    ] as const).withDefault("createdAt"),
    sortDir: parseAsStringEnum(["asc", "desc"] as const).withDefault("desc"),
  });
}
