import type { Address } from "viem";
import type { LendingMarketView } from "~/lib/lending/hooks";

export type TokenUsdPriceMap = Map<string, bigint>;

export function buildTokenUsdPriceMap(
  markets: LendingMarketView[],
  opts?: { weth?: Address }
): TokenUsdPriceMap {
  const map: TokenUsdPriceMap = new Map();

  for (const m of markets) {
    const price = m.underlyingPrice;
    if (price <= 0n) continue;
    if (m.underlying.isNative) {
      map.set("native", price);
      continue;
    }
    if (m.underlying.address) {
      map.set(m.underlying.address.toLowerCase(), price);
    }
  }

  const weth = opts?.weth;
  if (weth) {
    const ethPrice = map.get("native");
    if (ethPrice != null) map.set(weth.toLowerCase(), ethPrice);
  }

  return map;
}

export function getTokenUsdPrice(
  prices: TokenUsdPriceMap,
  token: Address,
  opts?: { isNative?: boolean }
) {
  if (opts?.isNative) return prices.get("native");
  return prices.get(token.toLowerCase());
}

