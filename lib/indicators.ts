import type { PricePoint } from './types';

export function simpleMovingAverage(values: number[], window: number): number[] {
  const sma: number[] = new Array(values.length).fill(NaN);
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= window) {
      sum -= values[i - window];
    }
    if (i >= window - 1) {
      sma[i] = sum / window;
    }
  }
  return sma;
}

export function exponentialMovingAverage(values: number[], window: number): number[] {
  const k = 2 / (window + 1);
  const ema: number[] = new Array(values.length).fill(NaN);
  if (values.length === 0) return ema;
  ema[0] = values[0];
  for (let i = 1; i < values.length; i++) {
    ema[i] = values[i] * k + ema[i - 1] * (1 - k);
  }
  return ema;
}

export function rsi(values: number[], period = 14): number[] {
  const out: number[] = new Array(values.length).fill(NaN);
  if (values.length < period + 1) return out;
  let gains = 0;
  let losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = values[i] - values[i - 1];
    if (diff >= 0) gains += diff; else losses -= diff;
  }
  let avgGain = gains / period;
  let avgLoss = losses / period;
  out[period] = 100 - 100 / (1 + (avgGain / (avgLoss || 1e-9)));
  for (let i = period + 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    const gain = Math.max(diff, 0);
    const loss = Math.max(-diff, 0);
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    out[i] = 100 - 100 / (1 + (avgGain / (avgLoss || 1e-9)));
  }
  return out;
}

export function volatility(values: number[]): number {
  if (values.length < 2) return 0;
  const returns: number[] = [];
  for (let i = 1; i < values.length; i++) {
    returns.push((values[i] - values[i - 1]) / values[i - 1]);
  }
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const varSum = returns.reduce((acc, r) => acc + (r - mean) * (r - mean), 0) / (returns.length - 1 || 1);
  return Math.sqrt(varSum);
}

export function computeIndicators(series: PricePoint[]) {
  const values = series.map(p => p.p);
  const sma = simpleMovingAverage(values, Math.min(7, values.length));
  const ema = exponentialMovingAverage(values, Math.min(7, values.length));
  const r = rsi(values, Math.min(14, Math.max(2, Math.floor(values.length / 4))))
  const vol = volatility(values);
  return { sma, ema, rsi: r, volatility: vol };
}
