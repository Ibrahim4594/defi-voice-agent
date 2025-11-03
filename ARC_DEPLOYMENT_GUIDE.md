# 🚀 Arc Testnet Deployment Guide

## ✨ Your Project is Ready for Arc Testnet!

This guide will help you deploy your DeFi Voice Agent to Circle's Arc Testnet with live blockchain transactions.

---

## 📋 Prerequisites

### 1. Install MetaMask
- Download: https://metamask.io/download/
- Create a wallet and save your seed phrase securely

### 2. Get Testnet USDC
- Visit: https://faucet.circle.com
- Select "Arc Testnet" from the dropdown
- Paste your MetaMask address
- Request testnet USDC (free!)
- You'll receive USDC which also serves as gas on Arc

---

## 🔧 Step 1: Setup Environment

### Create `.env.local` file:

```bash
# Copy the example file
cp .env.example .env.local
```

### Add your configuration:

```env
# ============================================
# REQUIRED: Google Gemini Configuration
# ============================================
GEMINI_API_KEY=your-actual-gemini-api-key

# ============================================
# Arc Testnet Configuration (Already Set!)
# ============================================
NEXT_PUBLIC_ARC_RPC_URL=https://5042002.rpc.thirdweb.com
NEXT_PUBLIC_ARC_CHAIN_ID=5042002
NEXT_PUBLIC_USDC_ADDRESS=native

# ============================================
# Your Deployer Private Key (For Contract Deployment)
# ============================================
DEPLOYER_PRIVATE_KEY=your-metamask-private-key-here
```

### ⚠️ How to Get Your Private Key (For Deployment Only):
1. Open MetaMask
2. Click the 3 dots menu → Account details
3. Click "Export Private Key"
4. Enter your password
5. Copy the private key
6. **NEVER share this or commit it to GitHub!**

---

## 🚀 Step 2: Deploy Smart Contract

### Install dependencies (if not already):
```bash
npm install
```

### Deploy to Arc Testnet:
```bash
npx hardhat run scripts/deploy.js --network arcTestnet
```

### Expected output:
```
🚀 Deploying DeFi Voice Agent to Arc Testnet...

📝 Deploying contracts with account: 0xYourAddress...
💰 Account balance: 10.0 USDC

⏳ Deploying DeFiAgent contract...
✅ DeFiAgent deployed to: 0xContractAddress123...

📋 Contract addresses:
┌─────────────────────────────────────────────────┐
│ DeFiAgent: 0xContractAddress123...
│ USDC:      native (Arc gas token)
└─────────────────────────────────────────────────┘

🔍 View on Explorer:
   https://testnet.arcscan.app/address/0xContractAddress123...

📝 Update your .env.local file with:
NEXT_PUBLIC_DEFI_AGENT_CONTRACT=0xContractAddress123...

✨ Deployment complete!
```

### Update `.env.local` with your contract address:
```env
NEXT_PUBLIC_DEFI_AGENT_CONTRACT=0xYourDeployedContractAddress
```

---

## 🎮 Step 3: Run the Application

### Start the development server:
```bash
npm run dev
```

### Open in browser:
```
http://localhost:3000
```

---

## 💰 Step 4: Connect Wallet & Test

### Connect MetaMask:
1. Click "Connect Wallet" button
2. Approve the connection in MetaMask
3. MetaMask will prompt to add Arc Testnet (approve it)
4. Your wallet will switch to Arc Testnet automatically

### Your wallet should show:
- Network: Arc Testnet
- Balance: Your testnet USDC (also used for gas)

---

## ✅ Step 5: Test Live Transactions

### Try these commands:

1. **Check Balance:**
   ```
   "What's my USDC balance?"
   ```
   - Should show your actual Arc testnet balance

2. **Swap (Demo Mode):**
   ```
   "Swap 10 USDC for ETH"
   ```
   - AI will parse the command
   - Show risk assessment
   - Execute transaction on Arc testnet
   - Returns real transaction hash

3. **View Transaction:**
   - Click the transaction hash
   - Opens Arc Explorer
   - See your transaction on-chain!

---

## 🎯 Features Now Working

### ✅ Live Blockchain Features:
- ✅ Real MetaMask wallet connection
- ✅ Arc Testnet network integration
- ✅ Live USDC balance checking
- ✅ Real transaction execution
- ✅ On-chain transaction confirmation
- ✅ Block explorer integration

### ✅ AI Features:
- ✅ Natural language command parsing
- ✅ Risk assessment
- ✅ Transaction simulation
- ✅ Market analysis
- ✅ Portfolio insights

---

## 🔍 Verify Everything Works

### 1. Check Contract on Explorer:
```
https://testnet.arcscan.app/address/YOUR_CONTRACT_ADDRESS
```

### 2. View Your Transactions:
```
https://testnet.arcscan.app/address/YOUR_WALLET_ADDRESS
```

### 3. Test Transaction Flow:
- Connect wallet ✅
- Check balance ✅
- Execute command ✅
- Confirm in MetaMask ✅
- Get transaction hash ✅
- View on explorer ✅

---

## 📊 Network Information

### Arc Testnet Details:
- **Chain ID:** 5042002 (0x4CE812)
- **RPC URL:** https://5042002.rpc.thirdweb.com
- **Native Token:** USDC (6 decimals)
- **Explorer:** https://testnet.arcscan.app
- **Faucet:** https://faucet.circle.com

### Why Arc is Special:
- ✨ USDC as native gas token
- ✨ Dollar-denominated fees (predictable costs)
- ✨ Sub-second settlement
- ✨ EVM-compatible
- ✨ Built by Circle (USDC issuer)

---

## 🐛 Troubleshooting

### "No USDC balance" error:
```bash
# Solution: Get testnet USDC
1. Go to https://faucet.circle.com
2. Select "Arc Testnet"
3. Paste your address
4. Click "Get USDC"
5. Wait 30 seconds
```

### "Wrong network" error:
```bash
# Solution: MetaMask will auto-prompt to switch/add Arc
# Click "Approve" when prompted
```

### "Transaction failed" error:
```bash
# Check:
1. You have USDC balance for gas
2. You're on Arc Testnet network
3. Contract is deployed
4. Contract address is in .env.local
```

### Build errors:
```bash
# Clear and reinstall:
rm -rf node_modules package-lock.json
npm install
npm run dev
```

---

## 🎉 Success Checklist

- [ ] ✅ Got testnet USDC from faucet
- [ ] ✅ Deployed smart contract to Arc
- [ ] ✅ Updated .env.local with contract address
- [ ] ✅ Connected MetaMask to Arc Testnet
- [ ] ✅ App showing real USDC balance
- [ ] ✅ Executed test transaction
- [ ] ✅ Viewed transaction on explorer

**All checked? Congratulations! Your DeFi Voice Agent is LIVE on Arc!** 🚀

---

## 📚 Additional Resources

- **Arc Documentation:** https://docs.arc.network
- **Arc Explorer:** https://testnet.arcscan.app
- **USDC Faucet:** https://faucet.circle.com
- **Circle Developers:** https://developers.circle.com
- **Hardhat Docs:** https://hardhat.org/docs

---

## 🏆 For Hackathon Submission

### Your Live Demo Includes:
✅ Real smart contract on Arc Testnet
✅ Live blockchain transactions
✅ MetaMask wallet integration
✅ On-chain transaction verification
✅ AI-powered natural language interface
✅ Real-time market data
✅ Professional UI/UX

### Submission Checklist:
- [ ] Contract deployed to Arc Testnet
- [ ] Contract address on block explorer
- [ ] Demo video showing live transactions
- [ ] README with setup instructions
- [ ] Working live demo
- [ ] GitHub repository

**You're ready to win!** 🏆✨
