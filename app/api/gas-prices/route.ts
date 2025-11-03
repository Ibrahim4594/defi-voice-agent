import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Use multiple free sources for gas prices
    const [etherscanData, polygonData] = await Promise.all([
      // Ethereum gas prices (FREE - no API key needed for this endpoint)
      fetch('https://api.etherscan.io/api?module=gastracker&action=gasoracle', {
        next: { revalidate: 10 }
      }).then(r => r.json()),

      // Polygon gas station (FREE)
      fetch('https://gasstation.polygon.technology/v2', {
        next: { revalidate: 10 }
      }).then(r => r.json()).catch(() => null)
    ]);

    // Parse Ethereum gas prices
    const ethGas = etherscanData.status === '1' ? {
      network: 'Ethereum',
      slow: parseInt(etherscanData.result.SafeGasPrice),
      standard: parseInt(etherscanData.result.ProposeGasPrice),
      fast: parseInt(etherscanData.result.FastGasPrice),
      unit: 'Gwei',
      lastUpdate: new Date().toISOString()
    } : null;

    // Parse Polygon gas prices
    const polygonGas = polygonData ? {
      network: 'Polygon',
      slow: Math.round(polygonData.safeLow?.maxFee || 30),
      standard: Math.round(polygonData.standard?.maxFee || 40),
      fast: Math.round(polygonData.fast?.maxFee || 50),
      unit: 'Gwei',
      lastUpdate: new Date().toISOString()
    } : null;

    // Estimate transaction costs (in USD)
    const ethPrice = 2500; // Approximate, should fetch real price
    const estimatedCosts = ethGas ? {
      simple: {
        slow: ((ethGas.slow * 21000) / 1e9 * ethPrice).toFixed(2),
        standard: ((ethGas.standard * 21000) / 1e9 * ethPrice).toFixed(2),
        fast: ((ethGas.fast * 21000) / 1e9 * ethPrice).toFixed(2),
      },
      swap: {
        slow: ((ethGas.slow * 150000) / 1e9 * ethPrice).toFixed(2),
        standard: ((ethGas.standard * 150000) / 1e9 * ethPrice).toFixed(2),
        fast: ((ethGas.fast * 150000) / 1e9 * ethPrice).toFixed(2),
      }
    } : null;

    return NextResponse.json({
      success: true,
      data: {
        ethereum: ethGas,
        polygon: polygonGas,
        estimatedCosts,
        recommendation: getGasRecommendation(ethGas),
        lastUpdate: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
      source: 'Etherscan + Polygon Gas Station (Free APIs)'
    });

  } catch (error: any) {
    console.error('Error fetching gas prices:', error);

    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch gas prices',
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}

function getGasRecommendation(gasData: any): string {
  if (!gasData) return 'Unable to determine';

  const avgGas = (gasData.slow + gasData.standard + gasData.fast) / 3;

  if (avgGas < 20) {
    return 'Excellent time to transact - Gas prices are very low';
  } else if (avgGas < 40) {
    return 'Good time to transact - Gas prices are moderate';
  } else if (avgGas < 80) {
    return 'Consider waiting - Gas prices are elevated';
  } else {
    return 'Wait for lower prices - Gas is very expensive right now';
  }
}
