const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying DeFi Voice Agent to Arc Testnet...\n");

  // Get deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);

  // Get balance
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatUnits(balance, 6), "USDC\n");

  if (balance === 0n) {
    console.log("❌ ERROR: No USDC balance!");
    console.log("   Please get testnet USDC from: https://faucet.circle.com");
    console.log("   Select 'Arc Testnet' and paste your address:", deployer.address);
    process.exit(1);
  }

  // Deploy DeFiAgent contract
  console.log("⏳ Deploying DeFiAgent contract...");

  // USDC is native on Arc, use zero address as placeholder
  const usdcAddress = "0x0000000000000000000000000000000000000000";

  const DeFiAgent = await hre.ethers.getContractFactory("DeFiAgent");
  const defiAgent = await DeFiAgent.deploy(usdcAddress);

  await defiAgent.waitForDeployment();
  const defiAgentAddress = await defiAgent.getAddress();

  console.log("✅ DeFiAgent deployed to:", defiAgentAddress);
  console.log("\n📋 Contract addresses:");
  console.log("┌─────────────────────────────────────────────────┐");
  console.log("│ DeFiAgent:", defiAgentAddress);
  console.log("│ USDC:      native (Arc gas token)");
  console.log("└─────────────────────────────────────────────────┘");

  console.log("\n🔍 View on Explorer:");
  console.log("   https://testnet.arcscan.app/address/" + defiAgentAddress);

  console.log("\n📝 Update your .env.local file with:");
  console.log("NEXT_PUBLIC_DEFI_AGENT_CONTRACT=" + defiAgentAddress);

  console.log("\n✨ Deployment complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
