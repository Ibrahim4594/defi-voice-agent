import { NextRequest, NextResponse } from 'next/server';
import { getStrategyRecommendation } from '@/lib/advanced-ai';

export async function POST(request: NextRequest) {
  try {
    const { balance, goals } = await request.json();

    if (typeof balance !== 'number' || !goals) {
      return NextResponse.json(
        { error: 'Balance and goals are required' },
        { status: 400 }
      );
    }

    const strategy = await getStrategyRecommendation(balance, goals);

    return NextResponse.json(strategy);

  } catch (error) {
    console.error('Error in strategy API:', error);
    return NextResponse.json(
      { error: 'Failed to get strategy recommendation' },
      { status: 500 }
    );
  }
}
