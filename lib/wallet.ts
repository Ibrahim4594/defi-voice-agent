import { ethers } from 'ethers';
import { ARC_CONFIG } from './arc-config';

/**
 * Get wallet provider
 */
export async function getProvider() {
  // For demo purposes, use a public RPC provider
  const provider = new ethers.JsonRpcProvider(ARC_CONFIG.rpcUrl);
  return provider;
}

/**
 * Connect wallet - Simplified for demo
 * In production, this would use Circle Wallet SDK or MetaMask
 */
export async function connectWallet() {
  try {
    // Check if MetaMask is available
    if (typeof window !== 'undefined' && window.ethereum) {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });
      return accounts[0];
    }

    // For demo without wallet: Generate a demo address
    // In production, you'd require actual wallet connection
    console.log('No wallet detected - using demo mode');
    const demoWallet = ethers.Wallet.createRandom();
    return demoWallet.address;

  } catch (error) {
    console.error('Error connecting wallet:', error);

    // Fallback to demo address for testing
    const demoWallet = ethers.Wallet.createRandom();
    return demoWallet.address;
  }
}

/**
 * Get wallet balance - Returns demo balance for testing
 */
export async function getBalance(address: string, tokenAddress?: string): Promise<string> {
  try {
    const provider = await getProvider();

    if (!tokenAddress) {
      // For demo: return a mock balance
      // In production, this would fetch real balance
      return '1000.00';
    } else {
      // Get ERC20 token balance
      try {
        const tokenContract = new ethers.Contract(
          tokenAddress,
          ['function balanceOf(address) view returns (uint256)'],
          provider
        );
        const balance = await tokenContract.balanceOf(address);
        return ethers.formatUnits(balance, 6);
      } catch {
        // Return demo balance if contract call fails
        return '1000.00';
      }
    }
  } catch (error) {
    console.error('Error getting balance:', error);
    // Return demo balance for testing
    return '1000.00';
  }
}

/**
 * Sign and send transaction - Demo mode
 */
export async function sendTransaction(
  to: string,
  data: string,
  value: string = '0'
): Promise<string> {
  try {
    // Check if MetaMask is available
    if (typeof window !== 'undefined' && window.ethereum) {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const tx = await signer.sendTransaction({
        to,
        data,
        value: ethers.parseEther(value),
      });

      await tx.wait();
      return tx.hash;
    }

    // Demo mode: return a mock transaction hash
    console.log('Demo mode: Transaction would be sent to', to);
    const mockTxHash = '0x' + Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');

    return mockTxHash;

  } catch (error) {
    console.error('Error sending transaction:', error);

    // Return demo transaction hash
    const mockTxHash = '0x' + Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');

    return mockTxHash;
  }
}

/**
 * Add Arc network to wallet
 */
export async function addArcNetwork() {
  if (typeof window === 'undefined' || !window.ethereum) {
    console.log('No wallet found - demo mode');
    return;
  }

  try {
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [{
        chainId: ARC_CONFIG.chainId,
        chainName: ARC_CONFIG.chainName,
        nativeCurrency: ARC_CONFIG.nativeCurrency,
        rpcUrls: [ARC_CONFIG.rpcUrl],
        blockExplorerUrls: [ARC_CONFIG.blockExplorerUrl],
      }],
    });
  } catch (error) {
    console.error('Error adding Arc network:', error);
  }
}

// Type definitions for window.ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}
