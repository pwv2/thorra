import type { Address } from "viem";

export const CHAIN_ID_BASE_SEPOLIA = 84532;
export const BASE_SEPOLIA_RPC_URL = "https://sepolia.base.org";

export const DEX = {
  router: "0x9167e38D975f8A437a7C260Eb01cb0e39D60DF1e" as Address,
  factory: "0xE1470deB450F37e430c054b3180cfAaCc9ba1014" as Address,
  weth: "0x4200000000000000000000000000000000000006" as Address,
} as const;

export type TokenKey = "ETH" | "USDC" | "DAI";
export type TokenConfig = {
  key: TokenKey;
  symbol: TokenKey;
  name: string;
  logoURI: string;
  isNative?: boolean;
  address?: Address;
};

export const TOKENS: Record<TokenKey, TokenConfig> = {
  ETH: {
    key: "ETH",
    symbol: "ETH",
    name: "Ether",
    logoURI: "/tokens/eth.svg",
    isNative: true,
    address: DEX.weth,
  },
  USDC: {
    key: "USDC",
    symbol: "USDC",
    name: "USD Coin",
    logoURI: "/tokens/usdc.svg",
    address: "0x119dc59D37542024F3Fe2AA67c540407002D73A9",
  },
  DAI: {
    key: "DAI",
    symbol: "DAI",
    name: "Dai Stablecoin",
    logoURI: "/tokens/dai.svg",
    address: "0xc0cd11179c82fBeE7be5545DBF8D52F33bf119eC",
  },
};

export const TOKEN_LIST: TokenConfig[] = Object.values(TOKENS);
