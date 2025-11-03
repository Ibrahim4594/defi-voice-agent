'use client';

import { useState, useRef } from 'react';
import EnhancedChatInterface, { ChatHandle } from '@/components/EnhancedChatInterface';
import WalletConnect from '@/components/WalletConnect';
import Dashboard from '@/components/Dashboard';
import StrategyPanel from '@/components/StrategyPanel';
import OnboardingTutorial, { HelpButton } from '@/components/OnboardingTutorial';
import ParticlesBackground from '@/components/ParticlesBackground';
import PriceTicker from '@/components/PriceTicker';
import VoiceInput from '@/components/VoiceInput';
import QuickActions from '@/components/QuickActions';
import LiveMarketWidget from '@/components/LiveMarketWidget';

export default function Home() {
  const [userAddress, setUserAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'chat' | 'dashboard' | 'strategy'>('chat');
  const chatRef = useRef<ChatHandle>(null);

  const handleVoiceTranscript = (text: string) => {
    // Handle voice input - pass to chat
    if (chatRef.current) {
      chatRef.current.sendMessage(text);
    }
  };

  const handleQuickAction = (command: string) => {
    // Handle quick action - pass to chat
    if (chatRef.current) {
      chatRef.current.sendMessage(command);
    }
  };

  return (
    <main className="min-h-screen animated-gradient relative overflow-hidden">
      {/* Particles Background */}
      <ParticlesBackground />

      {/* Beta Wallet Banner */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 text-white py-2 px-4 text-center font-bold shadow-lg">
        🧪 BETA MODE: Wallet auto-connects (No MetaMask needed!) 🚀
      </div>

      {/* Onboarding Tutorial */}
      <OnboardingTutorial onComplete={() => {}} />

      {/* Main Content */}
      <div className="relative z-10 pt-10">
        {/* Header with animated gradient */}
        <div className="container mx-auto px-4 py-8">
          <div className="text-center mb-6 slide-in-up">
            {/* Logo and Title */}
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="text-6xl float">🤖</div>
              <h1 className="text-6xl font-black gradient-text neon-text">
                DeFi Voice
              </h1>
            </div>

            <p className="text-white/90 text-xl mb-4 font-medium">
              🚀 AI-Powered Natural Language DeFi Platform
            </p>

            {/* Premium Badges */}
            <div className="flex justify-center gap-3 flex-wrap mb-6">
              <Badge icon="🌐" text="Arc Blockchain" gradient="from-blue-500 to-cyan-500" />
              <Badge icon="💰" text="USDC Native" gradient="from-green-500 to-emerald-500" />
              <Badge icon="🔐" text="Circle Wallets" gradient="from-purple-500 to-pink-500" />
              <Badge icon="🤖" text="AI Powered" gradient="from-pink-500 to-rose-500" />
              <Badge icon="🛡️" text="Risk Assessment" gradient="from-yellow-500 to-orange-500" />
              <Badge icon="📊" text="Analytics" gradient="from-indigo-500 to-purple-500" />
            </div>

            {/* Price Ticker */}
            <div className="max-w-4xl mx-auto slide-in-up">
              <PriceTicker />
            </div>
          </div>

          {/* Main Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-8">
            {/* Left Sidebar */}
            <div className="lg:col-span-3 space-y-6 slide-in-left">
              {/* Wallet Connect Card */}
              <div className="glass-dark rounded-xl p-6 border border-white/10 shadow-2xl card-hover">
                <WalletConnect
                  onAddressChange={(addr) => {
                    setUserAddress(addr);
                    setBalance(1000);
                  }}
                />
              </div>

              {/* Quick Stats */}
              {userAddress && (
                <div className="glass-dark rounded-xl p-6 border border-white/10 shadow-2xl card-hover">
                  <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
                    <span>📈</span> Quick Stats
                  </h3>
                  <div className="space-y-3">
                    <StatItem label="Total Value" value={`$${balance.toLocaleString()}`} />
                    <StatItem label="24h Change" value="+2.4%" positive />
                    <StatItem label="Transactions" value="12" />
                    <StatItem label="Risk Score" value="28/100" />
                  </div>
                </div>
              )}

              {/* Live Market Widget */}
              <LiveMarketWidget />

              {/* Features Card */}
              <div className="gradient-border card-hover">
                <div className="gradient-border-content">
                  <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
                    <span>⭐</span> Features
                  </h3>
                  <ul className="space-y-2 text-sm text-white/80">
                    <FeatureItem text="Natural Language AI" />
                    <FeatureItem text="Real-time Risk Analysis" />
                    <FeatureItem text="Market Intelligence" />
                    <FeatureItem text="Smart Simulations" />
                    <FeatureItem text="Portfolio Insights" />
                    <FeatureItem text="Voice Commands" />
                    <FeatureItem text="Live Price Feeds" />
                    <FeatureItem text="Market Sentiment" />
                  </ul>
                </div>
              </div>

              {/* Hackathon Badge */}
              <div className="bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 rounded-xl shadow-2xl p-6 text-center card-hover glow">
                <div className="text-5xl mb-3 float">🏆</div>
                <div className="font-black text-xl text-white">Arc AI Agents</div>
                <div className="text-white/90 font-semibold">Hackathon 2025</div>
                <div className="mt-3 bg-white/20 rounded-lg py-2 px-4 text-sm font-bold text-white">
                  LIVE DEMO
                </div>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="lg:col-span-9 space-y-6 slide-in-right">
              {/* Tab Navigation */}
              <div className="glass-dark rounded-xl p-2 flex gap-2 border border-white/10 shadow-2xl">
                <TabButton
                  active={activeTab === 'chat'}
                  onClick={() => setActiveTab('chat')}
                  icon="💬"
                  label="AI Assistant"
                />
                <TabButton
                  active={activeTab === 'dashboard'}
                  onClick={() => setActiveTab('dashboard')}
                  icon="📊"
                  label="Dashboard"
                />
                <TabButton
                  active={activeTab === 'strategy'}
                  onClick={() => setActiveTab('strategy')}
                  icon="🎯"
                  label="Strategy"
                />
              </div>

              {/* Quick Actions */}
              {activeTab === 'chat' && (
                <QuickActions onActionClick={handleQuickAction} />
              )}

              {/* Tab Content */}
              <div className="glass-dark rounded-xl border border-white/10 shadow-2xl overflow-hidden">
                {activeTab === 'chat' && (
                  <div className="relative">
                    <EnhancedChatInterface
                      userAddress={userAddress}
                      ref={chatRef}
                    />

                    {/* Voice Input Button */}
                    <div className="absolute bottom-6 right-6 z-20">
                      <VoiceInput onTranscript={handleVoiceTranscript} />
                    </div>
                  </div>
                )}

                {activeTab === 'dashboard' && (
                  <Dashboard userAddress={userAddress} />
                )}

                {activeTab === 'strategy' && (
                  <StrategyPanel balance={balance} />
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-12 glass-dark rounded-xl p-8 border border-white/10 shadow-2xl slide-in-up">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
              <div>
                <h4 className="font-bold mb-3 text-white text-lg">About DeFi Voice</h4>
                <p className="text-sm text-white/70 leading-relaxed">
                  The first AI-powered natural language interface for DeFi on Arc.
                  Execute complex transactions with simple voice or text commands.
                </p>
              </div>
              <div>
                <h4 className="font-bold mb-3 text-white text-lg">Technology Stack</h4>
                <ul className="text-sm text-white/70 space-y-2">
                  <li className="flex items-center gap-2">
                    <span className="text-blue-400">▹</span> Arc Blockchain
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">▹</span> Circle USDC & Wallets
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-purple-400">▹</span> Google Gemini AI
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-cyan-400">▹</span> Next.js & TypeScript
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-3 text-white text-lg">Quick Links</h4>
                <ul className="text-sm space-y-2">
                  <FooterLink text="📖 Documentation" />
                  <FooterLink text="💻 GitHub Repository" />
                  <FooterLink text="💧 Arc Faucet" />
                  <FooterLink text="🎬 Tutorial Video" />
                </ul>
              </div>
            </div>
            <div className="pt-6 border-t border-white/10 text-center">
              <p className="text-white/90 font-semibold mb-2">
                🏆 Built for Arc AI Agents Hackathon 2025
              </p>
              <p className="text-white/60 text-sm">
                Powered by Circle, Arc & Google Gemini | Made with 💙 for DeFi
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Help Button */}
      <HelpButton />
    </main>
  );
}

// Components

function Badge({ icon, text, gradient }: { icon: string; text: string; gradient: string }) {
  return (
    <span className={`
      bg-gradient-to-r ${gradient}
      px-4 py-2 rounded-full text-sm font-bold text-white
      flex items-center gap-2 shadow-lg
      hover:scale-105 transition-transform duration-300
      glow-hover
    `}>
      <span>{icon}</span>
      <span>{text}</span>
    </span>
  );
}

function StatItem({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-white/60 text-sm">{label}:</span>
      <span className={`font-bold ${positive ? 'text-green-400' : 'text-white'}`}>
        {value}
      </span>
    </div>
  );
}

function FeatureItem({ text }: { text: string }) {
  return (
    <li className="flex items-center gap-2">
      <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
      </svg>
      {text}
    </li>
  );
}

function FooterLink({ text }: { text: string }) {
  return (
    <li>
      <a
        href="#"
        className="text-blue-400 hover:text-blue-300 transition-colors duration-200 hover:underline"
      >
        {text}
      </a>
    </li>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex-1 py-4 px-6 rounded-lg font-bold text-lg
        transition-all duration-300 btn-hover
        ${
          active
            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-xl scale-105 glow'
            : 'text-white/60 hover:text-white hover:bg-white/10'
        }
      `}
    >
      <span className="mr-2 text-xl">{icon}</span>
      {label}
    </button>
  );
}
