import clsx from "clsx";
import { useMemo, useState } from "react";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { Stack } from "~/components/Stack";
import { Tabs } from "~/components/Tabs";
import { GradientTitle } from "~/components/Title";
import s from "./MarketsPage.module.scss";

type Market = {
  id: string;
  asset: string;
  supplyApy: number;
  borrowApy: number;
  liquidity: number;
};

const markets: Market[] = [
  {
    id: "1",
    asset: "VET",
    supplyApy: 3.42,
    borrowApy: 5.11,
    liquidity: 1200000,
  },
  {
    id: "2",
    asset: "VVUSD",
    supplyApy: 2.15,
    borrowApy: 4.01,
    liquidity: 2500000,
  },
  {
    id: "3",
    asset: "XXX",
    supplyApy: 6.02,
    borrowApy: 10.82,
    liquidity: 350000,
  },
];

export default function MarketsPage() {
  const [tab, setTab] = useState<"supply" | "borrow">("supply");

  const sorted = useMemo(() => {
    const arr = [...markets];
    // Default sort by APY depending on active tab, per previous behavior
    arr.sort((a, b) =>
      tab === "supply" ? b.supplyApy - a.supplyApy : b.borrowApy - a.borrowApy
    );
    return arr;
  }, [tab]);

  return (
    <div className={s.page}>
      <Card className={s.card}>
        <GradientTitle className={s.title}>Markets</GradientTitle>

        <Stack>
          <Tabs
            items={[
              { key: "supply", label: "Supply" },
              { key: "borrow", label: "Borrow" },
            ]}
            activeKey={tab}
            onChange={(key) => setTab(key as "supply" | "borrow")}
            ariaLabel="Markets tabs"
          />

          <div className={clsx(s.box, s.header)}>
            <span>Asset</span>
            <span>{tab === "supply" ? "Supply APY" : "Borrow APY"}</span>
            <span>Liquidity</span>
            <span className={s.right}>Action</span>
          </div>

          <div className={s.list}>
            {sorted.map((m) => (
              <div key={m.id} className={clsx(s.box, s.row)}>
                <span className={s.asset}>{m.asset}</span>
                <span>
                  {(tab === "supply" ? m.supplyApy : m.borrowApy).toFixed(2)}%
                </span>
                <span>${m.liquidity.toLocaleString()}</span>
                <span className={s.right}>
                  <Button className={s.btnSm}>
                    {tab === "supply" ? "Supply" : "Borrow"}
                  </Button>
                </span>
              </div>
            ))}
          </div>
        </Stack>
      </Card>
    </div>
  );
}
