'use client';

import { useState, useEffect } from 'react';

interface MarketData {
  totalMarketCap: number;
  btcDominance: number;
  ethDominance: number;
  defiMarketCap: number;
  marketCapChange24h: number;
  volume24h: number;
  fearGreedIndex: number;
}

export default function LiveMarketWidget() {
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        // Fetch from CoinGecko Global API (FREE)
        const response = await fetch('https://api.coingecko.com/api/v3/global');
        const data = await response.json();

        if (data?.data) {
          const globalData = data.data;

          setMarketData({
            totalMarketCap: globalData.total_market_cap?.usd || 0,
            btcDominance: globalData.market_cap_percentage?.btc || 0,
            ethDominance: globalData.market_cap_percentage?.eth || 0,
            defiMarketCap: globalData.defi_market_cap || 0,
            marketCapChange24h: globalData.market_cap_change_percentage_24h_usd || 0,
            volume24h: globalData.total_volume?.usd || 0,
            fearGreedIndex: calculateFearGreed(globalData.market_cap_change_percentage_24h_usd),
          });
          setLastUpdate(new Date());
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching market data:', error);
        setLoading(false);
      }
    };

    fetchMarketData();
    const interval = setInterval(fetchMarketData, 30000); // Update every 30s

    return () => clearInterval(interval);
  }, []);

  // Calculate Fear & Greed Index (simplified)
  const calculateFearGreed = (change24h: number): number => {
    const baseIndex = 50;
    const adjustment = change24h * 2;
    return Math.max(0, Math.min(100, baseIndex + adjustment));
  };

  const getFearGreedLabel = (index: number): { label: string; color: string } => {
    if (index < 25) return { label: 'Extreme Fear', color: 'text-red-500' };
    if (index < 45) return { label: 'Fear', color: 'text-orange-500' };
    if (index < 55) return { label: 'Neutral', color: 'text-yellow-500' };
    if (index < 75) return { label: 'Greed', color: 'text-green-500' };
    return { label: 'Extreme Greed', color: 'text-emerald-500' };
  };

  if (loading) {
    return (
      <div className="glass-dark rounded-xl p-6 border border-white/10 shadow-2xl">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-700 rounded w-1/2"></div>
          <div className="h-4 bg-gray-700 rounded w-3/4"></div>
          <div className="h-4 bg-gray-700 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  if (!marketData) return null;

  const fearGreedData = getFearGreedLabel(marketData.fearGreedIndex);

  return (
    <div className="glass-dark rounded-xl p-6 border border-white/10 shadow-2xl card-hover">
      {/* Header with live indicator */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <span>🌍</span> Global Market
        </h3>
        <div className="flex items-center gap-2 bg-green-500/20 px-2 py-1 rounded-full">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-xs text-green-400 font-bold">LIVE</span>
        </div>
      </div>

      {/* Market Stats */}
      <div className="space-y-4">
        {/* Total Market Cap */}
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg p-3 border border-blue-500/20">
          <div className="text-xs text-white/60 mb-1">Total Market Cap</div>
          <div className="flex items-baseline gap-2">
            <div className="text-2xl font-black text-white">
              ${(marketData.totalMarketCap / 1e12).toFixed(2)}T
            </div>
            <div className={`text-sm font-bold ${marketData.marketCapChange24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {marketData.marketCapChange24h >= 0 ? '▲' : '▼'} {Math.abs(marketData.marketCapChange24h).toFixed(2)}%
            </div>
          </div>
        </div>

        {/* 24h Volume */}
        <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg p-3 border border-green-500/20">
          <div className="text-xs text-white/60 mb-1">24h Volume</div>
          <div className="text-xl font-black text-white">
            ${(marketData.volume24h / 1e9).toFixed(1)}B
          </div>
        </div>

        {/* Dominance */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/5 rounded-lg p-3">
            <div className="text-xs text-white/60 mb-1">BTC Dom</div>
            <div className="text-lg font-bold text-orange-400">
              {marketData.btcDominance.toFixed(1)}%
            </div>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <div className="text-xs text-white/60 mb-1">ETH Dom</div>
            <div className="text-lg font-bold text-blue-400">
              {marketData.ethDominance.toFixed(1)}%
            </div>
          </div>
        </div>

        {/* Fear & Greed Index */}
        <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-lg p-3 border border-yellow-500/20">
          <div className="text-xs text-white/60 mb-2">Market Sentiment</div>
          <div className="flex items-center justify-between">
            <div>
              <div className={`text-lg font-black ${fearGreedData.color}`}>
                {fearGreedData.label}
              </div>
              <div className="text-xs text-white/50">
                Index: {marketData.fearGreedIndex.toFixed(0)}
              </div>
            </div>
            <div className="relative w-16 h-16">
              <svg className="transform -rotate-90" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#333"
                  strokeWidth="3"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                  strokeDasharray={`${marketData.fearGreedIndex}, 100`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white">
                  {marketData.fearGreedIndex.toFixed(0)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Last update */}
      <div className="mt-4 pt-3 border-t border-white/10">
        <div className="text-xs text-white/50 text-center">
          Updated: {lastUpdate.toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}
