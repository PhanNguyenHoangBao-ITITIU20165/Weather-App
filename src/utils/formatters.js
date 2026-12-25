/**
 * Convert Celsius to Fahrenheit when needed.
 */
export function convertTemp(tempC, unit = 'C') {
  if (tempC == null || Number.isNaN(tempC)) return '--';
  const value = unit === 'F' ? (tempC * 9) / 5 + 32 : tempC;
  return Math.round(value);
}

/**
 * Format wind speed in km/h or mph depending on unit preference.
 */
export function formatWindSpeed(speedKmh, unit = 'C') {
  if (speedKmh == null || Number.isNaN(speedKmh)) return '--';
  if (unit === 'F') {
    return `${Math.round(speedKmh * 0.621371)} mph`;
  }
  return `${Math.round(speedKmh)} km/h`;
}

/**
 * Describe UV index in Vietnamese.
 */
export function getUvDescription(uv) {
  if (uv == null || Number.isNaN(uv)) return { label: 'Chưa rõ', color: 'text-white/70' };
  if (uv <= 2) return { label: 'Thấp', color: 'text-emerald-300' };
  if (uv <= 5) return { label: 'Trung bình', color: 'text-yellow-300' };
  if (uv <= 7) return { label: 'Cao', color: 'text-orange-300' };
  if (uv <= 10) return { label: 'Rất cao', color: 'text-rose-300' };
  return { label: 'Cực cao', color: 'text-purple-300' };
}

/**
 * Describe wind direction in Vietnamese compass terms.
 */
export function getWindDirection(degrees) {
  if (degrees == null || Number.isNaN(degrees)) return '';
  const directions = ['B', 'ĐB', 'Đ', 'ĐN', 'N', 'TN', 'T', 'TB'];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
}

/**
 * Format current local date/time string for a given IANA timezone.
 */
export function formatLocalDateTime(timezone, date = new Date()) {
  try {
    const weekday = new Intl.DateTimeFormat('vi-VN', {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      timeZone: timezone || undefined,
    }).format(date);

    const time = new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: timezone || undefined,
    }).format(date);

    const capitalized = weekday.charAt(0).toUpperCase() + weekday.slice(1);
    return `${capitalized} • ${time}`;
  } catch {
    return date.toLocaleString('vi-VN');
  }
}

/**
 * Format an ISO hour string from Open-Meteo (already in local timezone, e.g. "2026-12-25T14:00").
 */
export function formatHourLabel(isoLocalString) {
  if (!isoLocalString) return '--:--';
  const timePart = isoLocalString.split('T')[1];
  return timePart ? timePart.slice(0, 5) : isoLocalString;
}

/**
 * Format a YYYY-MM-DD date string from Open-Meteo to a short Vietnamese weekday.
 */
export function formatDayLabel(dateString, index) {
  if (index === 0) return 'Hôm nay';
  try {
    const [y, m, d] = dateString.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    const formatted = new Intl.DateTimeFormat('vi-VN', {
      weekday: 'short',
      timeZone: 'UTC',
    }).format(dt);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  } catch {
    return dateString;
  }
}
