import { formatAmountFixed } from "~/lib/dex/units";

const WAD = 10n ** 18n;

export function apyFromRatePerBlock(ratePerBlock: bigint, blocksPerYear: number) {
  const r = Number(ratePerBlock) / 1e18;
  if (!Number.isFinite(r) || r <= 0) return 0;
  const n = Math.max(1, Math.floor(blocksPerYear));
  const apy = Math.expm1(n * Math.log1p(r));
  if (!Number.isFinite(apy)) return 0;
  return apy;
}

export function aprFromRatePerBlock(ratePerBlock: bigint, blocksPerYear: number) {
  const r = Number(ratePerBlock) / 1e18;
  if (!Number.isFinite(r) || r <= 0) return 0;
  const n = Math.max(1, Math.floor(blocksPerYear));
  const apr = r * n;
  if (!Number.isFinite(apr)) return 0;
  return apr;
}

export function suppliedUnderlyingFromCTokenBalance(
  cTokenBalance: bigint,
  exchangeRateStored: bigint
) {
  return (cTokenBalance * exchangeRateStored) / WAD;
}

export function cTokensFromUnderlying(
  underlyingAmount: bigint,
  exchangeRateStored: bigint
) {
  if (exchangeRateStored <= 0n) return 0n;
  return (underlyingAmount * WAD) / exchangeRateStored;
}

export function usdMantissa18FromUnderlying(
  underlyingAmount: bigint,
  underlyingPrice: bigint
) {
  // Compound-style oracle: price is scaled by 1e(36 - underlyingDecimals),
  // underlyingAmount is scaled by 1e(underlyingDecimals) => product is 1e36.
  // Convert to USD mantissa 1e18 by dividing 1e18.
  return (underlyingAmount * underlyingPrice) / WAD;
}

export function formatUsd18(usdMantissa18: bigint, fractionDigits = 2) {
  const s = formatAmountFixed(usdMantissa18, 18, fractionDigits);
  return `$${s}`;
}

export function clampBigint(v: bigint, min: bigint, max: bigint) {
  if (v < min) return min;
  if (v > max) return max;
  return v;
}
