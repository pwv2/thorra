import { Link, useParams } from "react-router-dom";
import { Card } from "~/components/Card";
import { GradientTitle } from "~/components/Title";
import { getPoolById } from "../PoolsPage/pools.mock";
import s from "./PoolDetailPage.module.scss";

export default function PoolDetailPage() {
  const { id } = useParams();
  const pool = id ? getPoolById(id) : undefined;

  if (!pool) {
    return (
      <div className={s.page}>
        <Card className={s.card}>
          <p>Pool not found.</p>
          <Link to="/pools">Back to Pools</Link>
        </Card>
      </div>
    );
  }

  return (
    <div className={s.page}>
      <Card className={s.card}>
        <div className={s.titleRow}>
          <GradientTitle>{pool.pair} Pool</GradientTitle>
          <Link to="/pools">← Back</Link>
        </div>

        <div className={s.meta}>
          <div className={s.box}>
            <div className={s.kpi__label}>TVL</div>
            <div className={s.kpi__value}>${pool.tvl.toLocaleString()}</div>
          </div>
          <div className={s.box}>
            <div className={s.kpi__label}>APR</div>
            <div className={s.kpi__value}>{pool.apr.toFixed(2)}%</div>
          </div>
          <div className={s.box}>
            <div className={s.kpi__label}>Your Share</div>
            <div className={s.kpi__value}>{pool.yourShare.toFixed(2)}%</div>
          </div>
        </div>

        <div className={s.sectionTitle}>Analytics</div>
        <div className={s.grid2}>
          <div className={s.box}>
            <strong>Depth</strong>
            <p>Coming soon…</p>
          </div>
          <div className={s.box}>
            <strong>Volume</strong>
            <p>Coming soon…</p>
          </div>
        </div>

        <div className={s.sectionTitle}>Fee Distribution</div>
        <div className={s.box}>
          <p>Coming soon…</p>
        </div>
      </Card>
    </div>
  );
}
