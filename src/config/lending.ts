import type { Address } from "viem";
import { CHAIN_ID_BASE_SEPOLIA } from "~/config/dex";

export const LENDING = {
  chainId: CHAIN_ID_BASE_SEPOLIA,
  comptroller: "0x18b20EE05Dc8bf7a0d6bF9437626F0B1D0Baa302" as Address,
  priceOracle: "0x9Ec437Ac5A534A0169873917C86d04605f57cf83" as Address,
  blocksPerYear: 15_768_000, // ~2s blocks; used for APY approximation
} as const;

