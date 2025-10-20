import { createStore } from './state.js';
import { Poller } from './poller.js';
import { api } from './mockApi.js';
import { computeAdviceMap } from './advice.js';
import { Toasts } from './notifications.js';
import { renderAPIUsage, renderErrors, renderItems, renderStatus } from './ui.js';

const store = createStore({
  items: [],
  adviceMap: new Map(),
  lastSync: null,
  nextSyncAt: null,
  polling: true,
  rateLimit: { limit: 1000, remaining: 1000, resetSeconds: 3600 },
  error: null,
});

const toasts = new Toasts(document.getElementById('toast-root'));

function onData({ items, rateLimit }) {
  const prevAdviceMap = store.get().adviceMap;
  const nextAdviceMap = computeAdviceMap(items);

  // Notify changes
  for (const item of items) {
    const prevAdvice = prevAdviceMap.get(item.id);
    const nextAdvice = nextAdviceMap.get(item.id);
    if (prevAdvice && nextAdvice && prevAdvice !== nextAdvice) {
      toasts.show({
        title: `Advice changed: ${item.name}`,
        desc: `${prevAdvice.toUpperCase()} → ${nextAdvice.toUpperCase()}`,
        variant: nextAdvice === 'buy' ? 'success' : nextAdvice === 'sell' ? 'error' : 'warn',
        timeoutMs: 6000,
      });
    }
  }

  store.set({
    items,
    adviceMap: nextAdviceMap,
    lastSync: new Date(),
    rateLimit,
    error: null,
  });
}

function onError(err) {
  let message = 'Unknown error';
  if (err && err.type === 'rate_limit') message = 'Rate limit reached. Slowing down…';
  else if (err && err.type === 'network') message = 'Network error. Retrying…';
  else if (err && err.message) message = err.message;

  toasts.show({ title: 'Sync error', desc: message, variant: 'error' });
  if (err && err.type === 'rate_limit') {
    const rl = store.get().rateLimit || { limit: 0, remaining: 0, resetSeconds: 0 };
    store.set({ error: message, rateLimit: { ...rl, remaining: 0 } });
  } else {
    store.set({ error: message });
  }
}

function onSchedule(nextInMs) {
  const nextSyncAt = new Date(Date.now() + nextInMs);
  store.set({ nextSyncAt });
}

const poller = new Poller({
  baseDelayMs: 30_000,
  jitterMs: 30_000,
  maxDelayMs: 10 * 60_000,
  backoffFactor: 2,
  async run() {
    const res = await api.fetchWatchedItems();
    onData(res);
  },
  onError,
  onSchedule,
});

// Wire UI
const unsubscribe = store.subscribe((s) => {
  renderItems(document.getElementById('items'), s.items, s.adviceMap);
  renderAPIUsage(document.getElementById('api-usage'), s.rateLimit);
  renderErrors(document.getElementById('errors'), s.error);
  renderStatus(document.getElementById('status'), s);
});

// Controls
const btn = document.getElementById('toggle-polling');
btn.addEventListener('click', () => {
  const s = store.get();
  if (s.polling) {
    poller.pause();
    store.set({ polling: false, nextSyncAt: null });
    btn.textContent = 'Resume Polling';
  } else {
    poller.resume();
    store.set({ polling: true });
    btn.textContent = 'Pause Polling';
  }
});

// Startup
poller.start();

// Expose for testing
window.__app = { poller, store, api, toasts };
