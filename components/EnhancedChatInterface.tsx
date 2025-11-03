'use client';

import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { AIResponse } from '@/lib/ai-agent';
import { executeAction } from '@/lib/blockchain';
import { transactionHistory } from '@/lib/portfolio-tracker';

interface Message {
  id: string;
  type: 'user' | 'agent' | 'system' | 'risk' | 'simulation';
  content: string;
  timestamp: Date;
  action?: AIResponse;
  txHash?: string;
  riskData?: any;
  simulationData?: any;
}

interface EnhancedChatInterfaceProps {
  userAddress: string | null;
}

export interface ChatHandle {
  sendMessage: (text: string) => void;
}

const EnhancedChatInterface = forwardRef<ChatHandle, EnhancedChatInterfaceProps>(({ userAddress }, ref) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'agent',
      content: '👋 Welcome to DeFi Voice! I\'m your AI-powered DeFi assistant.\n\nI can help you:\n• Execute swaps, lends, and liquidity operations\n• Analyze market conditions\n• Assess transaction risks\n• Provide strategy recommendations\n\nWhat would you like to do?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showRiskAssessment, setShowRiskAssessment] = useState(true);

  // Expose sendMessage method to parent component
  useImperativeHandle(ref, () => ({
    sendMessage: (text: string) => {
      setInput(text);
      // Trigger send after setting input
      setTimeout(() => handleSendWithText(text), 100);
    },
  }));

  const handleSend = async () => {
    await handleSendWithText();
  };

  const handleSendWithText = async (textToSend?: string) => {
    const messageText = textToSend || input;
    if (!messageText.trim() || isProcessing) return;

    if (!userAddress) {
      addMessage('system', 'Please connect your wallet first.');
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: messageText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsProcessing(true);

    try {
      // Rest of the logic stays the same
      await processMessage(messageText);
    } finally {
      setIsProcessing(false);
    }
  };

  const processMessage = async (messageText: string) => {
    try {
      // Parse command with AI
      const response = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: messageText }),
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

      // If confidence is low or action is unknown, don't proceed
      if (aiResponse.confidence < 0.7 || aiResponse.action.type === 'unknown') {
        setIsProcessing(false);
        return;
      }

      // Handle balance check separately
      if (aiResponse.action.type === 'balance') {
        const result = await executeAction(aiResponse.action, userAddress || '');
        if (result.success) {
          addMessage('system', result.txHash || 'Balance retrieved');
        }
        setIsProcessing(false);
        return;
      }

      // Handle strategy recommendation
      if (aiResponse.action.type === 'strategy') {
        addMessage('system', '💡 Generating strategy recommendation...');

        const strategyResponse = await fetch('/api/strategy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            balance: 1000, // You can get real balance later
            goals: (aiResponse.action as any).goal || 'balanced'
          }),
        });
        const strategy = await strategyResponse.json();

        let strategyMessage = `📈 **${strategy.strategy}**\n\n`;
        strategyMessage += `**Expected Return:** ${strategy.expectedReturn}\n`;
        strategyMessage += `**Timeframe:** ${strategy.timeframe}\n\n`;
        strategyMessage += `**Action Steps:**\n`;
        strategy.steps.forEach((step: any) => {
          strategyMessage += `${step.step}. ${step.action}\n   *${step.reasoning}*\n\n`;
        });
        strategyMessage += `**Pros:** ${strategy.pros.join(', ')}\n`;
        strategyMessage += `**Cons:** ${strategy.cons.join(', ')}`;

        addMessage('agent', strategyMessage);
        setIsProcessing(false);
        return;
      }

      // Handle market analysis
      if (aiResponse.action.type === 'marketAnalysis') {
        addMessage('system', '📊 Analyzing market conditions...');

        const marketResponse = await fetch('/api/market-analysis', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: (aiResponse.action as any).token,
            amount: 100,
          }),
        });
        const marketAnalysis = await marketResponse.json();

        let marketMessage = `📊 **Market Analysis for ${(aiResponse.action as any).token}**\n\n`;
        marketMessage += `**Sentiment:** ${marketAnalysis.sentiment.toUpperCase()} (${(marketAnalysis.confidence * 100).toFixed(0)}% confidence)\n\n`;
        marketMessage += `**Analysis:** ${marketAnalysis.analysis}\n\n`;
        marketMessage += `**Recommendation:** ${marketAnalysis.recommendation}\n\n`;
        if (marketAnalysis.risks.length > 0) {
          marketMessage += `**Risks:**\n${marketAnalysis.risks.map((r: string) => `• ${r}`).join('\n')}\n\n`;
        }
        if (marketAnalysis.opportunities.length > 0) {
          marketMessage += `**Opportunities:**\n${marketAnalysis.opportunities.map((o: string) => `• ${o}`).join('\n')}`;
        }

        addMessage('agent', marketMessage);
        setIsProcessing(false);
        return;
      }

      // Handle portfolio insights
      if (aiResponse.action.type === 'portfolioInsights') {
        addMessage('system', '📊 Analyzing your portfolio...');

        const insightsResponse = await fetch('/api/portfolio-insights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            holdings: [
              { token: 'USDC', amount: 1000, value: 1000 },
              { token: 'ETH', amount: 0.5, value: 1500 },
            ],
          }),
        });
        const insights = await insightsResponse.json();

        let insightsMessage = `💼 **Portfolio Analysis**\n\n`;
        insightsMessage += `${insights.summary}\n\n`;
        insightsMessage += `**Diversification:** ${insights.diversification.toUpperCase()}\n`;
        insightsMessage += `**Risk Score:** ${insights.riskScore}/100\n\n`;
        insightsMessage += `**Suggestions:**\n${insights.suggestions.map((s: string) => `• ${s}`).join('\n')}`;

        addMessage('agent', insightsMessage);
        setIsProcessing(false);
        return;
      }

      // Perform risk assessment
      if (showRiskAssessment) {
        addMessage('system', '🔍 Analyzing transaction risk...');

        const riskResponse = await fetch('/api/risk-assessment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: aiResponse.action }),
        });
        const riskAssessment = await riskResponse.json();

        const riskMessage: Message = {
          id: (Date.now() + 2).toString(),
          type: 'risk',
          content: `Risk Level: ${riskAssessment.riskLevel.toUpperCase()}`,
          timestamp: new Date(),
          riskData: riskAssessment,
        };

        setMessages(prev => [...prev, riskMessage]);

        // If risk is extreme, ask for confirmation
        if (riskAssessment.riskLevel === 'extreme') {
          addMessage('system', '⚠️ Extreme risk detected! Please review carefully before proceeding.');
        }
      }

      // Simulate transaction for swaps
      if (aiResponse.action.type === 'swap') {
        addMessage('system', '⚙️ Simulating transaction...');

        const simResponse = await fetch('/api/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: aiResponse.action }),
        });
        const simulation = await simResponse.json();

        const simMessage: Message = {
          id: (Date.now() + 3).toString(),
          type: 'simulation',
          content: `Expected output: ${simulation.estimatedOutput}`,
          timestamp: new Date(),
          simulationData: simulation,
        };

        setMessages(prev => [...prev, simMessage]);
      }

      // Market analysis for larger trades
      if (aiResponse.action.type === 'swap' && (aiResponse.action as any).amount > 100) {
        addMessage('system', '📊 Analyzing market conditions...');

        const marketResponse = await fetch('/api/market-analysis', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: (aiResponse.action as any).toToken,
            amount: (aiResponse.action as any).amount,
          }),
        });
        const marketAnalysis = await marketResponse.json();

        addMessage('agent', `Market Analysis:\n${marketAnalysis.analysis}\n\nRecommendation: ${marketAnalysis.recommendation}`);
      }

      // Execute blockchain action
      addMessage('system', '🚀 Executing transaction...');

      // Create transaction record
      const txRecord = transactionHistory.addTransaction({
        type: aiResponse.action.type as any,
        status: 'pending',
        details: aiResponse.action.type === 'swap'
          ? {
              from: { token: (aiResponse.action as any).fromToken, amount: (aiResponse.action as any).amount },
              to: { token: (aiResponse.action as any).toToken, amount: 0 },
            }
          : {},
        value: aiResponse.action.type === 'swap' ? (aiResponse.action as any).amount : 0,
        aiConfidence: aiResponse.confidence,
      });

      const result = await executeAction(aiResponse.action, userAddress || '');

      if (result.success) {
        transactionHistory.updateTransactionStatus(txRecord.id, 'success', result.txHash);
        addMessage('system', `✅ Transaction successful!\n${result.txHash ? `Hash: ${result.txHash}` : ''}`);
      } else {
        transactionHistory.updateTransactionStatus(txRecord.id, 'failed');
        addMessage('system', `❌ Transaction failed: ${result.error}`);
      }

    } catch (error) {
      console.error('Error processing message:', error);
      addMessage('system', '⚠️ Sorry, something went wrong. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const addMessage = (type: Message['type'], content: string) => {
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
    <div className="flex flex-col h-[700px] bg-white rounded-lg shadow-lg">
      {/* Chat header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">DeFi Voice Agent</h2>
            <p className="text-sm opacity-90">AI-Powered DeFi Assistant</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowRiskAssessment(!showRiskAssessment)}
              className={`px-3 py-1 rounded-lg text-xs ${
                showRiskAssessment
                  ? 'bg-white text-blue-600'
                  : 'bg-blue-700 text-white'
              }`}
            >
              {showRiskAssessment ? '🛡️ Risk ON' : '🛡️ Risk OFF'}
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(message => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isProcessing && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg p-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="p-4 border-t bg-white">
        <div className="flex gap-2 mb-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything: 'Swap 100 USDC for ETH', 'Analyze the market', 'What's my best strategy?'"
            className="flex-1 resize-none border-2 border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 font-medium placeholder:text-gray-500"
            rows={2}
            disabled={isProcessing}
          />
          <button
            onClick={handleSend}
            disabled={isProcessing || !input.trim()}
            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
          >
            {isProcessing ? '⏳' : '🚀'}
          </button>
        </div>

        {/* Smart Suggestions */}
        <div className="flex flex-wrap gap-2">
          <QuickButton onClick={() => setInput('Check my USDC balance')} icon="💰" disabled={isProcessing}>
            Balance
          </QuickButton>
          <QuickButton onClick={() => setInput('What\'s the best strategy for my portfolio?')} icon="🎯" disabled={isProcessing}>
            Strategy
          </QuickButton>
          <QuickButton onClick={() => setInput('Analyze ETH market')} icon="📊" disabled={isProcessing}>
            Market
          </QuickButton>
          <QuickButton onClick={() => setInput('Swap 100 USDC for ETH')} icon="🔄" disabled={isProcessing}>
            Swap
          </QuickButton>
        </div>
      </div>
    </div>
  );
});

EnhancedChatInterface.displayName = 'EnhancedChatInterface';

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.type === 'user';
  const [timeString, setTimeString] = useState<string>('');

  useEffect(() => {
    // Only render time on client to avoid hydration mismatch
    setTimeString(message.timestamp.toLocaleTimeString());
  }, [message.timestamp]);

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-lg p-4 shadow-xl ${
          isUser
            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
            : message.type === 'agent'
            ? 'bg-white text-gray-900 border-2 border-gray-200'
            : message.type === 'risk'
            ? 'bg-yellow-100 text-yellow-900 border-2 border-yellow-400'
            : message.type === 'simulation'
            ? 'bg-blue-100 text-blue-900 border-2 border-blue-400'
            : 'bg-green-100 text-green-900 border-2 border-green-400'
        }`}
      >
        <p className="text-base font-medium whitespace-pre-wrap">{message.content}</p>

        {/* Risk Assessment Details */}
        {message.riskData && (
          <div className="mt-3 space-y-2 text-sm">
            <div className="font-bold text-base">Risk Score: {message.riskData.score}/100</div>
            {message.riskData.warnings.length > 0 && (
              <div>
                <div className="font-semibold mt-2">Warnings:</div>
                <ul className="list-disc ml-4">
                  {message.riskData.warnings.map((w: string, i: number) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Simulation Details */}
        {message.simulationData && (
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <div className="font-semibold">Price Impact</div>
              <div>{message.simulationData.priceImpact}</div>
            </div>
            <div>
              <div className="font-semibold">Gas Estimate</div>
              <div>{message.simulationData.gasEstimate}</div>
            </div>
          </div>
        )}

        {message.action && message.action.confidence < 1 && (
          <p className="text-xs mt-2 opacity-75">
            Confidence: {(message.action.confidence * 100).toFixed(0)}%
          </p>
        )}
        {timeString && (
          <p className="text-xs mt-1 opacity-50">
            {timeString}
          </p>
        )}
      </div>
    </div>
  );
}

function QuickButton({
  onClick,
  icon,
  children,
  disabled,
}: {
  onClick: () => void;
  icon: string;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="px-4 py-2 text-sm font-semibold bg-white text-gray-900 border-2 border-gray-300 hover:bg-gray-50 hover:border-blue-400 rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md hover:shadow-lg"
    >
      <span>{icon}</span>
      <span>{children}</span>
    </button>
  );
}

export default EnhancedChatInterface;
