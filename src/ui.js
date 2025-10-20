import { computeAdvice } from './advice.js';

export function renderItems(root, items, adviceMap) {
  root.innerHTML = '';
  for (const it of items) {
    const advice = adviceMap.get(it.id) || computeAdvice(it);
    const card = document.createElement('div');
    card.className = 'item';
    card.innerHTML = `
      <h3>${it.name}</h3>
      <div class="row"><span>Price</span><span>$${it.price.toFixed(2)}</span></div>
      <div class="row"><span>Forecast</span><span>${it.forecastScore}%</span></div>
      <div class="row"><span>Trend</span><span>${trendText(it.trend)}</span></div>
      <div class="row"><span>Advice</span><span class="badge ${advice}">${advice.toUpperCase()}</span></div>
    `;
    root.appendChild(card);
  }
}

export function renderAPIUsage(root, rateLimit) {
  const { limit, remaining, resetSeconds } = rateLimit || { limit: 0, remaining: 0, resetSeconds: 0 };
  const used = Math.max(0, limit - remaining);
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const level = remaining <= limit * 0.05 ? 'critical' : remaining <= limit * 0.2 ? 'low' : 'ok';
  const classes = level === 'critical' ? 'critical' : level === 'low' ? 'low' : '';

  root.innerHTML = `
    <div class="progress-wrap">
      <div class="progress ${classes}"><div style="width:${pct}%"></div></div>
    </div>
    <div>${remaining}/${limit} remaining</div>
    <div class="tip">Resets in ${formatDuration(resetSeconds)}</div>
  `;

  // Tips
  const tips = [];
  if (level !== 'ok') {
    tips.push('Tip: Reduce watch list or increase polling interval.');
    tips.push('Tip: Batch requests and avoid manual refresh spamming.');
  }
  if (level === 'critical') tips.push('Consider upgrading your plan for higher quota.');

  if (tips.length) {
    const tipEl = document.createElement('div');
    tipEl.className = 'tip';
    tipEl.textContent = tips.join(' ');
    root.appendChild(tipEl);
  }
}

export function renderErrors(root, error) {
  root.textContent = error ? String(error) : '';
}

export function renderStatus(root, state) {
  const last = state.lastSync ? formatTime(state.lastSync) : '—';
  const next = state.nextSyncAt ? formatTime(state.nextSyncAt) : (state.polling ? 'Scheduling…' : 'Paused');
  root.textContent = `Last sync: ${last} • Next: ${next}`;
}

function formatTime(date) {
  try {
    return new Date(date).toLocaleTimeString();
  } catch {
    return '—';
  }
}

function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m < 60) return `${m}m ${r}s`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return `${h}h ${rm}m`;
}

function trendText(t) {
  if (t > 0.2) return `↑ ${(t * 100).toFixed(0)}%`;
  if (t < -0.2) return `↓ ${Math.abs(t * 100).toFixed(0)}%`;
  return `${(t * 100).toFixed(0)}%`;
}
