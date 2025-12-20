import clsx from "clsx";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Address } from "viem";
import { useAccount, useChainId, usePublicClient, useWalletClient } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { Button } from "~/components/Button";
import { Input } from "~/components/Input";
import { Tabs } from "~/components/Tabs";
import { WalletButton } from "~/components/WalletButton";
import { DEX, TOKENS } from "~/config/dex";
import {
  erc20Abi,
  uniswapV2PairAbi,
  uniswapV2Router02Abi,
} from "~/lib/dex/abis";
import { useAllowance, useTokenBalance, useTokenInfo } from "~/lib/dex/hooks";
import {
  applySlippage,
  deadlineFromNowSeconds,
  formatAmount,
  parseAmount,
} from "~/lib/dex/units";
import { tokenKeyFromAddress } from "~/lib/dex/tokenMap";
import { humanizeTxError } from "~/lib/tx/errors";
import s from "./LiquidityManager.module.scss";

type TabKey = "add" | "remove";
type PendingAction =
  | null
  | "approve0"
  | "approve1"
  | "add"
  | "approveLp"
  | "remove";
type PendingStage = "wallet" | "pending";

export function LiquidityManager(props: {
  pair?: Address;
  token0: Address;
  token1: Address;
  mode?: "add" | "manage";
  onDone?: () => void;
  onCancel?: () => void;
}) {
  const { pair, token0, token1, mode = "manage", onDone, onCancel } = props;

  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const chainOk = chainId === baseSepolia.id;

  const hasPair =
    !!pair && pair.toLowerCase() !== "0x0000000000000000000000000000000000000000";

  const key0 = tokenKeyFromAddress(token0);
  const key1 = tokenKeyFromAddress(token1);
  if (!key0 || !key1) {
    return <div style={{ opacity: 0.8 }}>Unsupported pool tokens.</div>;
  }

  const cfg0 = TOKENS[key0];
  const cfg1 = TOKENS[key1];
  const info0 = useTokenInfo(cfg0).data;
  const info1 = useTokenInfo(cfg1).data;

  const [tab, setTab] = useState<TabKey>(mode === "add" ? "add" : "add");
  const [slippage, setSlippage] = useState(0.5);
  const slippageOptions = [0.1, 0.5, 1, 2];

  const isEth0 = !!cfg0.isNative;
  const isEth1 = !!cfg1.isNative;

  const token0Address = isEth0 ? undefined : cfg0.address;
  const token1Address = isEth1 ? undefined : cfg1.address;

  const [amount0, setAmount0] = useState("");
  const [amount1, setAmount1] = useState("");
  const [lastEdited, setLastEdited] = useState<0 | 1 | null>(null);
  const amt0 = useMemo(
    () => (info0 ? parseAmount(amount0, info0.decimals) : null),
    [amount0, info0]
  );
  const amt1 = useMemo(
    () => (info1 ? parseAmount(amount1, info1.decimals) : null),
    [amount1, info1]
  );

  const allowance0 = useAllowance(
    isEth0 ? undefined : info0,
    address as Address | undefined,
    DEX.router
  );
  const allowance1 = useAllowance(
    isEth1 ? undefined : info1,
    address as Address | undefined,
    DEX.router
  );

  const balance0 = useTokenBalance(info0, address as Address | undefined);
  const balance1 = useTokenBalance(info1, address as Address | undefined);

  const needsApprove0 = useMemo(() => {
    if (isEth0) return false;
    if (!amt0 || amt0 <= 0n) return false;
    return (allowance0.data ?? 0n) < amt0;
  }, [isEth0, amt0, allowance0.data]);

  const needsApprove1 = useMemo(() => {
    if (isEth1) return false;
    if (!amt1 || amt1 <= 0n) return false;
    return (allowance1.data ?? 0n) < amt1;
  }, [isEth1, amt1, allowance1.data]);

  const lpDecimals = useQuery<number>({
    queryKey: ["lpDecimals", pair],
    enabled: !!publicClient && hasPair,
    queryFn: async () => {
      if (!publicClient) throw new Error("Missing client");
      if (!pair) throw new Error("Missing pair");
      const d = await publicClient.readContract({
        address: pair,
        abi: erc20Abi,
        functionName: "decimals",
      });
      return Number(d);
    },
    staleTime: 60 * 60 * 1000,
  });

  const lpBalance = useQuery<bigint>({
    queryKey: ["lpBalance", pair, address ?? "0x0"],
    enabled: !!publicClient && !!address && hasPair,
    queryFn: async () => {
      if (!publicClient || !address || !pair) throw new Error("Missing params");
      return publicClient.readContract({
        address: pair,
        abi: uniswapV2PairAbi,
        functionName: "balanceOf",
        args: [address],
      });
    },
    refetchInterval: 10_000,
  });

  const lpAllowance = useQuery<bigint>({
    queryKey: ["lpAllowance", pair, address ?? "0x0", DEX.router],
    enabled: !!publicClient && !!address && hasPair,
    queryFn: async () => {
      if (!publicClient || !address || !pair) throw new Error("Missing params");
      return publicClient.readContract({
        address: pair,
        abi: erc20Abi,
        functionName: "allowance",
        args: [address, DEX.router],
      });
    },
    refetchInterval: 10_000,
  });

  const reservesAndSupply = useQuery<{
    reserve0: bigint;
    reserve1: bigint;
    totalSupply: bigint;
  }>({
    queryKey: ["pairReserves", pair],
    enabled: !!publicClient && hasPair,
    queryFn: async () => {
      if (!publicClient || !pair) throw new Error("Missing client/pair");
      const [reserves, totalSupply] = await Promise.all([
        publicClient.readContract({
          address: pair,
          abi: uniswapV2PairAbi,
          functionName: "getReserves",
        }),
        publicClient.readContract({
          address: pair,
          abi: uniswapV2PairAbi,
          functionName: "totalSupply",
        }),
      ]);
      return {
        reserve0: reserves[0],
        reserve1: reserves[1],
        totalSupply,
      };
    },
    staleTime: 10_000,
  });

  useEffect(() => {
    if (tab !== "add") return;
    if (!hasPair) return;
    const state = reservesAndSupply.data;
    if (!state) return;
    if (!info0 || !info1) return;
    if (state.reserve0 <= 0n || state.reserve1 <= 0n) return;

    if (lastEdited === 0) {
      if (!amount0.trim()) {
        setAmount1("");
        return;
      }
      if (!amt0 || amt0 <= 0n) return;
      const next1 = (amt0 * state.reserve1) / state.reserve0;
      const formatted = formatAmount(next1, info1.decimals, 6);
      setAmount1(formatted);
    } else if (lastEdited === 1) {
      if (!amount1.trim()) {
        setAmount0("");
        return;
      }
      if (!amt1 || amt1 <= 0n) return;
      const next0 = (amt1 * state.reserve0) / state.reserve1;
      const formatted = formatAmount(next0, info0.decimals, 6);
      setAmount0(formatted);
    }
  }, [
    tab,
    hasPair,
    reservesAndSupply.data,
    lastEdited,
    amt0,
    amt1,
    amount0,
    amount1,
    info0,
    info1,
  ]);

  const [liquidity, setLiquidity] = useState("");
  const liquidityAmount = useMemo(() => {
    const decimals = lpDecimals.data ?? 18;
    return parseAmount(liquidity, decimals);
  }, [liquidity, lpDecimals.data]);

  const [removePct, setRemovePct] = useState(25);
  useEffect(() => {
    if (tab !== "remove") return;
    if (!lpBalance.data) return;
    if (liquidity.trim()) return;
    const pct = BigInt(removePct);
    const amount = (lpBalance.data * pct) / 100n;
    setLiquidity(formatAmount(amount, lpDecimals.data ?? 18, 6));
  }, [tab, lpBalance.data, lpDecimals.data, removePct, liquidity]);

  const needsApproveLp = useMemo(() => {
    if (!liquidityAmount || liquidityAmount <= 0n) return false;
    return (lpAllowance.data ?? 0n) < liquidityAmount;
  }, [liquidityAmount, lpAllowance.data]);

  const [pendingStage, setPendingStage] = useState<PendingStage | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [error, setError] = useState<string | null>(null);

  const approve = async (token: Address) => {
    if (!walletClient || !publicClient) throw new Error("Wallet not ready");
    setPendingStage("wallet");
    const hash = await walletClient.writeContract({
      address: token,
      abi: erc20Abi,
      functionName: "approve",
      args: [DEX.router, (1n << 256n) - 1n],
    });
    setPendingStage("pending");
    await publicClient.waitForTransactionReceipt({ hash });
  };

  const add = async () => {
    if (!walletClient || !publicClient || !address || !info0 || !info1) return;
    if (!amt0 || !amt1 || amt0 <= 0n || amt1 <= 0n) return;

    setError(null);
    setPendingAction("add");
    try {
      setPendingStage("wallet");
      const deadline = deadlineFromNowSeconds(20 * 60);
      const min0 = applySlippage(amt0, slippage);
      const min1 = applySlippage(amt1, slippage);

      if (!isEth0 && !isEth1) {
        if (!token0Address || !token1Address) throw new Error("Invalid token");
        const hash = await walletClient.writeContract({
          address: DEX.router,
          abi: uniswapV2Router02Abi,
          functionName: "addLiquidity",
          args: [
            token0Address,
            token1Address,
            amt0,
            amt1,
            min0,
            min1,
            address,
            deadline,
          ],
        });
        setPendingStage("pending");
        await publicClient.waitForTransactionReceipt({ hash });
      } else {
        const token = isEth0 ? token1Address : token0Address;
        if (!token) throw new Error("Invalid token");
        const amountTokenDesired = isEth0 ? amt1 : amt0;
        const amountTokenMin = isEth0 ? min1 : min0;
        const amountETHDesired = isEth0 ? amt0 : amt1;
        const amountETHMin = isEth0 ? min0 : min1;
        const hash = await walletClient.writeContract({
          address: DEX.router,
          abi: uniswapV2Router02Abi,
          functionName: "addLiquidityETH",
          args: [
            token,
            amountTokenDesired,
            amountTokenMin,
            amountETHMin,
            address,
            deadline,
          ],
          value: amountETHDesired,
        });
        setPendingStage("pending");
        await publicClient.waitForTransactionReceipt({ hash });
      }

      await Promise.all([allowance0.refetch(), allowance1.refetch()]);
      onDone?.();
    } catch (e) {
      setError(humanizeTxError(e));
    } finally {
      setPendingStage(null);
      setPendingAction(null);
    }
  };

  const remove = async () => {
    if (!walletClient || !publicClient || !address || !info0 || !info1) return;
    if (!hasPair) return;
    if (!liquidityAmount || liquidityAmount <= 0n) return;

    const state = reservesAndSupply.data;
    if (!state || state.totalSupply <= 0n) return;

    setError(null);
    setPendingAction("remove");
    try {
      setPendingStage("wallet");
      const deadline = deadlineFromNowSeconds(20 * 60);

      const expected0 = (state.reserve0 * liquidityAmount) / state.totalSupply;
      const expected1 = (state.reserve1 * liquidityAmount) / state.totalSupply;
      const min0 = applySlippage(expected0, slippage);
      const min1 = applySlippage(expected1, slippage);

      if (!isEth0 && !isEth1) {
        if (!token0Address || !token1Address) throw new Error("Invalid token");
        const hash = await walletClient.writeContract({
          address: DEX.router,
          abi: uniswapV2Router02Abi,
          functionName: "removeLiquidity",
          args: [
            token0Address,
            token1Address,
            liquidityAmount,
            min0,
            min1,
            address,
            deadline,
          ],
        });
        setPendingStage("pending");
        await publicClient.waitForTransactionReceipt({ hash });
      } else {
        const token = isEth0 ? token1Address : token0Address;
        if (!token) throw new Error("Invalid token");
        const minToken = isEth0 ? min1 : min0;
        const minEth = isEth0 ? min0 : min1;
        const hash = await walletClient.writeContract({
          address: DEX.router,
          abi: uniswapV2Router02Abi,
          functionName: "removeLiquidityETH",
          args: [token, liquidityAmount, minToken, minEth, address, deadline],
        });
        setPendingStage("pending");
        await publicClient.waitForTransactionReceipt({ hash });
      }

      await Promise.all([lpBalance.refetch(), lpAllowance.refetch()]);
      onDone?.();
    } catch (e) {
      setError(humanizeTxError(e));
    } finally {
      setPendingStage(null);
      setPendingAction(null);
    }
  };

  const label0 = key0;
  const label1 = key1;

  return (
    <div className={s.root}>
      {mode === "manage" && (
        <Tabs
          items={[
            { key: "add", label: "Add" },
            { key: "remove", label: "Remove" },
          ]}
          activeKey={tab}
          onChange={(k) => setTab(k as TabKey)}
          ariaLabel="Liquidity tabs"
        />
      )}

      <div className={s.tokenBox}>
        {tab === "add" ? (
          <>
            <div className={s.tokenHeader}>
              <div className={s.tokenBadge}>
                <img className={s.tokenIcon} src={cfg0.logoURI} alt={label0} />
                <span>{label0}</span>
              </div>
              <div className={s.balanceRow}>
                <span>
                  Balance:{" "}
                  {info0 && balance0.data != null
                    ? formatAmount(balance0.data, info0.decimals, 6)
                    : "--"}
                </span>
                <button
                  type="button"
                  className={s.linkBtn}
                  onClick={() => {
                    if (!info0 || balance0.data == null) return;
                    const bal = balance0.data;
                    const effective = isEth0 ? (bal * 99n) / 100n : bal;
                    setAmount0(formatAmount(effective, info0.decimals, 6));
                  }}
                >
                  Max
                </button>
              </div>
            </div>
            <div className={s.amountRow}>
              <Input
                className={s.amountInput}
                placeholder="0"
                value={amount0}
                onChange={(e) => {
                  setLastEdited(0);
                  setAmount0(e.target.value);
                }}
                unstyle
              />
            </div>

            <div className={s.tokenHeader}>
              <div className={s.tokenBadge}>
                <img className={s.tokenIcon} src={cfg1.logoURI} alt={label1} />
                <span>{label1}</span>
              </div>
              <div className={s.balanceRow}>
                <span>
                  Balance:{" "}
                  {info1 && balance1.data != null
                    ? formatAmount(balance1.data, info1.decimals, 6)
                    : "--"}
                </span>
                <button
                  type="button"
                  className={s.linkBtn}
                  onClick={() => {
                    if (!info1 || balance1.data == null) return;
                    const bal = balance1.data;
                    const effective = isEth1 ? (bal * 99n) / 100n : bal;
                    setAmount1(formatAmount(effective, info1.decimals, 6));
                  }}
                >
                  Max
                </button>
              </div>
            </div>
            <div className={s.amountRow}>
              <Input
                className={s.amountInput}
                placeholder="0"
                value={amount1}
                onChange={(e) => {
                  setLastEdited(1);
                  setAmount1(e.target.value);
                }}
                unstyle
              />
            </div>

            <div className={s.meta}>
              <span>Slippage</span>
              <span className={s.chips}>
                {slippageOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={clsx(s.chip, opt === slippage && s.chipActive)}
                    onClick={() => setSlippage(opt)}
                  >
                    {opt}%
                  </button>
                ))}
              </span>
            </div>
          </>
        ) : (
          <>
            {!hasPair && (
              <div style={{ opacity: 0.8, marginBottom: 10 }}>
                Pair not created yet. Please add liquidity first.
              </div>
            )}
            <div className={s.meta}>
              <span>Slippage</span>
              <span className={s.chips}>
                {slippageOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={clsx(s.chip, opt === slippage && s.chipActive)}
                    onClick={() => setSlippage(opt)}
                  >
                    {opt}%
                  </button>
                ))}
              </span>
            </div>

            <div className={s.tokenHeader}>
              <div className={s.tokenBadge}>LP</div>
              <div className={s.balanceRow}>
                <span>
                  Balance:{" "}
                  {lpBalance.data != null
                    ? formatAmount(lpBalance.data, lpDecimals.data ?? 18, 6)
                    : "--"}
                </span>
                <button
                  type="button"
                  className={s.linkBtn}
                  onClick={() => {
                    if (lpBalance.data == null) return;
                    setRemovePct(100);
                  }}
                >
                  Max
                </button>
              </div>
            </div>
            <div className={s.amountRow}>
              <Input
                className={s.amountInput}
                placeholder="0"
                value={liquidity}
                onChange={(e) => {
                  setLiquidity(e.target.value);
                  if (lpBalance.data) {
                    const parsed = parseAmount(
                      e.target.value,
                      lpDecimals.data ?? 18
                    );
                    if (parsed != null && lpBalance.data > 0n) {
                      const pct = Number((parsed * 100n) / lpBalance.data);
                      if (Number.isFinite(pct)) {
                        setRemovePct(Math.max(0, Math.min(100, pct)));
                      }
                    }
                  }
                }}
                unstyle
              />
            </div>

            <div className={s.sliderRow}>
              <input
                className={s.slider}
                type="range"
                min={0}
                max={100}
                step={1}
                value={removePct}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setRemovePct(next);
                  if (lpBalance.data != null) {
                    const amount = (lpBalance.data * BigInt(next)) / 100n;
                    setLiquidity(formatAmount(amount, lpDecimals.data ?? 18, 6));
                  }
                }}
                disabled={!hasPair || lpBalance.data == null}
              />
              <div className={s.sliderMeta}>
                <span>{removePct}%</span>
                <span className={s.chips}>
                  {[25, 50, 75, 100].map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={clsx(s.chip, p === removePct && s.chipActive)}
                      onClick={() => {
                        setRemovePct(p);
                        if (lpBalance.data != null) {
                          const amount = (lpBalance.data * BigInt(p)) / 100n;
                          setLiquidity(
                            formatAmount(amount, lpDecimals.data ?? 18, 6)
                          );
                        }
                      }}
                    >
                      {p}%
                    </button>
                  ))}
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      <div className={s.footer}>
        <div className={s.infoBox}>
          <div className={s.infoRow}>
            <span>Min received</span>
            <span>
              {tab === "add" && info0 && amt0
                ? formatAmount(applySlippage(amt0, slippage), info0.decimals, 6)
                : tab === "remove" &&
                    info0 &&
                    reservesAndSupply.data &&
                    liquidityAmount
                  ? formatAmount(
                      applySlippage(
                        (reservesAndSupply.data.reserve0 * liquidityAmount) /
                          reservesAndSupply.data.totalSupply,
                        slippage
                      ),
                      info0.decimals,
                      6
                    )
                  : "--"}{" "}
              {label0} •{" "}
              {tab === "add" && info1 && amt1
                ? formatAmount(applySlippage(amt1, slippage), info1.decimals, 6)
                : tab === "remove" &&
                    info1 &&
                    reservesAndSupply.data &&
                    liquidityAmount
                  ? formatAmount(
                      applySlippage(
                        (reservesAndSupply.data.reserve1 * liquidityAmount) /
                          reservesAndSupply.data.totalSupply,
                        slippage
                      ),
                      info1.decimals,
                      6
                    )
                  : "--"}{" "}
              {label1}
            </span>
          </div>
          {tab === "add" && !hasPair && (
            <div className={s.infoHint}>
              Pool is not created yet, so the ratio cannot be auto-calculated.
              Please enter both amounts manually.
            </div>
          )}
          {error && <div className={s.error}>{error}</div>}
        </div>

        {(() => {
          if (tab === "add") {
            if (!isConnected || !chainOk) {
              return (
                <div className={s.actionRow}>
                  <Button variant="chip" onClick={() => onCancel?.()}>
                    Cancel
                  </Button>
                  <WalletButton variant="chip" outerClassName={s.btnPrimary} />
                </div>
              );
            }
            if (needsApprove0 && token0Address) {
              return (
                <div className={s.actionRow}>
                  <Button variant="chip" onClick={() => onCancel?.()}>
                    Cancel
                  </Button>
                  <Button
                    variant="chip"
                    outerClassName={s.btnPrimary}
                    onClick={async () => {
                      setError(null);
                      setPendingAction("approve0");
                      try {
                        await approve(token0Address);
                        await allowance0.refetch();
                      } catch (e) {
                        setError(humanizeTxError(e));
                      } finally {
                        setPendingStage(null);
                        setPendingAction(null);
                      }
                    }}
                    loading={pendingAction === "approve0" && pendingStage != null}
                    loadingText={
                      pendingStage === "wallet"
                        ? `Waiting for wallet confirmation (${label0})…`
                        : `Confirming on-chain (${label0})…`
                    }
                  >
                    Approve {label0}
                  </Button>
                </div>
              );
            }
            if (needsApprove1 && token1Address) {
              return (
                <div className={s.actionRow}>
                  <Button variant="chip" onClick={() => onCancel?.()}>
                    Cancel
                  </Button>
                  <Button
                    variant="chip"
                    outerClassName={s.btnPrimary}
                    onClick={async () => {
                      setError(null);
                      setPendingAction("approve1");
                      try {
                        await approve(token1Address);
                        await allowance1.refetch();
                      } catch (e) {
                        setError(humanizeTxError(e));
                      } finally {
                        setPendingStage(null);
                        setPendingAction(null);
                      }
                    }}
                    loading={pendingAction === "approve1" && pendingStage != null}
                    loadingText={
                      pendingStage === "wallet"
                        ? `Waiting for wallet confirmation (${label1})…`
                        : `Confirming on-chain (${label1})…`
                    }
                  >
                    Approve {label1}
                  </Button>
                </div>
              );
            }
            return (
              <div className={s.actionRow}>
                <Button variant="chip" onClick={() => onCancel?.()}>
                  Cancel
                </Button>
                <Button
                  variant="chip"
                  outerClassName={s.btnPrimary}
                  disabled={!amt0 || !amt1 || amt0 <= 0n || amt1 <= 0n}
                  onClick={add}
                  loading={pendingAction === "add" && pendingStage != null}
                  loadingText={
                    pendingStage === "wallet"
                      ? "Waiting for wallet confirmation…"
                      : "Confirming on-chain…"
                  }
                >
                  Add Liquidity
                </Button>
              </div>
            );
          }

          if (!isConnected || !chainOk) {
            return (
              <div className={s.actionRow}>
                <Button variant="chip" onClick={() => onCancel?.()}>
                  Cancel
                </Button>
                <WalletButton variant="chip" outerClassName={s.btnPrimary} />
              </div>
            );
          }
          if (needsApproveLp) {
            return (
              <div className={s.actionRow}>
                <Button variant="chip" onClick={() => onCancel?.()}>
                  Cancel
                </Button>
                <Button
                  variant="chip"
                  outerClassName={s.btnPrimary}
                  onClick={async () => {
                    setError(null);
                    setPendingAction("approveLp");
                    try {
                      if (!pair) return;
                      await approve(pair);
                      await lpAllowance.refetch();
                    } catch (e) {
                      setError(humanizeTxError(e));
                    } finally {
                      setPendingStage(null);
                      setPendingAction(null);
                    }
                  }}
                  loading={pendingAction === "approveLp" && pendingStage != null}
                  loadingText={
                    pendingStage === "wallet"
                      ? "Waiting for wallet confirmation (LP)…"
                      : "Confirming on-chain (LP)…"
                  }
                >
                  Approve LP
                </Button>
              </div>
            );
          }
          return (
            <div className={s.actionRow}>
              <Button variant="chip" onClick={() => onCancel?.()}>
                Cancel
              </Button>
              <Button
                variant="chip"
                outerClassName={s.btnPrimary}
                disabled={!hasPair || !liquidityAmount || liquidityAmount <= 0n}
                onClick={remove}
                loading={pendingAction === "remove" && pendingStage != null}
                loadingText={
                  pendingStage === "wallet"
                    ? "Waiting for wallet confirmation…"
                    : "Confirming on-chain…"
                }
              >
                Remove Liquidity
              </Button>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
