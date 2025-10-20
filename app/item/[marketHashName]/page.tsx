"use client";

import { useEffect, useMemo, useState, useTransition } from 'react';
import { ChartCard } from '@/components/ChartCard';
import { ForecastCard } from '@/components/ForecastCard';
import { DecisionCard } from '@/components/DecisionCard';
import { MetricsPanel } from '@/components/MetricsPanel';
import type { ItemDataResponse } from '@/lib/types';
import Link from 'next/link';

export default function ItemPage({ params }: { params: { marketHashName: string } }) {
  const marketHashName = decodeURIComponent(params.marketHashName);
  const [data, setData] = useState<ItemDataResponse | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const title = `${marketHashName} — Item Analytics`;

  const load = (opts?: { refresh?: boolean; refreshBase?: boolean }) => {
    setError(null);
    startTransition(async () => {
      try {
        const qs = new URLSearchParams();
        if (opts?.refresh) qs.set('refresh', '1');
        if (opts?.refreshBase) qs.set('refreshBase', '1');
        const res = await fetch(`/api/item/${encodeURIComponent(marketHashName)}?` + qs.toString(), { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to load');
        const json = (await res.json()) as ItemDataResponse;
        setData(json);
      } catch (e: any) {
        setError(e?.message || 'Unknown error');
      }
    });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marketHashName]);

  const series = data?.prices ?? [];
  const sma = data?.indicators.sma ?? [];
  const ema = data?.indicators.ema ?? [];

  const baseInfo = data?.baseInfo;

  const statusText = useMemo(() => {
    if (!data) return '';
    const p = new Date(data.lastUpdated).toLocaleString();
    const b = new Date(data.baseInfoLastUpdated).toLocaleString();
    const priceFresh = Date.now() - (data.lastUpdated || 0) < 60 * 60 * 1000; // 1h
    const baseFresh = Date.now() - (data.baseInfoLastUpdated || 0) < 24 * 60 * 60 * 1000; // 24h
    return `Prices: ${p} (${priceFresh ? 'fresh' : 'stale'}) · Base info: ${b} (${baseFresh ? 'fresh' : 'stale'})`;
  }, [data]);

  return (
    <div className="grid" aria-busy={isPending || !data} aria-live="polite">
      <section className="card" aria-labelledby="item-heading">
        <div className="row space-between">
          <h1 id="item-heading" className="h1">{marketHashName}</h1>
          <div className="row" role="group" aria-label="Actions">
            <button className="btn secondary" onClick={() => load({ refreshBase: true })} disabled={isPending} aria-label="Refresh base info cache">
              Refresh base
            </button>
            <button className="btn" onClick={() => load({ refresh: true })} disabled={isPending} aria-label="Refresh prices">
              Refresh prices
            </button>
          </div>
        </div>
        <p className="muted small" id="status-line">{statusText}</p>
        <p className="small">
          <Link href="/" className="btn secondary" aria-label="Back to home">Back</Link>
        </p>
        {baseInfo?.description && (
          <p className="muted">{baseInfo.description}</p>
        )}
        {error && (
          <div role="alert" className="badge red">{error}</div>
        )}
      </section>

      <div className="card" style={{ padding: 0 }}>
        {data && <ChartCard series={series} sma={sma} ema={ema} />}
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        {data && <ForecastCard forecasts={data.forecasts} />}
        {data && (
          <MetricsPanel
            indicators={data.indicators}
            lastUpdated={data.lastUpdated}
            baseInfoLastUpdated={data.baseInfoLastUpdated}
          />
        )}
      </div>

      {data && <DecisionCard indicators={data.indicators} />}
    </div>
  );
}
