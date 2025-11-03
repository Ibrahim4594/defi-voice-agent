'use client';

import { useState } from 'react';
import { StrategyRecommendation } from '@/lib/advanced-ai';

export default function StrategyPanel({ balance }: { balance: number }) {
  const [strategy, setStrategy] = useState<StrategyRecommendation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<'maximize-yield' | 'minimize-risk' | 'balanced' | 'aggressive'>('balanced');

  const loadStrategy = async (goal: typeof selectedGoal) => {
    setSelectedGoal(goal);
    setIsLoading(true);

    try {
      const response = await fetch('/api/strategy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ balance, goals: goal }),
      });
      const recommendation = await response.json();
      setStrategy(recommendation);
    } catch (error) {
      console.error('Error loading strategy:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
        <span>🎯</span>
        AI Strategy Recommendations
      </h3>

      {/* Goal Selection */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
        <GoalButton
          goal="minimize-risk"
          label="Safe"
          icon="🛡️"
          active={selectedGoal === 'minimize-risk'}
          onClick={() => loadStrategy('minimize-risk')}
          disabled={isLoading}
        />
        <GoalButton
          goal="balanced"
          label="Balanced"
          icon="⚖️"
          active={selectedGoal === 'balanced'}
          onClick={() => loadStrategy('balanced')}
          disabled={isLoading}
        />
        <GoalButton
          goal="maximize-yield"
          label="Growth"
          icon="📈"
          active={selectedGoal === 'maximize-yield'}
          onClick={() => loadStrategy('maximize-yield')}
          disabled={isLoading}
        />
        <GoalButton
          goal="aggressive"
          label="Aggressive"
          icon="🚀"
          active={selectedGoal === 'aggressive'}
          onClick={() => loadStrategy('aggressive')}
          disabled={isLoading}
        />
      </div>

      {/* Strategy Display */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">AI is analyzing optimal strategy...</p>
          </div>
        </div>
      ) : strategy ? (
        <div className="space-y-6">
          {/* Strategy Overview */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4">
            <h4 className="font-bold text-lg mb-2">{strategy.strategy}</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Expected Return:</span>
                <span className="font-semibold ml-2">{strategy.expectedReturn}</span>
              </div>
              <div>
                <span className="text-gray-600">Timeframe:</span>
                <span className="font-semibold ml-2">{strategy.timeframe}</span>
              </div>
            </div>
          </div>

          {/* Steps */}
          <div>
            <h5 className="font-semibold mb-3">📋 Action Plan</h5>
            <div className="space-y-3">
              {strategy.steps.map((step) => (
                <div key={step.step} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                    {step.step}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-800">{step.action}</div>
                    <div className="text-sm text-gray-600 mt-1">{step.reasoning}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pros & Cons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h5 className="font-semibold mb-2 text-green-700 flex items-center gap-2">
                <span>✓</span> Advantages
              </h5>
              <ul className="space-y-1 text-sm">
                {strategy.pros.map((pro, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-green-600">•</span>
                    <span className="text-gray-700">{pro}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h5 className="font-semibold mb-2 text-red-700 flex items-center gap-2">
                <span>✗</span> Considerations
              </h5>
              <ul className="space-y-1 text-sm">
                {strategy.cons.map((con, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-red-600">•</span>
                    <span className="text-gray-700">{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={() => {
              if (strategy.steps.length > 0) {
                alert(`Start with: ${strategy.steps[0].action}`);
              }
            }}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-medium"
          >
            Start This Strategy
          </button>
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">
          <p className="text-4xl mb-4">🎯</p>
          <p>Select a goal to get AI-powered strategy recommendations</p>
        </div>
      )}
    </div>
  );
}

function GoalButton({
  goal,
  label,
  icon,
  active,
  onClick,
  disabled,
}: {
  goal: string;
  label: string;
  icon: string;
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`p-3 rounded-lg border-2 transition-all ${
        active
          ? 'border-blue-600 bg-blue-50 text-blue-700'
          : 'border-gray-200 hover:border-gray-300 text-gray-700'
      } disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-sm font-medium">{label}</div>
    </button>
  );
}
