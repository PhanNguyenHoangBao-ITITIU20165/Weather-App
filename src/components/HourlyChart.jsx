import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Droplets } from 'lucide-react';
import { getWeatherInfo } from '../utils/weatherCodes';
import { convertTemp, formatHourLabel } from '../utils/formatters';

function getAccentColors(weatherCode, isDay) {
  const info = getWeatherInfo(weatherCode, isDay);

  if (!info.isDay) {
    if (info.category === 'rain' || info.category === 'storm') {
      return { stroke: '#38bdf8', fillStart: '#38bdf8', fillEnd: '#38bdf8' };
    }
    return { stroke: '#a5b4fc', fillStart: '#818cf8', fillEnd: '#6366f1' };
  }

  switch (info.category) {
    case 'clear':
    case 'partlyCloudy':
      return { stroke: '#fbbf24', fillStart: '#fbbf24', fillEnd: '#f59e0b' };
    case 'rain':
    case 'storm':
    case 'snow':
      return { stroke: '#38bdf8', fillStart: '#38bdf8', fillEnd: '#0ea5e9' };
    default:
      return { stroke: '#93c5fd', fillStart: '#93c5fd', fillEnd: '#60a5fa' };
  }
}

function CustomTooltip({ active, payload, unit }) {
  if (!active || !payload || payload.length === 0) return null;

  const point = payload[0].payload;
  const info = getWeatherInfo(point.weatherCode, point.isDay);
  const Icon = info.Icon;

  return (
    <div className="glass-dropdown min-w-[165px] rounded-2xl px-3.5 py-2.5 text-xs text-white">
      <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-1.5">
        <span className="font-semibold text-white/95">{point.label}</span>
        <span className="inline-flex items-center gap-1 text-white/75">
          <Icon className={`h-3.5 w-3.5 ${info.iconColor}`} />
        </span>
      </div>

      <div className="mt-2 space-y-1.5">
        <div className="flex items-center justify-between gap-4">
          <span className="text-white/65">Nhiệt độ</span>
          <span className="text-sm font-semibold tabular-nums text-white">
            {point.temp}°{unit}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1 text-white/65">
            <Droplets className="h-3 w-3 text-sky-300" />
            Xác suất mưa
          </span>
          <span className="font-semibold tabular-nums text-sky-300">
            {point.rainProb}%
          </span>
        </div>

        <p className="pt-0.5 text-[11px] text-white/60">{info.label}</p>
      </div>
    </div>
  );
}

export default function HourlyChart({
  hourly,
  unit,
  weatherCode,
  isDay = 1,
}) {
  const [showRain, setShowRain] = useState(true);

  const accent = useMemo(
    () => getAccentColors(weatherCode, isDay),
    [weatherCode, isDay]
  );

  const chartData = useMemo(
    () =>
      (hourly || []).map((h) => ({
        time: h.time,
        label: h.isNow ? 'Bây giờ' : formatHourLabel(h.time),
        temp: convertTemp(h.temperature, unit),
        rainProb: Math.round(h.precipitationProbability ?? 0),
        weatherCode: h.weatherCode,
        isDay: h.isDay,
      })),
    [hourly, unit]
  );

  const tempDomain = useMemo(() => {
    const temps = chartData.map((d) => d.temp).filter((t) => typeof t === 'number');
    if (temps.length === 0) return ['auto', 'auto'];
    const min = Math.min(...temps);
    const max = Math.max(...temps);
    return [min - 2, max + 2];
  }, [chartData]);

  if (chartData.length === 0) return null;

  return (
    <div className="space-y-3">
      {/* Legend & Rain Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3 text-white/75">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: accent.stroke }}
            />
            Nhiệt độ (°{unit})
          </span>
          {showRain && (
            <span className="inline-flex items-center gap-1.5 text-sky-200/90">
              <span className="h-2.5 w-2.5 rounded-sm bg-sky-400/70" />
              Xác suất mưa (%)
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowRain((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
            showRain
              ? 'border-sky-300/45 bg-sky-400/20 text-sky-100 hover:bg-sky-400/30'
              : 'border-white/15 bg-white/8 text-white/70 hover:bg-white/15 hover:text-white'
          }`}
        >
          <Droplets className="h-3.5 w-3.5" />
          {showRain ? 'Ẩn xác suất mưa' : 'Hiện xác suất mưa'}
        </button>
      </div>

      {/* Responsive Chart Container */}
      <div className="h-64 w-full sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 12, right: showRain ? 4 : 10, left: -18, bottom: 0 }}
          >
            <defs>
              <linearGradient id="tempAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={accent.fillStart} stopOpacity={0.42} />
                <stop offset="95%" stopColor={accent.fillEnd} stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="3 4"
              vertical={false}
            />

            <XAxis
              dataKey="label"
              tick={{ fill: 'rgba(255,255,255,0.68)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={26}
            />

            <YAxis
              yAxisId="temp"
              domain={tempDomain}
              tick={{ fill: 'rgba(255,255,255,0.65)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}°`}
            />

            {showRain && (
              <YAxis
                yAxisId="rain"
                orientation="right"
                domain={[0, 100]}
                tick={{ fill: 'rgba(125,211,252,0.75)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
                width={34}
              />
            )}

            <Tooltip
              content={<CustomTooltip unit={unit} />}
              cursor={{ stroke: 'rgba(255,255,255,0.22)', strokeWidth: 1 }}
            />

            {showRain && (
              <Bar
                yAxisId="rain"
                dataKey="rainProb"
                fill="rgba(56, 189, 248, 0.34)"
                radius={[4, 4, 0, 0]}
                maxBarSize={14}
                isAnimationActive
              />
            )}

            <Area
              yAxisId="temp"
              type="monotone"
              dataKey="temp"
              stroke={accent.stroke}
              strokeWidth={2.6}
              fill="url(#tempAreaGradient)"
              activeDot={{
                r: 5,
                fill: '#ffffff',
                stroke: accent.stroke,
                strokeWidth: 2,
              }}
              dot={false}
              isAnimationActive
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
