import { useMemo } from "react";
import {
  useAccount,
  useChainId,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { Button } from "~/components/Button";

const shortAddress = (address: string) =>
  `${address.slice(0, 6)}…${address.slice(-4)}`;

type WalletButtonProps = {
  variant?: "p1" | "p2" | "chip";
  className?: string;
  outerClassName?: string;
};

export function WalletButton({
  variant = "p2",
  className,
  outerClassName,
}: WalletButtonProps) {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { connectors, connect, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();

  const injected = useMemo(
    () => connectors.find((c) => c.type === "injected") ?? connectors[0],
    [connectors]
  );

  if (!isConnected) {
    return (
      <Button
        className={className}
        outerClassName={outerClassName}
        variant={variant}
        disabled={!injected || isConnecting}
        onClick={() => {
          if (!injected) return;
          connect({ connector: injected });
        }}
      >
        <span>{isConnecting ? "Connecting…" : "Connect Wallet"}</span>
      </Button>
    );
  }

  if (chainId !== baseSepolia.id) {
    return (
      <Button
        className={className}
        outerClassName={outerClassName}
        variant={variant}
        disabled={isSwitching}
        onClick={() => switchChain({ chainId: baseSepolia.id })}
      >
        <span>{isSwitching ? "Switching…" : "Switch to Base Sepolia"}</span>
      </Button>
    );
  }

  return (
    <Button
      className={className}
      outerClassName={outerClassName}
      variant={variant}
      onClick={() => disconnect()}
    >
      <span>{address ? shortAddress(address) : "Connected"}</span>
    </Button>
  );
}
