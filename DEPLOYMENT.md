# Deployment Guide

This guide will walk you through deploying the DeFi Voice Agent to Arc testnet and getting it ready for the hackathon submission.

## Pre-Deployment Checklist

- [ ] OpenAI API key obtained
- [ ] Circle Wallet developer account created
- [ ] Arc testnet RPC access configured
- [ ] Wallet with Arc testnet USDC for deployment

## Step 1: Set Up Circle Wallets

### 1.1 Create Circle Account

1. Visit [Circle Developer Console](https://console.circle.com)
2. Sign up for a developer account
3. Create a new application
4. Note your App ID

### 1.2 Configure Circle Wallet SDK

1. In Circle Console, go to Wallets settings
2. Enable Programmable Wallets
3. Generate API keys
4. Add your application domain to whitelist

## Step 2: Configure Arc Testnet

### 2.1 Get Arc Network Details

1. Visit [Arc Documentation](https://docs.arc.io)
2. Find testnet RPC URL and Chain ID
3. Note the USDC contract address on Arc testnet

### 2.2 Get Testnet USDC

1. Visit [Arc USDC Faucet](https://faucet.circle.com/arc-testnet)
2. Enter your wallet address
3. Request testnet USDC
4. Wait for confirmation

## Step 3: Deploy Smart Contracts

### 3.1 Install Hardhat

```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npx hardhat init
```

### 3.2 Configure Hardhat

Create `hardhat.config.ts`:

```typescript
import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: "0.8.20",
  networks: {
    arcTestnet: {
      url: process.env.NEXT_PUBLIC_ARC_RPC_URL || "",
      accounts: [process.env.PRIVATE_KEY || ""],
      chainId: parseInt(process.env.NEXT_PUBLIC_ARC_CHAIN_ID || "0"),
    },
  },
};

export default config;
```

### 3.3 Install OpenZeppelin Contracts

```bash
npm install @openzeppelin/contracts
```

### 3.4 Deploy Contract

Create `scripts/deploy.ts`:

```typescript
import { ethers } from "hardhat";

async function main() {
  const usdcAddress = process.env.NEXT_PUBLIC_USDC_ADDRESS;

  console.log("Deploying DeFiAgent contract...");

  const DeFiAgent = await ethers.getContractFactory("DeFiAgent");
  const defiAgent = await DeFiAgent.deploy(usdcAddress);

  await defiAgent.waitForDeployment();

  const address = await defiAgent.getAddress();
  console.log("DeFiAgent deployed to:", address);

  // Authorize example router (replace with actual DEX router on Arc)
  console.log("Configuring authorized routers...");
  // await defiAgent.authorizeRouter("0x...");

  console.log("Deployment complete!");
  console.log("Update your .env.local with:");
  console.log(`NEXT_PUBLIC_DEFI_AGENT_CONTRACT=${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

Deploy:

```bash
npx hardhat run scripts/deploy.ts --network arcTestnet
```

### 3.5 Verify Contract (Optional)

```bash
npx hardhat verify --network arcTestnet DEPLOYED_CONTRACT_ADDRESS USDC_ADDRESS
```

## Step 4: Configure Environment Variables

Update `.env.local` with deployed contract addresses:

```env
# Arc Testnet Configuration
NEXT_PUBLIC_ARC_RPC_URL=https://rpc.arc.testnet.chain
NEXT_PUBLIC_ARC_CHAIN_ID=123456  # Replace with actual chain ID
NEXT_PUBLIC_USDC_ADDRESS=0x...   # USDC on Arc testnet

# Circle Wallet Configuration
NEXT_PUBLIC_CIRCLE_APP_ID=your_circle_app_id_here
CIRCLE_API_KEY=your_circle_api_key_here

# OpenAI Configuration
OPENAI_API_KEY=sk-...

# Deployed Contract Addresses
NEXT_PUBLIC_DEFI_AGENT_CONTRACT=0x...  # From deployment
NEXT_PUBLIC_SWAP_ROUTER_CONTRACT=0x... # DEX router on Arc
```

## Step 5: Local Testing

### 5.1 Run Development Server

```bash
npm run dev
```

### 5.2 Test Wallet Connection

1. Open http://localhost:3000
2. Click "Connect Wallet"
3. Complete Circle Wallet authentication
4. Verify your USDC balance displays

### 5.3 Test AI Parsing

1. Type: "Check my USDC balance"
2. Verify AI correctly parses the command
3. Check balance displays correctly

### 5.4 Test Transaction

1. Ensure you have testnet USDC
2. Type: "Swap 10 USDC for ETH"
3. Verify transaction is parsed correctly
4. Confirm transaction executes (or fails gracefully)

## Step 6: Production Build

### 6.1 Build Application

```bash
npm run build
```

Fix any build errors before proceeding.

### 6.2 Test Production Build

```bash
npm run start
```

Visit http://localhost:3000 and verify all features work.

## Step 7: Deploy to Vercel

### 7.1 Install Vercel CLI

```bash
npm install -g vercel
```

### 7.2 Deploy

```bash
vercel
```

Follow the prompts:
- Link to existing project or create new
- Set build command: `npm run build`
- Set output directory: `.next`

### 7.3 Configure Environment Variables

In Vercel Dashboard:
1. Go to Project Settings → Environment Variables
2. Add all variables from `.env.local`
3. Redeploy to apply changes

## Step 8: Configure DeFi Protocol Integrations

### 8.1 Find DEX on Arc

1. Research DEXs deployed on Arc testnet
2. Get router contract address
3. Update `lib/blockchain.ts` with correct address

### 8.2 Authorize Router in Contract

```bash
# Use Hardhat console or script
npx hardhat console --network arcTestnet

> const DeFiAgent = await ethers.getContractFactory("DeFiAgent");
> const agent = await DeFiAgent.attach("YOUR_DEPLOYED_ADDRESS");
> await agent.authorizeRouter("DEX_ROUTER_ADDRESS");
```

### 8.3 Configure Lending Protocols

If Aave or Compound is on Arc testnet:
1. Get protocol contract addresses
2. Authorize in DeFiAgent contract
3. Update `lib/blockchain.ts` with addresses

## Step 9: Final Testing

### 9.1 End-to-End Test

1. Connect fresh wallet
2. Get testnet USDC from faucet
3. Execute each operation:
   - Check balance
   - Attempt swap (even if it fails, verify parsing works)
   - Test lending (if protocol available)

### 9.2 Error Handling

Verify graceful error handling for:
- Insufficient balance
- Low AI confidence
- Failed transactions
- Network errors

## Step 10: Prepare Submission

### 10.1 Create Demo Video

Record a 2-3 minute video showing:
1. Wallet connection
2. Natural language commands
3. AI parsing the commands
4. Transaction execution
5. Success confirmation

### 10.2 Update README

- Add deployed contract addresses
- Add live demo link
- Add demo video link
- Update screenshots

### 10.3 Code Cleanup

```bash
# Remove console.logs
# Format code
npm run lint

# Ensure clean build
npm run build
```

## Troubleshooting

### Contract Deployment Fails

**Error: Insufficient funds**
- Get more testnet USDC from faucet
- Check wallet has USDC for gas

**Error: Invalid contract**
- Verify OpenZeppelin contracts installed
- Check Solidity version matches

### Wallet Connection Issues

**Circle SDK not initializing**
- Verify App ID is correct
- Check domain is whitelisted in Circle Console
- Clear browser cache and cookies

### Transaction Failures

**Error: Execution reverted**
- Check contract addresses are correct
- Verify router/protocol is authorized
- Ensure user has approved token spending

### AI Parsing Issues

**Low confidence scores**
- Verify OpenAI API key is valid
- Check API quota/limits
- Test with clearer command phrasing

## Production Deployment Checklist

- [ ] All environment variables configured
- [ ] Smart contracts deployed and verified
- [ ] Routers/protocols authorized
- [ ] Application builds without errors
- [ ] Wallet connection works
- [ ] AI parsing works
- [ ] Transactions execute (or fail gracefully)
- [ ] Demo video recorded
- [ ] README updated with deployment info
- [ ] Code cleaned and formatted

## Support

If you encounter issues:
1. Check Arc Discord/Community
2. Review Circle documentation
3. Check OpenAI API status
4. Review transaction on Arc block explorer

## Next Steps After Deployment

1. Monitor application performance
2. Gather user feedback
3. Fix bugs and issues
4. Prepare for hackathon presentation
5. Plan future enhancements

---

Good luck with your deployment! 🚀
