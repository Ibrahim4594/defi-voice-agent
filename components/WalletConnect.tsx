'use client';

import { useState, useEffect } from 'react';
import { connectBetaWallet, getBalance, getWalletAddress, getCurrentBalance } from '@/lib/beta-wallet';
import { ARC_CONFIG } from '@/lib/arc-config';

interface WalletConnectProps {
  onAddressChange: (address: string | null) => void;
}

export default function WalletConnect({ onAddressChange }: WalletConnectProps) {
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string>('0');
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Auto-connect beta wallet on mount
    const autoConnect = async () => {
      const existingAddress = getWalletAddress();
      if (existingAddress) {
        setAddress(existingAddress);
        onAddressChange(existingAddress);
        const bal = getCurrentBalance();
        setBalance(bal);
      }
    };
    autoConnect();
  }, []);

  useEffect(() => {
    if (address) {
      loadBalance();
    }
  }, [address]);

  const loadBalance = async () => {
    if (!address) return;
    try {
      const bal = await getBalance(address);
      setBalance(bal);
    } catch (error) {
      console.error('Error loading balance:', error);
      // Use demo balance if fetch fails
      setBalance('1000.00');
    }
  };

  const handleConnect = async () => {
    setIsConnecting(true);
    setError(null);

    try {
      // Use beta wallet (no MetaMask needed!)
      const { address: addr } = await connectBetaWallet();
      setAddress(addr);
      onAddressChange(addr);

      // Load balance
      const bal = getCurrentBalance();
      setBalance(bal);

      console.log('✅ Beta Wallet Connected!');
      console.log('📍 Address:', addr);
      console.log('💰 Balance:', bal, 'USDC');
    } catch (error: any) {
      console.error('Error connecting wallet:', error);
      setError(error.message || 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    setAddress(null);
    setBalance('0');
    onAddressChange(null);
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <span>👛</span> Wallet
        </h3>
        {address && (
          <span className="px-3 py-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full text-xs font-bold shadow-lg animate-pulse">
            ● CONNECTED
          </span>
        )}
      </div>

      {!address ? (
        <div className="space-y-4">
          <p className="text-white/70 text-sm leading-relaxed">
            Connect your wallet to access AI-powered DeFi features
          </p>

          <button
            onClick={handleConnect}
            disabled={isConnecting}
            className={`
              w-full py-4 rounded-xl font-bold text-white
              bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600
              hover:from-blue-500 hover:via-purple-500 hover:to-pink-500
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-300
              shadow-lg hover:shadow-xl
              transform hover:scale-105 active:scale-95
              relative overflow-hidden
              btn-hover glow-hover
            `}
          >
            {isConnecting ? (
              <div className="flex items-center justify-center gap-2">
                <div className="spinner w-5 h-5"></div>
                <span>Connecting...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                </svg>
                <span>Connect Wallet</span>
              </div>
            )}
          </button>

          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <div className="bg-white/5 border border-white/10 rounded-lg p-4">
            <p className="text-xs text-white/50 mb-2 flex items-center gap-2">
              <span>ℹ️</span> Demo Mode Available
            </p>
            <p className="text-xs text-white/70">
              You can still explore features without connecting a wallet
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Address Card */}
          <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-xl p-4">
            <p className="text-xs text-white/60 mb-2 font-medium">WALLET ADDRESS</p>
            <div className="flex items-center justify-between">
              <p className="font-mono text-sm text-white font-bold">
                {formatAddress(address)}
              </p>
              <button
                onClick={() => navigator.clipboard.writeText(address)}
                className="text-blue-400 hover:text-blue-300 transition-colors"
                title="Copy address"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Balance Card */}
          <div className="gradient-border glow">
            <div className="gradient-border-content bg-gradient-to-br from-emerald-500/10 to-green-500/10">
              <p className="text-xs text-white/60 mb-2 font-medium flex items-center gap-2">
                <span>💰</span> USDC BALANCE
              </p>
              <div className="flex items-baseline gap-2">
                <p className="text-4xl font-black text-white">
                  {parseFloat(balance).toLocaleString()}
                </p>
                <p className="text-xl text-emerald-400 font-bold">USDC</p>
              </div>
              <p className="text-xs text-white/50 mt-2">
                ≈ ${parseFloat(balance).toLocaleString()} USD
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={loadBalance}
              className="
                bg-gradient-to-r from-blue-600 to-cyan-600
                hover:from-blue-500 hover:to-cyan-500
                text-white py-3 rounded-lg
                transition-all duration-300
                text-sm font-bold
                shadow-lg hover:shadow-xl
                transform hover:scale-105 active:scale-95
                flex items-center justify-center gap-2
                glow-hover
              "
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>

            <button
              onClick={handleDisconnect}
              className="
                bg-gradient-to-r from-red-600 to-pink-600
                hover:from-red-500 hover:to-pink-500
                text-white py-3 rounded-lg
                transition-all duration-300
                text-sm font-bold
                shadow-lg hover:shadow-xl
                transform hover:scale-105 active:scale-95
                flex items-center justify-center gap-2
                glow-hover
              "
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Disconnect
            </button>
          </div>

          {/* Quick Action */}
          <div className="pt-4 border-t border-white/10">
            <p className="text-xs text-white/50 mb-3 font-medium flex items-center gap-2">
              <span>⚡</span> QUICK ACTIONS
            </p>
            <a
              href="https://faucet.circle.com/arc-testnet"
              target="_blank"
              rel="noopener noreferrer"
              className="
                block w-full text-center
                bg-gradient-to-r from-purple-600 to-pink-600
                hover:from-purple-500 hover:to-pink-500
                text-white py-3 rounded-lg
                transition-all duration-300
                text-sm font-bold
                shadow-lg hover:shadow-xl
                transform hover:scale-105 active:scale-95
                flex items-center justify-center gap-2
                glow-hover
              "
            >
              <span>💧</span>
              Get Testnet USDC
            </a>
          </div>

          {/* Network Info */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/60">Network:</span>
              <span className="text-white font-bold flex items-center gap-1">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                Arc Testnet
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
