import clsx from "clsx";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { Input } from "~/components/Input";
import { Modal } from "~/components/Modal";
import { Stack } from "~/components/Stack";
import { Table } from "~/components/Table";
import { Tabs } from "~/components/Tabs";
import { GradientTitle } from "~/components/Title";
import { mockPools } from "./pools.mock";
import s from "./PoolsPage.module.scss";

type Tab = "deposit" | "withdraw";

export default function PoolsPage() {
  const [query, setQuery] = useState("");
  const [actionPool, setActionPool] = useState<string | null>(null);
  const [amountA, setAmountA] = useState<string>("");
  const [amountB, setAmountB] = useState<string>("");
  const [activeTab, setActiveTab] = useState<Tab>("deposit");
  const [createOpen, setCreateOpen] = useState(false);
  const [newPairA, setNewPairA] = useState("");
  const [newPairB, setNewPairB] = useState("");
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    if (!query) return mockPools;
    return mockPools.filter((p) =>
      p.pair.toLowerCase().includes(query.toLowerCase())
    );
  }, [query]);

  return (
    <div className={s.page}>
      <Card className={s.card}>
        <GradientTitle className={s.title}>Thorra Pools</GradientTitle>

        <Stack>
          {/* Filters */}
          <div className={clsx(s.box, s.filters)}>
            <div className={s.filters__left}>
              <span className={s.filters__label}>Search</span>
              <Input
                className={clsx(s.input, s.filters__input)}
                placeholder="Pool name (e.g. VET / XXX)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                unstyle
              />
            </div>
            <div className={s.filters__right}>
              <Button
                className={s.btnSm}
                variant="chip"
                onClick={() => setCreateOpen(true)}
              >
                + Create Pool
              </Button>
            </div>
          </div>

          {/* Table */}
          <Table wrapClassName={s.box}>
            <thead>
              <tr>
                <th>Pool</th>
                <th>TVL</th>
                <th>APR</th>
                <th>Your Share</th>
                <th className={s.right}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className={s.pair}>
                    <Link to={`/pools/${p.id}`}>{p.pair}</Link>
                  </td>
                  <td>${p.tvl.toLocaleString()}</td>
                  <td>{p.apr.toFixed(2)}%</td>
                  <td>{p.yourShare.toFixed(2)}%</td>
                  <td className={clsx(s.right)}>
                    <div className={s.actions}>
                      <Button
                        variant="chip"
                        onClick={() => {
                          // Prepare selection; keep modal hidden for now
                          setActionPool(p.id);
                          setActiveTab("deposit");
                        }}
                      >
                        Manage
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Stack>
      </Card>

      {/* Create Pool Modal */}
      <Modal
        open={createOpen || false}
        onClose={() => setCreateOpen(false)}
        title="Create New Pool"
      >
        <div className={s.inlinePanel__grid}>
          <label className={s.amount}>
            <strong className={s.amount__title}>Token A Symbol</strong>
            <Input
              className={s.amount__input}
              placeholder="e.g. VET"
              value={newPairA}
              onChange={(e) => setNewPairA(e.target.value)}
              unstyle
            />
          </label>
          <label className={s.amount}>
            <strong className={s.amount__title}>Token B Symbol</strong>
            <Input
              className={s.amount__input}
              placeholder="e.g. VVUSD"
              value={newPairB}
              onChange={(e) => setNewPairB(e.target.value)}
              unstyle
            />
          </label>
          <div className={s.inlinePanel__cta}>
            <Button
              className={s.btnFull}
              variant="chip"
              onClick={() => {
                if (!newPairA || !newPairB) return;
                const id = String(
                  Math.max(...mockPools.map((p) => Number(p.id))) + 1
                );
                const pair = `${newPairA.trim().toUpperCase()} / ${newPairB.trim().toUpperCase()}`;
                mockPools.push({ id, pair, apr: 0, tvl: 0, yourShare: 0 });
                setCreateOpen(false);
                setNewPairA("");
                setNewPairB("");
                navigate(`/pools/${id}`);
              }}
            >
              Create Pool
            </Button>
          </div>
        </div>
      </Modal>

      {/* Manage Modal (hidden for now) */}
      <Modal
        open={false}
        onClose={() => {
          setActionPool(null);
          setAmountA("");
          setAmountB("");
        }}
        title="Manage Pool"
      >
        {(() => {
          const pool = mockPools.find((pp) => pp.id === actionPool);
          return (
            <div>
              <div style={{ marginBottom: 8 }}>
                <strong>{pool ? pool.pair : "Select a pool"}</strong>
                {pool && (
                  <div style={{ opacity: 0.8, fontSize: 12 }}>
                    TVL: ${pool.tvl.toLocaleString()} • APR:{" "}
                    {pool.apr.toFixed(2)}% • Your Share:{" "}
                    {pool.yourShare.toFixed(2)}%
                  </div>
                )}
              </div>
              <Tabs
                items={[
                  { key: "deposit", label: "Deposit" },
                  { key: "withdraw", label: "Withdraw" },
                ]}
                activeKey={activeTab}
                onChange={(key) => setActiveTab(key as Tab)}
                ariaLabel="Manage pool tabs"
              />
              <div className={s.inlinePanel__grid}>
                <label className={s.amount}>
                  <strong className={s.amount__title}>Token A</strong>
                  <Input
                    className={s.amount__input}
                    placeholder="0"
                    value={amountA}
                    onChange={(e) => setAmountA(e.target.value)}
                    unstyle
                  />
                </label>
                <label className={s.amount}>
                  <strong className={s.amount__title}>Token B</strong>
                  <Input
                    className={s.amount__input}
                    placeholder="0"
                    value={amountB}
                    onChange={(e) => setAmountB(e.target.value)}
                    unstyle
                  />
                </label>
                <div className={s.inlinePanel__cta}>
                  <Button className={s.btnFull} variant="chip">
                    {activeTab === "deposit"
                      ? "Add Liquidity"
                      : "Remove Liquidity"}
                  </Button>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
