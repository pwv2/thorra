import { useMemo, useState } from "react";
import { Card } from "~/components/Card";
import { GradientTitle } from "~/components/Title";
import s from "./PointsPage.module.scss";

type TotalRow = { rank: number; address: string; points: number };
type MonthlyRow = { rank: number; address: string; points: number };
type MyPointRow = { address: string; date: string | Date; points: number };

function shortenAddress(addr: string, head = 6, tail = 4) {
  if (!addr) return "-";
  return addr.length > head + tail
    ? `${addr.slice(0, head)}…${addr.slice(-tail)}`
    : addr;
}

export default function PointsPage() {
  const [activeTab, setActiveTab] = useState<"total" | "monthly" | "mine">(
    "total"
  );

  // mock data; replace with real data sources later
  const totalData: TotalRow[] = useMemo(
    () => [
      {
        rank: 1,
        address: "0x8f3A1B2C3D4E5F6789012345678901234567aAaA",
        points: 12890,
      },
      {
        rank: 2,
        address: "0x12bC34de56F7890123456789012345678901bBbB",
        points: 10220,
      },
      {
        rank: 3,
        address: "0x98cA7654b3210fedCba9876543210fedcBA9cCcC",
        points: 9540,
      },
      {
        rank: 4,
        address: "0xa1a2a3a4a5a6a7a8a9a00112233445566778899",
        points: 9110,
      },
      {
        rank: 5,
        address: "0x0fF1ceF00dCafeBabe000000000000000000dDdD",
        points: 8750,
      },
      {
        rank: 6,
        address: "0x222233334444555566667777888899990000eEeE",
        points: 8605,
      },
      {
        rank: 7,
        address: "0x111122223333444455556666777788889999fFfF",
        points: 8530,
      },
      {
        rank: 8,
        address: "0xdeADbeEF0000000000000000000000000000aAa1",
        points: 8300,
      },
    ],
    []
  );

  const monthlyData: MonthlyRow[] = useMemo(
    () => [
      {
        rank: 1,
        address: "0x8f3A1B2C3D4E5F6789012345678901234567aAaA",
        points: 820,
      },
      {
        rank: 2,
        address: "0x12bC34de56F7890123456789012345678901bBbB",
        points: 790,
      },
      {
        rank: 3,
        address: "0x98cA7654b3210fedCba9876543210fedcBA9cCcC",
        points: 770,
      },
      {
        rank: 4,
        address: "0xa1a2a3a4a5a6a7a8a9a00112233445566778899",
        points: 720,
      },
      {
        rank: 5,
        address: "0x0fF1ceF00dCafeBabe000000000000000000dDdD",
        points: 710,
      },
      {
        rank: 6,
        address: "0x222233334444555566667777888899990000eEeE",
        points: 700,
      },
      {
        rank: 7,
        address: "0x111122223333444455556666777788889999fFfF",
        points: 690,
      },
      {
        rank: 8,
        address: "0xdeADbeEF000000000000000000000000000000aAa1",
        points: 660,
      },
    ],
    []
  );

  const myRecords: MyPointRow[] = useMemo(
    () => [
      {
        address: "0x8f3A1B2C3D4E5F6789012345678901234567aAaA",
        date: new Date(),
        points: 120,
      },
      {
        address: "0x8f3A1B2C3D4E5F6789012345678901234567aAaA",
        date: new Date(Date.now() - 86400000 * 1),
        points: 80,
      },
      {
        address: "0x8f3A1B2C3D4E5F6789012345678901234567aAaA",
        date: new Date(Date.now() - 86400000 * 3),
        points: 150,
      },
      {
        address: "0x8f3A1B2C3D4E5F6789012345678901234567aAaA",
        date: new Date(Date.now() - 86400000 * 8),
        points: 60,
      },
    ],
    []
  );

  const monthLabel = useMemo(
    () =>
      new Date().toLocaleString(undefined, {
        month: "long",
        year: "numeric",
      }),
    []
  );

  const updatedAt = useMemo(() => new Date(), []);
  const updatedLabel = useMemo(
    () =>
      updatedAt.toLocaleString(undefined, {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    [updatedAt]
  );

  return (
    <div className={s.page}>
      <Card className={s.card}>
        <GradientTitle className={s.title}>Points</GradientTitle>

        <div className={s.tabs} role="tablist" aria-label="Points tabs">
          <button
            className={`${s.tab} ${activeTab === "total" ? s.tabActive : ""}`}
            role="tab"
            aria-selected={activeTab === "total"}
            onClick={() => setActiveTab("total")}
          >
            Total Points
          </button>
          <button
            className={`${s.tab} ${activeTab === "monthly" ? s.tabActive : ""}`}
            role="tab"
            aria-selected={activeTab === "monthly"}
            onClick={() => setActiveTab("monthly")}
          >
            Monthly Points
          </button>
          <button
            className={`${s.tab} ${activeTab === "mine" ? s.tabActive : ""}`}
            role="tab"
            aria-selected={activeTab === "mine"}
            onClick={() => setActiveTab("mine")}
          >
            My Points
          </button>
        </div>

        <div className={s.meta} aria-live="polite">
          <div className={s.metaItem}>Date updated: {updatedLabel}</div>
          {activeTab === "monthly" && <div className={s.metaSep}>•</div>}
          {activeTab === "monthly" && (
            <div className={s.metaItem}>Current month: {monthLabel}</div>
          )}
        </div>

        {activeTab === "total" && (
          <div role="tabpanel" aria-label="Total Points">
            <table className={s.table}>
              <thead>
                <tr>
                  <th className={s.rankCol}>Rank</th>
                  <th>Address</th>
                  <th className={s.pointsCol}>Points</th>
                </tr>
              </thead>
              <tbody>
                {totalData.map((row) => (
                  <tr key={`total-${row.rank}-${row.address}`}>
                    <td className={s.rankCol}>{row.rank}</td>
                    <td className={s.address}>{shortenAddress(row.address)}</td>
                    <td className={s.pointsCol}>
                      {row.points.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "monthly" && (
          <div role="tabpanel" aria-label="Monthly Points">
            <table className={s.table}>
              <thead>
                <tr>
                  <th className={s.rankCol}>Rank</th>
                  <th>Address</th>
                  <th className={s.pointsCol}>Points</th>
                </tr>
              </thead>
              <tbody>
                {monthlyData.map((row) => (
                  <tr key={`monthly-${row.rank}-${row.address}`}>
                    <td className={s.rankCol}>{row.rank}</td>
                    <td className={s.address}>{shortenAddress(row.address)}</td>
                    <td className={s.pointsCol}>
                      {row.points.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "mine" && (
          <div role="tabpanel" aria-label="My Points">
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Address</th>
                  <th>Date</th>
                  <th className={s.pointsCol}>Points</th>
                </tr>
              </thead>
              <tbody>
                {myRecords.map((row, idx) => (
                  <tr key={`mine-${idx}-${row.points}`}>
                    <td className={s.address}>{shortenAddress(row.address)}</td>
                    <td>
                      {new Date(row.date).toLocaleString(undefined, {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className={s.pointsCol}>
                      {row.points.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
