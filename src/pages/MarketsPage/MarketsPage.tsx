import { Fragment, useMemo, useState } from "react";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { Input } from "~/components/Input";
import { Modal } from "~/components/Modal";
import { Stack } from "~/components/Stack";
import { Table, tableClasses } from "~/components/Table";
import { Tabs } from "~/components/Tabs";
import { GradientTitle } from "~/components/Title";
import s from "./MarketsPage.module.scss";

type Market = {
  id: string;
  asset: string;
  supplyApy: number;
  borrowApy: number;
  liquidity: number;
  totalSupply: number;
  totalBorrow: number;
  supplyRange: [number, number]; // min, max
  borrowRange: [number, number]; // min, max
};

const markets: Market[] = [
  {
    id: "1",
    asset: "VET",
    supplyApy: 3.42,
    borrowApy: 5.11,
    liquidity: 1200000,
    totalSupply: 1800000,
    totalBorrow: 600000,
    supplyRange: [1.2, 6.5],
    borrowRange: [2.0, 12.0],
  },
  {
    id: "2",
    asset: "VVUSD",
    supplyApy: 2.15,
    borrowApy: 4.01,
    liquidity: 2500000,
    totalSupply: 3200000,
    totalBorrow: 700000,
    supplyRange: [0.8, 5.0],
    borrowRange: [1.5, 9.5],
  },
  {
    id: "3",
    asset: "XXX",
    supplyApy: 6.02,
    borrowApy: 10.82,
    liquidity: 350000,
    totalSupply: 500000,
    totalBorrow: 150000,
    supplyRange: [2.0, 12.0],
    borrowRange: [3.0, 25.0],
  },
];

export default function MarketsPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [manageId, setManageId] = useState<string | null>(null);
  const [opTab, setOpTab] = useState<
    "supply" | "withdraw" | "borrow" | "repay"
  >("supply");
  const [amount, setAmount] = useState<string>("");

  const sorted = useMemo(() => {
    const arr = [...markets];
    // Default sort by liquidity to highlight deeper markets
    arr.sort((a, b) => b.liquidity - a.liquidity);
    return arr;
  }, []);

  const overview = useMemo(() => {
    const totalSupply = markets.reduce((sum, m) => sum + m.totalSupply, 0);
    const totalBorrow = markets.reduce((sum, m) => sum + m.totalBorrow, 0);
    const supplyMins = markets.map((m) => m.supplyRange[0]);
    const supplyMaxs = markets.map((m) => m.supplyRange[1]);
    const borrowMins = markets.map((m) => m.borrowRange[0]);
    const borrowMaxs = markets.map((m) => m.borrowRange[1]);
    const supplyRange: [number, number] = [
      Math.min(...supplyMins),
      Math.max(...supplyMaxs),
    ];
    const borrowRange: [number, number] = [
      Math.min(...borrowMins),
      Math.max(...borrowMaxs),
    ];
    return { totalSupply, totalBorrow, supplyRange, borrowRange };
  }, []);

  const formatUSD = (n: number) =>
    `$${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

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
              <div>Supply APY Range</div>
              <div>Borrow APY Range</div>
            </div>
            <div className={s.row}>
              <div className={s.asset}>{formatUSD(overview.totalSupply)}</div>
              <div>{formatUSD(overview.totalBorrow)}</div>
              <div>
                {overview.supplyRange[0].toFixed(2)}% -{" "}
                {overview.supplyRange[1].toFixed(2)}%
              </div>
              <div>
                {overview.borrowRange[0].toFixed(2)}% -{" "}
                {overview.borrowRange[1].toFixed(2)}%
              </div>
            </div>
          </div>

          {/* Markets list (common Table) */}
          <Table wrapClassName={s.box}>
            <thead>
              <tr>
                <th>Asset</th>
                <th>Supply APY</th>
                <th>Borrow APY</th>
                <th>Liquidity</th>
                <th className={tableClasses.cellRight}>Action</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((m) => (
                <Fragment key={m.id}>
                  <tr>
                    <td
                      className={s.asset}
                      style={{ cursor: "pointer" }}
                      onClick={() =>
                        setExpandedId((id) => (id === m.id ? null : m.id))
                      }
                      aria-expanded={expandedId === m.id}
                    >
                      {m.asset}
                    </td>
                    <td>{m.supplyApy.toFixed(2)}%</td>
                    <td>{m.borrowApy.toFixed(2)}%</td>
                    <td>{formatUSD(m.liquidity)}</td>
                    <td className={tableClasses.cellRight}>
                      <Button
                        variant="chip"
                        outerClassName={s.btnSm}
                        onClick={() => {
                          setManageId(m.id);
                          setOpTab("supply");
                          setAmount("");
                        }}
                      >
                        Manage
                      </Button>
                    </td>
                  </tr>
                  {expandedId === m.id && (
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
                            <div style={{ textAlign: "right" }}>
                              Utilization Curve
                            </div>
                          </div>
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "2fr 1fr 1fr 1fr",
                              alignItems: "center",
                              gap: 8,
                            }}
                          >
                            <div className={s.asset}>{m.asset}</div>
                            <div>
                              <div>APY: {m.supplyApy.toFixed(2)}%</div>
                              <div>
                                Range: {m.supplyRange[0].toFixed(2)}% -{" "}
                                {m.supplyRange[1].toFixed(2)}%
                              </div>
                              <div>Total: {formatUSD(m.totalSupply)}</div>
                            </div>
                            <div>
                              <div>APY: {m.borrowApy.toFixed(2)}%</div>
                              <div>
                                Range: {m.borrowRange[0].toFixed(2)}% -{" "}
                                {m.borrowRange[1].toFixed(2)}%
                              </div>
                              <div>Total: {formatUSD(m.totalBorrow)}</div>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <svg
                                width="140"
                                height="60"
                                viewBox="0 0 140 60"
                                aria-label="Indicative interest rate curves"
                              >
                                <defs>
                                  <linearGradient
                                    id={`supGrad-${m.id}`}
                                    x1="0"
                                    x2="1"
                                    y1="0"
                                    y2="0"
                                  >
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
                                  stroke={`url(#supGrad-${m.id})`}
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
              ))}
            </tbody>
          </Table>
        </Stack>
      </Card>
      {/* Manage Modal */}
      <Modal
        open={!!manageId}
        onClose={() => setManageId(null)}
        title={
          manageId
            ? `${markets.find((m) => m.id === manageId)?.asset} — Manage`
            : "Manage"
        }
        variant="dark"
      >
        <div style={{ display: "grid", gap: 12 }}>
          <Tabs
            items={[
              { key: "supply", label: "Supply" },
              { key: "withdraw", label: "Withdraw" },
              { key: "borrow", label: "Borrow" },
              { key: "repay", label: "Repay" },
            ]}
            activeKey={opTab}
            onChange={(key) => setOpTab(key as typeof opTab)}
            ariaLabel="Manage operations"
          />
          <div style={{ display: "grid", gap: 8 }}>
            <label style={{ fontSize: 12, opacity: 0.8 }}>Amount</label>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              type="number"
            />
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 8,
                marginTop: 8,
              }}
            >
              <Button
                variant="chip"
                outerClassName={s.btnSm}
                onClick={() => setManageId(null)}
              >
                Cancel
              </Button>
              <Button
                variant="chip"
                outerClassName={s.btnSm}
                onClick={() => {
                  // Placeholder confirm action
                  setManageId(null);
                }}
              >
                {opTab.charAt(0).toUpperCase() + opTab.slice(1)}
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
