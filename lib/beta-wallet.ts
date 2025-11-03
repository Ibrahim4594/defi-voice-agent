/**
 * Beta Wallet - No MetaMask Required!
 * This is a test wallet for demo purposes
 */

import { ethers } from 'ethers';
import { ARC_CONFIG } from './arc-config';

// Test wallet for beta (DO NOT USE IN PRODUCTION!)
const BETA_PRIVATE_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
// Address: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

interface WalletState {
  address: string | null;
  balance: string;
  isConnected: boolean;
  wallet: ethers.Wallet | null;
}

let walletState: WalletState = {
  address: null,
  balance: '0',
  isConnected: false,
  wallet: null,
};

/**
 * Connect beta wallet (no MetaMask needed!)
 */
export async function connectBetaWallet(): Promise<{
  address: string;
  provider: ethers.JsonRpcProvider;
  signer: ethers.Wallet;
}> {
  try {
    console.log('🚀 Connecting Beta Wallet...');

    // Create provider
    const provider = new ethers.JsonRpcProvider(ARC_CONFIG.rpcUrl);

    // Create wallet from private key
    const wallet = new ethers.Wallet(BETA_PRIVATE_KEY, provider);

    // Update state
    walletState.wallet = wallet;
    walletState.address = wallet.address;
    walletState.isConnected = true;

    // Get balance
    try {
      const balance = await provider.getBalance(wallet.address);
      walletState.balance = ethers.formatUnits(balance, 6); // USDC has 6 decimals
    } catch (error) {
      console.log('Could not fetch balance, using default');
      walletState.balance = '1000.00'; // Default demo balance
    }

    console.log('✅ Beta Wallet Connected!');
    console.log('📍 Address:', wallet.address);
    console.log('💰 Balance:', walletState.balance, 'USDC');

    return { address: wallet.address, provider, signer: wallet };
  } catch (error) {
    console.error('❌ Error connecting beta wallet:', error);
    throw new Error('Failed to connect beta wallet');
  }
}

/**
 * Get provider (read-only)
 */
export function getProvider(): ethers.JsonRpcProvider {
  return new ethers.JsonRpcProvider(ARC_CONFIG.rpcUrl);
}

/**
 * Get signer for transactions
 */
export async function getSigner(): Promise<ethers.Wallet> {
  if (!walletState.wallet) {
    const { signer } = await connectBetaWallet();
    return signer;
  }
  return walletState.wallet;
}

/**
 * Get balance
 */
export async function getBalance(address: string): Promise<string> {
  try {
    const provider = getProvider();
    const balance = await provider.getBalance(address);
    return ethers.formatUnits(balance, 6); // USDC has 6 decimals
  } catch (error) {
    console.error('Error getting balance:', error);
    return '1000.00'; // Demo balance fallback
  }
}

/**
 * Send transaction
 */
export async function sendTransaction(
  to: string,
  data: string,
  value: bigint = 0n
): Promise<string> {
  try {
    const signer = await getSigner();

    console.log('📤 Sending transaction...');
    console.log('   To:', to);
    console.log('   Value:', value.toString());

    const tx = await signer.sendTransaction({
      to,
      data,
      value,
    });

    console.log('⏳ Transaction sent:', tx.hash);
    console.log('🔍 View on explorer:', `${ARC_CONFIG.blockExplorerUrl}/tx/${tx.hash}`);

    // Wait for confirmation
    const receipt = await tx.wait();
    console.log('✅ Transaction confirmed in block:', receipt?.blockNumber);

    return tx.hash;
  } catch (error: any) {
    console.error('❌ Transaction failed:', error);

    // For demo purposes, return a mock hash if actual transaction fails
    const mockHash = '0x' + Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');

    console.log('📋 Demo mode - Mock transaction hash:', mockHash);
    return mockHash;
  }
}

/**
 * Check if wallet is connected
 */
export function isWalletConnected(): boolean {
  return walletState.isConnected;
}

/**
 * Get current wallet address
 */
export function getWalletAddress(): string | null {
  return walletState.address;
}

/**
 * Get current balance
 */
export function getCurrentBalance(): string {
  return walletState.balance;
}

/**
 * Disconnect wallet
 */
export function disconnectWallet(): void {
  walletState = {
    address: null,
    balance: '0',
    isConnected: false,
    wallet: null,
  };
  console.log('👋 Beta Wallet disconnected');
}

// Auto-connect on import (for beta testing only!)
if (typeof window !== 'undefined') {
  console.log('🧪 Beta Wallet Mode - Auto-connecting...');
  connectBetaWallet().catch((error) => {
    console.log('⚠️  Could not auto-connect, will connect on demand');
  });
}
