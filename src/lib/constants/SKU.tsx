const STOP = new Set([
  "OF",
  "AND",
  "THE",
  "WITH",
  "FOR",
  "IN",
  "ON",
  "TO",
  "GRADE",
  "TYPE",
  "NO",
  "NUMBER",
]);
const ABBR: Record<string, string> = {
  DRIVER: "DRI",
  CABLE: "CBL",
  GASKET: "GSK",
  ALUMINIUM: "ALU",
  ALUMINUM: "ALU",
  STAINLESS: "SS",
  STEEL: "STL",
  POWDER: "PWD",
  EPOXY: "EPO",
  MODULE: "MOD",
  ADAPTER: "ADP",
  CONTROLLER: "CTL",
  VOLTAGE: "VLT",
  VOLT: "VLT",
  WATT: "WAT",
  SQUIRREL: "SQR",
  SQUAREMM: "SQMM", // normalize "sqmm" below
  MILLIMETER: "MM",
  MILLIMETRE: "MM",
};

function normalizeName(name: string): string {
  // NFKD strip accents; unify × to X; remove weirds
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/×/g, "x")
    .replace(/[–—]/g, "-");
}

export const tokenize = (name: string) => {
  const clean = normalizeName(name)
    .toUpperCase()
    .replace(/SQ\.?MM/g, "SQUAREMM"); // normalize "sqmm" family
  // Split on anything not A–Z, 0–9
  const raw = clean.split(/[^A-Z0-9]+/).filter(Boolean);
  return raw.filter((t) => !STOP.has(t));
};

function mapToken(tok: string): string {
  // Keep tokens containing any digit as-is (e.g., 45W, 37V, RAL7035, M8X20)
  if (/\d/.test(tok)) return tok.replace(/X/g, "X"); // keep X uppercase

  // Domain abbreviations first
  if (ABBR[tok]) return ABBR[tok];

  // Otherwise take first 3 letters
  return tok.slice(0, 3);
}

export const buildPrefixFromName = (
  name: string,
  opts?: { maxParts?: number }
) => {
   const max = opts?.maxParts ?? Infinity; // set e.g. 6 if you want to cap
   const tokens = tokenize(name);
   const parts: string[] = [];
   for (const t of tokens) {
     const m = mapToken(t);
     if (m) parts.push(m);
     if (parts.length >= max) break;
   }
   // De-duplicate adjacent repeats (optional)
   for (let i = parts.length - 1; i > 0; i--) {
     if (parts[i] === parts[i - 1]) parts.splice(i, 1);
   }
   return ["RM", ...parts].join("-");
};
