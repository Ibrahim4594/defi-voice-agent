'use client';

import { useState } from 'react';
import { AIResponse } from '@/lib/ai-agent';
import { executeAction } from '@/lib/blockchain';

interface Message {
  id: string;
  type: 'user' | 'agent' | 'system';
  content: string;
  timestamp: Date;
  action?: AIResponse;
  txHash?: string;
}

interface ChatInterfaceProps {
  userAddress: string | null;
}

export default function ChatInterface({ userAddress }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'agent',
      content: 'Hi! I\'m your DeFi AI agent. You can ask me to swap tokens, lend USDC, add liquidity, or check your balance. What would you like to do?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;

    if (!userAddress) {
      addMessage('system', 'Please connect your wallet first.');
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsProcessing(true);

    try {
      // Parse command with AI
      const response = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: input }),
      });

      const aiResponse: AIResponse = await response.json();

      // Add agent response
      const agentMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        content: aiResponse.explanation,
        timestamp: new Date(),
        action: aiResponse,
      };

      setMessages(prev => [...prev, agentMessage]);

      // If confidence is low or action is unknown, don't execute
      if (aiResponse.confidence < 0.7 || aiResponse.action.type === 'unknown') {
        setIsProcessing(false);
        return;
      }

      // Execute blockchain action
      addMessage('system', 'Executing transaction...');

      const result = await executeAction(aiResponse.action, userAddress || '');

      if (result.success) {
        addMessage('system', `Transaction successful! ${result.txHash ? `Hash: ${result.txHash}` : ''}`);
      } else {
        addMessage('system', `Transaction failed: ${result.error}`);
      }

    } catch (error) {
      console.error('Error processing message:', error);
      addMessage('system', 'Sorry, something went wrong. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const addMessage = (type: 'user' | 'agent' | 'system', content: string) => {
    const message: Message = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, message]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-lg shadow-lg">
      {/* Chat header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-t-lg">
        <h2 className="text-xl font-bold">DeFi Voice Agent</h2>
        <p className="text-sm opacity-90">Powered by AI on Arc with USDC</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(message => (
          <div
            key={message.id}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.type === 'user'
                  ? 'bg-blue-600 text-white'
                  : message.type === 'agent'
                  ? 'bg-gray-100 text-gray-800'
                  : 'bg-yellow-50 text-yellow-800 border border-yellow-200'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              {message.action && message.action.confidence < 1 && (
                <p className="text-xs mt-1 opacity-75">
                  Confidence: {(message.action.confidence * 100).toFixed(0)}%
                </p>
              )}
              <p className="text-xs mt-1 opacity-50">
                {message.timestamp.toLocaleTimeString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Input area */}
      <div className="p-4 border-t">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a command like 'Swap 100 USDC for ETH' or 'Check my balance'"
            className="flex-1 resize-none border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={2}
            disabled={isProcessing}
          />
          <button
            onClick={handleSend}
            disabled={isProcessing || !input.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isProcessing ? 'Processing...' : 'Send'}
          </button>
        </div>

        {/* Quick actions */}
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            onClick={() => setInput('Check my USDC balance')}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
            disabled={isProcessing}
          >
            Check Balance
          </button>
          <button
            onClick={() => setInput('Swap 100 USDC for ETH')}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
            disabled={isProcessing}
          >
            Swap Example
          </button>
          <button
            onClick={() => setInput('Lend 500 USDC to the best protocol')}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
            disabled={isProcessing}
          >
            Lend Example
          </button>
        </div>
      </div>
    </div>
  );
}
