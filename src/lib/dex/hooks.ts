import { useQuery } from "@tanstack/react-query";
import type { Address } from "viem";
import { usePublicClient } from "wagmi";
import { erc20Abi } from "./abis";
import type { TokenConfig } from "~/config/dex";

export type TokenInfo = TokenConfig & {
  decimals: number;
};

export function useTokenInfo(token: TokenConfig) {
  const publicClient = usePublicClient();

  return useQuery<TokenInfo>({
    queryKey: ["tokenInfo", token.address ?? token.symbol],
    enabled: !!publicClient,
    queryFn: async () => {
      const client = publicClient;
      if (!client) throw new Error("Missing public client");
      if (token.isNative) {
        return { ...token, decimals: 18 };
      }
      if (!token.address) throw new Error("Missing token address");
      const decimals = await client.readContract({
        address: token.address,
        abi: erc20Abi,
        functionName: "decimals",
      });
      return { ...token, decimals: Number(decimals) };
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useTokenBalance(token: TokenInfo | undefined, owner?: Address) {
  const publicClient = usePublicClient();

  return useQuery<bigint>({
    queryKey: ["balance", token?.symbol, token?.address, owner],
    enabled: !!publicClient && !!token && !!owner,
    queryFn: async () => {
      const client = publicClient;
      if (!client) throw new Error("Missing public client");
      if (!token || !owner) throw new Error("Missing token/owner");
      if (token.isNative) {
        return client.getBalance({ address: owner });
      }
      if (!token.address) throw new Error("Missing token address");
      return client.readContract({
        address: token.address,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [owner],
      });
    },
    refetchInterval: 10_000,
  });
}

export function useAllowance(
  token: TokenInfo | undefined,
  owner: Address | undefined,
  spender: Address | undefined
) {
  const publicClient = usePublicClient();

  return useQuery<bigint>({
    queryKey: ["allowance", token?.address, owner, spender],
    enabled:
      !!publicClient &&
      !!token &&
      !token.isNative &&
      !!token.address &&
      !!owner &&
      !!spender,
    queryFn: async () => {
      const client = publicClient;
      if (!client) throw new Error("Missing public client");
      if (!token?.address || !owner || !spender) {
        throw new Error("Missing params");
      }
      return client.readContract({
        address: token.address,
        abi: erc20Abi,
        functionName: "allowance",
        args: [owner, spender],
      });
    },
    refetchInterval: 10_000,
  });
}
