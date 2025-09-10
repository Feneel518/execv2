export function canCreateMaster(email?: string | null) {
  if (!email) return false;
  const allowed = (process.env.ALLOWED_MASTER_CREATORS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase());
  return allowed.includes(email.toLowerCase());
}
