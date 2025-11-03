// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title DeFiAgent
 * @dev Smart contract for AI-powered DeFi operations on Arc
 * Enables automated swaps, lending, and liquidity management with USDC
 */
contract DeFiAgent is Ownable, ReentrancyGuard {
    IERC20 public usdc;

    // Events
    event SwapExecuted(
        address indexed user,
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        uint256 amountOut
    );

    event LendingExecuted(
        address indexed user,
        address protocol,
        uint256 amount
    );

    event WithdrawalExecuted(
        address indexed user,
        address protocol,
        uint256 amount
    );

    event LiquidityAdded(
        address indexed user,
        address pool,
        uint256 amount
    );

    event LiquidityRemoved(
        address indexed user,
        address pool,
        uint256 amount
    );

    // Authorized routers and protocols
    mapping(address => bool) public authorizedRouters;
    mapping(address => bool) public authorizedProtocols;

    constructor(address _usdc) {
        usdc = IERC20(_usdc);
    }

    /**
     * @dev Execute a token swap
     * @param router The DEX router address
     * @param tokenIn Input token address
     * @param tokenOut Output token address
     * @param amountIn Amount of input tokens
     * @param minAmountOut Minimum amount of output tokens
     */
    function executeSwap(
        address router,
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        uint256 minAmountOut
    ) external nonReentrant returns (uint256) {
        require(authorizedRouters[router], "Router not authorized");
        require(amountIn > 0, "Invalid amount");

        // Transfer tokens from user
        IERC20(tokenIn).transferFrom(msg.sender, address(this), amountIn);

        // Approve router to spend tokens
        IERC20(tokenIn).approve(router, amountIn);

        // Execute swap through router (simplified - actual implementation depends on DEX)
        uint256 balanceBefore = IERC20(tokenOut).balanceOf(address(this));

        // Call router swap function here
        // (Implementation depends on specific DEX on Arc)

        uint256 balanceAfter = IERC20(tokenOut).balanceOf(address(this));
        uint256 amountOut = balanceAfter - balanceBefore;

        require(amountOut >= minAmountOut, "Slippage too high");

        // Transfer output tokens to user
        IERC20(tokenOut).transfer(msg.sender, amountOut);

        emit SwapExecuted(msg.sender, tokenIn, tokenOut, amountIn, amountOut);

        return amountOut;
    }

    /**
     * @dev Lend USDC to a protocol
     * @param protocol The lending protocol address
     * @param amount Amount to lend
     */
    function lendToProtocol(
        address protocol,
        uint256 amount
    ) external nonReentrant {
        require(authorizedProtocols[protocol], "Protocol not authorized");
        require(amount > 0, "Invalid amount");

        // Transfer USDC from user
        usdc.transferFrom(msg.sender, address(this), amount);

        // Approve protocol to spend USDC
        usdc.approve(protocol, amount);

        // Call protocol's supply/deposit function
        // (Implementation depends on specific lending protocol on Arc)

        emit LendingExecuted(msg.sender, protocol, amount);
    }

    /**
     * @dev Withdraw from lending protocol
     * @param protocol The lending protocol address
     * @param amount Amount to withdraw
     */
    function withdrawFromProtocol(
        address protocol,
        uint256 amount
    ) external nonReentrant {
        require(authorizedProtocols[protocol], "Protocol not authorized");
        require(amount > 0, "Invalid amount");

        // Call protocol's withdraw function
        // (Implementation depends on specific lending protocol on Arc)

        emit WithdrawalExecuted(msg.sender, protocol, amount);
    }

    /**
     * @dev Add liquidity to a pool
     * @param pool Liquidity pool address
     * @param amount Amount of USDC to add
     */
    function addLiquidity(
        address pool,
        uint256 amount
    ) external nonReentrant {
        require(amount > 0, "Invalid amount");

        // Transfer USDC from user
        usdc.transferFrom(msg.sender, address(this), amount);

        // Approve pool to spend USDC
        usdc.approve(pool, amount);

        // Add liquidity to pool
        // (Implementation depends on specific AMM on Arc)

        emit LiquidityAdded(msg.sender, pool, amount);
    }

    /**
     * @dev Remove liquidity from a pool
     * @param pool Liquidity pool address
     * @param lpTokenAmount Amount of LP tokens to burn
     */
    function removeLiquidity(
        address pool,
        uint256 lpTokenAmount
    ) external nonReentrant {
        require(lpTokenAmount > 0, "Invalid amount");

        // Remove liquidity from pool
        // (Implementation depends on specific AMM on Arc)

        emit LiquidityRemoved(msg.sender, pool, lpTokenAmount);
    }

    // Admin functions
    function authorizeRouter(address router) external onlyOwner {
        authorizedRouters[router] = true;
    }

    function revokeRouter(address router) external onlyOwner {
        authorizedRouters[router] = false;
    }

    function authorizeProtocol(address protocol) external onlyOwner {
        authorizedProtocols[protocol] = true;
    }

    function revokeProtocol(address protocol) external onlyOwner {
        authorizedProtocols[protocol] = false;
    }

    // Emergency function to recover stuck tokens
    function emergencyWithdraw(address token, uint256 amount) external onlyOwner {
        IERC20(token).transfer(owner(), amount);
    }
}
