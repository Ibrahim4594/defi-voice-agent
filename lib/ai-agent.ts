import { GoogleGenerativeAI } from '@google/generative-ai';

// Define the types of DeFi actions the AI can understand
export type DeFiAction =
  | { type: 'swap'; fromToken: string; toToken: string; amount: number }
  | { type: 'lend'; protocol: string; amount: number }
  | { type: 'withdraw'; protocol: string; amount: number }
  | { type: 'addLiquidity'; pool: string; amount: number }
  | { type: 'removeLiquidity'; pool: string; amount: number }
  | { type: 'balance'; token?: string }
  | { type: 'strategy'; goal: string; balance?: number }
  | { type: 'marketAnalysis'; token: string }
  | { type: 'portfolioInsights' }
  | { type: 'unknown'; message: string };

export interface AIResponse {
  action: DeFiAction;
  explanation: string;
  confidence: number;
}

// Initialize Gemini with API key
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('GEMINI_API_KEY is not set in environment variables!');
}
const genAI = new GoogleGenerativeAI(apiKey || '');

/**
 * Parse natural language command into structured DeFi action
 */
export async function parseCommand(userCommand: string): Promise<AIResponse> {
  console.log('🔵 parseCommand called with:', userCommand);
  console.log('🔵 API Key exists:', !!apiKey);
  console.log('🔵 API Key preview:', apiKey?.substring(0, 15) + '...');

  try {
    const systemPrompt = `You are a DeFi AI agent that helps users execute blockchain transactions on Arc with USDC.
Your job is to parse user commands into structured actions.

Available actions:
- swap: Exchange one token for another (e.g., "swap 100 USDC for ETH")
- lend: Deposit USDC into a lending protocol (e.g., "lend 500 USDC to Aave")
- withdraw: Withdraw from a lending protocol (e.g., "withdraw 200 USDC from Aave")
- addLiquidity: Add liquidity to a pool (e.g., "add 1000 USDC liquidity to USDC-ETH pool")
- removeLiquidity: Remove liquidity from a pool (e.g., "remove liquidity from USDC-ETH pool")
- balance: Check token balance (e.g., "what's my USDC balance")
- strategy: Get investment strategy recommendation (e.g., "what's the best strategy", "how should I invest")
- marketAnalysis: Analyze market conditions for a token (e.g., "analyze ETH market", "is ETH a good buy")
- portfolioInsights: Get portfolio analysis (e.g., "analyze my portfolio", "how's my portfolio doing")

Parse the user's command and respond with a JSON object containing:
{
  "action": {
    "type": "swap" | "lend" | "withdraw" | "addLiquidity" | "removeLiquidity" | "balance" | "strategy" | "marketAnalysis" | "portfolioInsights" | "unknown",
    ... other relevant fields based on type
  },
  "explanation": "A friendly explanation of what will happen",
  "confidence": 0.0 to 1.0
}

Example responses:
User: "Swap 100 USDC for ETH"
{
  "action": {"type": "swap", "fromToken": "USDC", "toToken": "ETH", "amount": 100},
  "explanation": "I'll swap 100 USDC for ETH at the current market rate.",
  "confidence": 0.95
}

User: "What's the best strategy for my portfolio"
{
  "action": {"type": "strategy", "goal": "balanced", "balance": 1000},
  "explanation": "I'll analyze your portfolio and recommend an optimal strategy based on current market conditions.",
  "confidence": 0.90
}

User: "Is ETH a good buy right now"
{
  "action": {"type": "marketAnalysis", "token": "ETH"},
  "explanation": "I'll analyze current market conditions for ETH including price trends, volume, and sentiment.",
  "confidence": 0.92
}`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `${systemPrompt}\n\nUser command: ${userCommand}\n\nRespond with JSON only.`;

    console.log('🟢 Calling Gemini API...');
    const result = await model.generateContent(prompt);
    console.log('🟢 Got response from Gemini');
    const response = result.response;
    const text = response.text();

    console.log('✅ Gemini API raw response:', text);

    // Extract JSON from response (remove markdown if present)
    let jsonText = text.trim();
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.substring(7);
    }
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.substring(3);
    }
    if (jsonText.endsWith('```')) {
      jsonText = jsonText.substring(0, jsonText.length - 3);
    }
    jsonText = jsonText.trim();

    const parsed = JSON.parse(jsonText) as AIResponse;
    return parsed;

  } catch (error) {
    console.error('❌ ERROR parsing command:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    // Log API key status (first few chars only for security)
    console.error('API Key exists:', !!apiKey);
    console.error('API Key starts with:', apiKey?.substring(0, 10));

    return {
      action: { type: 'unknown', message: 'I couldn\'t understand that command. Please try again.' },
      explanation: 'Sorry, I had trouble understanding your request. Can you rephrase it?',
      confidence: 0,
    };
  }
}

/**
 * Get AI recommendation for best DeFi action
 */
export async function getRecommendation(
  userBalance: number,
  marketData: any
): Promise<string> {
  try {
    const prompt = `Given a user with ${userBalance} USDC, and current market conditions,
what would be the best DeFi strategy? Provide a brief recommendation.`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const fullPrompt = `You are a helpful DeFi advisor providing recommendations.\n\n${prompt}\n\nProvide a brief recommendation (max 150 words).`;

    const result = await model.generateContent(fullPrompt);
    const response = result.response;

    return response.text() || 'No recommendation available';

  } catch (error) {
    console.error('Error getting recommendation:', error);
    return 'Unable to provide recommendation at this time.';
  }
}

/**
 * Validate transaction parameters before execution
 */
export function validateAction(action: DeFiAction): { valid: boolean; error?: string } {
  switch (action.type) {
    case 'swap':
      if (action.amount <= 0) {
        return { valid: false, error: 'Swap amount must be greater than 0' };
      }
      if (!action.fromToken || !action.toToken) {
        return { valid: false, error: 'Both tokens must be specified' };
      }
      return { valid: true };

    case 'lend':
    case 'withdraw':
      if (action.amount <= 0) {
        return { valid: false, error: 'Amount must be greater than 0' };
      }
      if (!action.protocol) {
        return { valid: false, error: 'Protocol must be specified' };
      }
      return { valid: true };

    case 'addLiquidity':
    case 'removeLiquidity':
      if (action.amount <= 0) {
        return { valid: false, error: 'Amount must be greater than 0' };
      }
      if (!action.pool) {
        return { valid: false, error: 'Pool must be specified' };
      }
      return { valid: true };

    case 'balance':
    case 'strategy':
    case 'marketAnalysis':
    case 'portfolioInsights':
      return { valid: true };

    default:
      return { valid: false, error: 'Unknown action type' };
  }
}
