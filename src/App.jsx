import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import SearchBar from './components/SearchBar';
import FavoritesBar from './components/FavoritesBar';
import HeroWeatherCard from './components/HeroWeatherCard';
import WeatherMetricsGrid from './components/WeatherMetricsGrid';
import HourlyForecast from './components/HourlyForecast';
import RainRadarMap from './components/RainRadarMap';
import WeeklyForecast from './components/WeeklyForecast';
import WeatherSkeleton from './components/WeatherSkeleton';
import ErrorBanner from './components/ErrorBanner';
import {
  DEFAULT_CITY,
  fetchWeather,
  reverseGeocode,
} from './services/weatherApi';
import { getBackgroundTheme } from './utils/weatherCodes';

const STORAGE_FAVORITES_KEY = 'skypulse_favorites_v1';
const STORAGE_UNIT_KEY = 'skypulse_unit_v1';

function readStoredFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_FAVORITES_KEY);
    if (!raw) return [DEFAULT_CITY];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [DEFAULT_CITY];
  } catch {
    return [DEFAULT_CITY];
  }
}

function readStoredUnit() {
  try {
    const raw = localStorage.getItem(STORAGE_UNIT_KEY);
    return raw === 'F' ? 'F' : 'C';
  } catch {
    return 'C';
  }
}

export default function App() {
  const [selectedCity, setSelectedCity] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [unit, setUnit] = useState(readStoredUnit);
  const [favorites, setFavorites] = useState(readStoredFavorites);
  const [toast, setToast] = useState('');

  const abortRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 3200);
  }, []);

  // Persist favorites and unit to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_UNIT_KEY, unit);
    } catch {
      // Ignore storage quota errors
    }
  }, [unit]);

  // Fetch weather whenever selectedCity changes
  const loadWeatherForCity = useCallback(async (city) => {
    if (!city) return;
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError('');
    try {
      const data = await fetchWeather(
        city.latitude,
        city.longitude,
        controller.signal
      );
      setWeather(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(
          err.message ||
            'Không thể tải dữ liệu thời tiết. Vui lòng kiểm tra kết nối mạng.'
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (selectedCity) {
      loadWeatherForCity(selectedCity);
    }
  }, [selectedCity, loadWeatherForCity]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Initial load: attempt Geolocation, fallback to Ho Chi Minh City
  useEffect(() => {
    let settled = false;

    const fallback = () => {
      if (settled) return;
      settled = true;
      setSelectedCity(DEFAULT_CITY);
    };

    if (!('geolocation' in navigator)) {
      fallback();
      return;
    }

    const safetyTimer = setTimeout(fallback, 5000);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (settled) return;
        settled = true;
        clearTimeout(safetyTimer);
        const { latitude, longitude } = position.coords;
        const resolved = await reverseGeocode(latitude, longitude);
        setSelectedCity(resolved);
      },
      () => {
        clearTimeout(safetyTimer);
        fallback();
      },
      { timeout: 4500, maximumAge: 5 * 60 * 1000 }
    );

    return () => clearTimeout(safetyTimer);
  }, []);

  const handleSelectCity = useCallback((city) => {
    setSelectedCity(city);
  }, []);

  const handleUseCurrentLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      showToast('Trình duyệt không hỗ trợ định vị. Đang giữ vị trí hiện tại.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const resolved = await reverseGeocode(latitude, longitude);
        setSelectedCity(resolved);
        setIsLocating(false);
        showToast(`Đã cập nhật theo vị trí: ${resolved.name}`);
      },
      () => {
        setIsLocating(false);
        showToast('Không thể lấy quyền vị trí. Vui lòng tìm thành phố thủ công.');
      },
      { timeout: 8000 }
    );
  }, [showToast]);

  const isCurrentFavorite = useMemo(() => {
    if (!selectedCity) return false;
    return favorites.some((fav) => fav.id === selectedCity.id);
  }, [favorites, selectedCity]);

  const handleToggleFavorite = useCallback(() => {
    if (!selectedCity) return;
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === selectedCity.id);
      if (exists) {
        showToast(`Đã xóa ${selectedCity.name} khỏi yêu thích`);
        return prev.filter((item) => item.id !== selectedCity.id);
      }
      showToast(`Đã thêm ${selectedCity.name} vào yêu thích`);
      return [selectedCity, ...prev].slice(0, 12);
    });
  }, [selectedCity, showToast]);

  const handleRemoveFavorite = useCallback(
    (cityId) => {
      setFavorites((prev) => prev.filter((item) => item.id !== cityId));
    },
    []
  );

  // Dynamic background theme based on current weather
  const theme = useMemo(() => {
    if (!weather?.current) {
      return getBackgroundTheme(2, 1);
    }
    return getBackgroundTheme(
      weather.current.weatherCode,
      weather.current.isDay
    );
  }, [weather]);

  return (
    <div
      className="animate-gradient-bg relative min-h-screen w-full overflow-x-hidden transition-all duration-1000"
      style={{ backgroundImage: theme.gradient }}
    >
      {/* Ambient Animated Glow Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="animate-orb-1 absolute -left-24 -top-20 h-[28rem] w-[28rem] rounded-full blur-3xl transition-colors duration-1000"
          style={{ backgroundColor: theme.orb1 }}
        />
        <div
          className="animate-orb-2 absolute -bottom-28 -right-20 h-[32rem] w-[32rem] rounded-full blur-3xl transition-colors duration-1000"
          style={{ backgroundColor: theme.orb2 }}
        />
      </div>

      {/* Main Content Container */}
      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-4 px-4 py-5 sm:gap-5 sm:px-6 sm:py-8">
        <SearchBar
          onSelectCity={handleSelectCity}
          onUseCurrentLocation={handleUseCurrentLocation}
          isLocating={isLocating}
          unit={unit}
          onToggleUnit={setUnit}
        />

        <FavoritesBar
          favorites={favorites}
          activeCityId={selectedCity?.id}
          onSelectCity={handleSelectCity}
          onRemoveFavorite={handleRemoveFavorite}
        />

        {loading || !selectedCity ? (
          <WeatherSkeleton />
        ) : error ? (
          <div className="py-6">
            <ErrorBanner
              message={error}
              onRetry={() => loadWeatherForCity(selectedCity)}
              onFallbackDefault={() => setSelectedCity(DEFAULT_CITY)}
            />
          </div>
        ) : weather ? (
          <div className="space-y-4 sm:space-y-5">
            <HeroWeatherCard
              city={selectedCity}
              weather={weather}
              unit={unit}
              isFavorite={isCurrentFavorite}
              onToggleFavorite={handleToggleFavorite}
            />

            <WeatherMetricsGrid current={weather.current} unit={unit} />

            <HourlyForecast
              hourly={weather.hourly}
              unit={unit}
              weatherCode={weather.current.weatherCode}
              isDay={weather.current.isDay}
            />

            <RainRadarMap city={selectedCity} weather={weather} />

            <WeeklyForecast
              daily={weather.daily}
              currentTemp={weather.current.temperature}
              unit={unit}
            />
          </div>
        ) : null}

        {/* Footer */}
        <footer className="mt-auto flex flex-col items-center justify-between gap-2 pt-4 text-center text-xs text-white/55 sm:flex-row sm:text-left">
          <p>
            Dữ liệu thời tiết thời gian thực từ{' '}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-white/30 underline-offset-2 transition hover:text-white"
            >
              Open-Meteo API
            </a>
            .
          </p>
          {selectedCity && !loading && (
            <button
              type="button"
              onClick={() => loadWeatherForCity(selectedCity)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs text-white/75 transition hover:bg-white/15 hover:text-white cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              Làm mới dữ liệu
            </button>
          )}
        </footer>
      </main>

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="glass-panel fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/25 bg-slate-900/75 px-4 py-2 text-xs font-medium text-white shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
