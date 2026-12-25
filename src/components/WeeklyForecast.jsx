import { CalendarDays, Droplets } from 'lucide-react';
import { getWeatherInfo } from '../utils/weatherCodes';
import { convertTemp, formatDayLabel } from '../utils/formatters';

export default function WeeklyForecast({ daily, currentTemp, unit }) {
  if (!daily || daily.length === 0) return null;

  const weekMin = Math.min(...daily.map((d) => d.tempMin));
  const weekMax = Math.max(...daily.map((d) => d.tempMax));
  const range = Math.max(weekMax - weekMin, 1);

  return (
    <section className="glass-panel rounded-[2rem] p-5 sm:p-6">
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/70">
        <CalendarDays className="h-3.5 w-3.5" />
        <h2>Dự báo 7 ngày tới</h2>
      </div>

      <div className="divide-y divide-white/10">
        {daily.map((day, index) => {
          const info = getWeatherInfo(day.weatherCode, 1);
          const Icon = info.Icon;
          const minDisplay = convertTemp(day.tempMin, unit);
          const maxDisplay = convertTemp(day.tempMax, unit);
          const pop = Math.round(day.precipitationProbabilityMax ?? 0);

          const leftPercent = ((day.tempMin - weekMin) / range) * 100;
          const widthPercent = Math.max(
            ((day.tempMax - day.tempMin) / range) * 100,
            6
          );

          // Current temperature dot on "Hôm nay" row
          const showDot = index === 0 && currentTemp != null;
          const clampedCurrent = Math.min(
            Math.max(currentTemp ?? day.tempMin, day.tempMin),
            day.tempMax
          );
          const dotPercent = ((clampedCurrent - weekMin) / range) * 100;

          return (
            <div
              key={day.date}
              className="grid grid-cols-[72px_56px_1fr] items-center gap-3 py-3 sm:grid-cols-[92px_84px_1fr] sm:gap-4"
            >
              {/* Day label */}
              <span
                className={`text-sm font-medium ${
                  index === 0 ? 'text-white font-semibold' : 'text-white/85'
                }`}
              >
                {formatDayLabel(day.date, index)}
              </span>

              {/* Icon & precipitation chance */}
              <div className="flex items-center gap-2">
                <Icon
                  className={`h-5 w-5 shrink-0 ${info.iconColor}`}
                  strokeWidth={1.9}
                  aria-label={info.label}
                />
                {pop >= 20 ? (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-sky-300 tabular-nums">
                    <Droplets className="h-3 w-3 hidden sm:inline" />
                    {pop}%
                  </span>
                ) : (
                  <span className="text-[11px] text-white/0 select-none">0%</span>
                )}
              </div>

              {/* Min-Max temperature bar */}
              <div className="flex items-center gap-2.5 sm:gap-3.5">
                <span className="w-8 text-right text-sm font-medium text-white/65 tabular-nums">
                  {minDisplay}°
                </span>

                <div className="relative h-1.5 flex-1 overflow-visible rounded-full bg-black/25">
                  <div
                    className="absolute top-0 bottom-0 rounded-full"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${widthPercent}%`,
                      background:
                        'linear-gradient(90deg, #38bdf8 0%, #fde047 55%, #fb923c 100%)',
                    }}
                  />
                  {showDot && (
                    <span
                      className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-900/60 bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                      style={{ left: `${dotPercent}%` }}
                      title="Nhiệt độ hiện tại"
                    />
                  )}
                </div>

                <span className="w-8 text-left text-sm font-semibold text-white tabular-nums">
                  {maxDisplay}°
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
