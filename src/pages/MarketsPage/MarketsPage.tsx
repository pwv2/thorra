import { Fragment, useMemo, useState } from "react";
import type { Address } from "viem";
import { useChainId } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { Modal } from "~/components/Modal";
import { Stack } from "~/components/Stack";
import { Table, tableClasses } from "~/components/Table";
import { GradientTitle } from "~/components/Title";
import { LendingManager } from "~/features/lending/LendingManager";
import { formatUsd18 } from "~/lib/lending/math";
import { useLendingMarkets, useUserLendingOverview } from "~/lib/lending/hooks";
import s from "./MarketsPage.module.scss";

export default function MarketsPage() {
  const chainId = useChainId();
  const chainOk = chainId === baseSepolia.id;

  const marketsQuery = useLendingMarkets();
  const markets = marketsQuery.data ?? [];
  const user = useUserLendingOverview(marketsQuery.data);

  const [expandedId, setExpandedId] = useState<Address | null>(null);
  const [manageId, setManageId] = useState<Address | null>(null);

  const overview = useMemo(() => {
    const totalSupplyUsd18 = markets.reduce((s, m) => s + m.totalSupplyUsd18, 0n);
    const totalBorrowUsd18 = markets.reduce((s, m) => s + m.totalBorrowsUsd18, 0n);
    return { totalSupplyUsd18, totalBorrowUsd18 };
  }, [markets]);

  const selectedMarket = useMemo(() => {
    if (!manageId) return null;
    return markets.find((m) => m.cToken === manageId) ?? null;
  }, [manageId, markets]);

  const selectedPosition = useMemo(() => {
    if (!manageId) return null;
    return user.data?.positions.find((p) => p.cToken === manageId) ?? null;
  }, [manageId, user.data?.positions]);

  return (
    <div className={s.page}>
      <Card className={s.card}>
        <GradientTitle className={s.title}>Markets</GradientTitle>

        <Stack>
          {/* Global overview (original styled box) */}
          <div className={s.box} aria-label="Global market overview">
            <div className={s.header} style={{ marginBottom: 8 }}>
              <div>Total Deposits</div>
              <div>Total Borrows</div>
            </div>
            <div className={s.row}>
              <div className={s.asset}>
                {markets.length ? formatUsd18(overview.totalSupplyUsd18, 0) : "--"}
              </div>
              <div>
                {markets.length ? formatUsd18(overview.totalBorrowUsd18, 0) : "--"}
              </div>
            </div>
          </div>

          {/* Markets list (common Table) */}
          <Table wrapClassName={s.box}>
            <thead>
              <tr>
                <th>Asset</th>
                <th>Supply APR</th>
                <th>Borrow APR</th>
                <th>Liquidity</th>
                <th className={tableClasses.cellRight}>Action</th>
              </tr>
            </thead>
            <tbody>
              {!chainOk ? (
                <tr>
                  <td colSpan={5} style={{ opacity: 0.7 }}>
                    Wrong network. Please switch to Base Sepolia.
                  </td>
                </tr>
              ) : marketsQuery.isLoading ? (
                <tr>
                  <td colSpan={5} style={{ opacity: 0.7 }}>
                    Loading…
                  </td>
                </tr>
              ) : markets.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ opacity: 0.7 }}>
                    No markets found.
                  </td>
                </tr>
              ) : (
                markets.map((m) => {
                  const expanded = expandedId === m.cToken;
                  const gradId = `supGrad-${m.cToken.slice(2, 10)}`;
                  return (
                    <Fragment key={m.cToken}>
                      <tr>
                        <td
                          className={s.asset}
                          style={{ cursor: "pointer" }}
                          onClick={() =>
                            setExpandedId((id) => (id === m.cToken ? null : m.cToken))
                          }
                          aria-expanded={expanded}
                        >
                          {m.underlying.symbol}
                        </td>
                        <td>{(m.supplyApr * 100).toFixed(2)}%</td>
                        <td>{(m.borrowApr * 100).toFixed(2)}%</td>
                        <td>{m.format.liquidityUsd}</td>
                        <td className={tableClasses.cellRight}>
                          <Button
                            variant="chip"
                            outerClassName={s.btnSm}
                            onClick={() => setManageId(m.cToken)}
                          >
                            Manage
                          </Button>
                        </td>
                      </tr>
                      {expanded && (
                        <tr>
                          <td colSpan={5}>
                            <div className={s.box} style={{ marginTop: 8 }}>
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: "2fr 1fr 1fr 1fr",
                                  fontSize: 12,
                                  textTransform: "uppercase",
                                  opacity: 0.8,
                                  marginBottom: 6,
                                }}
                              >
                                <div>Asset</div>
                                <div>Supply</div>
                                <div>Borrow</div>
                                <div style={{ textAlign: "right" }}>Curve</div>
                              </div>
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: "2fr 1fr 1fr 1fr",
                                  alignItems: "center",
                                  gap: 8,
                                }}
                              >
                                <div className={s.asset}>{m.underlying.symbol}</div>
                                <div>
                                  <div>APR: {(m.supplyApr * 100).toFixed(2)}%</div>
                                  <div>Total: {m.format.totalSupplyUsd}</div>
                                </div>
                                <div>
                                  <div>APR: {(m.borrowApr * 100).toFixed(2)}%</div>
                                  <div>Total: {m.format.totalBorrowsUsd}</div>
                                </div>
                                <div style={{ textAlign: "right" }}>
                                  <svg
                                    width="140"
                                    height="60"
                                    viewBox="0 0 140 60"
                                    aria-label="Indicative interest rate curves"
                                  >
                                    <defs>
                                      <linearGradient id={gradId} x1="0" x2="1" y1="0" y2="0">
                                        <stop offset="0%" stopColor="#44F8FE" />
                                        <stop offset="100%" stopColor="#6A7CFF" />
                                      </linearGradient>
                                    </defs>
                                    <line
                                      x1="10"
                                      y1="50"
                                      x2="130"
                                      y2="50"
                                      stroke="#3a3a3a"
                                      strokeWidth="1"
                                    />
                                    <line
                                      x1="10"
                                      y1="50"
                                      x2="10"
                                      y2="10"
                                      stroke="#3a3a3a"
                                      strokeWidth="1"
                                    />
                                    <path
                                      d="M10,45 C50,40 90,30 130,15"
                                      fill="none"
                                      stroke={`url(#${gradId})`}
                                      strokeWidth="2"
                                    />
                                    <path
                                      d="M10,48 C70,35 100,25 130,10"
                                      fill="none"
                                      stroke="#FF9F43"
                                      strokeWidth="2"
                                    />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </Table>
        </Stack>
      </Card>
      {/* Manage Modal */}
      <Modal
        open={!!manageId}
        onClose={() => setManageId(null)}
        title={
          selectedMarket ? `${selectedMarket.underlying.symbol} — Manage` : "Manage"
        }
        variant="dark"
      >
        {selectedMarket ? (
          <LendingManager
            market={selectedMarket}
            position={selectedPosition}
            onCancel={() => setManageId(null)}
            onDone={() => {
              user.refetch();
              setManageId(null);
            }}
          />
        ) : null}
      </Modal>
    </div>
  );
}
