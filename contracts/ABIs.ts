// ABIs for interacting with contracts

export const USDC_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function decimals() view returns (uint8)",
];

export const DEFI_AGENT_ABI = [
  "function executeSwap(address router, address tokenIn, address tokenOut, uint256 amountIn, uint256 minAmountOut) returns (uint256)",
  "function lendToProtocol(address protocol, uint256 amount)",
  "function withdrawFromProtocol(address protocol, uint256 amount)",
  "function addLiquidity(address pool, uint256 amount)",
  "function removeLiquidity(address pool, uint256 lpTokenAmount)",
  "event SwapExecuted(address indexed user, address tokenIn, address tokenOut, uint256 amountIn, uint256 amountOut)",
  "event LendingExecuted(address indexed user, address protocol, uint256 amount)",
  "event WithdrawalExecuted(address indexed user, address protocol, uint256 amount)",
];

export const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
];
