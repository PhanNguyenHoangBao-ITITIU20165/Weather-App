import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  Snowflake,
  CloudLightning,
} from 'lucide-react';

/**
 * WMO Weather interpretation codes mapped to Vietnamese descriptions,
 * icon components (lucide-react), and atmospheric theme groups.
 */
const WEATHER_CODE_MAP = {
  0: { label: 'Trời quang', category: 'clear', dayIcon: Sun, nightIcon: Moon },
  1: { label: 'Chủ yếu trời quang', category: 'clear', dayIcon: Sun, nightIcon: Moon },
  2: { label: 'Ít mây', category: 'partlyCloudy', dayIcon: CloudSun, nightIcon: CloudMoon },
  3: { label: 'Nhiều mây', category: 'cloudy', dayIcon: Cloud, nightIcon: Cloud },
  45: { label: 'Có sương mù', category: 'fog', dayIcon: CloudFog, nightIcon: CloudFog },
  48: { label: 'Sương mù đọng băng', category: 'fog', dayIcon: CloudFog, nightIcon: CloudFog },
  51: { label: 'Mưa phùn nhẹ', category: 'rain', dayIcon: CloudDrizzle, nightIcon: CloudDrizzle },
  53: { label: 'Mưa phùn vừa', category: 'rain', dayIcon: CloudDrizzle, nightIcon: CloudDrizzle },
  55: { label: 'Mưa phùn dày', category: 'rain', dayIcon: CloudDrizzle, nightIcon: CloudDrizzle },
  56: { label: 'Mưa phùn đóng băng nhẹ', category: 'snow', dayIcon: CloudSnow, nightIcon: CloudSnow },
  57: { label: 'Mưa phùn đóng băng dày', category: 'snow', dayIcon: CloudSnow, nightIcon: CloudSnow },
  61: { label: 'Mưa nhẹ', category: 'rain', dayIcon: CloudRain, nightIcon: CloudRain },
  63: { label: 'Mưa vừa', category: 'rain', dayIcon: CloudRain, nightIcon: CloudRain },
  65: { label: 'Mưa to', category: 'rain', dayIcon: CloudRainWind, nightIcon: CloudRainWind },
  66: { label: 'Mưa lạnh nhẹ', category: 'snow', dayIcon: CloudSnow, nightIcon: CloudSnow },
  67: { label: 'Mưa lạnh to', category: 'snow', dayIcon: CloudSnow, nightIcon: CloudSnow },
  71: { label: 'Tuyết rơi nhẹ', category: 'snow', dayIcon: CloudSnow, nightIcon: CloudSnow },
  73: { label: 'Tuyết rơi vừa', category: 'snow', dayIcon: CloudSnow, nightIcon: CloudSnow },
  75: { label: 'Tuyết rơi dày', category: 'snow', dayIcon: Snowflake, nightIcon: Snowflake },
  77: { label: 'Mưa tuyết hạt', category: 'snow', dayIcon: Snowflake, nightIcon: Snowflake },
  80: { label: 'Mưa rào nhẹ', category: 'rain', dayIcon: CloudRain, nightIcon: CloudRain },
  81: { label: 'Mưa rào vừa', category: 'rain', dayIcon: CloudRain, nightIcon: CloudRain },
  82: { label: 'Mưa rào rất to', category: 'rain', dayIcon: CloudRainWind, nightIcon: CloudRainWind },
  85: { label: 'Mưa tuyết nhẹ', category: 'snow', dayIcon: CloudSnow, nightIcon: CloudSnow },
  86: { label: 'Mưa tuyết dày', category: 'snow', dayIcon: Snowflake, nightIcon: Snowflake },
  95: { label: 'Có dông', category: 'storm', dayIcon: CloudLightning, nightIcon: CloudLightning },
  96: { label: 'Dông kèm mưa đá nhẹ', category: 'storm', dayIcon: CloudLightning, nightIcon: CloudLightning },
  99: { label: 'Dông kèm mưa đá lớn', category: 'storm', dayIcon: CloudLightning, nightIcon: CloudLightning },
};

const ICON_COLOR_MAP = {
  clear: 'text-amber-300',
  partlyCloudy: 'text-amber-200',
  cloudy: 'text-slate-200',
  fog: 'text-slate-300',
  rain: 'text-sky-300',
  snow: 'text-cyan-100',
  storm: 'text-yellow-300',
};

export function getWeatherInfo(code, isDay = 1) {
  const entry = WEATHER_CODE_MAP[code] || {
    label: 'Không xác định',
    category: 'cloudy',
    dayIcon: Cloud,
    nightIcon: Cloud,
  };
  const daytime = Boolean(isDay);
  const Icon = daytime ? entry.dayIcon : entry.nightIcon;
  const iconColor =
    !daytime && entry.category === 'clear'
      ? 'text-indigo-200'
      : !daytime && entry.category === 'partlyCloudy'
        ? 'text-indigo-100'
        : ICON_COLOR_MAP[entry.category];

  return {
    label: entry.label,
    category: entry.category,
    Icon,
    iconColor,
    isDay: daytime,
  };
}

/**
 * Dynamic atmospheric background gradients inspired by Apple Weather.
 */
export function getBackgroundTheme(code, isDay = 1) {
  const info = getWeatherInfo(code, isDay);

  if (!info.isDay) {
    if (info.category === 'rain' || info.category === 'storm') {
      return {
        gradient: 'linear-gradient(135deg, #050814 0%, #0f172a 45%, #1e293b 100%)',
        orb1: 'rgba(56, 189, 248, 0.16)',
        orb2: 'rgba(99, 102, 241, 0.18)',
      };
    }
    if (info.category === 'cloudy' || info.category === 'fog') {
      return {
        gradient: 'linear-gradient(135deg, #0b1120 0%, #1e293b 52%, #334155 100%)',
        orb1: 'rgba(148, 163, 184, 0.16)',
        orb2: 'rgba(71, 85, 105, 0.24)',
      };
    }
    return {
      gradient: 'linear-gradient(135deg, #020617 0%, #0f172a 48%, #1e1b4b 100%)',
      orb1: 'rgba(99, 102, 241, 0.22)',
      orb2: 'rgba(56, 189, 248, 0.15)',
    };
  }

  switch (info.category) {
    case 'clear':
      return {
        gradient: 'linear-gradient(135deg, #0369a1 0%, #0284c7 46%, #2563eb 100%)',
        orb1: 'rgba(253, 224, 71, 0.28)',
        orb2: 'rgba(56, 189, 248, 0.34)',
      };
    case 'partlyCloudy':
      return {
        gradient: 'linear-gradient(135deg, #1d4ed8 0%, #0284c7 50%, #3b82f6 100%)',
        orb1: 'rgba(254, 240, 138, 0.22)',
        orb2: 'rgba(186, 230, 253, 0.26)',
      };
    case 'cloudy':
      return {
        gradient: 'linear-gradient(135deg, #334155 0%, #475569 50%, #64748b 100%)',
        orb1: 'rgba(203, 213, 225, 0.20)',
        orb2: 'rgba(148, 163, 184, 0.24)',
      };
    case 'fog':
      return {
        gradient: 'linear-gradient(135deg, #3f4f5e 0%, #5b6d7c 50%, #7d8f9d 100%)',
        orb1: 'rgba(226, 232, 240, 0.22)',
        orb2: 'rgba(148, 163, 184, 0.22)',
      };
    case 'rain':
      return {
        gradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 52%, #334155 100%)',
        orb1: 'rgba(56, 189, 248, 0.22)',
        orb2: 'rgba(100, 116, 139, 0.25)',
      };
    case 'storm':
      return {
        gradient: 'linear-gradient(135deg, #090d16 0%, #1e1b4b 48%, #334155 100%)',
        orb1: 'rgba(129, 140, 248, 0.22)',
        orb2: 'rgba(250, 204, 21, 0.14)',
      };
    case 'snow':
      return {
        gradient: 'linear-gradient(135deg, #1e3a5f 0%, #475569 55%, #64748b 100%)',
        orb1: 'rgba(224, 242, 254, 0.30)',
        orb2: 'rgba(186, 230, 253, 0.22)',
      };
    default:
      return {
        gradient: 'linear-gradient(135deg, #0369a1 0%, #1e3a8a 100%)',
        orb1: 'rgba(56, 189, 248, 0.25)',
        orb2: 'rgba(99, 102, 241, 0.2)',
      };
  }
}
