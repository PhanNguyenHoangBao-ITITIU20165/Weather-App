import { useState } from 'react';
import { Clock, Droplets, List, LineChart } from 'lucide-react';
import { getWeatherInfo } from '../utils/weatherCodes';
import { convertTemp, formatHourLabel } from '../utils/formatters';
import HourlyChart from './HourlyChart';

export default function HourlyForecast({ hourly, unit, weatherCode, isDay = 1 }) {
  const [viewMode, setViewMode] = useState('list');

  if (!hourly || hourly.length === 0) return null;

  return (
    <section className="glass-panel rounded-[2rem] p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/70">
          <Clock className="h-3.5 w-3.5" />
          <h2>Dự báo 24 giờ tới</h2>
        </div>

        {/* Segmented Tab Switch: Danh sách / Biểu đồ */}
        <div
          role="tablist"
          aria-label="Chế độ xem dự báo 24 giờ"
          className="flex items-center rounded-full border border-white/15 bg-black/20 p-0.5 backdrop-blur-md"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
              viewMode === 'list'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-white/75 hover:text-white'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Danh sách
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'chart'}
            onClick={() => setViewMode('chart')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
              viewMode === 'chart'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-white/75 hover:text-white'
            }`}
          >
            <LineChart className="h-3.5 w-3.5" />
            Biểu đồ
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="hourly-scroll -mx-1 flex gap-2.5 overflow-x-auto px-1 pb-3">
          {hourly.map((hour) => {
            const info = getWeatherInfo(hour.weatherCode, hour.isDay);
            const Icon = info.Icon;
            const temp = convertTemp(hour.temperature, unit);
            const pop = Math.round(hour.precipitationProbability ?? 0);

            return (
              <div
                key={hour.time}
                className={`flex min-w-[74px] flex-col items-center justify-between gap-2.5 rounded-2xl border px-3 py-3.5 transition ${
                  hour.isNow
                    ? 'border-white/40 bg-white/22 shadow-md'
                    : 'border-white/10 bg-white/[0.06] hover:bg-white/[0.12]'
                }`}
              >
                <span
                  className={`text-xs font-medium tabular-nums ${
                    hour.isNow ? 'text-white' : 'text-white/70'
                  }`}
                >
                  {hour.isNow ? 'Bây giờ' : formatHourLabel(hour.time)}
                </span>

                <div className="flex flex-col items-center gap-1">
                  <Icon
                    className={`h-6 w-6 ${info.iconColor}`}
                    strokeWidth={1.8}
                    aria-label={info.label}
                  />
                  <span
                    className={`flex h-4 items-center gap-0.5 text-[10px] font-medium tabular-nums ${
                      pop >= 20 ? 'text-sky-300' : 'text-transparent'
                    }`}
                  >
                    <Droplets className="h-2.5 w-2.5" />
                    {pop}%
                  </span>
                </div>

                <span className="text-base font-semibold text-white tabular-nums">
                  {temp}°
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <HourlyChart
          hourly={hourly}
          unit={unit}
          weatherCode={weatherCode}
          isDay={isDay}
        />
      )}
    </section>
  );
}
