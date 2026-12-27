import {
  createAccount,
  createClient,
  generatePrivateKey,
} from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import type {
  ActiveWallet,
  Bounty,
  ContractStats,
  Submission,
} from "./types";
import type { Eip1193Provider } from "./wallets";

export const CONTRACT_ADDRESS =
  "0x42cbe8f3e10894cb36C2eA76bD36FCDd94395Aa7" as const;

export const STUDIO_CHAIN_ID = 61999;
export const STUDIO_CHAIN_HEX = "0xf22f";
export const STUDIO_RPC_URL = "https://studio.genlayer.com/api";
export const EXPLORER_BASE_URL = "https://explorer-studio.genlayer.com";
export const GITHUB_REPO_URL =
  "https://github.com/Safin00050/genlayer-bounty-judge";
export const GENLAYER_DISCORD_URL = "https://discord.gg/genlayerlabs";
export const GENLAYER_X_URL = "https://x.com/GenLayer";

// Active injected EIP 1193 provider chosen by the user in ConnectWalletModal
let activeInjectedProvider: Eip1193Provider | null = null;

export function explorerAddressUrl(address: string): string {
  return `${EXPLORER_BASE_URL}/address/${address}`;
}

export function explorerTxUrl(hash: string): string {
  return `${EXPLORER_BASE_URL}/transactions/${hash}`;
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address || address.length < 10) return address || "";
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

function getRpcEndpoint(): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/api/rpc`;
  }
  return STUDIO_RPC_URL;
}

export function createReadClient() {
  return createClient({
    chain: studionet,
    endpoint: getRpcEndpoint(),
  });
}

function normalizeNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function normalizePlain(value: unknown): unknown {
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) {
      obj[String(k)] = normalizePlain(v);
    }
    return obj;
  }
  if (Array.isArray(value)) {
    return value.map(normalizePlain);
  }
  if (typeof value === "bigint") {
    return Number(value);
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = normalizePlain(v);
    }
    return out;
  }
  return value;
}

export async function fetchStats(): Promise<ContractStats> {
  const client = createReadClient();
  const raw = await client.readContract({
    address: CONTRACT_ADDRESS,
    functionName: "get_stats",
    args: [],
  });
  const data = normalizePlain(raw) as Record<string, unknown>;
  return {
    total_bounties: normalizeNumber(data.total_bounties),
    open_bounties: normalizeNumber(data.open_bounties),
    awarded_bounties: normalizeNumber(data.awarded_bounties),
    cancelled_bounties: normalizeNumber(data.cancelled_bounties),
    total_submissions: normalizeNumber(data.total_submissions),
    pending_submissions: normalizeNumber(data.pending_submissions),
    approved_submissions: normalizeNumber(data.approved_submissions),
    needs_revision_submissions: normalizeNumber(data.needs_revision_submissions),
    rejected_submissions: normalizeNumber(data.rejected_submissions),
    final_rejected_submissions: normalizeNumber(data.final_rejected_submissions),
    total_appeals: normalizeNumber(data.total_appeals),
    appeals_approved: normalizeNumber(data.appeals_approved),
  };
}

export async function fetchBounties(offset = 0, limit = 50): Promise<Bounty[]> {
  const client = createReadClient();
  const raw = await client.readContract({
    address: CONTRACT_ADDRESS,
    functionName: "list_bounties",
    args: [offset, limit],
  });
  const list = normalizePlain(raw);
  if (!Array.isArray(list)) return [];
  return list as Bounty[];
}

export async function fetchBounty(bountyId: number): Promise<Bounty> {
  const client = createReadClient();
  const raw = await client.readContract({
    address: CONTRACT_ADDRESS,
    functionName: "get_bounty",
    args: [bountyId],
  });
  return normalizePlain(raw) as Bounty;
}

export async function fetchSubmissions(bountyId: number): Promise<Submission[]> {
  const client = createReadClient();
  const raw = await client.readContract({
    address: CONTRACT_ADDRESS,
    functionName: "list_submissions",
    args: [bountyId],
  });
  const list = normalizePlain(raw);
  if (!Array.isArray(list)) return [];
  return list as Submission[];
}

export async function fundSandboxAddress(
  address: string,
  amountGen = 50
): Promise<boolean> {
  const response = await fetch(getRpcEndpoint(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method: "sim_fundAccount",
      params: [address, amountGen],
    }),
  });
  if (!response.ok) {
    throw new Error("Could not fund sandbox wallet on Studionet");
  }
  const payload = await response.json();
  if (payload.error) {
    throw new Error(payload.error.message || "Faucet request returned an error");
  }
  return true;
}

export function createNewSandboxWallet(label = "Sandbox Wallet"): ActiveWallet {
  const privateKey = generatePrivateKey();
  const account = createAccount(privateKey);
  activeInjectedProvider = null;
  return {
    mode: "sandbox",
    address: account.address,
    privateKey,
    label,
    funded: false,
  };
}

function getDefaultInjectedProvider(): Eip1193Provider | null {
  if (typeof window === "undefined") return null;
  const eth = (window as unknown as { ethereum?: Eip1193Provider }).ethereum;
  return eth ?? null;
}

export async function switchOrAddStudionetNetwork(
  provider?: Eip1193Provider
): Promise<void> {
  const ethereum = provider || activeInjectedProvider || getDefaultInjectedProvider();
  if (!ethereum) {
    throw new Error("No browser wallet detected. Install a supported wallet or use the Instant Sandbox Wallet.");
  }
  try {
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: STUDIO_CHAIN_HEX }],
    });
  } catch (err: unknown) {
    const code = (err as { code?: number })?.code;
    if (code === 4902) {
      await ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: STUDIO_CHAIN_HEX,
            chainName: "GenLayer Studionet",
            nativeCurrency: {
              name: "GEN Token",
              symbol: "GEN",
              decimals: 18,
            },
            rpcUrls: [STUDIO_RPC_URL],
            blockExplorerUrls: [EXPLORER_BASE_URL],
          },
        ],
      });
    } else {
      throw err;
    }
  }
}

export async function connectInjectedWallet(
  customProvider?: Eip1193Provider,
  walletLabel = "Browser Wallet"
): Promise<ActiveWallet> {
  const ethereum = customProvider || getDefaultInjectedProvider();
  if (!ethereum) {
    throw new Error("No browser wallet found. Use Instant Sandbox Wallet for zero setup testing.");
  }
  const accounts = (await ethereum.request({
    method: "eth_requestAccounts",
  })) as string[];
  if (!accounts || accounts.length === 0) {
    throw new Error("Wallet connection did not return an account.");
  }
  activeInjectedProvider = ethereum;
  try {
    await switchOrAddStudionetNetwork(ethereum);
  } catch {
    // Allow connection to proceed if user dismissed network switch prompt
  }
  return {
    mode: "injected",
    address: accounts[0] as `0x${string}`,
    label: walletLabel,
    funded: true,
  };
}

export function clearInjectedProvider(): void {
  activeInjectedProvider = null;
}

function createWriteClient(wallet: ActiveWallet) {
  if (!wallet.address || wallet.mode === "none") {
    throw new Error("Connect a wallet or start an Instant Sandbox Wallet first.");
  }
  const endpoint = getRpcEndpoint();
  if (wallet.mode === "sandbox") {
    if (!wallet.privateKey) {
      throw new Error("Sandbox wallet key is missing.");
    }
    const account = createAccount(wallet.privateKey);
    return createClient({
      chain: studionet,
      endpoint,
      account,
    });
  }

  const ethereum = activeInjectedProvider || getDefaultInjectedProvider();
  if (!ethereum) {
    throw new Error("Browser wallet is no longer available.");
  }
  return createClient({
    chain: studionet,
    endpoint,
    account: wallet.address,
    provider: ethereum as never,
  });
}

export interface WriteExecutionOptions {
  wallet: ActiveWallet;
  functionName: string;
  args: (string | number | boolean)[];
  onStage?: (stage: "signing" | "submitted" | "consensus", hash?: string) => void;
  retries?: number;
}

export async function executeContractWrite({
  wallet,
  functionName,
  args,
  onStage,
  retries = 80,
}: WriteExecutionOptions): Promise<{ hash: string; receipt: unknown }> {
  const client = createWriteClient(wallet);
  onStage?.("signing");
  await client.initializeConsensusSmartContract();

  const hash = (await client.writeContract({
    address: CONTRACT_ADDRESS,
    functionName,
    args,
    value: BigInt(0),
  })) as `0x${string}`;

  onStage?.("submitted", hash);
  onStage?.("consensus", hash);

  const receipt = await client.waitForTransactionReceipt({
    hash: hash as Parameters<typeof client.waitForTransactionReceipt>[0]["hash"],
    waitUntil: "decided",
    interval: 3000,
    retries,
  });

  const rec = receipt as {
    result_name?: string;
    consensus_data?: {
      leader_receipt?: Array<{
        execution_result?: string;
        result?: { payload?: { readable?: string } };
      }>;
    };
  };

  const leaderReceipt = rec?.consensus_data?.leader_receipt?.[0];
  if (leaderReceipt?.execution_result === "ERROR") {
    const readable =
      leaderReceipt?.result?.payload?.readable ||
      "Contract reverted with a deterministic guard error.";
    throw new Error(readable);
  }

  return { hash, receipt };
}

export function extractFriendlyError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const cleaned = raw
    .replace(/UserError(([^)]+))/g, "$1")
    .replace(/['"]/g, "")
    .trim();
  if (cleaned.length > 260) {
    return cleaned.slice(0, 257) + "...";
  }
  return cleaned || "Transaction did not complete.";
}
