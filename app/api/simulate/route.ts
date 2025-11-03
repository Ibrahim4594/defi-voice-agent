import { NextRequest, NextResponse } from 'next/server';
import { simulateTransaction } from '@/lib/advanced-ai';
import { DeFiAction } from '@/lib/ai-agent';

export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json();

    if (!action) {
      return NextResponse.json(
        { error: 'Action is required' },
        { status: 400 }
      );
    }

    const simulation = await simulateTransaction(action as DeFiAction);

    return NextResponse.json(simulation);

  } catch (error) {
    console.error('Error in simulation API:', error);
    return NextResponse.json(
      { error: 'Failed to simulate transaction' },
      { status: 500 }
    );
  }
}
