"use client";

import type { Indicators } from '@/lib/types';

function lastValidIndex(arr: number[]) {
  for (let i = arr.length - 1; i >= 0; i--) {
    if (!Number.isNaN(arr[i])) return i;
  }
  return arr.length - 1;
}

function decide(ind: Indicators) {
  const latestIdx = lastValidIndex(ind.ema);
  const latestRSI = ind.rsi[latestIdx] ?? 50;
  const latestEMA = ind.ema[latestIdx] ?? 0;
  const latestSMA = ind.sma[latestIdx] ?? 0;

  const overbought = latestRSI > 70;
  const oversold = latestRSI < 30;

  if (oversold) {
    return {
      action: 'Buy' as const,
      color: 'green',
      rationale: 'RSI indicates oversold conditions; potential rebound expected.',
      target: `Target price near EMA ${latestEMA.toFixed(2)} and SMA ${latestSMA.toFixed(2)}`
    };
  }
  if (overbought) {
    return {
      action: 'Sell' as const,
      color: 'red',
      rationale: 'RSI indicates overbought conditions; pullback risk elevated.',
      target: `Consider trailing stop around EMA ${latestEMA.toFixed(2)}`
    };
  }
  return {
    action: 'Hold' as const,
    color: 'yellow',
    rationale: 'Momentum is neutral; wait for clearer signal.',
    target: `Watch EMA ${latestEMA.toFixed(2)} crossing SMA ${latestSMA.toFixed(2)}`
  };
}

export function DecisionCard({ indicators }: { indicators: Indicators }) {
  const d = decide(indicators);
  return (
    <section className="card" aria-labelledby="decision-heading">
      <h2 id="decision-heading" className="h2">Action</h2>
      <div className="row space-between" role="group" aria-label="Recommendation">
        <span className={`badge ${d.color}`} aria-live="polite" aria-atomic>{d.action}</span>
        <div>
          <div className="small muted">Rationale</div>
          <div>{d.rationale}</div>
        </div>
        <div>
          <div className="small muted">Target</div>
          <div className="mono">{d.target}</div>
        </div>
      </div>
    </section>
  );
}
