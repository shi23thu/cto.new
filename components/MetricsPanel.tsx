"use client";

import type { Indicators } from '@/lib/types';

function lastValidIndex(arr: number[]) {
  for (let i = arr.length - 1; i >= 0; i--) {
    if (!Number.isNaN(arr[i])) return i;
  }
  return arr.length - 1;
}

export function MetricsPanel({ indicators, lastUpdated, baseInfoLastUpdated }: { indicators: Indicators; lastUpdated: number; baseInfoLastUpdated: number }) {
  const latestIdx = lastValidIndex(indicators.ema);
  const rows = [
    { label: 'Volatility (σ of returns)', value: indicators.volatility.toFixed(4) },
    { label: 'RSI', value: (indicators.rsi[latestIdx] ?? 50).toFixed(2) },
    { label: 'SMA', value: (indicators.sma[latestIdx] ?? NaN).toFixed(2) },
    { label: 'EMA', value: (indicators.ema[latestIdx] ?? NaN).toFixed(2) }
  ];

  return (
    <section className="card" aria-labelledby="metrics-heading">
      <h2 id="metrics-heading" className="h2">Metrics</h2>
      <table className="table">
        <thead>
          <tr><th scope="col">Metric</th><th scope="col">Value</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}><th scope="row">{r.label}</th><td className="mono">{r.value}</td></tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2} className="small muted">
              Prices last updated: <time dateTime={new Date(lastUpdated).toISOString()}>{new Date(lastUpdated).toLocaleString()}</time> · Base info last updated: <time dateTime={new Date(baseInfoLastUpdated).toISOString()}>{new Date(baseInfoLastUpdated).toLocaleString()}</time>
            </td>
          </tr>
        </tfoot>
      </table>
    </section>
  );
}
