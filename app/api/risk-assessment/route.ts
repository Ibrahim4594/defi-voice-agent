import { NextRequest, NextResponse } from 'next/server';
import { assessRisk } from '@/lib/advanced-ai';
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

    const riskAssessment = await assessRisk(action as DeFiAction);

    return NextResponse.json(riskAssessment);

  } catch (error) {
    console.error('Error in risk assessment API:', error);
    return NextResponse.json(
      { error: 'Failed to assess risk' },
      { status: 500 }
    );
  }
}
