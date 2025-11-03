import { NextRequest, NextResponse } from 'next/server';
import { analyzeMarket } from '@/lib/advanced-ai';

export async function POST(request: NextRequest) {
  try {
    const { token, amount } = await request.json();

    if (!token || typeof amount !== 'number') {
      return NextResponse.json(
        { error: 'Token and amount are required' },
        { status: 400 }
      );
    }

    const marketAnalysis = await analyzeMarket(token, amount);

    return NextResponse.json(marketAnalysis);

  } catch (error) {
    console.error('Error in market analysis API:', error);
    return NextResponse.json(
      { error: 'Failed to analyze market' },
      { status: 500 }
    );
  }
}
