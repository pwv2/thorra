import clsx from "clsx";
import { useState } from "react";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { Input } from "~/components/Input";
import { Stack } from "~/components/Stack";
import { GradientTitle } from "~/components/Title";
import s from "./VVUSDPage.module.scss";

export default function VVUSDPage() {
  const [tab, setTab] = useState<"borrow" | "repay">("borrow");
  const [amount, setAmount] = useState("");

  const limit = 5000; // mock USD limit
  const debt = 1200; // mock USD debt
  const rate = 4.2; // mock stable rate
  const vvusdBalance = 300; // mock VVUSD wallet balance
  const safetyFactor = 0.9; // 90% safety for borrow

  const safetyMaxBorrow = Math.floor(limit * safetyFactor);
  const safetyMaxRepay = Math.min(debt, vvusdBalance);
  const availableLabel =
    tab === "borrow"
      ? `$${safetyMaxBorrow.toLocaleString()}`
      : `$${vvusdBalance.toLocaleString()}`;

  return (
    <div className={s.page}>
      <Card className={s.card}>
        <GradientTitle className={s.title}>VVUSD</GradientTitle>
        <Stack>
          <div className={s.tabs}>
            <button
              className={clsx(s.tab, tab === "borrow" && s.tabActive)}
              onClick={() => setTab("borrow")}
            >
              Borrow
            </button>
            <button
              className={clsx(s.tab, tab === "repay" && s.tabActive)}
              onClick={() => setTab("repay")}
            >
              Repay
            </button>
          </div>

          <label className={clsx(s.box, s.amount)}>
            <strong className={s.amount__title}>Amount</strong>
            <div className={s.amount__row}>
              <Input
                className={s.amount__input}
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                unstyle
              />
              <button
                type="button"
                className={clsx(s.chip, s.chip__ghost)}
                onClick={() =>
                  setAmount(
                    (tab === "borrow"
                      ? safetyMaxBorrow
                      : safetyMaxRepay
                    ).toString()
                  )
                }
              >
                safety max
              </button>
            </div>
            <div className={s.amount__sub}>
              {tab === "borrow" ? (
                <span>Borrow limit: ${limit.toLocaleString()}</span>
              ) : (
                <span>Current debt: ${debt.toLocaleString()}</span>
              )}
              <span>Rate: {rate}% APR</span>
            </div>
            <div className={s.amount__available}>
              Available: {availableLabel}
            </div>
          </label>

          <Button className={s.btnFull}>
            {tab === "borrow" ? "Borrow VVUSD" : "Repay VVUSD"}
          </Button>
        </Stack>
      </Card>
    </div>
  );
}
