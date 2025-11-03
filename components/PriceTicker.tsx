'use client';

import { useState, useEffect } from 'react';
import { getMarketData } from '@/lib/price-feed';

interface PriceData {
  symbol: string;
  price: number;
  change: number;
  volume: number;
  marketCap: number;
}

export default function PriceTicker() {
  const [prices, setPrices] = useState<PriceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const tokens = ['ETH', 'BTC', 'SOL', 'AVAX', 'USDC', 'MATIC'];
        const pricePromises = tokens.map(async (symbol) => {
          const data = await getMarketData(symbol);
          if (data) {
            return {
              symbol,
              price: data.price,
              change: data.change24h,
              volume: data.volume24h,
              marketCap: data.marketCap
            };
          }
          return null;
        });

        const priceData = (await Promise.all(pricePromises)).filter(Boolean) as PriceData[];
        setPrices(priceData);
        setLastUpdate(new Date());
        setLoading(false);
      } catch (error) {
        console.error('Error fetching prices:', error);
        setLoading(false);
      }
    };

    fetchPrices();
    // Use environment variable or default to 10 seconds
    const updateInterval = Number(process.env.NEXT_PUBLIC_PRICE_UPDATE_INTERVAL) || 10000;
    const interval = setInterval(fetchPrices, updateInterval);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="glass-dark rounded-lg p-3 overflow-hidden">
        <div className="flex gap-6 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex gap-2">
              <div className="w-12 h-4 bg-gray-700 rounded"></div>
              <div className="w-16 h-4 bg-gray-700 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="glass-dark rounded-lg overflow-hidden relative">
      {/* Real-time indicator */}
      <div className="absolute top-2 right-2 z-10 flex items-center gap-2 bg-black/50 px-2 py-1 rounded-full">
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
        <span className="text-xs text-green-400 font-semibold">LIVE</span>
      </div>

      <div className="p-3">
        <div className="flex gap-8 animate-marquee whitespace-nowrap">
          {[...prices, ...prices].map((price, index) => (
            <div key={index} className="inline-flex items-center gap-3 bg-white/5 px-4 py-2 rounded-lg">
              <span className="text-blue-400 font-bold text-lg">{price.symbol}</span>
              <span className="text-white font-black text-lg">${price.price.toLocaleString()}</span>
              <span className={`text-sm font-bold px-2 py-1 rounded ${price.change >= 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                {price.change >= 0 ? '▲' : '▼'} {Math.abs(price.change).toFixed(2)}%
              </span>
              <span className="text-xs text-gray-400">
                Vol: ${(price.volume / 1e9).toFixed(2)}B
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Last update time */}
      <div className="absolute bottom-1 left-2 text-xs text-gray-500">
        Updated: {lastUpdate.toLocaleTimeString()}
      </div>
    </div>
  );
}
