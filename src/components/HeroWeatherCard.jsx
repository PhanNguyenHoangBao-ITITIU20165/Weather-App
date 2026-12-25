import { Heart, MapPin, ArrowUp, ArrowDown } from 'lucide-react';
import { getWeatherInfo } from '../utils/weatherCodes';
import { convertTemp, formatLocalDateTime } from '../utils/formatters';

export default function HeroWeatherCard({
  city,
  weather,
  unit,
  isFavorite,
  onToggleFavorite,
}) {
  const { current, timezone } = weather;
  const info = getWeatherInfo(current.weatherCode, current.isDay);
  const WeatherIcon = info.Icon;

  const temp = convertTemp(current.temperature, unit);
  const maxTemp = convertTemp(current.todayMax, unit);
  const minTemp = convertTemp(current.todayMin, unit);
  const subtitle = [city.admin1, city.country].filter(Boolean).join(', ');
  const localTimeText = formatLocalDateTime(timezone);

  return (
    <section className="glass-panel relative overflow-hidden rounded-[2rem] p-6 sm:p-8 lg:p-10">
      {/* Subtle decorative glow inside hero card */}
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-30 blur-3xl"
        style={{
          background: current.isDay
            ? 'radial-gradient(circle, rgba(253,224,71,0.7) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(129,140,248,0.75) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Location & Meta */}
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-white/75" />
                <h2 className="truncate text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-4xl">
                  {city.name}
                </h2>
              </div>
              {subtitle && (
                <p className="mt-1 pl-6 text-sm text-white/70">{subtitle}</p>
              )}
              <p className="mt-1.5 pl-6 text-xs font-medium text-white/60 sm:text-sm">
                {localTimeText}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pl-6 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-3 py-1 text-xs font-medium text-white/95 backdrop-blur-md">
              <WeatherIcon className={`h-3.5 w-3.5 ${info.iconColor}`} />
              {info.label}
            </span>

            <button
              type="button"
              onClick={onToggleFavorite}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition backdrop-blur-md cursor-pointer ${
                isFavorite
                  ? 'border-rose-300/50 bg-rose-500/25 text-rose-100 hover:bg-rose-500/35'
                  : 'border-white/20 bg-white/10 text-white/85 hover:bg-white/20'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 transition ${
                  isFavorite ? 'fill-rose-300 text-rose-300' : ''
                }`}
              />
              {isFavorite ? 'Đã yêu thích' : 'Lưu yêu thích'}
            </button>
          </div>
        </div>

        {/* Right: Main Temperature & High/Low */}
        <div className="flex items-center justify-between gap-6 pl-6 sm:pl-0 sm:justify-end">
          <div className="flex flex-col items-start sm:items-end">
            <div className="flex items-start leading-none">
              <span className="text-7xl font-light tracking-tighter text-white tabular-nums sm:text-8xl">
                {temp}
              </span>
              <span className="mt-2 text-3xl font-light text-white/80 sm:text-4xl">
                °{unit}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-4 text-sm font-medium text-white/85 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <ArrowUp className="h-3.5 w-3.5 text-amber-300" />
                Cao: {maxTemp}°
              </span>
              <span className="inline-flex items-center gap-1">
                <ArrowDown className="h-3.5 w-3.5 text-sky-300" />
                Thấp: {minTemp}°
              </span>
            </div>
          </div>

          <div className="hidden h-24 w-24 items-center justify-center rounded-3xl border border-white/15 bg-white/10 shadow-inner sm:flex lg:h-28 lg:w-28">
            <WeatherIcon
              className={`h-14 w-14 lg:h-16 lg:w-16 drop-shadow-[0_6px_18px_rgba(0,0,0,0.28)] ${info.iconColor}`}
              strokeWidth={1.6}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
