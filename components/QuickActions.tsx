'use client';

interface QuickActionsProps {
  onActionClick: (command: string) => void;
}

export default function QuickActions({ onActionClick }: QuickActionsProps) {
  const actions = [
    {
      icon: '💱',
      label: 'Swap Tokens',
      command: 'Swap 100 USDC for ETH',
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      icon: '🏦',
      label: 'Lend USDC',
      command: 'Lend 500 USDC to Aave',
      gradient: 'from-purple-500 to-pink-500',
    },
    {
      icon: '💧',
      label: 'Add Liquidity',
      command: 'Add 1000 USDC liquidity to USDC-ETH pool',
      gradient: 'from-green-500 to-teal-500',
    },
    {
      icon: '📊',
      label: 'Market Analysis',
      command: 'Is ETH a good buy right now?',
      gradient: 'from-orange-500 to-red-500',
    },
    {
      icon: '🎯',
      label: 'Get Strategy',
      command: "What's the best strategy for my portfolio?",
      gradient: 'from-yellow-500 to-orange-500',
    },
    {
      icon: '💼',
      label: 'Portfolio Check',
      command: 'Analyze my portfolio',
      gradient: 'from-indigo-500 to-purple-500',
    },
    {
      icon: '💰',
      label: 'Check Balance',
      command: "What's my USDC balance?",
      gradient: 'from-pink-500 to-rose-500',
    },
    {
      icon: '💸',
      label: 'Withdraw',
      command: 'Withdraw 200 USDC from Aave',
      gradient: 'from-teal-500 to-green-500',
    },
  ];

  return (
    <div className="glass-dark rounded-xl p-6 slide-in-up">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <span>⚡</span> Quick Actions
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={() => onActionClick(action.command)}
            className={`
              bg-gradient-to-br ${action.gradient}
              p-4 rounded-lg text-white
              transition-all duration-300
              hover:scale-105 hover:shadow-xl
              active:scale-95
              flex flex-col items-center gap-2
              btn-hover card-hover
            `}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <span className="text-3xl">{action.icon}</span>
            <span className="text-sm font-semibold text-center">
              {action.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
