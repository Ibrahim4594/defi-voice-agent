# DeFi Voice Agent - Usage Examples

This document provides detailed examples of how to use the DeFi Voice Agent with various natural language commands.

## Basic Commands

### Check Balance

```
"Check my USDC balance"
"What's my balance?"
"How much USDC do I have?"
"Show me my USDC"
```

**Expected AI Response:**
```json
{
  "action": {
    "type": "balance",
    "token": "USDC"
  },
  "explanation": "I'll check your USDC balance for you.",
  "confidence": 0.95
}
```

## Swap Operations

### Basic Swap

```
"Swap 100 USDC for ETH"
"Exchange 100 USDC to ETH"
"Trade 100 USDC for ETH"
"Convert 100 USDC into ETH"
```

**Expected AI Response:**
```json
{
  "action": {
    "type": "swap",
    "fromToken": "USDC",
    "toToken": "ETH",
    "amount": 100
  },
  "explanation": "I'll swap 100 USDC for ETH at the current market rate.",
  "confidence": 0.95
}
```

### Swap with Different Amounts

```
"Swap 50.5 USDC for BTC"
"Exchange 1000 USDC to ETH"
"Trade 25 USDC for MATIC"
```

### Natural Language Variations

```
"I want to swap 100 USDC for ETH"
"Can you exchange 100 USDC to ETH?"
"Please convert 100 USDC into ETH"
"Buy ETH with 100 USDC"
"Sell 100 USDC for ETH"
```

## Lending Operations

### Basic Lending

```
"Lend 500 USDC to Aave"
"Deposit 500 USDC into Aave"
"Supply 500 USDC to Aave"
```

**Expected AI Response:**
```json
{
  "action": {
    "type": "lend",
    "protocol": "Aave",
    "amount": 500
  },
  "explanation": "I'll lend 500 USDC to Aave for you to earn yield.",
  "confidence": 0.90
}
```

### Lending with Best Yield

```
"Lend 1000 USDC to the best yield protocol"
"Deposit 1000 USDC where I can get the highest APY"
"Supply 1000 USDC to the best lending protocol"
```

**Expected AI Response:**
```json
{
  "action": {
    "type": "lend",
    "protocol": "Aave",
    "amount": 1000
  },
  "explanation": "I'll lend 1000 USDC to Aave, which currently offers the best yield.",
  "confidence": 0.85
}
```

## Withdrawal Operations

### Basic Withdrawal

```
"Withdraw 200 USDC from Aave"
"Remove 200 USDC from Aave"
"Take out 200 USDC from Aave"
```

**Expected AI Response:**
```json
{
  "action": {
    "type": "withdraw",
    "protocol": "Aave",
    "amount": 200
  },
  "explanation": "I'll withdraw 200 USDC from Aave for you.",
  "confidence": 0.95
}
```

### Withdraw All

```
"Withdraw all my USDC from Aave"
"Remove everything from Compound"
"Take out all funds from Aave"
```

## Liquidity Operations

### Add Liquidity

```
"Add 1000 USDC to USDC-ETH pool"
"Provide 1000 USDC liquidity to USDC-ETH"
"Deposit 1000 USDC into USDC-ETH liquidity pool"
```

**Expected AI Response:**
```json
{
  "action": {
    "type": "addLiquidity",
    "pool": "USDC-ETH",
    "amount": 1000
  },
  "explanation": "I'll add 1000 USDC to the USDC-ETH liquidity pool.",
  "confidence": 0.90
}
```

### Remove Liquidity

```
"Remove liquidity from USDC-ETH pool"
"Withdraw from USDC-ETH liquidity pool"
"Take out my liquidity from USDC-ETH"
```

**Expected AI Response:**
```json
{
  "action": {
    "type": "removeLiquidity",
    "pool": "USDC-ETH",
    "amount": 0
  },
  "explanation": "I'll remove your liquidity from the USDC-ETH pool.",
  "confidence": 0.85
}
```

## Complex Scenarios

### Multi-Step Operations (Current Limitation)

The current version processes one command at a time. For complex multi-step operations, execute them sequentially:

1. "Withdraw 500 USDC from Aave"
2. Wait for confirmation
3. "Swap 500 USDC for ETH"
4. Wait for confirmation
5. "Add ETH to USDC-ETH pool"

### Conditional Operations

```
"Lend 1000 USDC to Aave if the APY is above 5%"
```

**Current Behavior:** The AI will parse this as a basic lending operation and ignore the condition. Conditional logic is a future enhancement.

## Error Handling Examples

### Insufficient Balance

Command: "Swap 10000 USDC for ETH" (when you only have 100 USDC)

**Expected Response:**
- AI parses correctly
- Transaction fails with error: "Insufficient balance"
- User receives clear error message

### Ambiguous Command

Command: "Do something with my USDC"

**Expected AI Response:**
```json
{
  "action": {
    "type": "unknown",
    "message": "Command too vague"
  },
  "explanation": "I'm not sure what you want to do. Can you be more specific?",
  "confidence": 0.20
}
```

### Unsupported Token

Command: "Swap 100 USDC for DOGE"

**Expected Behavior:**
- AI parses the command
- Transaction may fail if DOGE not supported
- Clear error message shown

## Best Practices

### 1. Be Specific

**Good:**
```
"Swap 100 USDC for ETH"
"Lend 500 USDC to Aave"
```

**Bad:**
```
"Do a swap"
"Lend some money"
```

### 2. Include Amounts

**Good:**
```
"Swap 100 USDC for ETH"
```

**Bad:**
```
"Swap USDC for ETH"
```

### 3. Specify Protocols When Lending

**Good:**
```
"Lend 500 USDC to Aave"
```

**Acceptable:**
```
"Lend 500 USDC to the best protocol"
```

**Bad:**
```
"Lend 500 USDC"
```

### 4. Use Natural Language

The AI understands various phrasings:

```
"Swap 100 USDC for ETH" ✓
"Exchange 100 USDC to ETH" ✓
"Convert 100 USDC into ETH" ✓
"Trade 100 USDC for ETH" ✓
"Buy ETH with 100 USDC" ✓
```

## Command Templates

### Swaps
```
"Swap [amount] [token1] for [token2]"
"Exchange [amount] [token1] to [token2]"
"Convert [amount] [token1] into [token2]"
```

### Lending
```
"Lend [amount] USDC to [protocol]"
"Deposit [amount] USDC into [protocol]"
"Supply [amount] USDC to [protocol]"
```

### Withdrawals
```
"Withdraw [amount] USDC from [protocol]"
"Remove [amount] USDC from [protocol]"
"Take out [amount] USDC from [protocol]"
```

### Liquidity
```
"Add [amount] USDC to [pool] pool"
"Remove liquidity from [pool] pool"
"Provide [amount] USDC liquidity to [pool]"
```

### Balance Checks
```
"Check my [token] balance"
"What's my balance?"
"How much [token] do I have?"
```

## Quick Actions (Preset Buttons)

The interface provides quick action buttons for common operations:

1. **Check Balance** → "Check my USDC balance"
2. **Swap Example** → "Swap 100 USDC for ETH"
3. **Lend Example** → "Lend 500 USDC to the best protocol"

Click these to auto-fill and execute common commands.

## Advanced Tips

### 1. Testing Commands

Start with balance checks to verify wallet connection:
```
"Check my USDC balance"
```

### 2. Small Amounts First

Test with small amounts before large transactions:
```
"Swap 10 USDC for ETH"  // Test
"Swap 1000 USDC for ETH"  // After confirming it works
```

### 3. Monitor Confidence Scores

The AI shows confidence scores. Low confidence (<70%) means:
- Command might be ambiguous
- AI is unsure about intent
- Transaction won't execute automatically

Rephrase for higher confidence.

### 4. Check Transaction Hashes

After successful transactions, you'll receive a transaction hash. You can:
- Copy it for records
- View on Arc block explorer
- Share for verification

## Troubleshooting Commands

### If AI Doesn't Understand

1. Simplify the command
2. Use template format
3. Try quick action buttons
4. Check examples above

### If Transaction Fails

1. Check your balance
2. Verify wallet is connected
3. Ensure sufficient USDC for gas
4. Try again with smaller amount

## Future Command Support (Roadmap)

These commands are planned for future versions:

- Voice commands
- Scheduled operations: "Lend 100 USDC every Monday"
- Conditional logic: "Swap if ETH price is below $2000"
- Portfolio management: "Show my positions"
- Risk assessment: "Is this swap safe?"

---

**Happy trading! 🚀**
