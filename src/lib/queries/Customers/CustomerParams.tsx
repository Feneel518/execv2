// src/app/dashboard/customers/params.ts
import {
  createSearchParamsCache,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
} from "nuqs/server";

export const customerParams = createSearchParamsCache({
  pageParams: parseAsInteger.withDefault(1),
  pageSizeParams: parseAsInteger.withDefault(10),
  searchParams: parseAsString.withDefault(""),
  sortByParams: parseAsStringEnum([
    "displayName",
    "createdAt",
  ] as const).withDefault("createdAt"),
  sortDirParams: parseAsStringEnum(["asc", "desc"] as const).withDefault(
    "desc"
  ),
});

export const customerPageParams = parseAsInteger.withDefault(1);
export const customerPageSizeParams = parseAsInteger.withDefault(10);
export const customerSearchParams = parseAsString.withDefault("");
export const customerSortByParams = parseAsStringEnum([
  "displayName",
  "createdAt",
] as const).withDefault("createdAt");
export const customerSortDirParams = parseAsStringEnum([
  "asc",
  "desc",
] as const).withDefault("desc");
