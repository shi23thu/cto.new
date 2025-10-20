import { NextRequest, NextResponse } from 'next/server';
import { computeIndicators } from '@/lib/indicators';
import { forecast as computeForecast } from '@/lib/forecast';
import { fetchBaseInfo, fetchPrices } from '@/lib/data';
import type { ItemDataResponse } from '@/lib/types';

export async function GET(req: NextRequest, { params }: { params: { marketHashName: string } }) {
  const marketHashName = decodeURIComponent(params.marketHashName);
  const { searchParams } = new URL(req.url);
  const refreshPrices = searchParams.get('refresh') === '1';
  const refreshBase = searchParams.get('refreshBase') === '1';

  const [pricesRes, baseRes] = await Promise.all([
    fetchPrices(marketHashName, { refresh: refreshPrices }),
    fetchBaseInfo(marketHashName, { refresh: refreshBase })
  ]);

  const indicators = computeIndicators(pricesRes.data);
  const forecasts = computeForecast(pricesRes.data);

  const payload: ItemDataResponse = {
    baseInfo: baseRes.data,
    prices: pricesRes.data,
    lastUpdated: pricesRes.updatedAt,
    baseInfoLastUpdated: baseRes.updatedAt,
    indicators,
    forecasts
  };

  return NextResponse.json(payload, { headers: { 'Cache-Control': 'no-store' } });
}
