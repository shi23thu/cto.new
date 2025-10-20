import type { PricePoint, Forecasts, ForecastHorizon } from './types';

function linearRegression(xs: number[], ys: number[]) {
  const n = xs.length;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - meanX) * (ys[i] - meanY);
    den += (xs[i] - meanX) * (xs[i] - meanX);
  }
  const slope = den === 0 ? 0 : num / den;
  const intercept = meanY - slope * meanX;
  const residuals = ys.map((y, i) => y - (slope * xs[i] + intercept));
  const residualStd = Math.sqrt(residuals.reduce((a, b) => a + b * b, 0) / (n - 2 || 1));
  return { slope, intercept, residualStd };
}

export function forecast(series: PricePoint[]): Forecasts {
  if (series.length === 0) {
    return {
      '1h': { point: 0, low: 0, high: 0 },
      '24h': { point: 0, low: 0, high: 0 },
      '7d': { point: 0, low: 0, high: 0 }
    };
  }
  const xs = series.map(p => p.t / 3600000); // hours
  const ys = series.map(p => p.p);
  const { slope, intercept, residualStd } = linearRegression(xs, ys);

  const lastHour = xs[xs.length - 1];
  const horizons: [ForecastHorizon, number][] = [
    ['1h', 1],
    ['24h', 24],
    ['7d', 24 * 7]
  ];

  const out = {} as Forecasts;
  for (const [key, h] of horizons) {
    const x = lastHour + h;
    const point = slope * x + intercept;
    const band = Math.max(0.01 * point, 1.96 * residualStd); // simple CI approximation
    out[key] = { point, low: Math.max(0, point - band), high: point + band };
  }
  return out;
}
