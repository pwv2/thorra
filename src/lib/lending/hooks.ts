import { useQuery } from "@tanstack/react-query";
import type { Address, PublicClient } from "viem";
import { useAccount, useChainId, usePublicClient } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import BigNumber from "bignumber.js";
import { TOKENS, type TokenConfig } from "~/config/dex";
import { LENDING } from "~/config/lending";
import {
  cErc20Abi,
  cTokenViewAbi,
  comptrollerAbi,
  erc20MetadataAbi,
  priceOracleAbi,
} from "~/lib/lending/abis";
import {
  apyFromRatePerBlock,
  aprFromRatePerBlock,
  formatUsd18,
  suppliedUnderlyingFromCTokenBalance,
  usdMantissa18FromUnderlying,
} from "~/lib/lending/math";

export type UnderlyingTokenInfo = {
  isNative: boolean;
  address?: Address;
  symbol: string;
  name: string;
  decimals: number;
  logoURI?: string;
};

export type LendingMarket = {
  cToken: Address;
  cTokenSymbol: string;
  cTokenDecimals: number;
  underlying: UnderlyingTokenInfo;
  collateralFactorMantissa: bigint;
  underlyingPrice: bigint;
  supplyRatePerBlock: bigint;
  borrowRatePerBlock: bigint;
  exchangeRateStored: bigint;
  totalSupplyCToken: bigint;
  totalBorrowsUnderlying: bigint;
  cashUnderlying: bigint;
};

export type LendingMarketView = LendingMarket & {
  supplyApr: number;
  borrowApr: number;
  supplyApy: number;
  borrowApy: number;
  utilization: number; // 0..1
  reserveFactor: number; // 0..1
  totalSupplyUnderlying: bigint;
  totalSupplyUsd18: bigint;
  totalBorrowsUsd18: bigint;
  liquidityUsd18: bigint;
  format: {
    totalSupplyUsd: string;
    totalBorrowsUsd: string;
    liquidityUsd: string;
  };
};

export type UserMarketPosition = {
  cToken: Address;
  suppliedUnderlying: bigint;
  borrowedUnderlying: bigint;
  collateralEnabled: boolean;
  suppliedUsd18: bigint;
  borrowedUsd18: bigint;
};

export type UserLendingOverview = {
  positions: UserMarketPosition[];
  suppliedUsd18: bigint;
  borrowedUsd18: bigint;
  collateralUsd18: bigint;
  healthFactor: number; // Infinity when borrowed == 0
};

const isAddress = (v: unknown): v is Address =>
  typeof v === "string" && v.startsWith("0x") && v.length === 42;

function tokenConfigByAddress(addr: Address): TokenConfig | null {
  const a = addr.toLowerCase();
  for (const t of Object.values(TOKENS)) {
    if (t.address && t.address.toLowerCase() === a) return t;
  }
  return null;
}

function shorten(a: Address) {
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}

async function readUnderlyingTokenInfo(
  publicClient: PublicClient,
  cToken: Address
): Promise<UnderlyingTokenInfo> {
  let underlying: Address | null = null;
  try {
    const u = await publicClient.readContract({
      address: cToken,
      abi: cErc20Abi,
      functionName: "underlying",
    });
    if (isAddress(u)) underlying = u;
  } catch {
    // cETH doesn't have underlying()
  }

  if (!underlying) {
    const eth = TOKENS.ETH;
    return {
      isNative: true,
      symbol: eth.symbol,
      name: eth.name,
      decimals: 18,
      logoURI: eth.logoURI,
    };
  }

  const cfg = tokenConfigByAddress(underlying);
  if (cfg) {
    const decimals = await publicClient.readContract({
      address: underlying,
      abi: erc20MetadataAbi,
      functionName: "decimals",
    });
    return {
      isNative: false,
      address: underlying,
      symbol: cfg.symbol,
      name: cfg.name,
      decimals: Number(decimals),
      logoURI: cfg.logoURI,
    };
  }

  const [name, symbol, decimals] = await Promise.all([
    publicClient
      .readContract({
        address: underlying,
        abi: erc20MetadataAbi,
        functionName: "name",
      })
      .catch(() => shorten(underlying)),
    publicClient
      .readContract({
        address: underlying,
        abi: erc20MetadataAbi,
        functionName: "symbol",
      })
      .catch(() => shorten(underlying)),
    publicClient
      .readContract({
        address: underlying,
        abi: erc20MetadataAbi,
        functionName: "decimals",
      })
      .catch(() => 18),
  ]);

  return {
    isNative: false,
    address: underlying,
    symbol: String(symbol),
    name: String(name),
    decimals: Number(decimals),
  };
}

export function useLendingMarkets() {
  const publicClient = usePublicClient();
  const chainId = useChainId();
  const chainOk = chainId === baseSepolia.id;

  return useQuery<LendingMarketView[]>({
    queryKey: ["lendingMarkets", chainId],
    enabled: !!publicClient && chainOk,
    queryFn: async () => {
      if (!publicClient) throw new Error("Missing public client");

      const debug =
        typeof window !== "undefined" &&
        window.localStorage?.getItem("thorra:lendingDebug") === "1";

      const cTokens = await publicClient.readContract({
        address: LENDING.comptroller,
        abi: comptrollerAbi,
        functionName: "getAllMarkets",
      });

      const rows = await Promise.all(
        cTokens.map(async (cToken) => {
          const [
            cTokenSymbol,
            cTokenDecimals,
            exchangeRateStored,
            supplyRatePerBlock,
            borrowRatePerBlock,
            totalSupplyCToken,
            totalBorrowsUnderlying,
            cashUnderlying,
            totalReservesUnderlying,
            reserveFactorMantissa,
            marketMeta,
            underlyingPrice,
            underlying,
          ] = await Promise.all([
            publicClient.readContract({
              address: cToken,
              abi: cTokenViewAbi,
              functionName: "symbol",
            }),
            publicClient.readContract({
              address: cToken,
              abi: cTokenViewAbi,
              functionName: "decimals",
            }),
            publicClient.readContract({
              address: cToken,
              abi: cTokenViewAbi,
              functionName: "exchangeRateStored",
            }),
            publicClient.readContract({
              address: cToken,
              abi: cTokenViewAbi,
              functionName: "supplyRatePerBlock",
            }),
            publicClient.readContract({
              address: cToken,
              abi: cTokenViewAbi,
              functionName: "borrowRatePerBlock",
            }),
            publicClient.readContract({
              address: cToken,
              abi: cTokenViewAbi,
              functionName: "totalSupply",
            }),
            publicClient.readContract({
              address: cToken,
              abi: cTokenViewAbi,
              functionName: "totalBorrows",
            }),
            publicClient.readContract({
              address: cToken,
              abi: cTokenViewAbi,
              functionName: "getCash",
            }),
            publicClient.readContract({
              address: cToken,
              abi: cTokenViewAbi,
              functionName: "totalReserves",
            }),
            publicClient.readContract({
              address: cToken,
              abi: cTokenViewAbi,
              functionName: "reserveFactorMantissa",
            }),
            publicClient.readContract({
              address: LENDING.comptroller,
              abi: comptrollerAbi,
              functionName: "markets",
              args: [cToken],
            }),
            publicClient.readContract({
              address: LENDING.priceOracle,
              abi: priceOracleAbi,
              functionName: "getUnderlyingPrice",
              args: [cToken],
            }),
            readUnderlyingTokenInfo(publicClient, cToken),
          ]);

          const base: LendingMarket = {
            cToken,
            cTokenSymbol: String(cTokenSymbol),
            cTokenDecimals: Number(cTokenDecimals),
            underlying,
            collateralFactorMantissa: marketMeta[1],
            underlyingPrice,
            supplyRatePerBlock,
            borrowRatePerBlock,
            exchangeRateStored,
            totalSupplyCToken,
            totalBorrowsUnderlying,
            cashUnderlying,
          };

          const supplyApy = apyFromRatePerBlock(
            base.supplyRatePerBlock,
            LENDING.blocksPerYear
          );
          const borrowApy = apyFromRatePerBlock(
            base.borrowRatePerBlock,
            LENDING.blocksPerYear
          );
          const supplyApr = aprFromRatePerBlock(
            base.supplyRatePerBlock,
            LENDING.blocksPerYear
          );
          const borrowApr = aprFromRatePerBlock(
            base.borrowRatePerBlock,
            LENDING.blocksPerYear
          );
          const totalSupplyUnderlying = suppliedUnderlyingFromCTokenBalance(
            base.totalSupplyCToken,
            base.exchangeRateStored
          );

          const denom =
            base.cashUnderlying + base.totalBorrowsUnderlying - totalReservesUnderlying;
          const utilization =
            denom > 0n
              ? new BigNumber(base.totalBorrowsUnderlying.toString())
                  .div(denom.toString())
                  .toNumber()
              : 0;
          const reserveFactor = new BigNumber(reserveFactorMantissa.toString())
            .div("1000000000000000000")
            .toNumber();

          const totalSupplyUsd18 = usdMantissa18FromUnderlying(
            totalSupplyUnderlying,
            base.underlyingPrice
          );
          const totalBorrowsUsd18 = usdMantissa18FromUnderlying(
            base.totalBorrowsUnderlying,
            base.underlyingPrice
          );
          const liquidityUsd18 = usdMantissa18FromUnderlying(
            base.cashUnderlying,
            base.underlyingPrice
          );

          return {
            ...base,
            supplyApr,
            borrowApr,
            supplyApy,
            borrowApy,
            utilization,
            reserveFactor,
            totalSupplyUnderlying,
            totalSupplyUsd18,
            totalBorrowsUsd18,
            liquidityUsd18,
            format: {
              totalSupplyUsd: formatUsd18(totalSupplyUsd18),
              totalBorrowsUsd: formatUsd18(totalBorrowsUsd18),
              liquidityUsd: formatUsd18(liquidityUsd18),
            },
          };
        })
      );

      rows.sort((a, b) => (a.liquidityUsd18 > b.liquidityUsd18 ? -1 : 1));

      if (debug) {
        const view = rows.map((m) => ({
          asset: m.underlying.symbol,
          cToken: m.cToken,
          supplyRatePerBlock: m.supplyRatePerBlock.toString(),
          borrowRatePerBlock: m.borrowRatePerBlock.toString(),
          supplyAprPct: (m.supplyApr * 100).toFixed(4),
          borrowAprPct: (m.borrowApr * 100).toFixed(4),
          supplyApyPct: (m.supplyApy * 100).toFixed(4),
          borrowApyPct: (m.borrowApy * 100).toFixed(4),
          utilizationPct: (m.utilization * 100).toFixed(2),
          reserveFactorPct: (m.reserveFactor * 100).toFixed(2),
          cash: m.cashUnderlying.toString(),
          totalBorrows: m.totalBorrowsUnderlying.toString(),
          blocksPerYear: LENDING.blocksPerYear,
        }));
        console.groupCollapsed("[thorra][lending] markets snapshot");
        console.table(view);
        console.groupEnd();
      }
      return rows;
    },
    refetchInterval: 15_000,
    staleTime: 10_000,
  });
}

export function useUserLendingOverview(markets: LendingMarketView[] | undefined) {
  const publicClient = usePublicClient();
  const { address } = useAccount();
  const chainId = useChainId();
  const chainOk = chainId === baseSepolia.id;

  return useQuery<UserLendingOverview>({
    queryKey: ["userLendingOverview", chainId, address ?? "0x0"],
    enabled: !!publicClient && !!address && chainOk && !!markets,
    queryFn: async () => {
      if (!publicClient || !address || !markets) {
        throw new Error("Missing params");
      }

      const positions = await Promise.all(
        markets.map(async (m) => {
          const [cTokenBal, borrowBal, collateralEnabled] = await Promise.all([
            publicClient.readContract({
              address: m.cToken,
              abi: cTokenViewAbi,
              functionName: "balanceOf",
              args: [address],
            }),
            publicClient.readContract({
              address: m.cToken,
              abi: cTokenViewAbi,
              functionName: "borrowBalanceStored",
              args: [address],
            }),
            publicClient.readContract({
              address: LENDING.comptroller,
              abi: comptrollerAbi,
              functionName: "checkMembership",
              args: [address, m.cToken],
            }),
          ]);

          const suppliedUnderlying = suppliedUnderlyingFromCTokenBalance(
            cTokenBal,
            m.exchangeRateStored
          );
          const borrowedUnderlying = borrowBal;
          const suppliedUsd18 = usdMantissa18FromUnderlying(
            suppliedUnderlying,
            m.underlyingPrice
          );
          const borrowedUsd18 = usdMantissa18FromUnderlying(
            borrowedUnderlying,
            m.underlyingPrice
          );

          return {
            cToken: m.cToken,
            suppliedUnderlying,
            borrowedUnderlying,
            collateralEnabled: Boolean(collateralEnabled),
            suppliedUsd18,
            borrowedUsd18,
          } satisfies UserMarketPosition;
        })
      );

      const suppliedUsd18 = positions.reduce((s, p) => s + p.suppliedUsd18, 0n);
      const borrowedUsd18 = positions.reduce((s, p) => s + p.borrowedUsd18, 0n);
      const collateralUsd18 = positions.reduce((s, p) => {
        if (!p.collateralEnabled) return s;
        const market = markets.find((m) => m.cToken === p.cToken);
        if (!market) return s;
        return (
          s + (p.suppliedUsd18 * market.collateralFactorMantissa) / 10n ** 18n
        );
      }, 0n);

      const healthFactor =
        borrowedUsd18 <= 0n
          ? Infinity
          : new BigNumber(collateralUsd18.toString())
              .div(borrowedUsd18.toString())
              .toNumber();

      return {
        positions,
        suppliedUsd18,
        borrowedUsd18,
        collateralUsd18,
        healthFactor,
      };
    },
    refetchInterval: 15_000,
  });
}
