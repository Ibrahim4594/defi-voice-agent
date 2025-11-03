export interface Transaction {
  id: string;
  timestamp: Date;
  type: 'swap' | 'lend' | 'withdraw' | 'addLiquidity' | 'removeLiquidity';
  status: 'pending' | 'success' | 'failed';
  txHash?: string;
  details: {
    from?: { token: string; amount: number };
    to?: { token: string; amount: number };
    protocol?: string;
    pool?: string;
  };
  value: number; // in USDC
  gasUsed?: number;
  aiConfidence?: number;
}

export interface PortfolioPosition {
  token: string;
  balance: number;
  value: number; // in USDC
  allocation: number; // percentage
  change24h: number; // percentage
  protocol?: string; // for lending positions
}

export interface PortfolioStats {
  totalValue: number;
  change24h: number;
  change7d: number;
  totalGasSpent: number;
  totalTransactions: number;
  successRate: number;
  avgTransactionSize: number;
}

/**
 * Transaction History Manager
 */
export class TransactionHistory {
  private storageKey = 'defi-voice-transactions';

  getTransactions(): Transaction[] {
    if (typeof window === 'undefined') return [];

    const stored = localStorage.getItem(this.storageKey);
    if (!stored) return [];

    const transactions = JSON.parse(stored);
    return transactions.map((tx: any) => ({
      ...tx,
      timestamp: new Date(tx.timestamp),
    }));
  }

  addTransaction(transaction: Omit<Transaction, 'id' | 'timestamp'>): Transaction {
    const newTransaction: Transaction = {
      ...transaction,
      id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
    };

    const transactions = this.getTransactions();
    transactions.unshift(newTransaction);

    // Keep only last 100 transactions
    const trimmed = transactions.slice(0, 100);

    if (typeof window !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(trimmed));
    }

    return newTransaction;
  }

  updateTransactionStatus(
    id: string,
    status: Transaction['status'],
    txHash?: string
  ): void {
    const transactions = this.getTransactions();
    const index = transactions.findIndex(tx => tx.id === id);

    if (index !== -1) {
      transactions[index].status = status;
      if (txHash) transactions[index].txHash = txHash;

      if (typeof window !== 'undefined') {
        localStorage.setItem(this.storageKey, JSON.stringify(transactions));
      }
    }
  }

  getStatistics(): PortfolioStats {
    const transactions = this.getTransactions();

    const successful = transactions.filter(tx => tx.status === 'success');
    const totalValue = successful.reduce((sum, tx) => sum + tx.value, 0);
    const totalGas = successful.reduce((sum, tx) => sum + (tx.gasUsed || 0), 0);

    return {
      totalValue,
      change24h: 0, // Would calculate from actual data
      change7d: 0,
      totalGasSpent: totalGas,
      totalTransactions: transactions.length,
      successRate: transactions.length > 0
        ? (successful.length / transactions.length) * 100
        : 0,
      avgTransactionSize: successful.length > 0
        ? totalValue / successful.length
        : 0,
    };
  }

  clearHistory(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.storageKey);
    }
  }
}

/**
 * Portfolio Manager
 */
export class PortfolioManager {
  private storageKey = 'defi-voice-portfolio';

  getPositions(): PortfolioPosition[] {
    if (typeof window === 'undefined') return [];

    const stored = localStorage.getItem(this.storageKey);
    if (!stored) return [];

    return JSON.parse(stored);
  }

  updatePosition(position: PortfolioPosition): void {
    const positions = this.getPositions();
    const index = positions.findIndex(
      p => p.token === position.token && p.protocol === position.protocol
    );

    if (index !== -1) {
      positions[index] = position;
    } else {
      positions.push(position);
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(positions));
    }
  }

  removePosition(token: string, protocol?: string): void {
    const positions = this.getPositions();
    const filtered = positions.filter(
      p => !(p.token === token && p.protocol === protocol)
    );

    if (typeof window !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(filtered));
    }
  }

  getTotalValue(): number {
    const positions = this.getPositions();
    return positions.reduce((sum, p) => sum + p.value, 0);
  }

  getDiversification(): {
    byToken: { [token: string]: number };
    byProtocol: { [protocol: string]: number };
  } {
    const positions = this.getPositions();
    const total = this.getTotalValue();

    const byToken: { [token: string]: number } = {};
    const byProtocol: { [protocol: string]: number } = {};

    positions.forEach(p => {
      const percentage = total > 0 ? (p.value / total) * 100 : 0;

      byToken[p.token] = (byToken[p.token] || 0) + percentage;

      if (p.protocol) {
        byProtocol[p.protocol] = (byProtocol[p.protocol] || 0) + percentage;
      }
    });

    return { byToken, byProtocol };
  }

  clearPortfolio(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.storageKey);
    }
  }
}

// Singleton instances
export const transactionHistory = new TransactionHistory();
export const portfolioManager = new PortfolioManager();

/**
 * Export transaction history to CSV
 */
export function exportToCSV(transactions: Transaction[]): string {
  const headers = ['Date', 'Type', 'Status', 'From', 'To', 'Value (USDC)', 'Gas', 'TX Hash'];

  const rows = transactions.map(tx => [
    tx.timestamp.toISOString(),
    tx.type,
    tx.status,
    tx.details.from ? `${tx.details.from.amount} ${tx.details.from.token}` : '',
    tx.details.to ? `${tx.details.to.amount} ${tx.details.to.token}` : '',
    tx.value.toString(),
    tx.gasUsed?.toString() || '',
    tx.txHash || '',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(',')),
  ].join('\n');

  return csvContent;
}

/**
 * Download CSV file
 */
export function downloadCSV(csv: string, filename: string = 'transactions.csv'): void {
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(url);
}
