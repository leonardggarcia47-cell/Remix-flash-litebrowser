import { ethers } from "ethers";

export interface WalletConnectionState {
  isConnected: boolean;
  address: string | null;
  chainId: bigint | null;
  isBaseMainnet: boolean;
  isConnecting: boolean;
  error: string | null;
}

export const BASE_MAINNET_CHAIN_ID = 8453n;
export const BASE_MAINNET_HEX = "0x2105"; // 8453 in hex

/**
 * Connect to user browser wallet via standard EIP-1193 provider injection
 * and verify/switch to Base Mainnet (Chain ID 8453).
 * Zero exposure: user private keys never touch memory or application code.
 */
export async function connectAndSignWithWallet(): Promise<{
  provider: ethers.BrowserProvider;
  signer: ethers.JsonRpcSigner;
  address: string;
}> {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    throw new Error("No crypto wallet detected. Please install MetaMask or Coinbase Wallet.");
  }

  const ethereum = (window as any).ethereum;
  const provider = new ethers.BrowserProvider(ethereum);

  // Request account connection popup
  await provider.send("eth_requestAccounts", []);

  const signer = await provider.getSigner();
  const address = await signer.getAddress();

  // Verify network is Base Mainnet (Chain ID 8453)
  const network = await provider.getNetwork();

  if (network.chainId !== BASE_MAINNET_CHAIN_ID) {
    try {
      // Prompt wallet to switch to Base Mainnet
      await ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: BASE_MAINNET_HEX }],
      });
    } catch (switchError: any) {
      // If Base network is not added to wallet (code 4902), add it automatically
      if (switchError.code === 4902 || switchError?.data?.originalError?.code === 4902) {
        await ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: BASE_MAINNET_HEX,
              chainName: "Base Mainnet",
              nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
              rpcUrls: ["https://mainnet.base.org"],
              blockExplorerUrls: ["https://basescan.org"],
            },
          ],
        });
      } else {
        throw switchError;
      }
    }
  }

  return { provider, signer, address };
}

/**
 * Execute a verified contract action via the user's browser wallet.
 * Triggers the browser extension popup approval window with zero key leakage.
 */
export async function executeContractAction(
  contractAddress: string,
  abi: any,
  functionName: string,
  args: any[]
): Promise<ethers.ContractTransactionReceipt | null> {
  // 1. Get the secure signer from user's browser wallet
  const { signer } = await connectAndSignWithWallet();

  // 2. Instantiate smart contract with user as active signer
  const contract = new ethers.Contract(contractAddress, abi, signer);

  if (typeof contract[functionName] !== "function") {
    throw new Error(`Contract method "${functionName}" not found in provided ABI.`);
  }

  // 3. Trigger transaction -> launches browser wallet popup for signing approval
  const tx = await contract[functionName](...args);
  console.log(`Transaction submitted to Base L2: ${tx.hash}`);

  // 4. Wait for network confirmation on Base L2
  const receipt = await tx.wait();
  return receipt;
}

/**
 * Sign an arbitrary cryptographic message with the active connected wallet
 */
export async function signTypedOrTextMessage(message: string): Promise<{ address: string; signature: string }> {
  const { signer, address } = await connectAndSignWithWallet();
  const signature = await signer.signMessage(message);
  return { address, signature };
}

/**
 * Check if browser has an injected Web3 provider (window.ethereum)
 */
export function isBrowserWalletInstalled(): boolean {
  return typeof window !== "undefined" && Boolean((window as any).ethereum);
}
