import type { ItemBaseInfo, PricePoint } from './types';

// Simple in-memory caches for demo purposes
const priceCache = new Map<string, { data: PricePoint[]; updatedAt: number }>();
const baseInfoCache = new Map<string, { data: ItemBaseInfo; updatedAt: number }>();

const ONE_HOUR = 3600_000;
const ONE_DAY = 24 * ONE_HOUR;

export function getCachedPrices(key: string) {
  const entry = priceCache.get(key);
  return entry ? { ...entry } : undefined;
}

export function setCachedPrices(key: string, data: PricePoint[]) {
  priceCache.set(key, { data, updatedAt: Date.now() });
}

export function getCachedBaseInfo(key: string) {
  const entry = baseInfoCache.get(key);
  return entry ? { ...entry } : undefined;
}

export function setCachedBaseInfo(key: string, data: ItemBaseInfo) {
  baseInfoCache.set(key, { data, updatedAt: Date.now() });
}

export function isPriceCacheFresh(key: string) {
  const e = priceCache.get(key);
  if (!e) return false;
  return Date.now() - e.updatedAt < ONE_HOUR; // price cache 1h
}

export function isBaseInfoCacheFresh(key: string) {
  const e = baseInfoCache.get(key);
  if (!e) return false;
  return Date.now() - e.updatedAt < ONE_DAY; // base info cache 24h
}

export function getCacheStatus(key: string) {
  const price = priceCache.get(key);
  const base = baseInfoCache.get(key);
  return {
    priceLastUpdated: price?.updatedAt ?? 0,
    baseInfoLastUpdated: base?.updatedAt ?? 0,
    priceFresh: price ? isPriceCacheFresh(key) : false,
    baseInfoFresh: base ? isBaseInfoCacheFresh(key) : false
  };
}
