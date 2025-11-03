import { NextRequest, NextResponse } from 'next/server';
import { parseCommand, validateAction } from '@/lib/ai-agent';

export async function POST(request: NextRequest) {
  try {
    const { command } = await request.json();

    if (!command || typeof command !== 'string') {
      return NextResponse.json(
        { error: 'Invalid command' },
        { status: 400 }
      );
    }

    // Parse the command using AI
    const aiResponse = await parseCommand(command);

    // Validate the action
    const validation = validateAction(aiResponse.action);

    if (!validation.valid) {
      return NextResponse.json({
        ...aiResponse,
        error: validation.error,
      });
    }

    return NextResponse.json(aiResponse);

  } catch (error) {
    console.error('Error in parse API:', error);
    return NextResponse.json(
      { error: 'Failed to process command' },
      { status: 500 }
    );
  }
}
