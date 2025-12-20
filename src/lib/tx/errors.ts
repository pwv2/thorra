type AnyError = {
  name?: string;
  message?: string;
  shortMessage?: string;
  details?: string;
  cause?: unknown;
  code?: number | string;
};

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;

const asError = (e: unknown): AnyError =>
  (isObject(e) ? (e as AnyError) : { message: String(e) }) as AnyError;

const pickMessage = (e: AnyError) =>
  e.shortMessage ||
  e.details ||
  e.message ||
  (isObject(e.cause) ? String((e.cause as AnyError).message ?? "") : "");

export function humanizeTxError(error: unknown): string {
  const e = asError(error);
  const name = (e.name ?? "").toLowerCase();
  const msg = (pickMessage(e) ?? "").toLowerCase();
  const code = e.code;

  // Common wallet/provider user rejection patterns
  if (
    code === 4001 ||
    code === "ACTION_REJECTED" ||
    name.includes("userrejected") ||
    msg.includes("user rejected") ||
    msg.includes("rejected the request") ||
    msg.includes("denied transaction") ||
    msg.includes("user denied")
  ) {
    return "You rejected the wallet request.";
  }

  if (msg.includes("insufficient funds")) {
    return "Insufficient funds to pay gas or transfer amount.";
  }

  if (msg.includes("chain mismatch") || msg.includes("wrong network")) {
    return "Wrong network. Please switch to Base Sepolia.";
  }

  if (msg.includes("wallet not ready")) {
    return "Wallet not ready. Please connect your wallet and verify the network.";
  }

  // viem often provides a nicer shortMessage; keep it concise
  const raw = pickMessage(e);
  if (raw) {
    const trimmed = raw.replace(/^Details:\s*/i, "").trim();
    if (trimmed.length <= 140) return trimmed;
  }

  return "Transaction failed. Please try again.";
}
