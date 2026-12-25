const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const REVERSE_GEOCODE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

export const DEFAULT_CITY = {
  id: '1566083',
  name: 'Ho Chi Minh City',
  country: 'Việt Nam',
  admin1: 'TP. Hồ Chí Minh',
  latitude: 10.8231,
  longitude: 106.6297,
};

/**
 * Search cities globally using Open-Meteo Geocoding API (no API key required).
 */
export async function searchCities(query, signal) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: '6',
    language: 'vi',
    format: 'json',
  });

  const response = await fetch(`${GEOCODING_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error('Không thể tìm kiếm thành phố lúc này. Vui lòng thử lại.');
  }

  const data = await response.json();
  if (!data.results || !Array.isArray(data.results)) {
    return [];
  }

  return data.results.map((item) => ({
    id: String(item.id ?? `${item.latitude.toFixed(3)}_${item.longitude.toFixed(3)}`),
    name: item.name,
    country: item.country || '',
    admin1: item.admin1 || '',
    latitude: item.latitude,
    longitude: item.longitude,
  }));
}

/**
 * Fetch real-time, 24-hour, and 7-day forecast from Open-Meteo Forecast API.
 */
export async function fetchWeather(latitude, longitude, signal) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'wind_speed_10m',
      'wind_direction_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'is_day',
      'uv_index',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '8',
  });

  const response = await fetch(`${FORECAST_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error('Không thể tải dữ liệu thời tiết. Vui lòng kiểm tra kết nối mạng.');
  }

  const data = await response.json();
  if (!data || !data.current || !data.hourly || !data.daily) {
    throw new Error('Dữ liệu thời tiết trả về không hợp lệ.');
  }

  // Align the 24-hour forecast starting from the city's current local hour.
  const currentHourKey = data.current.time.slice(0, 13); // "YYYY-MM-DDTHH"
  let startIndex = data.hourly.time.findIndex((t) => t.slice(0, 13) === currentHourKey);
  if (startIndex < 0) startIndex = 0;

  const hourlyForecast = [];
  for (let i = startIndex; i < Math.min(startIndex + 24, data.hourly.time.length); i++) {
    hourlyForecast.push({
      time: data.hourly.time[i],
      isNow: i === startIndex,
      temperature: data.hourly.temperature_2m[i],
      precipitationProbability: data.hourly.precipitation_probability[i] ?? 0,
      precipitation: data.hourly.precipitation[i] ?? 0,
      weatherCode: data.hourly.weather_code[i],
      isDay: data.hourly.is_day[i],
      uvIndex: data.hourly.uv_index[i] ?? 0,
    });
  }

  const currentUv = hourlyForecast[0]?.uvIndex ?? data.daily.uv_index_max[0] ?? 0;

  // Build 7-day forecast array
  const dailyForecast = [];
  const daysCount = Math.min(7, data.daily.time.length);
  for (let i = 0; i < daysCount; i++) {
    dailyForecast.push({
      date: data.daily.time[i],
      weatherCode: data.daily.weather_code[i],
      tempMax: data.daily.temperature_2m_max[i],
      tempMin: data.daily.temperature_2m_min[i],
      sunrise: data.daily.sunrise[i],
      sunset: data.daily.sunset[i],
      uvIndexMax: data.daily.uv_index_max[i] ?? 0,
      precipitationSum: data.daily.precipitation_sum[i] ?? 0,
      precipitationProbabilityMax: data.daily.precipitation_probability_max[i] ?? 0,
      windSpeedMax: data.daily.wind_speed_10m_max[i] ?? 0,
    });
  }

  // Expected rain in next 24 hours
  const next24hPrecipitation = hourlyForecast.reduce((sum, h) => sum + (h.precipitation || 0), 0);

  return {
    timezone: data.timezone,
    timezoneAbbreviation: data.timezone_abbreviation,
    current: {
      time: data.current.time,
      temperature: data.current.temperature_2m,
      apparentTemperature: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
      isDay: data.current.is_day,
      precipitation: data.current.precipitation,
      weatherCode: data.current.weather_code,
      cloudCover: data.current.cloud_cover,
      windSpeed: data.current.wind_speed_10m,
      windDirection: data.current.wind_direction_10m,
      uvIndex: currentUv,
      todayMax: dailyForecast[0]?.tempMax,
      todayMin: dailyForecast[0]?.tempMin,
      expectedRain24h: next24hPrecipitation,
      todayRainSum: dailyForecast[0]?.precipitationSum ?? 0,
    },
    hourly: hourlyForecast,
    daily: dailyForecast,
  };
}

/**
 * Resolve a human-readable city name from browser geolocation coordinates.
 */
export async function reverseGeocode(latitude, longitude) {
  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: 'vi',
    });
    const response = await fetch(`${REVERSE_GEOCODE_URL}?${params.toString()}`);
    if (!response.ok) throw new Error('Reverse geocode failed');
    const data = await response.json();
    const name = data.city || data.locality || data.principalSubdivision || 'Vị trí hiện tại';
    return {
      id: `geo_${latitude.toFixed(2)}_${longitude.toFixed(2)}`,
      name,
      country: data.countryName || '',
      admin1: data.principalSubdivision && data.principalSubdivision !== name ? data.principalSubdivision : '',
      latitude,
      longitude,
    };
  } catch {
    return {
      id: `geo_${latitude.toFixed(2)}_${longitude.toFixed(2)}`,
      name: 'Vị trí hiện tại',
      country: '',
      admin1: '',
      latitude,
      longitude,
    };
  }
}
