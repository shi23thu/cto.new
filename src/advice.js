// Given an item with fields { id, name, price, forecastScore, trend }, produce advice: buy/sell/hold
export function computeAdvice(item) {
  // Simple heuristic:
  // - High forecastScore and uptrend -> buy
  // - Low forecastScore and downtrend -> sell
  // - Otherwise hold
  const s = item.forecastScore; // 0..100
  const t = item.trend; // -1..1
  if (s >= 66 && t > 0.1) return 'buy';
  if (s <= 34 && t < -0.1) return 'sell';
  return 'hold';
}

export function computeAdviceMap(items) {
  const map = new Map();
  for (const it of items) map.set(it.id, computeAdvice(it));
  return map;
}
