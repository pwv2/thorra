import { clsx } from "clsx";
import { useState } from "react";
import IconSwap from "~/assets/swap.svg?react";
import IconThorra from "~/assets/thorra.svg?react";
import IconVechain from "~/assets/vechain.svg?react";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { Input } from "~/components/Input/Input";
import { Select } from "~/components/Select/Select";
import { GradientTitle } from "~/components/Title";
import s from "./SwapPage.module.scss";

export default function SwapPage() {
  const [fromToken, setFromToken] = useState("VET");
  const [fromAmount, setFromAmount] = useState(0);
  const [toToken, setToToken] = useState("XXX");
  const [toAmount, setToAmount] = useState(0);
  const [slippage, setSlippage] = useState<number>(0.5);
  const slippageOptions = [0.1, 0.5, 1, 2];
  const price = "1 VET = 0.98 XXX";
  const priceImpact = "0.25%";
  const route = ["VET", "YYY", "XXX"];

  const fromBalance = 0;
  const toBalance = 0;

  return (
    <div className={s.page}>
      <Card className={s.card}>
        <GradientTitle className={s.title}>Thorra Swap</GradientTitle>
        <label className={clsx(s.amount, s.box)}>
          <strong className={s.amount__title}>From</strong>
          <div className={s.amount__row}>
            <Input
              className={s.amount__input}
              placeholder="0"
              value={fromAmount.toString()}
              onChange={(e) => setFromAmount(+e.target.value)}
              unstyle
            />
            <Select
              items={[
                { label: "VET", value: "VET", icon: <IconVechain /> },
                { label: "XXX", value: "XXX", icon: <IconVechain /> },
                { label: "YYY", value: "YYY", icon: <IconVechain /> },
                { label: "ZZZ", value: "ZZZ", icon: <IconVechain /> },
              ]}
              selectedKey={fromToken}
              onChange={setFromToken}
            />
          </div>
          <div className={s.amount__balanceRow}>
            <p className={s.amount__balance}>Balance: {fromBalance}</p>
            <div className={s.amount__quickRight}>
              {[25, 50, 75, 100].map((p) => (
                <button
                  key={p}
                  type="button"
                  className={clsx(s.chip, s.chip__ghost, s.chip__sm)}
                  onClick={() => setFromAmount((fromBalance * p) / 100)}
                >
                  {p === 100 ? "max" : `${p}%`}
                </button>
              ))}
            </div>
          </div>
        </label>

        <div className={s.swapArrow}>
          <IconSwap />
        </div>

        <label className={clsx(s.amount, s.box)}>
          <strong className={s.amount__title}>To</strong>
          <div className={s.amount__row}>
            <Input
              className={s.amount__input}
              placeholder="0"
              value={toAmount.toString()}
              onChange={(e) => setToAmount(+e.target.value)}
              unstyle
            />
            <Select
              items={[
                { label: "VET", value: "VET", icon: <IconVechain /> },
                { label: "XXX", value: "XXX", icon: <IconVechain /> },
                { label: "YYY", value: "YYY", icon: <IconVechain /> },
                { label: "ZZZ", value: "ZZZ", icon: <IconVechain /> },
              ]}
              selectedKey={toToken}
              onChange={setToToken}
            />
          </div>
          <div className={s.amount__balanceRow}>
            <p className={s.amount__balance}>Balance: {toBalance}</p>
          </div>
        </label>

        {/* Info + Slippage grouped */}
        <div className={s.meta}>
          <div className={s.meta__row}>
            <span className={s.meta__label}>Slippage</span>
            <span className={s.meta__value}>
              {slippageOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={clsx(
                    s.chip,
                    slippage === opt ? s.chip__active : s.chip__ghost
                  )}
                  onClick={() => setSlippage(opt)}
                >
                  {opt}%
                </button>
              ))}
            </span>
          </div>
          <div className={s.meta__row}>
            <span className={s.meta__label}>Price</span>
            <span className={s.meta__value}>{price}</span>
          </div>
          <div className={s.meta__row}>
            <span className={s.meta__label}>Price Impact</span>
            <span className={s.meta__value}>{priceImpact}</span>
          </div>
          <div className={s.meta__row}>
            <span className={s.meta__label}>Route</span>
            <span className={s.meta__value}>{route.join(" → ")}</span>
          </div>
        </div>
        <Button
          className={s.buttonInner}
          outerClassName={s.buttonOuter}
          variant="p2"
        >
          <IconThorra />
          <span>Connect Thorra Wallet</span>
        </Button>
      </Card>
    </div>
  );
}
