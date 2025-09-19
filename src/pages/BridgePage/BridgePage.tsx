import clsx from "clsx";
import { useState } from "react";
import IconSwap from "~/assets/swap.svg?react";
import IconThorra from "~/assets/thorra.svg?react";
import IconVechain from "~/assets/vechain.svg?react";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { Input } from "~/components/Input";
import { Select } from "~/components/Select";
import { Stack } from "~/components/Stack";
import { GradientTitle } from "~/components/Title";
import s from "./BridgePage.module.scss";

export default function BridgePage() {
  const [token, setToken] = useState("VET");

  return (
    <div className={s.page}>
      <Card className={s.card}>
        <GradientTitle className={s.title}>Thorra Bridge</GradientTitle>
        <Stack>
          <div className={clsx(s.bridgeChains, s.box)}>
            <div className={s.bridgeEntry}>
              <div className={s.bridgeEntry__icon}>
                <IconVechain />
              </div>
              <div className={s.bridgeEntry__title}>From</div>
              <div className={clsx(s.bridgeEntry__chain, s.vechain)}>
                Vechain
              </div>
            </div>
            <div className={s.bridgeArrow}>
              <IconSwap />
            </div>
            <div className={s.bridgeEntry}>
              <div className={s.bridgeEntry__icon}>
                <IconThorra />
              </div>
              <div className={s.bridgeEntry__title}>To</div>
              <div className={clsx(s.bridgeEntry__chain, s.thorra)}>Thorra</div>
            </div>
          </div>
          <div>
            <label className={clsx(s.amount, s.box)}>
              <div className={s.amount__left}>
                <strong className={s.amount__title}>Amount</strong>
                <Input className={s.amount__input} placeholder="0" unstyle />
              </div>
              <div className={s.amount__right}>
                <Select
                  items={[
                    { label: "VET", value: "VET", icon: <IconVechain /> },
                    { label: "XXX", value: "XXX", icon: <IconVechain /> },
                    { label: "YYY", value: "YYY", icon: <IconVechain /> },
                    { label: "ZZZ", value: "ZZZ", icon: <IconVechain /> },
                  ]}
                  selectedKey={token}
                  onChange={setToken}
                />
              </div>
            </label>
            <span className={s.amount__balance}>Balance: 0 VET</span>
          </div>
          <div className={s.group}>
            <Button
              className={s.group__buttonInner}
              outerClassName={s.group__buttonOuter}
            >
              <IconVechain />
              <span>Connect VeChain Wallet</span>
            </Button>
            <Button
              className={s.group__buttonInner}
              outerClassName={s.group__buttonOuter}
              variant="p2"
            >
              <IconThorra />
              <span>Connect Thorra Wallet</span>
            </Button>
          </div>
        </Stack>

        <p className={s.description}>
          Deposit will transfer your VET tokens from VeChain to ReChain.
          Processing time is about 5 minutes.
        </p>
      </Card>
    </div>
  );
}
