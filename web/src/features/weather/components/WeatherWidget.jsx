import React, { useState, useEffect } from 'react';
import { getCurrentWeather } from '../../weather/api/weatherApi';

export default function WeatherWidget() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchWeather = async () => {
      try {
        const response = await getCurrentWeather();
        if (isMounted) {
          if (response.data && response.data.success) {
            setData(response.data.data);
          } else {
            setError(true);
          }
        }
      } catch {
        if (isMounted) setError(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchWeather();
    return () => {
      isMounted = false;
    };
  }, []);

  if (error) {
    return (
      <div className="panel p-5 flex flex-col justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-fg-muted">
          Local Weather
        </p>
        <p className="text-[14px] text-fg-secondary mt-2">
          Weather telemetry unavailable right now.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="panel p-5 animate-pulse space-y-3">
        <div className="h-3 w-24 rounded bg-surface-subtle" />
        <div className="h-7 w-28 rounded bg-surface-subtle" />
        <div className="h-3 w-40 rounded bg-surface-subtle" />
      </div>
    );
  }

  const conditions = ((data?.condition || '') + ' ' + (data?.description || '')).toLowerCase();
  const isClear = conditions.includes('clear') || conditions.includes('sun');
  const temp = data?.temperature != null ? Math.round(data.temperature) : '—';
  const advisory = isClear
    ? 'Clear conditions for drop-off and pickup.'
    : 'Plan your drop-off slot ahead of rain.';

  return (
    <div className="panel p-5 flex flex-col justify-between gap-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-fg-muted">
          {data.city || 'Cebu City, PH'}
        </p>
        <span className="tabular text-[12px] font-medium text-fg-muted">
          {data.humidity}% RH
        </span>
      </div>

      <div className="flex items-baseline gap-2.5">
        <span className="tabular text-[26px] font-semibold text-fg-primary tracking-[-0.02em] leading-none">
          {temp}&deg;C
        </span>
        <span className="text-[13px] font-medium text-fg-secondary capitalize truncate">
          {data.description || data.condition}
        </span>
      </div>

      <p className="text-[12px] text-fg-muted leading-snug">{advisory}</p>
    </div>
  );
}
