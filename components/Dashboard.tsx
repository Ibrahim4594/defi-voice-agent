'use client';

import { useState, useEffect } from 'react';
import { transactionHistory, portfolioManager, exportToCSV, downloadCSV, PortfolioStats } from '@/lib/portfolio-tracker';

export default function Dashboard({ userAddress }: { userAddress: string | null }) {
  const [stats, setStats] = useState<PortfolioStats | null>(null);
  const [insights, setInsights] = useState<any>(null);
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);

  useEffect(() => {
    if (userAddress) {
      loadDashboardData();
    }
  }, [userAddress]);

  const loadDashboardData = async () => {
    // Load stats
    const portfolioStats = transactionHistory.getStatistics();
    setStats(portfolioStats);

    // Load AI insights
    setIsLoadingInsights(true);
    try {
      const positions = portfolioManager.getPositions();
      if (positions.length > 0) {
        const holdings = positions.map(p => ({
          token: p.token,
          amount: p.balance,
          value: p.value,
        }));

        const response = await fetch('/api/portfolio-insights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ holdings }),
        });
        const aiInsights = await response.json();
        setInsights(aiInsights);
      }
    } catch (error) {
      console.error('Error loading insights:', error);
    } finally {
      setIsLoadingInsights(false);
    }
  };

  const handleExportCSV = () => {
    const transactions = transactionHistory.getTransactions();
    const csv = exportToCSV(transactions);
    downloadCSV(csv, `defi-voice-transactions-${Date.now()}.csv`);
  };

  if (!userAddress) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <p className="text-gray-600 text-center">
          Connect your wallet to view dashboard
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Portfolio Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Value"
          value={`$${stats?.totalValue.toLocaleString() || '0'}`}
          change={stats?.change24h || 0}
          icon="💰"
        />
        <StatCard
          title="24h Change"
          value={`${stats?.change24h && stats.change24h >= 0 ? '+' : ''}${stats?.change24h?.toFixed(2) || '0.00'}%`}
          change={stats?.change24h || 0}
          icon="📈"
        />
        <StatCard
          title="Transactions"
          value={stats?.totalTransactions?.toString() || '0'}
          subtitle={`${stats?.successRate?.toFixed(1) || '0'}% success rate`}
          icon="🔄"
        />
        <StatCard
          title="Gas Spent"
          value={`$${stats?.totalGasSpent?.toFixed(2) || '0.00'}`}
          subtitle="Total fees paid"
          icon="⛽"
        />
      </div>

      {/* AI Insights */}
      {insights && (
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              🤖 AI Portfolio Insights
            </h3>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              insights.diversification === 'excellent' ? 'bg-green-100 text-green-800' :
              insights.diversification === 'good' ? 'bg-blue-100 text-blue-800' :
              insights.diversification === 'fair' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {insights.diversification} diversification
            </span>
          </div>

          <p className="text-gray-700 mb-4">{insights.summary}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Risk Score</h4>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full ${
                      insights.riskScore < 30 ? 'bg-green-500' :
                      insights.riskScore < 60 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${insights.riskScore}%` }}
                  />
                </div>
                <span className="text-sm font-medium">{insights.riskScore}/100</span>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Suggestions</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                {insights.suggestions.slice(0, 2).map((suggestion: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span>•</span>
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Recent Transactions */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">Recent Transactions</h3>
          <button
            onClick={handleExportCSV}
            className="px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 transition-colors"
          >
            Export CSV
          </button>
        </div>

        <TransactionList />
      </div>

      {/* Portfolio Breakdown */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Portfolio Breakdown</h3>
        <PortfolioBreakdown />
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  change,
  subtitle,
  icon,
}: {
  title: string;
  value: string;
  change?: number;
  subtitle?: string;
  icon: string;
}) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-600">{title}</span>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="text-2xl font-bold text-gray-800 mb-1">{value}</div>
      {change !== undefined && (
        <div className={`text-sm ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change).toFixed(2)}%
        </div>
      )}
      {subtitle && (
        <div className="text-xs text-gray-500">{subtitle}</div>
      )}
    </div>
  );
}

function TransactionList() {
  const [transactions, setTransactions] = useState(transactionHistory.getTransactions());

  useEffect(() => {
    const interval = setInterval(() => {
      setTransactions(transactionHistory.getTransactions());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  if (transactions.length === 0) {
    return (
      <p className="text-gray-500 text-center py-8">No transactions yet</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="text-left text-sm text-gray-600 border-b">
            <th className="pb-2">Time</th>
            <th className="pb-2">Type</th>
            <th className="pb-2">Details</th>
            <th className="pb-2">Value</th>
            <th className="pb-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.slice(0, 10).map(tx => (
            <tr key={tx.id} className="border-b text-sm">
              <td className="py-3 text-gray-600">
                {tx.timestamp.toLocaleTimeString()}
              </td>
              <td className="py-3">
                <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                  {tx.type}
                </span>
              </td>
              <td className="py-3 text-gray-700">
                {tx.details.from && tx.details.to
                  ? `${tx.details.from.token} → ${tx.details.to.token}`
                  : tx.details.protocol || 'N/A'}
              </td>
              <td className="py-3 font-medium">
                ${tx.value.toLocaleString()}
              </td>
              <td className="py-3">
                <span className={`px-2 py-1 rounded text-xs ${
                  tx.status === 'success' ? 'bg-green-100 text-green-800' :
                  tx.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {tx.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PortfolioBreakdown() {
  const positions = portfolioManager.getPositions();
  const diversification = portfolioManager.getDiversification();

  if (positions.length === 0) {
    return (
      <p className="text-gray-500 text-center py-8">No positions yet</p>
    );
  }

  return (
    <div className="space-y-4">
      {Object.entries(diversification.byToken).map(([token, percentage]) => (
        <div key={token}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-gray-700">{token}</span>
            <span className="text-sm text-gray-600">{percentage.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
