import clsx from "clsx";
import { useNavigate } from "react-router-dom";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { Stack } from "~/components/Stack";
import { GradientTitle } from "~/components/Title";
import s from "./DashboardPage.module.scss";

export default function DashboardPage() {
  const netWorth = 52345; // mock
  const supplied = 18000;
  const borrowed = 1200;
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
          </div>

          <div className={clsx(s.box, s.actions)}>
            <div className={s.actions__col}>
              <div className={s.actions__title}>Liquidity</div>
              <div className={s.actions__desc}>Manage your pool positions</div>
              <Button className={s.btnSm} onClick={() => navigate("/pools")}>
                Go to Pools
              </Button>
            </div>
            <div className={s.actions__col}>
              <div className={s.actions__title}>Lending</div>
              <div className={s.actions__desc}>Supply or borrow assets</div>
              <Button
                className={s.btnSm}
                variant="p2"
                onClick={() => navigate("/markets")}
              >
                Go to Markets
              </Button>
            </div>
            <div className={s.actions__col}>
              <div className={s.actions__title}>VVUSD</div>
              <div className={s.actions__desc}>
                Borrow stablecoin with collateral
              </div>
              <Button className={s.btnSm} onClick={() => navigate("/vvusd")}>
                Manage VVUSD
              </Button>
            </div>
          </div>
        </Stack>
      </Card>
    </div>
  );
}
