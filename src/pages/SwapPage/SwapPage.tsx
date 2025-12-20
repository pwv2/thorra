import { clsx } from "clsx";
import { useEffect, useMemo, useState } from "react";
import IconSwap from "~/assets/swap.svg?react";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { Input } from "~/components/Input/Input";
import { Select } from "~/components/Select/Select";
import { WalletButton } from "~/components/WalletButton";
import { GradientTitle } from "~/components/Title";
import { DEX, TOKEN_LIST, TOKENS, type TokenKey } from "~/config/dex";
import { erc20Abi, uniswapV2Router02Abi } from "~/lib/dex/abis";
import { useAllowance, useTokenBalance, useTokenInfo } from "~/lib/dex/hooks";
import {
  applySlippage,
  deadlineFromNowSeconds,
  formatAmount,
  parseAmount,
} from "~/lib/dex/units";
import type { Address } from "viem";
import { formatUnits } from "viem";
import { usePublicClient, useWalletClient } from "wagmi";
import { useAccount, useChainId } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { humanizeTxError } from "~/lib/tx/errors";
import s from "./SwapPage.module.scss";

const MAX_UINT256 = (1n << 256n) - 1n;
type PendingStage = "wallet" | "pending";

export default function SwapPage() {
  const [fromToken, setFromToken] = useState<TokenKey>("ETH");
  const [fromAmount, setFromAmount] = useState<string>("");
  const [toToken, setToToken] = useState<TokenKey>("USDC");
  const [toAmount, setToAmount] = useState<string>("");
  const [slippage, setSlippage] = useState<number>(0.5);
  const slippageOptions = [0.1, 0.5, 1, 2];

  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  const fromCfg = TOKENS[fromToken];
  const toCfg = TOKENS[toToken];
  const fromInfo = useTokenInfo(fromCfg).data;
  const toInfo = useTokenInfo(toCfg).data;

  const fromBalance = useTokenBalance(fromInfo, address as Address | undefined);
  const toBalance = useTokenBalance(toInfo, address as Address | undefined);

  const amountIn = useMemo(() => {
    if (!fromInfo) return null;
    return parseAmount(fromAmount, fromInfo.decimals);
  }, [fromAmount, fromInfo]);

  const [quotedOut, setQuotedOut] = useState<bigint | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setQuoteError(null);
    setQuotedOut(null);
    setToAmount("");
    (async () => {
      if (!publicClient || !fromInfo || !toInfo) return;
      if (!amountIn || amountIn <= 0n) return;
      try {
        const tokenIn = fromInfo.isNative ? DEX.weth : fromInfo.address;
        const tokenOut = toInfo.isNative ? DEX.weth : toInfo.address;
        if (!tokenIn || !tokenOut) return;
        const amounts = await publicClient.readContract({
          address: DEX.router,
          abi: uniswapV2Router02Abi,
          functionName: "getAmountsOut",
          args: [amountIn, [tokenIn, tokenOut]],
        });
        const out = amounts[amounts.length - 1] ?? 0n;
        if (cancelled) return;
        setQuotedOut(out);
        setToAmount(formatAmount(out, toInfo.decimals, 6));
      } catch (e) {
        if (cancelled) return;
        setQuoteError(humanizeTxError(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [publicClient, fromInfo, toInfo, amountIn]);

  const allowance = useAllowance(
    fromInfo,
    address as Address | undefined,
    DEX.router
  );
  const needsApprove = useMemo(() => {
    if (!fromInfo || fromInfo.isNative) return false;
    if (!amountIn || amountIn <= 0n) return false;
    const a = allowance.data ?? 0n;
    return a < amountIn;
  }, [fromInfo, amountIn, allowance.data]);

  const price = useMemo(() => {
    if (!amountIn || !quotedOut || !fromInfo || !toInfo) return "—";
    const inFloat = Number(formatUnits(amountIn, fromInfo.decimals));
    const outFloat = Number(formatUnits(quotedOut, toInfo.decimals));
    if (!Number.isFinite(inFloat) || inFloat <= 0) return "—";
    const ratio = outFloat / inFloat;
    if (!Number.isFinite(ratio) || ratio <= 0) return "—";
    return `1 ${fromInfo.symbol} ≈ ${ratio.toFixed(6)} ${toInfo.symbol}`;
  }, [amountIn, quotedOut, fromInfo, toInfo]);

  const minReceive = useMemo(() => {
    if (!quotedOut || !toInfo) return "—";
    const minOut = applySlippage(quotedOut, slippage);
    return `${formatAmount(minOut, toInfo.decimals, 6)} ${toInfo.symbol}`;
  }, [quotedOut, toInfo, slippage]);

  const route = useMemo(() => [fromToken, toToken], [fromToken, toToken]);

  const [pendingStage, setPendingStage] = useState<PendingStage | null>(null);
  const [pendingAction, setPendingAction] = useState<"approve" | "swap" | null>(
    null
  );
  const [txError, setTxError] = useState<string | null>(null);

  const swapTokens = () => {
    setFromToken((prev) => {
      const nextFrom = toToken;
      setToToken(prev);
      return nextFrom;
    });
    setToAmount("");
    setQuotedOut(null);
    setQuoteError(null);
  };

  const onApprove = async () => {
    if (!walletClient || !publicClient || !fromInfo?.address) return;
    setTxError(null);
    setPendingAction("approve");
    try {
      setPendingStage("wallet");
      const hash = await walletClient.writeContract({
        address: fromInfo.address,
        abi: erc20Abi,
        functionName: "approve",
        args: [DEX.router, MAX_UINT256],
      });
      setPendingStage("pending");
      await publicClient.waitForTransactionReceipt({ hash });
      await allowance.refetch();
    } catch (e) {
      setTxError(humanizeTxError(e));
    } finally {
      setPendingStage(null);
      setPendingAction(null);
    }
  };

  const onSwap = async () => {
    if (
      !walletClient ||
      !publicClient ||
      !address ||
      !fromInfo ||
      !toInfo ||
      !amountIn ||
      amountIn <= 0n ||
      !quotedOut
    ) {
      return;
    }

    setTxError(null);
    setPendingAction("swap");
    try {
      const amountOutMin = applySlippage(quotedOut, slippage);
      const deadline = deadlineFromNowSeconds(20 * 60);
      const tokenIn = fromInfo.isNative ? DEX.weth : fromInfo.address;
      const tokenOut = toInfo.isNative ? DEX.weth : toInfo.address;
      if (!tokenIn || !tokenOut) throw new Error("Invalid token");

      const isEthIn = !!fromInfo.isNative;
      const isEthOut = !!toInfo.isNative;

      setPendingStage("wallet");
      const hash = await walletClient.writeContract({
        address: DEX.router,
        abi: uniswapV2Router02Abi,
        functionName: isEthIn
          ? "swapExactETHForTokens"
          : isEthOut
            ? "swapExactTokensForETH"
            : "swapExactTokensForTokens",
        args: isEthIn
          ? [amountOutMin, [DEX.weth, tokenOut], address, deadline]
          : isEthOut
            ? [amountIn, amountOutMin, [tokenIn, DEX.weth], address, deadline]
            : [amountIn, amountOutMin, [tokenIn, tokenOut], address, deadline],
        value: isEthIn ? amountIn : undefined,
      });
      setPendingStage("pending");
      await publicClient.waitForTransactionReceipt({ hash });
      await Promise.all([fromBalance.refetch(), toBalance.refetch()]);
      setFromAmount("");
    } catch (e) {
      setTxError(humanizeTxError(e));
    } finally {
      setPendingStage(null);
      setPendingAction(null);
    }
  };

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
              value={fromAmount}
              onChange={(e) => setFromAmount(e.target.value)}
              unstyle
            />
            <Select
              items={TOKEN_LIST.map((t) => ({
                label: t.symbol,
                value: t.key,
                icon: (
                  <img
                    src={t.logoURI}
                    alt={t.symbol}
                    width={18}
                    height={18}
                  />
                ),
              }))}
              selectedKey={fromToken}
              onChange={(k) => setFromToken(k as TokenKey)}
            />
          </div>
          <div className={s.amount__balanceRow}>
            <p className={s.amount__balance}>
              Balance:{" "}
              {fromInfo && fromBalance.data != null
                ? formatAmount(fromBalance.data, fromInfo.decimals, 6)
                : "—"}
            </p>
            <div className={s.amount__quickRight}>
              {[25, 50, 75, 100].map((p) => (
                <button
                  key={p}
                  type="button"
                  className={clsx(s.chip, s.chip__ghost, s.chip__sm)}
                  onClick={() => {
                    if (!fromInfo || fromBalance.data == null) return;
                    const bal = fromBalance.data;
                    const isNative = !!fromInfo.isNative;
                    const effective =
                      isNative && p === 100 ? (bal * 99n) / 100n : bal;
                    setFromAmount(
                      formatAmount(
                        (effective * BigInt(p)) / 100n,
                        fromInfo.decimals,
                        6
                      )
                    );
                  }}
                >
                  {p === 100 ? "max" : `${p}%`}
                </button>
              ))}
            </div>
          </div>
        </label>

        <div className={s.swapArrow}>
          <button
            type="button"
            className={s.swapArrowBtn}
            onClick={swapTokens}
            aria-label="Swap token direction"
            title="Swap tokens"
          >
            <IconSwap />
          </button>
        </div>

        <label className={clsx(s.amount, s.box)}>
          <strong className={s.amount__title}>To</strong>
          <div className={s.amount__row}>
            <Input
              className={s.amount__input}
              placeholder="0"
              value={toAmount}
              onChange={() => {}}
              readOnly
              unstyle
            />
            <Select
              items={TOKEN_LIST.map((t) => ({
                label: t.symbol,
                value: t.key,
                icon: (
                  <img
                    src={t.logoURI}
                    alt={t.symbol}
                    width={18}
                    height={18}
                  />
                ),
              }))}
              selectedKey={toToken}
              onChange={(k) => setToToken(k as TokenKey)}
            />
          </div>
          <div className={s.amount__balanceRow}>
            <p className={s.amount__balance}>
              Balance:{" "}
              {toInfo && toBalance.data != null
                ? formatAmount(toBalance.data, toInfo.decimals, 6)
                : "—"}
            </p>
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
            <span className={s.meta__label}>Min receive</span>
            <span className={s.meta__value}>{minReceive}</span>
          </div>
          <div className={s.meta__row}>
            <span className={s.meta__label}>Route</span>
            <span className={s.meta__value}>{route.join(" → ")}</span>
          </div>
          {quoteError && (
            <div className={s.meta__row}>
              <span className={s.meta__label}>Quote</span>
              <span className={s.meta__value}>{quoteError}</span>
            </div>
          )}
          {txError && (
            <div className={s.meta__row}>
              <span className={s.meta__label}>Tx</span>
              <span className={s.meta__value}>{txError}</span>
            </div>
          )}
        </div>

        {!isConnected || chainId !== baseSepolia.id ? (
          <WalletButton
            variant="p2"
            className={s.buttonInner}
            outerClassName={s.buttonOuter}
          />
        ) : needsApprove ? (
          <Button
            className={s.buttonInner}
            outerClassName={s.buttonOuter}
            variant="p2"
            onClick={onApprove}
            loading={pendingAction === "approve" && pendingStage != null}
            loadingText={
              pendingStage === "wallet"
                ? "Waiting for wallet confirmation…"
                : "Confirming on-chain…"
            }
          >
            <span>{`Approve ${fromToken}`}</span>
          </Button>
        ) : (
          <Button
            className={s.buttonInner}
            outerClassName={s.buttonOuter}
            variant="p2"
            onClick={onSwap}
            disabled={!amountIn || amountIn <= 0n || !quotedOut}
            loading={pendingAction === "swap" && pendingStage != null}
            loadingText={
              pendingStage === "wallet"
                ? "Waiting for wallet confirmation…"
                : "Confirming on-chain…"
            }
          >
            <span>Swap</span>
          </Button>
        )}
      </Card>
    </div>
  );
}
