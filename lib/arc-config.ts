// Arc Testnet Configuration
export const ARC_CONFIG = {
  chainId: process.env.NEXT_PUBLIC_ARC_CHAIN_ID || '0x...', // Replace with actual Arc testnet chain ID
  rpcUrl: process.env.NEXT_PUBLIC_ARC_RPC_URL || 'https://rpc.arc.testnet.chain',
  chainName: 'Arc Testnet',
  nativeCurrency: {
    name: 'USDC',
    symbol: 'USDC',
    decimals: 6,
  },
  blockExplorerUrl: 'https://explorer.arc.testnet.chain',
};

// Contract addresses
export const CONTRACTS = {
  USDC: process.env.NEXT_PUBLIC_USDC_ADDRESS || '0x...',
  DeFiAgent: process.env.NEXT_PUBLIC_DEFI_AGENT_CONTRACT || '0x...',
  SwapRouter: process.env.NEXT_PUBLIC_SWAP_ROUTER_CONTRACT || '0x...',
};

// USDC has 6 decimals
export const USDC_DECIMALS = 6;

// Helper function to format USDC amounts
export function formatUSDC(amount: bigint): string {
  return (Number(amount) / 10 ** USDC_DECIMALS).toFixed(2);
}

// Helper function to parse USDC amounts
export function parseUSDC(amount: string | number): bigint {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return BigInt(Math.floor(numAmount * 10 ** USDC_DECIMALS));
}
