import { ethers, BrowserProvider } from 'ethers';
import { ARC_CONFIG } from './arc-config';

// Wallet connection state
let provider: BrowserProvider | null = null;
let signer: ethers.Signer | null = null;

/**
 * Connect to MetaMask or any Web3 wallet
 */
export async function connectWallet(): Promise<{
  address: string;
  provider: BrowserProvider;
  signer: ethers.Signer;
}> {
  if (typeof window === 'undefined' || !(window as any).ethereum) {
    throw new Error('Please install MetaMask or another Web3 wallet');
  }

  try {
    // Request account access
    await (window as any).ethereum.request({ method: 'eth_requestAccounts' });

    // Create provider
    provider = new ethers.BrowserProvider((window as any).ethereum);
    signer = await provider.getSigner();
    const address = await signer.getAddress();

    // Try to switch to Arc network or add it
    try {
      await (window as any).ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: ARC_CONFIG.chainIdHex }],
      });
    } catch (switchError: any) {
      // Network not added yet, add it
      if (switchError.code === 4902) {
        await (window as any).ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: ARC_CONFIG.chainIdHex,
              chainName: ARC_CONFIG.chainName,
              nativeCurrency: ARC_CONFIG.nativeCurrency,
              rpcUrls: [ARC_CONFIG.rpcUrl],
              blockExplorerUrls: [ARC_CONFIG.blockExplorerUrl],
            },
          ],
        });
      } else {
        throw switchError;
      }
    }

    console.log('✅ Connected to Arc Testnet:', address);

    return { address, provider, signer };
  } catch (error: any) {
    console.error('Error connecting wallet:', error);
    throw new Error('Failed to connect wallet: ' + error.message);
  }
}

/**
 * Get current provider (read-only)
 */
export function getProvider(): ethers.JsonRpcProvider {
  return new ethers.JsonRpcProvider(ARC_CONFIG.rpcUrl);
}

/**
 * Get signer for sending transactions
 */
export async function getSigner(): Promise<ethers.Signer> {
  if (!signer) {
    const { signer: newSigner } = await connectWallet();
    return newSigner;
  }
  return signer;
}

/**
 * Get USDC balance (native token on Arc)
 */
export async function getBalance(address: string): Promise<string> {
  try {
    const provider = getProvider();
    const balance = await provider.getBalance(address);
    // USDC has 6 decimals on Arc
    return ethers.formatUnits(balance, 6);
  } catch (error) {
    console.error('Error getting balance:', error);
    return '0';
  }
}

/**
 * Send a transaction on Arc testnet
 */
export async function sendTransaction(
  to: string,
  data: string,
  value: bigint = 0n
): Promise<string> {
  try {
    const signer = await getSigner();

    const tx = await signer.sendTransaction({
      to,
      data,
      value,
    });

    console.log('📤 Transaction sent:', tx.hash);
    console.log('🔍 View on explorer:', `${ARC_CONFIG.blockExplorerUrl}/tx/${tx.hash}`);

    // Wait for confirmation
    const receipt = await tx.wait();
    console.log('✅ Transaction confirmed in block:', receipt?.blockNumber);

    return tx.hash;
  } catch (error: any) {
    console.error('Error sending transaction:', error);
    throw new Error('Transaction failed: ' + error.message);
  }
}

/**
 * Check if wallet is connected
 */
export function isWalletConnected(): boolean {
  return provider !== null && signer !== null;
}

/**
 * Disconnect wallet
 */
export function disconnectWallet(): void {
  provider = null;
  signer = null;
}

/**
 * Listen to account changes
 */
export function onAccountsChanged(callback: (accounts: string[]) => void): void {
  if (typeof window !== 'undefined' && (window as any).ethereum) {
    (window as any).ethereum.on('accountsChanged', callback);
  }
}

/**
 * Listen to chain changes
 */
export function onChainChanged(callback: (chainId: string) => void): void {
  if (typeof window !== 'undefined' && (window as any).ethereum) {
    (window as any).ethereum.on('chainChanged', callback);
  }
}
