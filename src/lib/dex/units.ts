import { formatUnits, parseUnits } from "viem";

export const BASIS_POINTS = 10_000n;

export function parseAmount(value: string, decimals: number): bigint | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed === ".") return null;
  try {
    return parseUnits(trimmed, decimals);
  } catch {
    return null;
  }
}

export function formatAmount(
  amount: bigint,
  decimals: number,
  maxFractionDigits = 6
) {
  const full = formatUnits(amount, decimals);
  const [intPart, fracPart = ""] = full.split(".");
  if (maxFractionDigits <= 0 || fracPart.length === 0) return intPart;
  const frac = fracPart.slice(0, maxFractionDigits).replace(/0+$/, "");
  return frac ? `${intPart}.${frac}` : intPart;
}

export function formatAmountFixed(
  amount: bigint,
  decimals: number,
  fractionDigits: number
) {
  const full = formatUnits(amount, decimals);
  const [intPart, fracPart = ""] = full.split(".");
  if (fractionDigits <= 0) return intPart;
  const frac = (fracPart + "0".repeat(fractionDigits)).slice(0, fractionDigits);
  return `${intPart}.${frac}`;
}

export function formatAmountAdaptive2(amount: bigint, decimals: number) {
  if (amount === 0n) return "0";
  const full = formatUnits(amount, decimals);
  const [intPart, fracPart = ""] = full.split(".");

  if (intPart !== "0") {
    return formatAmountFixed(amount, decimals, 2);
  }

  // < 1: show 2 significant digits (avoid meaningless "0.00")
  let i = 0;
  while (i < fracPart.length && fracPart[i] === "0") i += 1;
  if (i >= fracPart.length) return "0";

  const sig = 2;
  const digits = fracPart.slice(i, i + sig).padEnd(sig, "0");
  const prefixZeros = "0".repeat(i);
  return `0.${prefixZeros}${digits}`;
}

export function applySlippage(amount: bigint, slippagePct: number) {
  const bps = BigInt(Math.round(slippagePct * 100));
  const factor = BASIS_POINTS - bps;
  return (amount * factor) / BASIS_POINTS;
}

export function deadlineFromNowSeconds(seconds: number) {
  return BigInt(Math.floor(Date.now() / 1000) + seconds);
}
