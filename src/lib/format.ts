// Shared formatting helpers.

/** Format a number as Malaysian Ringgit. */
export function rm(amount: number): string {
  return new Intl.NumberFormat("ms-MY", {
    style: "currency",
    currency: "MYR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

/** Bucket an estate value into a coarse range (for anonymized analytics). */
export function estateBucket(value: number): string {
  if (value <= 0) return "0";
  if (value < 50_000) return "<50k";
  if (value < 200_000) return "50k-200k";
  if (value < 500_000) return "200k-500k";
  if (value < 1_000_000) return "500k-1j";
  return ">1j";
}

export const ESTATE_BUCKETS = ["<50k", "50k-200k", "200k-500k", "500k-1j", ">1j"] as const;
