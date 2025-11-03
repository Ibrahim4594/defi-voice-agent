import { NextResponse } from 'next/server';

// Free CoinGecko API endpoint
const COINGECKO_API = 'https://api.coingecko.com/api/v3';

// Token mapping
const TOKEN_MAP: Record<string, string> = {
  'ETH': 'ethereum',
  'BTC': 'bitcoin',
  'SOL': 'solana',
  'AVAX': 'avalanche-2',
  'USDC': 'usd-coin',
  'MATIC': 'matic-network',
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token') || 'ETH';

    const coinId = TOKEN_MAP[token.toUpperCase()] || 'ethereum';

    // Fetch coin data from CoinGecko (FREE)
    const [coinResponse, globalResponse] = await Promise.all([
      fetch(`${COINGECKO_API}/coins/${coinId}?localization=false&tickers=false&community_data=true&developer_data=false`, {
        next: { revalidate: 60 } // Cache for 1 minute
      }),
      fetch(`${COINGECKO_API}/global`, {
        next: { revalidate: 60 }
      })
    ]);

    if (!coinResponse.ok) {
      throw new Error('Failed to fetch coin data');
    }

    const coinData = await coinResponse.json();
    const globalData = globalResponse.ok ? await globalResponse.json() : null;

    // Calculate sentiment score
    const priceChange24h = coinData.market_data?.price_change_percentage_24h || 0;
    const priceChange7d = coinData.market_data?.price_change_percentage_7d || 0;
    const priceChange30d = coinData.market_data?.price_change_percentage_30d || 0;

    const volume24h = coinData.market_data?.total_volume?.usd || 0;
    const marketCap = coinData.market_data?.market_cap?.usd || 0;
    const marketCapChange24h = coinData.market_data?.market_cap_change_percentage_24h || 0;

    // Community sentiment indicators
    const sentimentVotesUp = coinData.sentiment_votes_up_percentage || 50;
    const communityScore = coinData.community_score || 0;
    const developerScore = coinData.developer_score || 0;

    // Calculate overall sentiment (-100 to +100)
    let sentimentScore = 0;
    sentimentScore += priceChange24h * 0.3;
    sentimentScore += priceChange7d * 0.2;
    sentimentScore += priceChange30d * 0.1;
    sentimentScore += (sentimentVotesUp - 50) * 0.2;
    sentimentScore += marketCapChange24h * 0.2;

    // Determine sentiment label
    let sentiment = 'neutral';
    if (sentimentScore > 5) sentiment = 'bullish';
    else if (sentimentScore > 15) sentiment = 'very bullish';
    else if (sentimentScore < -5) sentiment = 'bearish';
    else if (sentimentScore < -15) sentiment = 'very bearish';

    // Market indicators
    const indicators = {
      rsi: calculateRSI(priceChange7d), // Simplified RSI
      trend: priceChange7d > 0 ? 'upward' : 'downward',
      volatility: Math.abs(priceChange24h) > 5 ? 'high' : 'moderate',
      strength: sentimentScore
    };

    // Trading signals
    const signals = [];
    if (priceChange24h > 5) signals.push('Strong buying pressure');
    if (priceChange24h < -5) signals.push('Strong selling pressure');
    if (volume24h > marketCap * 0.2) signals.push('High trading volume');
    if (sentimentVotesUp > 70) signals.push('Positive community sentiment');
    if (marketCapChange24h > 3) signals.push('Market cap increasing');

    return NextResponse.json({
      success: true,
      data: {
        token: token.toUpperCase(),
        name: coinData.name,
        sentiment,
        sentimentScore: Math.round(sentimentScore * 10) / 10,
        indicators,
        signals,
        marketData: {
          price: coinData.market_data?.current_price?.usd || 0,
          priceChange24h,
          priceChange7d,
          priceChange30d,
          volume24h,
          marketCap,
          marketCapRank: coinData.market_cap_rank || 0,
          circulatingSupply: coinData.market_data?.circulating_supply || 0,
        },
        community: {
          sentimentVotesUp,
          communityScore: Math.round(communityScore),
          socialMentions: 'Active', // Placeholder
        },
        globalMarket: globalData ? {
          totalMarketCap: globalData.data?.total_market_cap?.usd || 0,
          btcDominance: globalData.data?.market_cap_percentage?.btc || 0,
          marketCapChange24h: globalData.data?.market_cap_change_percentage_24h_usd || 0,
        } : null,
        recommendation: generateRecommendation(sentiment, sentimentScore, indicators),
        lastUpdate: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
      source: 'CoinGecko Free API + Real-time Analysis'
    });

  } catch (error: any) {
    console.error('Error fetching market sentiment:', error);

    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch market sentiment',
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}

// Helper: Calculate simplified RSI
function calculateRSI(priceChange: number): number {
  // Simplified RSI calculation based on price change
  // Real RSI requires 14 periods of data
  const rsi = 50 + (priceChange * 2);
  return Math.max(0, Math.min(100, rsi));
}

// Helper: Generate trading recommendation
function generateRecommendation(
  sentiment: string,
  score: number,
  indicators: any
): string {
  if (sentiment === 'very bullish' && indicators.volatility === 'moderate') {
    return 'Strong Buy - Positive momentum with controlled volatility';
  } else if (sentiment === 'bullish') {
    return 'Buy - Favorable market conditions';
  } else if (sentiment === 'very bearish') {
    return 'Sell/Hold - Negative market sentiment';
  } else if (sentiment === 'bearish') {
    return 'Hold - Wait for better entry point';
  } else {
    return 'Hold - Market is neutral, wait for clearer signals';
  }
}
