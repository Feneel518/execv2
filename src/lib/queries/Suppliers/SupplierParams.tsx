import {
  createSearchParamsCache,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
} from "nuqs/server";

export const supplierParams = createSearchParamsCache({
  page: parseAsInteger.withDefault(1),
  pageSize: parseAsInteger.withDefault(10),
  search: parseAsString.withDefault(""),
  sortBy: parseAsString.withDefault("createdAt"),
  sortDir: parseAsStringEnum(["asc", "desc"] as const).withDefault("desc"),
});

export const pageParam = parseAsInteger.withDefault(1);
export const pageSizeParam = parseAsInteger.withDefault(10);
export const searchParam = parseAsString.withDefault("");
export const sortByParam = parseAsString.withDefault("createdAt");
export const sortDirParam = parseAsStringEnum([
  "asc",
  "desc",
] as const).withDefault("desc");
