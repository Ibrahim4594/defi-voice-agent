import { GoogleGenerativeAI } from '@google/generative-ai';
import { DeFiAction } from './ai-agent';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Helper function to extract JSON from Gemini response
function extractJSON(text: string): any {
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
  return JSON.parse(jsonText.trim());
}

export interface MarketAnalysis {
  sentiment: 'bullish' | 'bearish' | 'neutral';
  confidence: number;
  analysis: string;
  recommendation: string;
  risks: string[];
  opportunities: string[];
}

export interface RiskAssessment {
  riskLevel: 'low' | 'medium' | 'high' | 'extreme';
  score: number; // 0-100
  factors: {
    factor: string;
    impact: 'positive' | 'negative' | 'neutral';
    description: string;
  }[];
  warnings: string[];
  mitigations: string[];
}

export interface StrategyRecommendation {
  strategy: string;
  expectedReturn: string;
  timeframe: string;
  steps: {
    step: number;
    action: string;
    reasoning: string;
  }[];
  pros: string[];
  cons: string[];
}

/**
 * Analyze market conditions for a specific token
 */
export async function analyzeMarket(
  token: string,
  amount: number
): Promise<MarketAnalysis> {
  try {
    const prompt = `As a DeFi market analyst, analyze the current market conditions for ${token}.

User wants to trade ${amount} USDC worth of ${token}.

Provide analysis including:
1. Current market sentiment (bullish/bearish/neutral)
2. Key factors affecting the token
3. Risks to consider
4. Opportunities available
5. Recommendation for this specific trade

Respond in JSON format:
{
  "sentiment": "bullish" | "bearish" | "neutral",
  "confidence": 0.0-1.0,
  "analysis": "detailed market analysis",
  "recommendation": "specific recommendation",
  "risks": ["risk1", "risk2"],
  "opportunities": ["opp1", "opp2"]
}`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return extractJSON(text) as MarketAnalysis;
  } catch (error) {
    console.error('Error analyzing market:', error);
    return {
      sentiment: 'neutral',
      confidence: 0,
      analysis: 'Unable to analyze market conditions at this time.',
      recommendation: 'Proceed with caution and do your own research.',
      risks: ['Market analysis unavailable'],
      opportunities: [],
    };
  }
}

/**
 * Assess risk for a DeFi action using real market data + AI analysis
 */
export async function assessRisk(action: DeFiAction): Promise<RiskAssessment> {
  try {
    let actionDescription = '';
    let marketContext = '';

    // Get real market data for risk assessment
    if (action.type === 'swap') {
      actionDescription = `Swapping ${action.amount} ${action.fromToken} for ${action.toToken}`;

      try {
        const { getMarketData } = await import('./price-feed');
        const toTokenData = await getMarketData(action.toToken);

        if (toTokenData) {
          marketContext = `\nReal-time market data for ${action.toToken}:
- Current price: $${toTokenData.price.toFixed(2)}
- 24h change: ${toTokenData.change24h.toFixed(2)}%
- 24h volume: $${(toTokenData.volume24h / 1e9).toFixed(2)}B
- Market cap: $${(toTokenData.marketCap / 1e9).toFixed(2)}B`;
        }
      } catch (error) {
        console.error('Error fetching market data for risk assessment:', error);
      }
    } else if (action.type === 'lend') {
      actionDescription = `Lending ${action.amount} USDC to ${action.protocol}`;
    } else if (action.type === 'addLiquidity') {
      actionDescription = `Adding ${action.amount} USDC liquidity to ${action.pool}`;
    } else {
      actionDescription = 'DeFi operation';
    }

    const prompt = `As a DeFi risk analyst, assess the risk of this transaction:
${actionDescription}
${marketContext}

Consider:
- Smart contract risks
- Market volatility (use the real market data provided)
- Liquidity risks
- Protocol-specific risks
- Timing risks
- Transaction size relative to market conditions

Provide comprehensive risk assessment in JSON format:
{
  "riskLevel": "low" | "medium" | "high" | "extreme",
  "score": 0-100,
  "factors": [
    {
      "factor": "factor name",
      "impact": "positive" | "negative" | "neutral",
      "description": "detailed description based on real data"
    }
  ],
  "warnings": ["specific warning1", "specific warning2"],
  "mitigations": ["actionable mitigation1", "actionable mitigation2"]
}`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return extractJSON(text) as RiskAssessment;
  } catch (error) {
    console.error('Error assessing risk:', error);
    return {
      riskLevel: 'medium',
      score: 50,
      factors: [
        {
          factor: 'Limited Data',
          impact: 'neutral',
          description: 'Unable to fetch complete market data for comprehensive risk analysis',
        },
      ],
      warnings: ['Risk assessment based on limited data - proceed with caution'],
      mitigations: ['Start with smaller amounts to test', 'Monitor market conditions closely'],
    };
  }
}

/**
 * Get AI strategy recommendation based on user portfolio
 */
export async function getStrategyRecommendation(
  balance: number,
  goals: 'maximize-yield' | 'minimize-risk' | 'balanced' | 'aggressive'
): Promise<StrategyRecommendation> {
  try {
    const prompt = `As a DeFi strategist, recommend an optimal strategy for a user with ${balance} USDC.

User's goal: ${goals}

Provide a comprehensive strategy with specific steps they can execute using our platform.

Respond in JSON format:
{
  "strategy": "strategy name",
  "expectedReturn": "estimated return range",
  "timeframe": "recommended timeframe",
  "steps": [
    {
      "step": 1,
      "action": "specific action to take",
      "reasoning": "why this step"
    }
  ],
  "pros": ["advantage1", "advantage2"],
  "cons": ["disadvantage1", "disadvantage2"]
}`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return extractJSON(text) as StrategyRecommendation;
  } catch (error) {
    console.error('Error getting strategy:', error);
    return {
      strategy: 'Conservative USDC Strategy',
      expectedReturn: 'Unable to estimate',
      timeframe: 'Flexible',
      steps: [
        {
          step: 1,
          action: 'Start with small test transactions',
          reasoning: 'Verify everything works correctly',
        },
      ],
      pros: ['Low risk'],
      cons: ['Strategy recommendation unavailable'],
    };
  }
}

/**
 * Simulate transaction outcome using REAL price data
 */
export async function simulateTransaction(
  action: DeFiAction
): Promise<{
  estimatedOutput: string;
  priceImpact: string;
  slippage: string;
  gasEstimate: string;
  success: boolean;
  warnings: string[];
}> {
  try {
    if (action.type === 'swap') {
      // Use real price feeds for swap simulation
      const { calculateSwapOutput, getGasEstimate } = await import('./price-feed');

      const amountNum = typeof action.amount === 'string' ? parseFloat(action.amount) : action.amount;

      const swapResult = await calculateSwapOutput(
        action.fromToken,
        action.toToken,
        amountNum
      );

      const gasEstimate = await getGasEstimate('swap');

      const warnings: string[] = [];

      // Add realistic warnings based on trade size and conditions
      if (amountNum < 10) {
        warnings.push('Small trade size - gas fees may be proportionally high');
      }
      if (amountNum > 10000) {
        warnings.push('Large trade - consider splitting into multiple smaller trades to reduce price impact');
      }
      if (swapResult.priceImpact > 1) {
        warnings.push('High price impact detected - you may get less favorable rates');
      }

      return {
        estimatedOutput: `${swapResult.outputAmount.toFixed(4)} ${action.toToken}`,
        priceImpact: `${swapResult.priceImpact.toFixed(2)}%`,
        slippage: '1.00%',
        gasEstimate: `$${gasEstimate.toFixed(2)} USDC`,
        success: true,
        warnings,
      };
    } else if (action.type === 'lend') {
      // Lending simulation
      const { getGasEstimate } = await import('./price-feed');
      const gasEstimate = await getGasEstimate('lend');

      return {
        estimatedOutput: 'Deposit successful',
        priceImpact: '0.00%',
        slippage: 'N/A',
        gasEstimate: `$${gasEstimate.toFixed(2)} USDC`,
        success: true,
        warnings: ['Lending protocol may have withdrawal delays'],
      };
    } else {
      // Other actions
      const { getGasEstimate } = await import('./price-feed');
      const gasEstimate = await getGasEstimate(action.type);

      return {
        estimatedOutput: 'Transaction pending',
        priceImpact: 'N/A',
        slippage: 'N/A',
        gasEstimate: `$${gasEstimate.toFixed(2)} USDC`,
        success: true,
        warnings: [],
      };
    }
  } catch (error) {
    console.error('Error simulating transaction:', error);
    return {
      estimatedOutput: 'Unable to estimate',
      priceImpact: 'Unknown',
      slippage: '1%',
      gasEstimate: '~0.50 USDC',
      success: false,
      warnings: ['Unable to fetch real-time price data - please try again'],
    };
  }
}

/**
 * Generate portfolio insights
 */
export async function getPortfolioInsights(
  holdings: { token: string; amount: number; value: number }[]
): Promise<{
  summary: string;
  diversification: 'poor' | 'fair' | 'good' | 'excellent';
  suggestions: string[];
  riskScore: number;
}> {
  try {
    const portfolioDescription = holdings
      .map(h => `${h.token}: ${h.amount} (${h.value} USDC)`)
      .join(', ');

    const prompt = `Analyze this DeFi portfolio:
${portfolioDescription}

Provide insights on:
- Overall portfolio health
- Diversification quality
- Improvement suggestions
- Risk assessment

Respond in JSON format:
{
  "summary": "brief portfolio overview",
  "diversification": "poor" | "fair" | "good" | "excellent",
  "suggestions": ["suggestion1", "suggestion2"],
  "riskScore": 0-100
}`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return extractJSON(text);
  } catch (error) {
    console.error('Error getting portfolio insights:', error);
    return {
      summary: 'Portfolio analysis unavailable',
      diversification: 'fair',
      suggestions: ['Unable to generate insights at this time'],
      riskScore: 50,
    };
  }
}
