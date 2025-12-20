import clsx from "clsx";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Address } from "viem";
import { useAccount, usePublicClient } from "wagmi";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { Input } from "~/components/Input";
import { Modal } from "~/components/Modal";
import { Stack } from "~/components/Stack";
import { Table } from "~/components/Table";
import { GradientTitle } from "~/components/Title";
import { DEX, TOKENS } from "~/config/dex";
import { uniswapV2FactoryAbi, uniswapV2PairAbi } from "~/lib/dex/abis";
import { useTokenInfo } from "~/lib/dex/hooks";
import { formatAmount } from "~/lib/dex/units";
import { tokenKeyFromAddress } from "~/lib/dex/tokenMap";
import { useLendingMarkets } from "~/lib/lending/hooks";
import { formatUsd18, usdMantissa18FromUnderlying } from "~/lib/lending/math";
import { buildTokenUsdPriceMap, getTokenUsdPrice } from "~/lib/lending/prices";
import { LiquidityManager } from "~/features/dex/LiquidityManager";
import s from "./PoolsPage.module.scss";

type PoolRow = {
  pair: Address;
  token0: Address;
  token1: Address;
  reserve0: bigint;
  reserve1: bigint;
  totalSupply: bigint;
  userLp: bigint;
};

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000" as Address;

const TARGET_PAIRS = [
  { a: TOKENS.ETH, b: TOKENS.USDC },
  { a: TOKENS.ETH, b: TOKENS.DAI },
  { a: TOKENS.USDC, b: TOKENS.DAI },
] as const;

export default function PoolsPage() {
  const [query, setQuery] = useState("");
  const [selectedTokens, setSelectedTokens] = useState<{
    token0: Address;
    token1: Address;
    pair: Address;
  } | null>(null);

  const publicClient = usePublicClient();
  const { address } = useAccount();

  const tokenEth = useTokenInfo(TOKENS.ETH).data;
  const tokenUsdc = useTokenInfo(TOKENS.USDC).data;
  const tokenDai = useTokenInfo(TOKENS.DAI).data;
  const tokenInfoByKey = useMemo(
    () => ({
      ETH: tokenEth,
      USDC: tokenUsdc,
      DAI: tokenDai,
    }),
    [tokenEth, tokenUsdc, tokenDai]
  );

  const lendingMarkets = useLendingMarkets();
  const prices = useMemo(
    () => buildTokenUsdPriceMap(lendingMarkets.data ?? [], { weth: DEX.weth }),
    [lendingMarkets.data]
  );

  const pools = useQuery<PoolRow[]>({
    queryKey: ["pools", address ?? "0x0"],
    enabled: !!publicClient,
    queryFn: async () => {
      if (!publicClient) throw new Error("Missing client");
      const rows = await Promise.all(
        TARGET_PAIRS.map(async ({ a, b }) => {
          const tokenA = a.isNative ? DEX.weth : a.address;
          const tokenB = b.isNative ? DEX.weth : b.address;
          if (!tokenA || !tokenB) throw new Error("Missing token address");

          const pair = await publicClient.readContract({
            address: DEX.factory,
            abi: uniswapV2FactoryAbi,
            functionName: "getPair",
            args: [tokenA, tokenB],
          });

          if (pair === ZERO_ADDRESS) {
            return {
              pair,
              token0: tokenA,
              token1: tokenB,
              reserve0: 0n,
              reserve1: 0n,
              totalSupply: 0n,
              userLp: 0n,
            };
          }

          const [token0, token1, reserves, totalSupply, userLp] =
            await Promise.all([
              publicClient.readContract({
                address: pair,
                abi: uniswapV2PairAbi,
                functionName: "token0",
              }),
              publicClient.readContract({
                address: pair,
                abi: uniswapV2PairAbi,
                functionName: "token1",
              }),
              publicClient.readContract({
                address: pair,
                abi: uniswapV2PairAbi,
                functionName: "getReserves",
              }),
              publicClient.readContract({
                address: pair,
                abi: uniswapV2PairAbi,
                functionName: "totalSupply",
              }),
              address
                ? publicClient.readContract({
                    address: pair,
                    abi: uniswapV2PairAbi,
                    functionName: "balanceOf",
                    args: [address],
                  })
                : Promise.resolve(0n),
            ]);

          return {
            pair,
            token0,
            token1,
            reserve0: reserves[0],
            reserve1: reserves[1],
            totalSupply,
            userLp,
          };
        })
      );

      return rows;
    },
    staleTime: 15_000,
  });

  const filtered = useMemo(() => {
    const list = pools.data ?? [];
    if (!query) return list;
    const q = query.toLowerCase();
    return list.filter((p) => {
      const k0 = tokenKeyFromAddress(p.token0) ?? p.token0.slice(0, 6);
      const k1 = tokenKeyFromAddress(p.token1) ?? p.token1.slice(0, 6);
      return `${k0}/${k1}`.toLowerCase().includes(q);
    });
  }, [query, pools.data]);

  const selectedLabel = useMemo(() => {
    if (!selectedTokens) return "";
    const k0 = tokenKeyFromAddress(selectedTokens.token0) ?? "Token0";
    const k1 = tokenKeyFromAddress(selectedTokens.token1) ?? "Token1";
    return `${k0} / ${k1}`;
  }, [selectedTokens]);

  const getDecimals = (token: Address) => {
    const key = tokenKeyFromAddress(token);
    if (!key) return 18;
    const info = tokenInfoByKey[key];
    return info?.decimals ?? 18;
  };

  const formatReserve = (token: Address, amount: bigint) =>
    formatAmount(amount, getDecimals(token), 6);

  const usd18FromTokenAmount = (token: Address, amount: bigint) => {
    const price = getTokenUsdPrice(prices, token);
    if (!price || price <= 0n) return null;
    return usdMantissa18FromUnderlying(amount, price);
  };

  return (
    <div className={s.page}>
      <Card className={s.card}>
        <GradientTitle className={s.title}>Thorra Pools</GradientTitle>

        <Stack>
          <div className={clsx(s.box, s.filters)}>
            <div className={s.filters__left}>
              <span className={s.filters__label}>Search</span>
              <Input
                className={clsx(s.input, s.filters__input)}
                placeholder="Pool name (e.g. ETH / USDC)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                unstyle
              />
            </div>
          </div>

          <Table wrapClassName={s.box}>
            <thead>
              <tr>
                <th>Pool</th>
                <th>TVL</th>
                <th>Assets</th>
                <th className={s.right}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ opacity: 0.7 }}>
                    {pools.isLoading ? "Loading…" : "No pools yet."}
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const k0 = tokenKeyFromAddress(p.token0) ?? "Token0";
                  const k1 = tokenKeyFromAddress(p.token1) ?? "Token1";
                  const v0 =
                    p.pair === ZERO_ADDRESS
                      ? null
                      : usd18FromTokenAmount(p.token0, p.reserve0);
                  const v1 =
                    p.pair === ZERO_ADDRESS
                      ? null
                      : usd18FromTokenAmount(p.token1, p.reserve1);
                  const tvlUsd18 = v0 == null || v1 == null ? null : v0 + v1;
                  return (
                    <tr key={`${p.token0}-${p.token1}`}>
                      <td className={s.pair}>{`${k0} / ${k1}`}</td>
                      <td>
                        {tvlUsd18 == null
                          ? "--"
                          : formatUsd18(tvlUsd18, 2)}
                      </td>
                      <td>
                        {p.pair === ZERO_ADDRESS ? (
                          <span style={{ opacity: 0.7 }}>--</span>
                        ) : (
                          <>
                            {formatReserve(p.token0, p.reserve0)} {k0} •{" "}
                            {formatReserve(p.token1, p.reserve1)} {k1}
                          </>
                        )}
                      </td>
                      <td className={clsx(s.right)}>
                        <div className={s.actions}>
                          <Button
                            variant="chip"
                            onClick={() => {
                              setSelectedTokens({
                                pair: p.pair,
                                token0: p.token0,
                                token1: p.token1,
                              });
                            }}
                          >
                            Add Liquidity
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </Table>
        </Stack>
      </Card>

      <Modal
        open={!!selectedTokens}
        onClose={() => {
          setSelectedTokens(null);
        }}
        title={
          selectedTokens
            ? `Add Liquidity: ${selectedLabel || "Pair"}`
            : "Add Liquidity"
        }
        variant="dark"
      >
        {selectedTokens ? (
          <LiquidityManager
            mode="add"
            pair={selectedTokens.pair}
            token0={selectedTokens.token0}
            token1={selectedTokens.token1}
            onCancel={() => setSelectedTokens(null)}
            onDone={async () => {
              await pools.refetch();
              setSelectedTokens(null);
            }}
          />
        ) : null}
      </Modal>
    </div>
  );
}
