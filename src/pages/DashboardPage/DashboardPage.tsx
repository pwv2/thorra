import clsx from "clsx";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { Stack } from "~/components/Stack";
import { Table, tableClasses as t } from "~/components/Table";
import { GradientTitle } from "~/components/Title";
import s from "./DashboardPage.module.scss";

export default function DashboardPage() {
  // Mock data: LP positions
  type LPPosition = {
    id: string;
    pair: string;
    valueUSD: number;
    sharePct: number;
    feesUSD: number;
  };

  const lpPositions: LPPosition[] = [
    {
      id: "lp1",
      pair: "VET / XXX",
      valueUSD: 8200,
      sharePct: 0.21,
      feesUSD: 34.22,
    },
    {
      id: "lp2",
      pair: "VVUSD / VET",
      valueUSD: 5100,
      sharePct: 0.12,
      feesUSD: 4.01,
    },
  ];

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
    () => lpPositions.reduce((s, p) => s + p.valueUSD, 0),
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
                <th className={t.cellRight}>Action</th>
              </tr>
            </thead>
            <tbody>
              {lpPositions.map((p) => (
                <tr key={p.id}>
                  <td className={s.pair}>{p.pair}</td>
                  <td className={t.cellRight}>
                    ${p.valueUSD.toLocaleString()}
                  </td>
                  <td className={t.cellRight}>
                    {(p.sharePct * 100).toFixed(2)}%
                  </td>
                  <td className={t.cellRight}>
                    <Button variant="chip" onClick={() => navigate("/pools")}>
                      Manage
                    </Button>
                  </td>
                </tr>
              ))}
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
    </div>
  );
}
