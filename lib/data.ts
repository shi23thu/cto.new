import { getCachedBaseInfo, getCachedPrices, isBaseInfoCacheFresh, isPriceCacheFresh, setCachedBaseInfo, setCachedPrices } from './cache';
import type { ItemBaseInfo, PricePoint } from './types';

// Mock data source simulating external API
function generateMockPrices(seed: string): PricePoint[] {
  const now = Date.now();
  const points: PricePoint[] = [];
  const minutes = 60 * 24 * 7; // last 7 days, 1-min granularity
  // We will aggregate to hourly for plotting later
  let price = 10 + (seed.length % 10) + Math.random();
  for (let i = minutes; i >= 0; i--) {
    const t = now - i * 60_000;
    // random walk with seasonality
    const drift = 0.00005 * i; // trend
    const seasonal = Math.sin(i / 60 / 24 * Math.PI * 2) * 0.05 * price; // daily
    price = Math.max(0.1, price + (Math.random() - 0.5) * 0.1 + drift / minutes + seasonal / minutes);
    points.push({ t, p: parseFloat(price.toFixed(2)) });
  }
  // downsample to hourly
  const hourly: PricePoint[] = [];
  for (let i = 0; i < points.length; i += 60) {
    const chunk = points.slice(i, i + 60);
    const t = chunk[chunk.length - 1].t;
    const p = chunk.reduce((a, b) => a + b.p, 0) / chunk.length;
    hourly.push({ t, p: parseFloat(p.toFixed(2)) });
  }
  return hourly;
}

function mockBaseInfo(name: string): ItemBaseInfo {
  return {
    marketHashName: name,
    appId: 730,
    type: 'Rifle Skin',
    rarity: 'Classified',
    description: 'Demo base info cached daily.'
  };
}

export async function fetchPrices(marketHashName: string, { refresh = false } = {}): Promise<{ data: PricePoint[]; updatedAt: number }> {
  if (!refresh && isPriceCacheFresh(marketHashName)) {
    const cached = getCachedPrices(marketHashName)!;
    return cached;
  }
  // Simulate network delay
  await new Promise((r) => setTimeout(r, 100));
  const data = generateMockPrices(marketHashName);
  setCachedPrices(marketHashName, data);
  const updatedAt = Date.now();
  return { data, updatedAt };
}

export async function fetchBaseInfo(marketHashName: string, { refresh = false } = {}): Promise<{ data: ItemBaseInfo; updatedAt: number }> {
  if (!refresh && isBaseInfoCacheFresh(marketHashName)) {
    const cached = getCachedBaseInfo(marketHashName)!;
    return cached;
  }
  await new Promise((r) => setTimeout(r, 50));
  const data = mockBaseInfo(marketHashName);
  setCachedBaseInfo(marketHashName, data);
  const updatedAt = Date.now();
  return { data, updatedAt };
}
