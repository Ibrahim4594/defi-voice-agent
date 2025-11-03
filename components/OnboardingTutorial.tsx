'use client';

import { useState, useEffect } from 'react';

interface TutorialStep {
  title: string;
  description: string;
  icon: string;
  action?: string;
}

const tutorialSteps: TutorialStep[] = [
  {
    title: 'Welcome to DeFi Voice! 👋',
    description: 'Experience the future of DeFi with AI-powered natural language commands. No complex interfaces, just tell us what you want to do.',
    icon: '🚀',
  },
  {
    title: 'Connect Your Wallet',
    description: 'First, connect your Circle Wallet to get started. We use secure account abstraction for the best experience.',
    icon: '🔐',
    action: 'connect-wallet',
  },
  {
    title: 'Get Testnet USDC',
    description: 'You\'ll need some testnet USDC to try out transactions. Click the faucet link in your wallet section.',
    icon: '💧',
    action: 'get-usdc',
  },
  {
    title: 'Chat with AI',
    description: 'Simply type what you want to do in natural language. For example: "Swap 100 USDC for ETH" or "Check my balance"',
    icon: '💬',
  },
  {
    title: 'AI Analyzes Your Request',
    description: 'Our AI will understand your intent, assess risks, simulate outcomes, and execute the transaction for you.',
    icon: '🤖',
  },
  {
    title: 'Track Your Portfolio',
    description: 'View your transaction history, portfolio stats, and get AI-powered insights on your dashboard.',
    icon: '📊',
  },
  {
    title: 'You\'re Ready! 🎉',
    description: 'Start exploring DeFi with the power of AI. Remember, this is testnet - feel free to experiment!',
    icon: '✨',
  },
];

export default function OnboardingTutorial({ onComplete }: { onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has completed tutorial
    const hasCompletedTutorial = localStorage.getItem('tutorial-completed');
    if (!hasCompletedTutorial) {
      setIsVisible(true);
    }
  }, []);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem('tutorial-completed', 'true');
    setIsVisible(false);
    onComplete();
  };

  const handleSkip = () => {
    localStorage.setItem('tutorial-completed', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  const step = tutorialSteps[currentStep];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden">
        {/* Progress bar */}
        <div className="h-2 bg-gray-200">
          <div
            className="h-2 bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300"
            style={{ width: `${((currentStep + 1) / tutorialSteps.length) * 100}%` }}
          />
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Step indicator */}
          <div className="flex items-center justify-center mb-6">
            <span className="text-6xl">{step.icon}</span>
          </div>

          <h2 className="text-3xl font-bold text-center mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {step.title}
          </h2>

          <p className="text-gray-600 text-center text-lg mb-8">
            {step.description}
          </p>

          {/* Visual examples based on step */}
          {currentStep === 3 && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="text-sm font-semibold text-gray-700 mb-2">Try these commands:</div>
              <div className="space-y-2">
                {[
                  '💰 "Check my USDC balance"',
                  '🔄 "Swap 100 USDC for ETH"',
                  '📈 "Lend 500 USDC to Aave"',
                  '📊 "What\'s my best strategy?"',
                ].map((cmd, i) => (
                  <div key={i} className="bg-white p-2 rounded text-sm text-gray-600">
                    {cmd}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={handleSkip}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              Skip Tutorial
            </button>

            <div className="flex items-center gap-2">
              {/* Step dots */}
              <div className="flex gap-2">
                {tutorialSteps.map((_, i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full transition-all ${
                      i === currentStep
                        ? 'bg-blue-600 w-8'
                        : i < currentStep
                        ? 'bg-blue-300'
                        : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              {currentStep > 0 && (
                <button
                  onClick={handlePrevious}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  ← Previous
                </button>
              )}
              <button
                onClick={handleNext}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-medium"
              >
                {currentStep === tutorialSteps.length - 1 ? 'Get Started! 🚀' : 'Next →'}
              </button>
            </div>
          </div>
        </div>

        {/* Features preview */}
        {currentStep === tutorialSteps.length - 1 && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 grid grid-cols-3 gap-4">
            <FeatureCard icon="🤖" title="AI Powered" />
            <FeatureCard icon="🛡️" title="Risk Analysis" />
            <FeatureCard icon="⚡" title="Instant Execution" />
          </div>
        )}
      </div>
    </div>
  );
}

function FeatureCard({ icon, title }: { icon: string; title: string }) {
  return (
    <div className="text-center">
      <div className="text-3xl mb-1">{icon}</div>
      <div className="text-xs font-semibold text-gray-700">{title}</div>
    </div>
  );
}

export function HelpButton() {
  const [showHelp, setShowHelp] = useState(false);

  if (showHelp) {
    return <OnboardingTutorial onComplete={() => setShowHelp(false)} />;
  }

  return (
    <button
      onClick={() => setShowHelp(true)}
      className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center text-2xl z-40"
      title="Show Tutorial"
    >
      ?
    </button>
  );
}
