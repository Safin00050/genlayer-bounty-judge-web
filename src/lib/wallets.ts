export interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  isMetaMask?: boolean;
  isRabby?: boolean;
  isCoinbaseWallet?: boolean;
  isTrust?: boolean;
  isTrustWallet?: boolean;
  isBitKeep?: boolean;
  isBitget?: boolean;
  isOkxWallet?: boolean;
  isOKExWallet?: boolean;
  isPhantom?: boolean;
  providers?: Eip1193Provider[];
}

export interface Eip6963ProviderDetail {
  info: {
    uuid: string;
    name: string;
    icon: string;
    rdns: string;
  };
  provider: Eip1193Provider;
}

export type WalletGroup = "evm" | "ecosystem";

export interface WalletOption {
  id: string;
  name: string;
  group: WalletGroup;
  ecosystemLabel: string;
  supportsEvm: boolean;
  iconPath: string;
  accentHex: string;
  rdnsMatches: string[];
  installUrl: string;
  mobileAppUrl: string;
  buildMobileDeepLink?: (dappUrl: string) => string;
}

export const WALLET_OPTIONS: WalletOption[] = [
  {
    id: "metamask",
    name: "MetaMask",
    group: "evm",
    ecosystemLabel: "EVM",
    supportsEvm: true,
    iconPath: "/wallets/metamask.svg",
    accentHex: "#F6851B",
    rdnsMatches: ["io.metamask", "io.metamask.flask", "io.metamask.mmi"],
    installUrl: "https://metamask.io/download/",
    mobileAppUrl: "https://metamask.io/download/",
    buildMobileDeepLink: (url) =>
      `https://metamask.app.link/dapp/${url.replace(/^https?:\/\//, "")}`,
  },
  {
    id: "rabby",
    name: "Rabby Wallet",
    group: "evm",
    ecosystemLabel: "EVM",
    supportsEvm: true,
    iconPath: "/wallets/rabby.svg",
    accentHex: "#7084FF",
    rdnsMatches: ["io.rabby"],
    installUrl: "https://rabby.io/",
    mobileAppUrl: "https://rabby.io/",
  },
  {
    id: "coinbase",
    name: "Coinbase Wallet",
    group: "evm",
    ecosystemLabel: "EVM",
    supportsEvm: true,
    iconPath: "/wallets/coinbase.svg",
    accentHex: "#0052FF",
    rdnsMatches: ["com.coinbase.wallet"],
    installUrl: "https://www.coinbase.com/wallet/downloads",
    mobileAppUrl: "https://www.coinbase.com/wallet/downloads",
    buildMobileDeepLink: (url) =>
      `https://go.cb-w.com/dapp?cb_url=${encodeURIComponent(url)}`,
  },
  {
    id: "trust",
    name: "Trust Wallet",
    group: "evm",
    ecosystemLabel: "EVM",
    supportsEvm: true,
    iconPath: "/wallets/trust.svg",
    accentHex: "#0500FF",
    rdnsMatches: ["com.trustwallet.app"],
    installUrl: "https://trustwallet.com/download",
    mobileAppUrl: "https://trustwallet.com/download",
    buildMobileDeepLink: (url) =>
      `https://link.trustwallet.com/open_url?coin_id=60&url=${encodeURIComponent(url)}`,
  },
  {
    id: "bitget",
    name: "Bitget Wallet",
    group: "evm",
    ecosystemLabel: "EVM",
    supportsEvm: true,
    iconPath: "/wallets/bitget.svg",
    accentHex: "#00F0FF",
    rdnsMatches: ["com.bitget.web3", "com.bitkeep.wallet"],
    installUrl: "https://web3.bitget.com/en/wallet-download",
    mobileAppUrl: "https://web3.bitget.com/en/wallet-download",
    buildMobileDeepLink: (url) =>
      `https://bkcode.vip?action=dapp&url=${encodeURIComponent(url)}`,
  },
  {
    id: "okx",
    name: "OKX Wallet",
    group: "evm",
    ecosystemLabel: "EVM",
    supportsEvm: true,
    iconPath: "/wallets/okx.svg",
    accentHex: "#FFFFFF",
    rdnsMatches: ["com.okex.wallet", "com.okx.wallet"],
    installUrl: "https://www.okx.com/web3",
    mobileAppUrl: "https://www.okx.com/download",
    buildMobileDeepLink: (url) =>
      `https://www.okx.com/download?deeplink=${encodeURIComponent(
        `okx://wallet/dapp/url?dappUrl=${encodeURIComponent(url)}`
      )}`,
  },
  {
    id: "phantom",
    name: "Phantom",
    group: "ecosystem",
    ecosystemLabel: "EVM + Solana",
    supportsEvm: true,
    iconPath: "/wallets/phantom.svg",
    accentHex: "#AB9FF2",
    rdnsMatches: ["app.phantom"],
    installUrl: "https://phantom.app/download",
    mobileAppUrl: "https://phantom.app/download",
    buildMobileDeepLink: (url) =>
      `https://phantom.app/ul/browse/${encodeURIComponent(url)}?ref=${encodeURIComponent(url)}`,
  },
  {
    id: "solflare",
    name: "Solflare",
    group: "ecosystem",
    ecosystemLabel: "Solana",
    supportsEvm: false,
    iconPath: "/wallets/solflare.svg",
    accentHex: "#FC7227",
    rdnsMatches: ["com.solflare"],
    installUrl: "https://solflare.com/download",
    mobileAppUrl: "https://solflare.com/download",
  },
  {
    id: "sui",
    name: "Sui Wallet",
    group: "ecosystem",
    ecosystemLabel: "Sui",
    supportsEvm: false,
    iconPath: "/wallets/sui.svg",
    accentHex: "#4DA2FF",
    rdnsMatches: ["io.mystenlabs.sui", "com.slush.wallet"],
    installUrl: "https://slush.app/",
    mobileAppUrl: "https://slush.app/",
  },
];

export interface DetectedWalletState {
  installed: boolean;
  provider?: Eip1193Provider;
}

export function detectIsMobileDevice(): boolean {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent || "";
  const mobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const narrowViewport = window.innerWidth < 768;
  return mobileUa || narrowViewport;
}

export function resolveDetectedWallets(
  eip6963Map: Map<string, Eip6963ProviderDetail>
): Record<string, DetectedWalletState> {
  const result: Record<string, DetectedWalletState> = {};
  if (typeof window === "undefined") return result;

  const win = window as unknown as {
    ethereum?: Eip1193Provider;
    bitkeep?: { ethereum?: Eip1193Provider };
    okxwallet?: Eip1193Provider;
    phantom?: { ethereum?: Eip1193Provider; solana?: unknown };
    trustwallet?: Eip1193Provider;
    solflare?: unknown;
    suiWallet?: unknown;
    slush?: unknown;
  };

  const injectedList: Eip1193Provider[] = [];
  if (win.ethereum) {
    if (Array.isArray(win.ethereum.providers) && win.ethereum.providers.length > 0) {
      injectedList.push(...win.ethereum.providers);
    } else {
      injectedList.push(win.ethereum);
    }
  }

  for (const option of WALLET_OPTIONS) {
    // 1. Check EIP 6963 announced providers first
    let matchedProvider: Eip1193Provider | undefined;
    for (const detail of eip6963Map.values()) {
      const rdns = detail.info.rdns.toLowerCase();
      const name = detail.info.name.toLowerCase();
      if (
        option.rdnsMatches.some((r) => rdns.includes(r)) ||
        name.includes(option.id)
      ) {
        matchedProvider = detail.provider;
        break;
      }
    }

    // 2. Fallback to legacy window globals
    if (!matchedProvider) {
      if (option.id === "metamask") {
        matchedProvider = injectedList.find(
          (p) => p.isMetaMask && !p.isRabby && !p.isOkxWallet && !p.isBitKeep && !p.isPhantom
        );
      } else if (option.id === "rabby") {
        matchedProvider = injectedList.find((p) => p.isRabby);
      } else if (option.id === "coinbase") {
        matchedProvider = injectedList.find((p) => p.isCoinbaseWallet);
      } else if (option.id === "trust") {
        matchedProvider =
          win.trustwallet || injectedList.find((p) => p.isTrust || p.isTrustWallet);
      } else if (option.id === "bitget") {
        matchedProvider =
          win.bitkeep?.ethereum || injectedList.find((p) => p.isBitKeep || p.isBitget);
      } else if (option.id === "okx") {
        matchedProvider =
          win.okxwallet || injectedList.find((p) => p.isOkxWallet || p.isOKExWallet);
      } else if (option.id === "phantom") {
        matchedProvider =
          win.phantom?.ethereum || injectedList.find((p) => p.isPhantom);
      }
    }

    if (matchedProvider) {
      result[option.id] = { installed: true, provider: matchedProvider };
    } else if (option.id === "solflare" && Boolean(win.solflare)) {
      result[option.id] = { installed: true };
    } else if (option.id === "sui" && Boolean(win.suiWallet || win.slush)) {
      result[option.id] = { installed: true };
    } else {
      result[option.id] = { installed: false };
    }
  }

  return result;
}
