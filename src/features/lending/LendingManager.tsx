import clsx from "clsx";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Address, PublicClient } from "viem";
import { useAccount, useChainId, usePublicClient, useWalletClient } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { Button } from "~/components/Button";
import { Input } from "~/components/Input";
import { Tabs } from "~/components/Tabs";
import { WalletButton } from "~/components/WalletButton";
import { LENDING } from "~/config/lending";
import { erc20Abi } from "~/lib/dex/abis";
import { formatAmount, parseAmount } from "~/lib/dex/units";
import { humanizeTxError } from "~/lib/tx/errors";
import { cErc20Abi, cEthAbi, comptrollerAbi } from "~/lib/lending/abis";
import {
  cTokensFromUnderlying,
  clampBigint,
  formatUsd18,
  usdMantissa18FromUnderlying,
} from "~/lib/lending/math";
import type { LendingMarketView, UserMarketPosition } from "~/lib/lending/hooks";
import s from "./LendingManager.module.scss";

type TabKey = "supply" | "withdraw" | "borrow" | "repay";
type PendingStage = "wallet" | "pending";

const WAD = 10n ** 18n;

function underlyingFromUsd18(usd18: bigint, price: bigint) {
  if (price <= 0n) return 0n;
  return (usd18 * WAD) / price;
}

type AccountLiquidity = {
  error: bigint;
  liquidityUsd18: bigint;
  shortfallUsd18: bigint;
};

async function safeMaxBorrowUnderlying(params: {
  publicClient: PublicClient;
  account: Address;
  cToken: Address;
  price: bigint;
  cashUnderlying: bigint;
}) {
  const { publicClient, account, cToken, price, cashUnderlying } = params;
  const [err, liquidity, shortfall] = await publicClient.readContract({
    address: LENDING.comptroller,
    abi: comptrollerAbi,
    functionName: "getAccountLiquidity",
    args: [account],
  });
  if (err !== 0n || shortfall > 0n || liquidity <= 0n) return 0n;

  const maxByLiquidity = underlyingFromUsd18(liquidity, price);
  const hi = clampBigint(maxByLiquidity, 0n, cashUnderlying);
  if (hi <= 0n) return 0n;

  let lo = 0n;
  let high = hi;
  for (let i = 0; i < 14; i += 1) {
    const mid = (lo + high + 1n) / 2n;
    const r = await publicClient.readContract({
      address: LENDING.comptroller,
      abi: comptrollerAbi,
      functionName: "getHypotheticalAccountLiquidity",
      args: [account, cToken, 0n, mid],
    });
    const midShortfall = r[2];
    if (midShortfall > 0n) high = mid - 1n;
    else lo = mid;
  }
  return lo;
}

async function safeMaxWithdrawUnderlying(params: {
  publicClient: PublicClient;
  account: Address;
  cToken: Address;
  suppliedUnderlying: bigint;
  cashUnderlying: bigint;
  exchangeRateStored: bigint;
}) {
  const {
    publicClient,
    account,
    cToken,
    suppliedUnderlying,
    cashUnderlying,
    exchangeRateStored,
  } = params;

  const hiUnderlying = clampBigint(suppliedUnderlying, 0n, cashUnderlying);
  if (hiUnderlying <= 0n) return 0n;

  let lo = 0n;
  let high = hiUnderlying;
  for (let i = 0; i < 14; i += 1) {
    const midUnderlying = (lo + high + 1n) / 2n;
    const redeemTokens = cTokensFromUnderlying(midUnderlying, exchangeRateStored);
    const r = await publicClient.readContract({
      address: LENDING.comptroller,
      abi: comptrollerAbi,
      functionName: "getHypotheticalAccountLiquidity",
      args: [account, cToken, redeemTokens, 0n],
    });
    const midShortfall = r[2];
    if (midShortfall > 0n) high = midUnderlying - 1n;
    else lo = midUnderlying;
  }
  return lo;
}

export function LendingManager(props: {
  market: LendingMarketView;
  position?: UserMarketPosition | null;
  initialTab?: TabKey;
  onDone?: () => void;
  onCancel?: () => void;
}) {
  const { market, position, initialTab = "supply", onDone, onCancel } = props;

  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const queryClient = useQueryClient();
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const chainOk = chainId === baseSepolia.id;

  const [tab, setTab] = useState<TabKey>(initialTab);
  const [amount, setAmount] = useState("");
  const [pendingStage, setPendingStage] = useState<PendingStage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const decimals = market.underlying.decimals;
  const amt = useMemo(() => parseAmount(amount, decimals), [amount, decimals]);

  const suppliedUnderlying = position?.suppliedUnderlying ?? 0n;
  const borrowedUnderlying = position?.borrowedUnderlying ?? 0n;

  const walletBalance = useQuery<bigint>({
    queryKey: [
      "lendingWalletBalance",
      chainId,
      address ?? "0x0",
      market.underlying.isNative ? "native" : market.underlying.address,
    ],
    enabled: !!publicClient && !!address,
    queryFn: async () => {
      if (!publicClient || !address) throw new Error("Missing params");
      if (market.underlying.isNative) {
        return publicClient.getBalance({ address });
      }
      if (!market.underlying.address) throw new Error("Missing token address");
      return publicClient.readContract({
        address: market.underlying.address,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [address],
      });
    },
    refetchInterval: 15_000,
  });

  const maxWithdraw = useQuery<bigint>({
    queryKey: [
      "lendingMaxWithdraw",
      chainId,
      address ?? "0x0",
      market.cToken,
      suppliedUnderlying.toString(),
      market.cashUnderlying.toString(),
      market.exchangeRateStored.toString(),
    ],
    enabled: !!publicClient && !!address && chainOk && tab === "withdraw",
    queryFn: async () => {
      if (!publicClient || !address) throw new Error("Missing params");
      return safeMaxWithdrawUnderlying({
        publicClient,
        account: address,
        cToken: market.cToken,
        suppliedUnderlying,
        cashUnderlying: market.cashUnderlying,
        exchangeRateStored: market.exchangeRateStored,
      });
    },
    staleTime: 10_000,
    refetchInterval: 15_000,
  });

  const maxBorrow = useQuery<bigint>({
    queryKey: [
      "lendingMaxBorrow",
      chainId,
      address ?? "0x0",
      market.cToken,
      market.underlyingPrice.toString(),
      market.cashUnderlying.toString(),
    ],
    enabled: !!publicClient && !!address && chainOk && tab === "borrow",
    queryFn: async () => {
      if (!publicClient || !address) throw new Error("Missing params");
      return safeMaxBorrowUnderlying({
        publicClient,
        account: address,
        cToken: market.cToken,
        price: market.underlyingPrice,
        cashUnderlying: market.cashUnderlying,
      });
    },
    staleTime: 10_000,
    refetchInterval: 15_000,
  });

  const allowance = useQuery<bigint>({
    queryKey: [
      "lendingAllowance",
      chainId,
      address ?? "0x0",
      market.underlying.address ?? "0x0",
      market.cToken,
    ],
    enabled:
      !!publicClient &&
      !!address &&
      !!market.underlying.address &&
      !market.underlying.isNative,
    queryFn: async () => {
      if (!publicClient || !address || !market.underlying.address) {
        throw new Error("Missing params");
      }
      return publicClient.readContract({
        address: market.underlying.address,
        abi: erc20Abi,
        functionName: "allowance",
        args: [address, market.cToken],
      });
    },
    refetchInterval: 15_000,
  });

  const needsApprove = useMemo(() => {
    if (market.underlying.isNative) return false;
    if (!amt || amt <= 0n) return false;
    return (allowance.data ?? 0n) < amt;
  }, [market.underlying.isNative, allowance.data, amt]);

  const requiresApproval = useMemo(
    () => !market.underlying.isNative && (tab === "supply" || tab === "repay"),
    [market.underlying.isNative, tab]
  );
  const mustApprove = requiresApproval && needsApprove;

  const walletReady = !!walletClient && !!publicClient && !!address;
  const amountOk = !!amt && amt > 0n;

  const membership = useQuery<boolean>({
    queryKey: ["lendingMembership", chainId, address ?? "0x0", market.cToken],
    enabled: !!publicClient && !!address && chainOk,
    queryFn: async () => {
      if (!publicClient || !address) throw new Error("Missing params");
      return publicClient.readContract({
        address: LENDING.comptroller,
        abi: comptrollerAbi,
        functionName: "checkMembership",
        args: [address, market.cToken],
      });
    },
    refetchInterval: 15_000,
  });

  const accountLiquidity = useQuery<AccountLiquidity>({
    queryKey: ["lendingAccountLiquidity", chainId, address ?? "0x0"],
    enabled: !!publicClient && !!address && chainOk,
    queryFn: async () => {
      if (!publicClient || !address) throw new Error("Missing params");
      const r = await publicClient.readContract({
        address: LENDING.comptroller,
        abi: comptrollerAbi,
        functionName: "getAccountLiquidity",
        args: [address],
      });
      return { error: r[0], liquidityUsd18: r[1], shortfallUsd18: r[2] };
    },
    refetchInterval: 15_000,
    staleTime: 10_000,
  });

  const primaryLabel = useMemo(() => {
    if (pendingStage) {
      return pendingStage === "wallet" ? "Confirm in wallet" : "Pending…";
    }
    if (mustApprove) return "Approve";
    return tab === "supply"
      ? "Supply"
      : tab === "withdraw"
        ? "Withdraw"
        : tab === "borrow"
          ? "Borrow"
          : "Repay";
  }, [tab, pendingStage, mustApprove]);

  const canPrimary = useMemo(() => {
    if (!isConnected || !chainOk) return false;
    if (!amountOk) return false;
    if (pendingStage) return false;
    if (!walletReady) return false;
    return true;
  }, [isConnected, chainOk, amountOk, pendingStage, walletReady]);

  const approve = async () => {
    try {
      if (!walletClient || !publicClient || !address) {
        setError("Wallet not ready. Please reconnect your wallet.");
        return;
      }
      if (!market.underlying.address) {
        setError("Missing token address.");
        return;
      }
      setError(null);
      setPendingStage("wallet");
      const hash = await walletClient.writeContract({
        address: market.underlying.address,
        abi: erc20Abi,
        functionName: "approve",
        args: [market.cToken, (1n << 256n) - 1n],
      });
      setPendingStage("pending");
      await publicClient.waitForTransactionReceipt({ hash });
      await allowance.refetch();
    } catch (e) {
      setError(humanizeTxError(e));
    } finally {
      setPendingStage(null);
    }
  };

  const enterOrExitCollateral = async (enable: boolean) => {
    try {
      if (!walletClient || !publicClient || !address) {
        setError("Wallet not ready. Please reconnect your wallet.");
        return;
      }
      setError(null);
      setPendingStage("wallet");
      const hash = enable
        ? await walletClient.writeContract({
            address: LENDING.comptroller,
            abi: comptrollerAbi,
            functionName: "enterMarkets",
            args: [[market.cToken]],
          })
        : await walletClient.writeContract({
            address: LENDING.comptroller,
            abi: comptrollerAbi,
            functionName: "exitMarket",
            args: [market.cToken],
          });
      setPendingStage("pending");
      await publicClient.waitForTransactionReceipt({ hash });
      await membership.refetch();
      await queryClient.invalidateQueries({ queryKey: ["userLendingOverview"] });
    } catch (e) {
      setError(humanizeTxError(e));
    } finally {
      setPendingStage(null);
    }
  };

  const submit = async () => {
    if (!walletClient || !publicClient || !address) {
      setError("Wallet not ready. Please reconnect your wallet.");
      return;
    }
    if (!amt || amt <= 0n) return;
    setError(null);
    try {
      setPendingStage("wallet");

      if (tab === "supply") {
        if (market.underlying.isNative) {
          const hash = await walletClient.writeContract({
            address: market.cToken,
            abi: cEthAbi,
            functionName: "mint",
            value: amt,
          });
          setPendingStage("pending");
          await publicClient.waitForTransactionReceipt({ hash });
        } else {
          const hash = await walletClient.writeContract({
            address: market.cToken,
            abi: cErc20Abi,
            functionName: "mint",
            args: [amt],
          });
          setPendingStage("pending");
          await publicClient.waitForTransactionReceipt({ hash });
        }
      } else if (tab === "withdraw") {
        const hash = await walletClient.writeContract({
          address: market.cToken,
          abi: cErc20Abi,
          functionName: "redeemUnderlying",
          args: [amt],
        });
        setPendingStage("pending");
        await publicClient.waitForTransactionReceipt({ hash });
      } else if (tab === "borrow") {
        const hash = await walletClient.writeContract({
          address: market.cToken,
          abi: cErc20Abi,
          functionName: "borrow",
          args: [amt],
        });
        setPendingStage("pending");
        await publicClient.waitForTransactionReceipt({ hash });
      } else {
        if (market.underlying.isNative) {
          const hash = await walletClient.writeContract({
            address: market.cToken,
            abi: cEthAbi,
            functionName: "repayBorrow",
            value: amt,
          });
          setPendingStage("pending");
          await publicClient.waitForTransactionReceipt({ hash });
        } else {
          const hash = await walletClient.writeContract({
            address: market.cToken,
            abi: cErc20Abi,
            functionName: "repayBorrow",
            args: [amt],
          });
          setPendingStage("pending");
          await publicClient.waitForTransactionReceipt({ hash });
        }
      }

      await Promise.all([walletBalance.refetch(), allowance.refetch()]);
      await queryClient.invalidateQueries({ queryKey: ["lendingMarkets"] });
      await queryClient.invalidateQueries({ queryKey: ["userLendingOverview"] });
      setAmount("");
      onDone?.();
    } catch (e) {
      setError(humanizeTxError(e));
    } finally {
      setPendingStage(null);
    }
  };

  const onMax = async () => {
    if (!publicClient || !address) return;

    try {
      if (tab === "supply") {
        const bal = walletBalance.data ?? 0n;
        const effective = market.underlying.isNative ? (bal * 99n) / 100n : bal;
        setAmount(formatAmount(effective, decimals, 6));
        return;
      }
      if (tab === "repay") {
        const bal = walletBalance.data ?? 0n;
        const max = clampBigint(borrowedUnderlying, 0n, bal);
        setAmount(formatAmount(max, decimals, 6));
        return;
      }
      if (tab === "withdraw") {
        const max =
          maxWithdraw.data ??
          (await safeMaxWithdrawUnderlying({
            publicClient,
            account: address,
            cToken: market.cToken,
            suppliedUnderlying,
            cashUnderlying: market.cashUnderlying,
            exchangeRateStored: market.exchangeRateStored,
          }));
        setAmount(formatAmount(max, decimals, 6));
        return;
      }
      const max =
        maxBorrow.data ??
        (await safeMaxBorrowUnderlying({
          publicClient,
          account: address,
          cToken: market.cToken,
          price: market.underlyingPrice,
          cashUnderlying: market.cashUnderlying,
        }));
      setAmount(formatAmount(max, decimals, 6));
    } catch (e) {
      setError(humanizeTxError(e));
    }
  };

  const suppliedUsd18 = usdMantissa18FromUnderlying(
    suppliedUnderlying,
    market.underlyingPrice
  );
  const borrowedUsd18 = usdMantissa18FromUnderlying(
    borrowedUnderlying,
    market.underlyingPrice
  );

  const borrowLimitRemainingUnderlying = useMemo(() => {
    const liqUsd18 = accountLiquidity.data?.liquidityUsd18 ?? 0n;
    if (liqUsd18 <= 0n) return 0n;
    return underlyingFromUsd18(liqUsd18, market.underlyingPrice);
  }, [accountLiquidity.data?.liquidityUsd18, market.underlyingPrice]);

  const collateralEnabled = membership.data ?? position?.collateralEnabled ?? false;

  if (isConnected && !chainOk) {
    return (
      <div style={{ display: "grid", gap: 10 }}>
        <div style={{ opacity: 0.85 }}>Wrong network. Please switch to Base Sepolia.</div>
        <WalletButton />
      </div>
    );
  }

  return (
    <div className={s.root}>
      <div className={s.header}>
        <div className={s.tokenBadge}>
          {market.underlying.logoURI && (
            <img
              className={s.tokenIcon}
              src={market.underlying.logoURI}
              alt={market.underlying.symbol}
            />
          )}
          <span>{market.underlying.symbol}</span>
        </div>
        <div className={s.chips}>
          <button
            type="button"
            className={clsx(s.chip, collateralEnabled && s.chipActive)}
            disabled={!walletReady || membership.isLoading || !!pendingStage}
            onClick={() => enterOrExitCollateral(!collateralEnabled)}
            title="Enter/exit market as collateral (requires transaction)"
          >
            Collateral: {collateralEnabled ? "On" : "Off"}
          </button>
          <span className={s.chip} title={`cToken: ${market.cToken}`}>
            {market.cTokenSymbol || "cToken"}
          </span>
        </div>
      </div>

      <div className={s.stats}>
        <div className={s.stat}>
          <div className={s.statLabel}>Supplied</div>
          <div className={s.statValue}>
            {formatUsd18(suppliedUsd18)} ({formatAmount(suppliedUnderlying, decimals, 6)}{" "}
            {market.underlying.symbol})
          </div>
        </div>
        <div className={s.stat}>
          <div className={s.statLabel}>Borrowed</div>
          <div className={s.statValue}>
            {formatUsd18(borrowedUsd18)} ({formatAmount(borrowedUnderlying, decimals, 6)}{" "}
            {market.underlying.symbol})
          </div>
        </div>
        <div className={s.stat}>
          <div className={s.statLabel}>APR (S/B)</div>
          <div className={s.statValue}>
            {(market.supplyApr * 100).toFixed(2)}% / {(market.borrowApr * 100).toFixed(2)}%
          </div>
        </div>
      </div>

      {!isConnected ? (
        <WalletButton />
      ) : (
        <>
          <Tabs
            items={[
              { key: "supply", label: "Supply" },
              { key: "withdraw", label: "Withdraw" },
              { key: "borrow", label: "Borrow" },
              { key: "repay", label: "Repay" },
            ]}
            activeKey={tab}
            onChange={(k) => setTab(k as TabKey)}
            ariaLabel="Lending operations"
          />

          <div className={s.tokenBox}>
            <div className={s.tokenHeader}>
              <div className={s.tokenBadge}>
                {market.underlying.logoURI && (
                  <img
                    className={s.tokenIcon}
                    src={market.underlying.logoURI}
                    alt={market.underlying.symbol}
                  />
                )}
                <span>{market.underlying.symbol}</span>
              </div>
              <div className={s.balanceRow}>
                <div className={s.balanceLines}>
                  {tab === "supply" && (
                    <span>
                      Wallet:{" "}
                      {walletBalance.data != null
                        ? `${formatAmount(walletBalance.data, decimals, 6)} ${market.underlying.symbol}`
                        : "--"}
                    </span>
                  )}
                  {tab === "withdraw" && (
                    <span>
                      Available:{" "}
                      {maxWithdraw.isLoading
                        ? "--"
                        : `${formatAmount(maxWithdraw.data ?? 0n, decimals, 6)} ${market.underlying.symbol}`}
                    </span>
                  )}
                  {tab === "borrow" && (
                    <>
                      <span>
                        Available:{" "}
                        {maxBorrow.isLoading
                          ? "--"
                          : `${formatAmount(maxBorrow.data ?? 0n, decimals, 6)} ${market.underlying.symbol}`}
                      </span>
                      <span className={s.balanceSecondary}>
                        Limit:{" "}
                        {accountLiquidity.isLoading
                          ? "--"
                          : `${formatAmount(
                              borrowLimitRemainingUnderlying,
                              decimals,
                              6
                            )} ${market.underlying.symbol}`}{" "}
                        • Liquidity:{" "}
                        {`${formatAmount(market.cashUnderlying, decimals, 6)} ${market.underlying.symbol}`}
                      </span>
                    </>
                  )}
                  {tab === "repay" && (
                    <span>
                      Owed:{" "}
                      {`${formatAmount(borrowedUnderlying, decimals, 6)} ${market.underlying.symbol}`}
                    </span>
                  )}
                </div>
                <button type="button" className={s.linkBtn} onClick={onMax}>
                  Max
                </button>
              </div>
            </div>

            <div className={s.amountRow}>
              <Input
                className={s.amountInput}
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                unstyle
              />
            </div>

            {error && <div className={s.error}>{error}</div>}

            <div className={s.actionRow}>
              <Button variant="chip" onClick={onCancel}>
                Cancel
              </Button>
              <Button
                className={s.btnPrimary}
                variant="chip"
                onClick={() => (mustApprove ? approve() : submit())}
                disabled={!canPrimary}
              >
                {primaryLabel}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
