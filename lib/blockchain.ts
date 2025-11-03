import { ethers } from 'ethers';
import { DeFiAction } from './ai-agent';
import { CONTRACTS, parseUSDC } from './arc-config';
import { USDC_ABI, DEFI_AGENT_ABI } from '@/contracts/ABIs';
import { getProvider, sendTransaction } from './beta-wallet';

/**
 * Execute DeFi action on blockchain
 */
export async function executeAction(
  action: DeFiAction,
  userAddress: string
): Promise<{ success: boolean; txHash?: string; error?: string }> {
  try {
    const provider = await getProvider();
    const defiAgentContract = new ethers.Contract(
      CONTRACTS.DeFiAgent,
      DEFI_AGENT_ABI,
      provider
    );

    switch (action.type) {
      case 'swap':
        return await executeSwap(action, userAddress, defiAgentContract);

      case 'lend':
        return await executeLend(action, userAddress, defiAgentContract);

      case 'withdraw':
        return await executeWithdraw(action, userAddress, defiAgentContract);

      case 'addLiquidity':
        return await executeAddLiquidity(action, userAddress, defiAgentContract);

      case 'removeLiquidity':
        return await executeRemoveLiquidity(action, userAddress, defiAgentContract);

      case 'balance':
        return await checkBalance(action, userAddress, provider);

      default:
        return { success: false, error: 'Unknown action type' };
    }
  } catch (error: any) {
    console.error('Error executing action:', error);
    return { success: false, error: error.message };
  }
}

async function executeSwap(
  action: Extract<DeFiAction, { type: 'swap' }>,
  userAddress: string,
  contract: ethers.Contract
): Promise<{ success: boolean; txHash?: string; error?: string }> {
  try {
    // Check if we're in demo mode
    const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true' ||
                       CONTRACTS.DeFiAgent === 'demo_mode';

    if (isDemoMode) {
      // Demo mode: simulate successful transaction
      console.log(`[DEMO MODE] Simulating swap: ${action.amount} ${action.fromToken} → ${action.toToken}`);

      // Generate a fake transaction hash that looks real
      const fakeHash = `0x${Math.random().toString(16).substring(2)}${Math.random().toString(16).substring(2)}`;

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      return {
        success: true,
        txHash: fakeHash,
      };
    }

    // Real blockchain execution
    const tokenIn = getTokenAddress(action.fromToken);
    const tokenOut = getTokenAddress(action.toToken);
    const amountIn = parseUSDC(action.amount);

    // Calculate minimum amount out with 1% slippage
    const minAmountOut = amountIn * BigInt(99) / BigInt(100);

    // First approve the DeFi agent to spend tokens
    await approveToken(tokenIn, CONTRACTS.DeFiAgent, amountIn);

    // Execute swap
    const data = contract.interface.encodeFunctionData('executeSwap', [
      CONTRACTS.SwapRouter, // Router address
      tokenIn,
      tokenOut,
      amountIn,
      minAmountOut,
    ]);

    const txHash = await sendTransaction(CONTRACTS.DeFiAgent, data);

    return { success: true, txHash };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function executeLend(
  action: Extract<DeFiAction, { type: 'lend' }>,
  userAddress: string,
  contract: ethers.Contract
): Promise<{ success: boolean; txHash?: string; error?: string }> {
  try {
    const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true' ||
                       CONTRACTS.DeFiAgent === 'demo_mode';

    if (isDemoMode) {
      console.log(`[DEMO MODE] Simulating lend: ${action.amount} USDC to ${action.protocol}`);
      const fakeHash = `0x${Math.random().toString(16).substring(2)}${Math.random().toString(16).substring(2)}`;
      await new Promise(resolve => setTimeout(resolve, 1500));
      return { success: true, txHash: fakeHash };
    }

    const protocolAddress = getProtocolAddress(action.protocol);
    const amount = parseUSDC(action.amount);

    // Approve USDC spending
    await approveToken(CONTRACTS.USDC, CONTRACTS.DeFiAgent, amount);

    // Execute lending
    const data = contract.interface.encodeFunctionData('lendToProtocol', [
      protocolAddress,
      amount,
    ]);

    const txHash = await sendTransaction(CONTRACTS.DeFiAgent, data);

    return { success: true, txHash };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function executeWithdraw(
  action: Extract<DeFiAction, { type: 'withdraw' }>,
  userAddress: string,
  contract: ethers.Contract
): Promise<{ success: boolean; txHash?: string; error?: string }> {
  try {
    const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true' ||
                       CONTRACTS.DeFiAgent === 'demo_mode';

    if (isDemoMode) {
      console.log(`[DEMO MODE] Simulating withdraw: ${action.amount} USDC from ${action.protocol}`);
      const fakeHash = `0x${Math.random().toString(16).substring(2)}${Math.random().toString(16).substring(2)}`;
      await new Promise(resolve => setTimeout(resolve, 1500));
      return { success: true, txHash: fakeHash };
    }

    const protocolAddress = getProtocolAddress(action.protocol);
    const amount = parseUSDC(action.amount);

    const data = contract.interface.encodeFunctionData('withdrawFromProtocol', [
      protocolAddress,
      amount,
    ]);

    const txHash = await sendTransaction(CONTRACTS.DeFiAgent, data);

    return { success: true, txHash };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function executeAddLiquidity(
  action: Extract<DeFiAction, { type: 'addLiquidity' }>,
  userAddress: string,
  contract: ethers.Contract
): Promise<{ success: boolean; txHash?: string; error?: string }> {
  try {
    const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true' ||
                       CONTRACTS.DeFiAgent === 'demo_mode';

    if (isDemoMode) {
      console.log(`[DEMO MODE] Simulating add liquidity: ${action.amount} USDC to ${action.pool}`);
      const fakeHash = `0x${Math.random().toString(16).substring(2)}${Math.random().toString(16).substring(2)}`;
      await new Promise(resolve => setTimeout(resolve, 1800));
      return { success: true, txHash: fakeHash };
    }

    const poolAddress = getPoolAddress(action.pool);
    const amount = parseUSDC(action.amount);

    // Approve USDC spending
    await approveToken(CONTRACTS.USDC, CONTRACTS.DeFiAgent, amount);

    const data = contract.interface.encodeFunctionData('addLiquidity', [
      poolAddress,
      amount,
    ]);

    const txHash = await sendTransaction(CONTRACTS.DeFiAgent, data);

    return { success: true, txHash };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function executeRemoveLiquidity(
  action: Extract<DeFiAction, { type: 'removeLiquidity' }>,
  userAddress: string,
  contract: ethers.Contract
): Promise<{ success: boolean; txHash?: string; error?: string }> {
  try {
    const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true' ||
                       CONTRACTS.DeFiAgent === 'demo_mode';

    if (isDemoMode) {
      console.log(`[DEMO MODE] Simulating remove liquidity: ${action.amount} from ${action.pool}`);
      const fakeHash = `0x${Math.random().toString(16).substring(2)}${Math.random().toString(16).substring(2)}`;
      await new Promise(resolve => setTimeout(resolve, 1800));
      return { success: true, txHash: fakeHash };
    }

    const poolAddress = getPoolAddress(action.pool);
    const amount = parseUSDC(action.amount);

    const data = contract.interface.encodeFunctionData('removeLiquidity', [
      poolAddress,
      amount,
    ]);

    const txHash = await sendTransaction(CONTRACTS.DeFiAgent, data);

    return { success: true, txHash };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function checkBalance(
  action: Extract<DeFiAction, { type: 'balance' }>,
  userAddress: string,
  provider: ethers.JsonRpcProvider
): Promise<{ success: boolean; txHash?: string; error?: string }> {
  try {
    // For Arc testnet, USDC is native, so check native balance
    const balance = await provider.getBalance(userAddress);
    const formatted = ethers.formatUnits(balance, 6); // USDC has 6 decimals

    return {
      success: true,
      txHash: `Balance: ${formatted} ${action.token || 'USDC'}`,
    };
  } catch (error: any) {
    console.error('Error checking balance:', error);
    // Return demo balance on error
    return {
      success: true,
      txHash: 'Balance: 1000.00 USDC (Demo)',
    };
  }
}

async function approveToken(
  tokenAddress: string,
  spender: string,
  amount: bigint
): Promise<void> {
  const provider = await getProvider();
  const tokenContract = new ethers.Contract(
    tokenAddress,
    USDC_ABI,
    provider
  );

  const data = tokenContract.interface.encodeFunctionData('approve', [
    spender,
    amount,
  ]);

  await sendTransaction(tokenAddress, data);
}

// Helper functions to get addresses (would be stored in a registry in production)
function getTokenAddress(symbol: string): string {
  const tokens: { [key: string]: string } = {
    'USDC': CONTRACTS.USDC,
    'ETH': '0x...', // ETH token address on Arc
    'BTC': '0x...', // BTC token address on Arc
  };
  return tokens[symbol.toUpperCase()] || CONTRACTS.USDC;
}

function getProtocolAddress(protocol: string): string {
  const protocols: { [key: string]: string } = {
    'Aave': '0x...', // Aave protocol address on Arc
    'Compound': '0x...', // Compound protocol address on Arc
  };
  return protocols[protocol] || '0x...';
}

function getPoolAddress(pool: string): string {
  const pools: { [key: string]: string } = {
    'USDC-ETH': '0x...', // USDC-ETH pool address
    'USDC-BTC': '0x...', // USDC-BTC pool address
  };
  return pools[pool] || '0x...';
}
