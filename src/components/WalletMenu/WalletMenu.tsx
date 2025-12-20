import { useEffect, useMemo, useRef, useState } from "react";
import { useAccount, useChainId, useDisconnect } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { Button } from "~/components/Button";
import { WalletButton } from "~/components/WalletButton";
import s from "./WalletMenu.module.scss";

const shortAddress = (address: string) =>
  `${address.slice(0, 6)}…${address.slice(-4)}`;

async function copyToClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

export function WalletMenu() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { disconnect } = useDisconnect();

  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const chainOk = chainId === baseSepolia.id;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const el = rootRef.current;
      if (!el) return;
      if (e.target instanceof Node && !el.contains(e.target)) setOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(t);
  }, [copied]);

  const label = useMemo(() => {
    if (!address) return "Connect Wallet";
    return shortAddress(address);
  }, [address]);

  if (!isConnected || !chainOk) {
    return <WalletButton variant="chip" />;
  }

  return (
    <div className={s.wrap} ref={rootRef}>
      <Button variant="chip" onClick={() => setOpen((v) => !v)}>
        {label}
      </Button>
      {open && address && (
        <div className={s.menu} role="menu" aria-label="Wallet menu">
          <div className={s.addr}>{address}</div>
          <div className={s.actions}>
            <Button
              variant="chip"
              onClick={async () => {
                await copyToClipboard(address);
                setCopied(true);
              }}
            >
              {copied ? "Copied" : "Copy Address"}
            </Button>
            <Button
              variant="chip"
              onClick={() => {
                disconnect();
                setOpen(false);
              }}
            >
              Disconnect
            </Button>
          </div>
          <div className={s.hint}>Base Sepolia</div>
        </div>
      )}
    </div>
  );
}

