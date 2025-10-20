// A mock API client that simulates quota usage, rate-limit errors, and data changes.
// In a real app, replace with fetch calls and parse headers.

const initialItems = [
  { id: '1', name: 'Alpha Co', price: 120.11, forecastScore: 62, trend: 0.08 },
  { id: '2', name: 'Beta Ltd', price: 75.45, forecastScore: 30, trend: -0.15 },
  { id: '3', name: 'Gamma Inc', price: 203.22, forecastScore: 72, trend: 0.2 },
  { id: '4', name: 'Delta PLC', price: 48.9, forecastScore: 51, trend: 0.0 },
];

function mutateItem(it) {
  // Simulate small price and forecast adjustments
  const priceDelta = (Math.random() - 0.5) * 2; // -1..1
  const scoreDelta = Math.round((Math.random() - 0.5) * 6); // -3..3
  const trendDelta = (Math.random() - 0.5) * 0.2; // narrow trend delta
  return {
    ...it,
    price: Math.max(1, it.price + priceDelta),
    forecastScore: Math.max(0, Math.min(100, it.forecastScore + scoreDelta)),
    trend: Math.max(-1, Math.min(1, it.trend + trendDelta)),
  };
}

class MockAPI {
  constructor() {
    this.items = initialItems.map((x) => ({ ...x }));
    this.rate = { limit: 1000, remaining: 1000, resetSeconds: 3600 };
    this.failNext = null; // 'network' | 'rate_limit' | 'server'
    this.useQuotaPerCall = 3;
  }

  _consumeQuota(n = this.useQuotaPerCall) {
    this.rate.remaining = Math.max(0, this.rate.remaining - n);
  }

  _maybeError() {
    // 5% random network error
    if (Math.random() < 0.05) return { type: 'network', message: 'Network unreachable' };
    // If quota depleted -> rate limit error
    if (this.rate.remaining <= 0) return { type: 'rate_limit', message: 'HTTP 429: Too Many Requests' };
    // Explicit failure flag
    if (this.failNext) {
      const type = this.failNext; this.failNext = null; return { type, message: `${type} failure (forced)` };
    }
    return null;
  }

  async fetchWatchedItems() {
    // Simulate latency
    await sleep(200 + Math.random() * 300);

    const err = this._maybeError();
    if (err) throw err;

    this._consumeQuota();

    // Mutate some items to trigger advice changes over time
    this.items = this.items.map(mutateItem);

    // Occasionally create a bigger change to trigger notifications
    if (Math.random() < 0.1) {
      const idx = Math.floor(Math.random() * this.items.length);
      this.items[idx] = mutateItem(mutateItem(this.items[idx]));
    }

    // Decrease resetSeconds
    if (this.rate.resetSeconds > 0) this.rate.resetSeconds -= 30; // assume ~30s per poll
    if (this.rate.resetSeconds <= 0) {
      this.rate.resetSeconds = 3600; // reset hourly
      this.rate.remaining = this.rate.limit; // refill quota
    }

    return {
      items: this.items.map((x) => ({ ...x })),
      rateLimit: { ...this.rate },
    };
  }
}

function sleep(ms) { return new Promise((res) => setTimeout(res, ms)); }

export const api = new MockAPI();
