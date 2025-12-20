import type { Address } from "viem";
import { DEX, TOKENS, type TokenKey } from "~/config/dex";

const lower = (a: string) => a.toLowerCase();

export function tokenKeyFromAddress(address: Address): TokenKey | null {
  const addr = lower(address);
  if (addr === lower(DEX.weth)) return "ETH";
  if (TOKENS.USDC.address && addr === lower(TOKENS.USDC.address)) return "USDC";
  if (TOKENS.DAI.address && addr === lower(TOKENS.DAI.address)) return "DAI";
  return null;
}

