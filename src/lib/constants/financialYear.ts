export function getFinancialYearStart(d: Date): number {
  const y = d.getFullYear();
  const m = d.getMonth(); // 0=Jan ... 3=Apr
  return m >= 3 ? y : y - 1;
}

export function formatFY(yearStart: number): string {
  const yy = (n: number) => String(n).slice(-2);
  const a = yy(yearStart);
  const b = yy(yearStart + 1);
  return `FY${a}-${b}`;
}

export function formatPONumber(poNo: number, year: number) {
  const fyLabel = formatFY(year); // e.g., FY25-26
  const seq = String(poNo).padStart(4, "0"); // 0001
  return `PO/${fyLabel}/${seq}`;
}
