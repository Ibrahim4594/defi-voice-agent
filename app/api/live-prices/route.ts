import { NextResponse } from 'next/server';

// Free CoinGecko API endpoint
const COINGECKO_API = 'https://api.coingecko.com/api/v3';

// Map of common token symbols to CoinGecko IDs
const TOKEN_MAP: Record<string, string> = {
  'ETH': 'ethereum',
  'BTC': 'bitcoin',
  'SOL': 'solana',
  'AVAX': 'avalanche-2',
  'USDC': 'usd-coin',
  'MATIC': 'matic-network',
  'USDT': 'tether',
  'BNB': 'binancecoin',
  'ADA': 'cardano',
  'DOT': 'polkadot',
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tokensParam = searchParams.get('tokens');

    const tokens = tokensParam
      ? tokensParam.split(',')
      : ['ETH', 'BTC', 'SOL', 'AVAX', 'USDC', 'MATIC'];

    // Get CoinGecko IDs
    const ids = tokens
      .map(token => TOKEN_MAP[token.toUpperCase()])
      .filter(Boolean)
      .join(',');

    // Fetch from CoinGecko - FREE API
    const response = await fetch(
      `${COINGECKO_API}/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&sparkline=false&price_change_percentage=24h`,
      {
        headers: {
          'Accept': 'application/json',
        },
        next: { revalidate: 10 } // Cache for 10 seconds
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch prices from CoinGecko');
    }

    const data = await response.json();

    // Transform data to our format
    const priceData = data.map((coin: any) => {
      // Find the symbol from our TOKEN_MAP
      const symbol = Object.keys(TOKEN_MAP).find(
        key => TOKEN_MAP[key] === coin.id
      ) || coin.symbol.toUpperCase();

      return {
        symbol,
        name: coin.name,
        price: coin.current_price,
        change24h: coin.price_change_percentage_24h || 0,
        volume24h: coin.total_volume || 0,
        marketCap: coin.market_cap || 0,
        high24h: coin.high_24h || coin.current_price,
        low24h: coin.low_24h || coin.current_price,
        lastUpdate: new Date().toISOString(),
      };
    });

    return NextResponse.json({
      success: true,
      data: priceData,
      timestamp: new Date().toISOString(),
      source: 'CoinGecko Free API'
    });

  } catch (error: any) {
    console.error('Error fetching live prices:', error);

    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch live prices',
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}

// Alternative: CoinPaprika API (also free, no key required)
export async function POST(request: Request) {
  try {
    const { tokens } = await request.json();

    const tokenList = tokens || ['btc-bitcoin', 'eth-ethereum', 'sol-solana'];
    const pricePromises = tokenList.map(async (tokenId: string) => {
      const response = await fetch(
        `https://api.coinpaprika.com/v1/tickers/${tokenId}`,
        {
          next: { revalidate: 10 }
        }
      );
      return response.json();
    });

    const data = await Promise.all(pricePromises);

    const priceData = data.map((coin: any) => ({
      symbol: coin.symbol,
      name: coin.name,
      price: coin.quotes?.USD?.price || 0,
      change24h: coin.quotes?.USD?.percent_change_24h || 0,
      volume24h: coin.quotes?.USD?.volume_24h || 0,
      marketCap: coin.quotes?.USD?.market_cap || 0,
      lastUpdate: new Date().toISOString(),
    }));

    return NextResponse.json({
      success: true,
      data: priceData,
      timestamp: new Date().toISOString(),
      source: 'CoinPaprika Free API'
    });

  } catch (error: any) {
    console.error('Error fetching from CoinPaprika:', error);

    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch prices',
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}
