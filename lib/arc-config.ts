// Arc Testnet Configuration
// Official Circle Arc Testnet - Launched October 28, 2025
export const ARC_CONFIG = {
  chainId: 5042002, // Arc Testnet Chain ID
  chainIdHex: '0x4CE812', // Hex format
  rpcUrl: process.env.NEXT_PUBLIC_ARC_RPC_URL || 'https://5042002.rpc.thirdweb.com',
  chainName: 'Arc Testnet',
  nativeCurrency: {
    name: 'USDC',
    symbol: 'USDC',
    decimals: 6, // USDC has 6 decimals
  },
  blockExplorerUrl: 'https://testnet.arcscan.app',
  faucetUrl: 'https://faucet.circle.com',
};

// Contract addresses
export const CONTRACTS = {
  USDC: process.env.NEXT_PUBLIC_USDC_ADDRESS || '0x0000000000000000000000000000000000000000', // USDC is native on Arc
  DeFiAgent: process.env.NEXT_PUBLIC_DEFI_AGENT_CONTRACT || '0x0000000000000000000000000000000000000000',
  SwapRouter: process.env.NEXT_PUBLIC_SWAP_ROUTER_CONTRACT || '0x0000000000000000000000000000000000000000',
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
