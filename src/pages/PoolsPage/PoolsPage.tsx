import clsx from "clsx";
import { useMemo, useState } from "react";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { Input } from "~/components/Input";
import { Select } from "~/components/Select";
import { Stack } from "~/components/Stack";
import { GradientTitle } from "~/components/Title";
import s from "./PoolsPage.module.scss";

type Pool = {
  id: string;
  pair: string;
  apr: number;
  tvl: number; // USD
  yourShare: number; // %
};

const mockPools: Pool[] = [
  { id: "1", pair: "VET / XXX", apr: 12.4, tvl: 1254321, yourShare: 0.0 },
  { id: "2", pair: "VET / YYY", apr: 18.9, tvl: 823112, yourShare: 0.15 },
  { id: "3", pair: "VVUSD / VET", apr: 8.2, tvl: 2432001, yourShare: 0.0 },
];

export default function PoolsPage() {
  const [query, setQuery] = useState("");
  const [actionPool, setActionPool] = useState<string | null>(null);
  const [amountA, setAmountA] = useState<string>("");
  const [amountB, setAmountB] = useState<string>("");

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
              <span className={s.filters__label}>Sort</span>
              <Select
                items={["APR", "TVL"]}
                selectedKey={"APR"}
                onChange={() => {}}
              />
            </div>
          </div>

          {/* List */}
          <div className={clsx(s.box, s.listHeader)}>
            <span>Pool</span>
            <span>TVL</span>
            <span>APR</span>
            <span>Your Share</span>
            <span className={s.right}>Actions</span>
          </div>
          <div className={s.list}>
            {filtered.map((p) => (
              <div key={p.id} className={clsx(s.box, s.row)}>
                <span className={s.pair}>{p.pair}</span>
                <span>${p.tvl.toLocaleString()}</span>
                <span>{p.apr.toFixed(2)}%</span>
                <span>{p.yourShare.toFixed(2)}%</span>
                <span className={clsx(s.right, s.actions)}>
                  <Button className={s.btnSm}>Deposit</Button>
                  <Button className={s.btnSm} variant="p2">
                    Withdraw
                  </Button>
                  <button
                    className={clsx(s.linkLike)}
                    onClick={() =>
                      setActionPool(actionPool === p.id ? null : p.id)
                    }
                  >
                    {actionPool === p.id ? "Hide" : "More"}
                  </button>
                </span>
              </div>
            ))}
          </div>

          {/* Inline action panel */}
          {actionPool && (
            <div className={clsx(s.box, s.inlinePanel)}>
              <div className={s.inlinePanel__title}>Add Liquidity</div>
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
                  <Button className={s.btnFull}>Add Liquidity</Button>
                </div>
              </div>
            </div>
          )}
        </Stack>
      </Card>
    </div>
  );
}
