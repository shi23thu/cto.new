"use client";

import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import type { PricePoint } from '@/lib/types';

const Line = dynamic(() => import('react-chartjs-2').then((m) => m.Line), { ssr: false });
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  TimeScale,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import 'chartjs-adapter-date-fns';

ChartJS.register(LineElement, PointElement, LinearScale, TimeScale, Tooltip, Legend, Filler);

export function ChartCard({ series, sma, ema }: { series: PricePoint[]; sma: number[]; ema: number[] }) {
  const data = useMemo(() => {
    return {
      labels: series.map((p) => p.t),
      datasets: [
        {
          label: 'Price',
          data: series.map((p) => p.p),
          borderColor: '#60a5fa',
          backgroundColor: 'rgba(96,165,250,0.1)',
          fill: true,
          tension: 0.2,
          borderWidth: 2,
          pointRadius: 0
        },
        {
          label: 'SMA',
          data: sma,
          borderColor: '#fbbf24',
          backgroundColor: 'transparent',
          fill: false,
          tension: 0.1,
          borderWidth: 2,
          pointRadius: 0
        },
        {
          label: 'EMA',
          data: ema,
          borderColor: '#34d399',
          backgroundColor: 'transparent',
          fill: false,
          tension: 0.1,
          borderWidth: 2,
          pointRadius: 0
        }
      ]
    };
  }, [series, sma, ema]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' as const },
    plugins: {
      legend: { labels: { color: '#cbd5e1' } },
      tooltip: {}
    },
    scales: {
      x: {
        type: 'time' as const,
        time: { unit: 'day' as const, tooltipFormat: 'PPpp' },
        ticks: { color: '#9aa5b1' },
        grid: { color: '#1f2937' }
      },
      y: {
        ticks: { color: '#9aa5b1' },
        grid: { color: '#1f2937' }
      }
    }
  }), []);

  return (
    <figure className="card" aria-labelledby="chart-title">
      <figcaption id="chart-title" className="h2">7-day Price</figcaption>
      <div style={{ height: 360 }} role="img" aria-label="Seven day price chart with moving averages">
        <Line data={data} options={options} aria-hidden={false} />
      </div>
    </figure>
  );
}
