"use client";

import type { Forecasts } from '@/lib/types';

export function ForecastCard({ forecasts }: { forecasts: Forecasts }) {
  const rows: { key: keyof Forecasts; label: string }[] = [
    { key: '1h', label: 'Next 1 hour' },
    { key: '24h', label: 'Next 24 hours' },
    { key: '7d', label: 'Next 7 days' }
  ];
  return (
    <section className="card" aria-labelledby="forecast-heading">
      <h2 id="forecast-heading" className="h2">Forecasts</h2>
      <table className="table" aria-describedby="forecast-caption">
        <caption id="forecast-caption" className="small">Point estimates with 95% confidence bands</caption>
        <thead>
          <tr>
            <th scope="col">Horizon</th>
            <th scope="col">Point</th>
            <th scope="col">Low</th>
            <th scope="col">High</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, label }) => (
            <tr key={key}>
              <th scope="row">{label}</th>
              <td className="mono">{forecasts[key].point.toFixed(2)}</td>
              <td className="mono">{forecasts[key].low.toFixed(2)}</td>
              <td className="mono">{forecasts[key].high.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
