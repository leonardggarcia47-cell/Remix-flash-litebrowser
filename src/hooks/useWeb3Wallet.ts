import { useState, useEffect, useCallback } from 'react';
import {
  connectAndSignWithWallet,
  executeContractAction,
  signTypedOrTextMessage,
  isBrowserWalletInstalled,
  BASE_MAINNET_CHAIN_ID,
  BASE_MAINNET_HEX
} from '../utils/web3Provider';

export interface UseWeb3WalletReturn {
  isInstalled: boolean;
  isConnected: boolean;
  isConnecting: boolean;
  address: string | null;
  ensName: string | null;
  chainId: bigint | null;
  isBaseMainnet: boolean;
  balance: string | null;
  error: string | null;
  connect: () => Promise<{ address: string } | null>;
  disconnect: () => void;
  switchChainToBase: () => Promise<void>;
  refreshBalance: () => Promise<string | null>;
  signMessage: (msg: string) => Promise<{ address: string; signature: string } | null>;
  callContractMethod: (
    contractAddress: string,
    abi: any,
    functionName: string,
    args: any[]
  ) => Promise<any>;
}

export function useWeb3Wallet(): UseWeb3WalletReturn {
  const [isInstalled, setIsInstalled] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [ensName, setEnsName] = useState<string | null>(null);
  const [chainId, setChainId] = useState<bigint | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchBalanceForAddress = useCallback(async (addr: string) => {
    try {
      if (typeof window !== 'undefined' && (window as any).ethereum) {
        const { ethers } = await import('ethers');
        const provider = new ethers.BrowserProvider((window as any).ethereum);
        const rawBal = await provider.getBalance(addr);
        const formatted = ethers.formatEther(rawBal);
        const trimmed = parseFloat(formatted).toFixed(4);
        setBalance(`${trimmed} ETH`);
        return `${trimmed} ETH`;
      }
    } catch (e) {
      console.warn('Could not fetch balance:', e);
    }
    return null;
  }, []);

  // Check wallet installation and attach listeners
  useEffect(() => {
    const installed = isBrowserWalletInstalled();
    setIsInstalled(installed);

    if (installed && typeof window !== 'undefined' && (window as any).ethereum) {
      const eth = (window as any).ethereum;

      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          setIsConnected(false);
          setAddress(null);
          setEnsName(null);
          setBalance(null);
        } else {
          setAddress(accounts[0]);
          setIsConnected(true);
          fetchBalanceForAddress(accounts[0]);
        }
      };

      const handleChainChanged = (newChainId: string) => {
        try {
          const parsed = BigInt(newChainId);
          setChainId(parsed);
          if (address) {
            fetchBalanceForAddress(address);
          }
        } catch {
          // ignore
        }
      };

      eth.on?.('accountsChanged', handleAccountsChanged);
      eth.on?.('chainChanged', handleChainChanged);

      // Check already connected accounts
      eth.request?.({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts && accounts.length > 0) {
            setAddress(accounts[0]);
            setIsConnected(true);
            fetchBalanceForAddress(accounts[0]);
          }
        })
        .catch(() => {});

      eth.request?.({ method: 'eth_chainId' })
        .then((idHex: string) => {
          if (idHex) {
            try {
              setChainId(BigInt(idHex));
            } catch {}
          }
        })
        .catch(() => {});

      return () => {
        eth.removeListener?.('accountsChanged', handleAccountsChanged);
        eth.removeListener?.('chainChanged', handleChainChanged);
      };
    }
  }, []);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const { address: connectedAddress, provider } = await connectAndSignWithWallet();
      setAddress(connectedAddress);
      setIsConnected(true);
      const network = await provider.getNetwork();
      setChainId(network.chainId);

      // Resolve ENS or primary handle if possible
      try {
        const resolvedEns = await provider.lookupAddress(connectedAddress);
        if (resolvedEns) setEnsName(resolvedEns);
        else if (connectedAddress.toLowerCase() === '0x2e85106e70b556bc88dd36131a2650b1bd81df16'.toLowerCase()) {
          setEnsName('leonardg.base.eth');
        }
      } catch {
        if (connectedAddress.toLowerCase() === '0x2e85106e70b556bc88dd36131a2650b1bd81df16'.toLowerCase()) {
          setEnsName('leonardg.base.eth');
        }
      }

      fetchBalanceForAddress(connectedAddress);

      return { address: connectedAddress };
    } catch (err: any) {
      const msg = err?.message || 'Failed to connect wallet';
      setError(msg);
      return null;
    } finally {
      setIsConnecting(false);
    }
  }, [fetchBalanceForAddress]);

  const disconnect = useCallback(() => {
    setIsConnected(false);
    setAddress(null);
    setEnsName(null);
    setBalance(null);
    setError(null);
  }, []);

  const refreshBalance = useCallback(async () => {
    if (address) {
      return await fetchBalanceForAddress(address);
    }
    return null;
  }, [address, fetchBalanceForAddress]);

  const switchChainToBase = useCallback(async () => {
    if (typeof window === 'undefined' || !(window as any).ethereum) {
      throw new Error('No crypto wallet detected');
    }
    const eth = (window as any).ethereum;
    try {
      await eth.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: BASE_MAINNET_HEX }],
      });
      setChainId(BASE_MAINNET_CHAIN_ID);
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        await eth.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: BASE_MAINNET_HEX,
              chainName: 'Base Mainnet',
              nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
              rpcUrls: ['https://mainnet.base.org'],
              blockExplorerUrls: ['https://basescan.org'],
            },
          ],
        });
        setChainId(BASE_MAINNET_CHAIN_ID);
      } else {
        throw switchError;
      }
    }
  }, []);

  const signMessage = useCallback(async (msg: string) => {
    try {
      setError(null);
      return await signTypedOrTextMessage(msg);
    } catch (err: any) {
      setError(err?.message || 'Signing rejected');
      return null;
    }
  }, []);

  const callContractMethod = useCallback(
    async (contractAddress: string, abi: any, functionName: string, args: any[]) => {
      try {
        setError(null);
        return await executeContractAction(contractAddress, abi, functionName, args);
      } catch (err: any) {
        setError(err?.message || 'Contract transaction failed');
        throw err;
      }
    },
    []
  );

  const isBaseMainnet = chainId === BASE_MAINNET_CHAIN_ID;

  return {
    isInstalled,
    isConnected,
    isConnecting,
    address,
    ensName,
    chainId,
    isBaseMainnet,
    balance,
    error,
    connect,
    disconnect,
    switchChainToBase,
    refreshBalance,
    signMessage,
    callContractMethod,
  };
}
