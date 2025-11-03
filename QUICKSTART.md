# Quick Start Guide

Get DeFi Voice Agent up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))
- Circle developer account ([Sign up here](https://console.circle.com))

## Step 1: Install Dependencies (2 minutes)

```bash
cd defi-voice-agent
npm install
```

## Step 2: Configure Environment (2 minutes)

Create `.env.local` file in the project root:

```env
# OpenAI Configuration (REQUIRED for AI parsing)
OPENAI_API_KEY=sk-your-openai-api-key-here

# Circle Wallet Configuration (REQUIRED for wallet)
NEXT_PUBLIC_CIRCLE_APP_ID=your-circle-app-id
CIRCLE_API_KEY=your-circle-api-key

# Arc Testnet Configuration (These are examples - update with real values)
NEXT_PUBLIC_ARC_RPC_URL=https://rpc.arc.testnet.chain
NEXT_PUBLIC_ARC_CHAIN_ID=123456
NEXT_PUBLIC_USDC_ADDRESS=0x...

# Contract Addresses (Leave empty for now, deploy later)
NEXT_PUBLIC_DEFI_AGENT_CONTRACT=0x...
NEXT_PUBLIC_SWAP_ROUTER_CONTRACT=0x...
```

### Getting API Keys

**OpenAI:**
1. Go to https://platform.openai.com/api-keys
2. Click "Create new secret key"
3. Copy and paste into `OPENAI_API_KEY`

**Circle:**
1. Go to https://console.circle.com
2. Create an application
3. Get App ID from dashboard
4. Generate API key
5. Paste values into Circle fields

**Arc Testnet:**
- Check Arc documentation for current testnet RPC URL and Chain ID
- USDC address will be provided in Arc testnet docs

## Step 3: Run Development Server (1 minute)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Step 4: Test the Application

### Test AI Parsing (No wallet needed)

1. Type in the chat: "Check my USDC balance"
2. See the AI parse your command
3. Try other commands like "Swap 100 USDC for ETH"

The AI will parse commands even without a connected wallet. This lets you test the natural language processing immediately!

### Test with Wallet (Optional)

To test actual blockchain transactions, you'll need to:

1. Deploy the smart contract to Arc testnet (see DEPLOYMENT.md)
2. Get testnet USDC from faucet
3. Connect Circle Wallet in the app
4. Execute transactions

## Development Workflow

### Testing AI Commands Only

If you just want to test the AI parsing without blockchain:

```bash
# Just need OpenAI key
OPENAI_API_KEY=sk-your-key npm run dev
```

### Testing Full Stack

For complete functionality:

1. Set up all environment variables
2. Deploy smart contracts
3. Get testnet USDC
4. Run the app

## Common Issues

### "OpenAI API key not found"

**Solution:** Make sure `OPENAI_API_KEY` is set in `.env.local`

### "Circle SDK not initialized"

**Solution:**
- Check `NEXT_PUBLIC_CIRCLE_APP_ID` is set
- Verify your domain is whitelisted in Circle Console

### "Cannot connect to Arc"

**Solution:**
- Verify `NEXT_PUBLIC_ARC_RPC_URL` is correct
- Check Arc testnet is online
- Confirm chain ID is correct

## Next Steps

Once the basic app is running:

1. **Read the full README.md** for detailed information
2. **Check EXAMPLES.md** for command examples
3. **Follow DEPLOYMENT.md** to deploy contracts
4. **Customize** the AI prompts and UI to your needs

## File Overview

Quick reference for what each file does:

```
├── app/page.tsx              # Main application UI
├── components/
│   ├── ChatInterface.tsx     # Chat component (modify for custom UI)
│   └── WalletConnect.tsx     # Wallet component
├── lib/
│   ├── ai-agent.ts           # AI parsing logic (customize prompts here)
│   ├── blockchain.ts         # Transaction execution
│   └── wallet.ts             # Wallet integration
├── contracts/
│   └── DeFiAgent.sol         # Smart contract to deploy
└── .env.local                # Your configuration (create this)
```

## Customization Ideas

### Change AI Behavior

Edit `lib/ai-agent.ts` to modify:
- Supported commands
- Response format
- Confidence thresholds

### Modify UI

Edit `components/ChatInterface.tsx` to change:
- Chat appearance
- Quick action buttons
- Message formatting

### Add New DeFi Operations

1. Update `ai-agent.ts` with new action type
2. Add handler in `blockchain.ts`
3. Update smart contract if needed

## Tips for Hackathon Demo

1. **Test locally first** - Make sure everything works
2. **Prepare example commands** - Have a script ready
3. **Record demo video** - Show the key features
4. **Deploy early** - Don't wait until the last minute
5. **Have backups** - Screenshot successful transactions

## Support

- Check documentation in README.md
- Review EXAMPLES.md for command syntax
- See DEPLOYMENT.md for deployment help
- Join Arc Discord for community support

## Development Commands

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run start     # Run production build
npm run lint      # Check code quality
```

## Quick Testing Checklist

- [ ] Dependencies installed
- [ ] .env.local created with OpenAI key
- [ ] Dev server running
- [ ] Can open http://localhost:3000
- [ ] AI parses "Check my USDC balance"
- [ ] AI parses "Swap 100 USDC for ETH"
- [ ] UI looks correct
- [ ] No console errors

Once these work, you're ready to deploy!

---

**Ready to build the future of DeFi? Let's go! 🚀**
