export type PricePoint = { t: number; p: number };

export type ItemBaseInfo = {
  marketHashName: string;
  appId: number;
  iconUrl?: string;
  type?: string;
  rarity?: string;
  description?: string;
};

export type ItemDataResponse = {
  baseInfo: ItemBaseInfo;
  prices: PricePoint[]; // sorted ascending by time (ms)
  lastUpdated: number; // ms
  baseInfoLastUpdated: number; // ms
  indicators: Indicators;
  forecasts: Forecasts;
};

export type Indicators = {
  sma: number[]; // aligned to prices length
  ema: number[]; // aligned to prices length
  rsi: number[]; // aligned to prices length
  volatility: number; // std dev of returns
};

export type ForecastHorizon = '1h' | '24h' | '7d';
export type ForecastPoint = { point: number; low: number; high: number };
export type Forecasts = Record<ForecastHorizon, ForecastPoint>;
