import { NextRequest, NextResponse } from 'next/server';
import { getPortfolioInsights } from '@/lib/advanced-ai';

export async function POST(request: NextRequest) {
  try {
    const { holdings } = await request.json();

    if (!holdings || !Array.isArray(holdings)) {
      return NextResponse.json(
        { error: 'Holdings array is required' },
        { status: 400 }
      );
    }

    const insights = await getPortfolioInsights(holdings);

    return NextResponse.json(insights);

  } catch (error) {
    console.error('Error in portfolio insights API:', error);
    return NextResponse.json(
      { error: 'Failed to get portfolio insights' },
      { status: 500 }
    );
  }
}
