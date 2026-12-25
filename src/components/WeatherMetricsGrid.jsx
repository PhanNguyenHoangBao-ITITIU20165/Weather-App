import {
  Thermometer,
  Droplets,
  Wind,
  Sun,
  CloudRain,
} from 'lucide-react';
import {
  convertTemp,
  formatWindSpeed,
  getUvDescription,
  getWindDirection,
} from '../utils/formatters';

export default function WeatherMetricsGrid({ current, unit }) {
  const feelsLike = convertTemp(current.apparentTemperature, unit);
  const actualTemp = convertTemp(current.temperature, unit);
  const tempDiff =
    feelsLike !== '--' && actualTemp !== '--' ? feelsLike - actualTemp : 0;

  let feelsHint = 'Tương đương nhiệt độ thực';
  if (tempDiff >= 2) feelsHint = 'Cảm giác nóng hơn thực tế';
  else if (tempDiff <= -2) feelsHint = 'Cảm giác mát hơn thực tế';

  const uvInfo = getUvDescription(current.uvIndex);
  const windDir = getWindDirection(current.windDirection);
  const expectedRain = current.expectedRain24h ?? 0;

  const cards = [
    {
      id: 'feels-like',
      label: 'Cảm giác thực tế',
      value: `${feelsLike}°`,
      sub: feelsHint,
      icon: Thermometer,
      iconBg: 'bg-orange-400/20 text-orange-200',
    },
    {
      id: 'humidity',
      label: 'Độ ẩm',
      value: `${Math.round(current.humidity)}%`,
      sub:
        current.humidity > 80
          ? 'Không khí khá ẩm'
          : current.humidity < 40
            ? 'Không khí hanh khô'
            : 'Độ ẩm dễ chịu',
      icon: Droplets,
      iconBg: 'bg-sky-400/20 text-sky-200',
    },
    {
      id: 'wind',
      label: 'Tốc độ gió',
      value: formatWindSpeed(current.windSpeed, unit),
      sub: windDir ? `Hướng gió ${windDir} (${Math.round(current.windDirection)}°)` : 'Gió nhẹ ổn định',
      icon: Wind,
      iconBg: 'bg-teal-400/20 text-teal-200',
    },
    {
      id: 'uv',
      label: 'Chỉ số UV',
      value: Number(current.uvIndex).toFixed(1).replace(/\.0$/, ''),
      sub: uvInfo.label,
      subClass: uvInfo.color,
      icon: Sun,
      iconBg: 'bg-amber-400/20 text-amber-200',
    },
    {
      id: 'rain',
      label: 'Lượng mưa dự kiến',
      value: `${expectedRain.toFixed(1)} mm`,
      sub:
        expectedRain > 10
          ? 'Mưa đáng kể trong 24 giờ tới'
          : expectedRain > 0.2
            ? 'Có mưa nhẹ rải rác'
            : 'Khả năng cao trời khô ráo',
      icon: CloudRain,
      iconBg: 'bg-indigo-400/20 text-indigo-200',
    },
  ];

  return (
    <section
      aria-label="Chỉ số thời tiết chi tiết"
      className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5"
    >
      {cards.map((card, index) => {
        const Icon = card.icon;
        const isLastOdd = index === cards.length - 1;
        return (
          <div
            key={card.id}
            className={`glass-panel group rounded-3xl p-4 sm:p-5 transition duration-300 hover:bg-white/[0.15] hover:-translate-y-0.5 ${
              isLastOdd ? 'col-span-2 md:col-span-1' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium uppercase tracking-wider text-white/65">
                {card.label}
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>

            <p className="mt-3 text-2xl font-semibold tracking-tight text-white tabular-nums sm:text-[1.7rem]">
              {card.value}
            </p>

            <p className={`mt-1.5 text-xs leading-snug ${card.subClass || 'text-white/65'}`}>
              {card.sub}
            </p>
          </div>
        );
      })}
    </section>
  );
}
