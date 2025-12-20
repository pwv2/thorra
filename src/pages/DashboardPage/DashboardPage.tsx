import clsx from "clsx";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Address } from "viem";
import { useAccount, usePublicClient } from "wagmi";
import { useNavigate } from "react-router-dom";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { Modal } from "~/components/Modal";
import { Stack } from "~/components/Stack";
import { Table, tableClasses as t } from "~/components/Table";
import { GradientTitle } from "~/components/Title";
import { DEX, TOKENS } from "~/config/dex";
import { uniswapV2FactoryAbi, uniswapV2PairAbi } from "~/lib/dex/abis";
import { useTokenInfo } from "~/lib/dex/hooks";
import { formatAmountAdaptive2 } from "~/lib/dex/units";
import { tokenKeyFromAddress } from "~/lib/dex/tokenMap";
import { LiquidityManager } from "~/features/dex/LiquidityManager";
import s from "./DashboardPage.module.scss";

export default function DashboardPage() {
  const publicClient = usePublicClient();
  const { address, isConnected } = useAccount();
  const [managePair, setManagePair] = useState<Address | null>(null);

  type PairPosition = {
    pair: Address;
    token0: Address;
    token1: Address;
    totalSupply: bigint;
    userLp: bigint;
    reserve0: bigint;
    reserve1: bigint;
  };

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

  const positionsQuery = useQuery<PairPosition[]>({
    queryKey: ["lpPositions", address ?? "0x0"],
    enabled: !!publicClient && !!address,
    queryFn: async () => {
      if (!publicClient || !address) throw new Error("Missing client/address");
      const length = await publicClient.readContract({
        address: DEX.factory,
        abi: uniswapV2FactoryAbi,
        functionName: "allPairsLength",
      });
      const n = Number(length);
      const pairAddresses = await Promise.all(
        Array.from({ length: n }, (_, i) =>
          publicClient.readContract({
            address: DEX.factory,
            abi: uniswapV2FactoryAbi,
            functionName: "allPairs",
            args: [BigInt(i)],
          })
        )
      );
      const rows = await Promise.all(
        pairAddresses.map(async (pair) => {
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
            publicClient.readContract({
              address: pair,
              abi: uniswapV2PairAbi,
              functionName: "balanceOf",
              args: [address],
            }),
          ]);
          return {
            pair,
            token0,
            token1,
            totalSupply,
            userLp,
            reserve0: reserves[0],
            reserve1: reserves[1],
          };
        })
      );
      return rows.filter((r) => r.userLp > 0n);
    },
    refetchInterval: 10_000,
  });

  const getDecimals = (token: Address) => {
    const key = tokenKeyFromAddress(token);
    if (!key) return 18;
    const info = tokenInfoByKey[key];
    return info?.decimals ?? 18;
  };

  const lpPositions = useMemo(() => {
    return (positionsQuery.data ?? []).map((p) => {
      const k0 = tokenKeyFromAddress(p.token0) ?? "Token0";
      const k1 = tokenKeyFromAddress(p.token1) ?? "Token1";
      const share =
        p.totalSupply > 0n
          ? Number((p.userLp * 10_000n) / p.totalSupply) / 100
          : null;
      const pooled0 =
        p.totalSupply > 0n ? (p.reserve0 * p.userLp) / p.totalSupply : 0n;
      const pooled1 =
        p.totalSupply > 0n ? (p.reserve1 * p.userLp) / p.totalSupply : 0n;
      return {
        id: p.pair,
        pair: `${k0} / ${k1}`,
        sharePct: share,
        reservesText: `${formatAmountAdaptive2(pooled0, getDecimals(p.token0))} ${k0} • ${formatAmountAdaptive2(pooled1, getDecimals(p.token1))} ${k1}`,
        pairAddress: p.pair,
        token0: p.token0,
        token1: p.token1,
      };
    });
  }, [positionsQuery.data, tokenEth, tokenUsdc, tokenDai]);

  // Mock data: Lending
  type LendingAsset = {
    id: string;
    asset: string;
    supplyUSD: number;
    borrowUSD: number;
    supplyApy: number;
    borrowApy: number;
    collateralEnabled: boolean;
    collateralFactor: number; // 0..1
  };

  const [lending] = useState<LendingAsset[]>([
    {
      id: "lend1",
      asset: "VET",
      supplyUSD: 9000,
      borrowUSD: 0,
      supplyApy: 3.42,
      borrowApy: 5.11,
      collateralEnabled: true,
      collateralFactor: 0.8,
    },
    {
      id: "lend2",
      asset: "VVUSD",
      supplyUSD: 4000,
      borrowUSD: 1200,
      supplyApy: 2.15,
      borrowApy: 4.01,
      collateralEnabled: true,
      collateralFactor: 0.9,
    },
  ]);

  // Aggregates
  const totalLp = useMemo(
    () => 0,
    [lpPositions]
  );
  const supplied = useMemo(
    () => lending.reduce((s, a) => s + a.supplyUSD, 0),
    [lending]
  );
  const borrowed = useMemo(
    () => lending.reduce((s, a) => s + a.borrowUSD, 0),
    [lending]
  );
  const netWorth = useMemo(
    () => totalLp + supplied - borrowed,
    [totalLp, supplied, borrowed]
  );

  // Health factor = (sum(collateral * factor)) / (sum(borrowed))
  const healthFactor = useMemo(() => {
    const totalCollateral = lending
      .filter((a) => a.collateralEnabled)
      .reduce((s, a) => s + a.supplyUSD * a.collateralFactor, 0);
    const totalBorrowed = borrowed;
    if (totalBorrowed <= 0) return Infinity;
    return totalCollateral / totalBorrowed;
  }, [lending, borrowed]);

  const navigate = useNavigate();

  return (
    <div className={s.page}>
      <Card className={s.card}>
        <GradientTitle className={s.title}>Dashboard</GradientTitle>
        <Stack>
          <div className={clsx(s.box, s.kpis)}>
            <div className={s.kpi}>
              <div className={s.kpi__label}>Net Worth</div>
              <div className={s.kpi__value}>${netWorth.toLocaleString()}</div>
            </div>
            <div className={s.kpi}>
              <div className={s.kpi__label}>Supplied</div>
              <div className={s.kpi__value}>${supplied.toLocaleString()}</div>
            </div>
            <div className={s.kpi}>
              <div className={s.kpi__label}>Borrowed</div>
              <div className={s.kpi__value}>${borrowed.toLocaleString()}</div>
            </div>
            <div className={s.kpi}>
              <div className={s.kpi__label}>Health Factor</div>
              <div
                className={clsx(
                  s.kpi__value,
                  healthFactor === Infinity
                    ? s.hfNeutral
                    : healthFactor >= 2
                      ? s.hfGood
                      : healthFactor >= 1.1
                        ? s.hfWarn
                        : s.hfBad
                )}
              >
                {healthFactor === Infinity ? "∞" : healthFactor.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Liquidity positions */}
          <div className={s.sectionHeader}>
            <div className={s.sectionTitle}>Your Liquidity Positions</div>
          </div>
          <Table wrapClassName={s.box}>
            <thead>
              <tr>
                <th>Pool</th>
                <th className={t.cellRight}>Value</th>
                <th className={t.cellRight}>Share</th>
                <th>Reserves</th>
                <th className={t.cellRight}>Action</th>
              </tr>
            </thead>
            <tbody>
              {!isConnected ? (
                <tr>
                  <td colSpan={5} style={{ opacity: 0.7 }}>
                    Connect wallet to view your LP positions.
                  </td>
                </tr>
              ) : positionsQuery.isLoading ? (
                <tr>
                  <td colSpan={5} style={{ opacity: 0.7 }}>
                    Loading…
                  </td>
                </tr>
              ) : lpPositions.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ opacity: 0.7 }}>
                    No liquidity positions yet.
                  </td>
                </tr>
              ) : (
                lpPositions.map((p) => (
                  <tr key={p.id}>
                    <td className={s.pair}>{p.pair}</td>
                    <td className={t.cellRight}>--</td>
                    <td className={t.cellRight}>
                      {p.sharePct == null ? "--" : `${p.sharePct.toFixed(2)}%`}
                    </td>
                    <td>{p.reservesText}</td>
                    <td className={t.cellRight}>
                      <Button
                        variant="chip"
                        onClick={() => setManagePair(p.pairAddress)}
                      >
                        Manage
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>

          {/* Lending overview */}
          <div className={s.sectionHeader}>
            <div className={s.sectionTitle}>Your Lending Positions</div>
            {/* Help removed to keep concise */}
          </div>
          {lending.length === 0 ? (
            <div className={clsx(s.box, s.empty)}>
              No lending positions yet.
            </div>
          ) : (
            <Table wrapClassName={s.box}>
              <thead>
                <tr>
                  <th>Asset</th>
                  <th className={t.cellRight}>Supplied</th>
                  <th className={t.cellRight}>Borrowed</th>
                  <th className={t.cellRight}>APY (S/B)</th>
                  <th className={t.cellRight}>Collateral</th>
                  <th className={t.cellRight}>Action</th>
                </tr>
              </thead>
              <tbody>
                {lending.map((a) => (
                  <tr key={a.id}>
                    <td className={s.asset}>{a.asset}</td>
                    <td className={t.cellRight}>
                      ${a.supplyUSD.toLocaleString()}
                    </td>
                    <td className={t.cellRight}>
                      ${a.borrowUSD.toLocaleString()}
                    </td>
                    <td className={t.cellRight}>
                      {a.supplyApy.toFixed(2)}% / {a.borrowApy.toFixed(2)}%
                    </td>
                    <td className={t.cellRight}>
                      <span>{a.collateralEnabled ? "Yes" : "No"}</span>
                    </td>
                    <td className={t.cellRight}>
                      <Button
                        variant="chip"
                        onClick={() => navigate("/markets")}
                      >
                        Manage
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Stack>
      </Card>

      <Modal
        open={!!managePair}
        onClose={() => setManagePair(null)}
        title="Manage Liquidity"
        variant="dark"
      >
        {(() => {
          const p =
            (positionsQuery.data ?? []).find((x) => x.pair === managePair) ??
            null;
          if (!p) return null;
          return (
            <LiquidityManager
              mode="manage"
              pair={p.pair}
              token0={p.token0}
              token1={p.token1}
              onCancel={() => setManagePair(null)}
              onDone={async () => {
                await positionsQuery.refetch();
                setManagePair(null);
              }}
            />
          );
        })()}
      </Modal>
    </div>
  );
}
