import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Radar,
  Play,
  Pause,
  RefreshCw,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { getWeatherInfo } from '../utils/weatherCodes';

const RAINVIEWER_API = 'https://api.rainviewer.com/public/weather-maps.json';

function formatFrameTime(unixSeconds, timezone) {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: timezone || undefined,
    }).format(new Date(unixSeconds * 1000));
  } catch {
    return new Date(unixSeconds * 1000).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}

export default function RainRadarMap({ city, weather }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const baseLayerRef = useRef(null);
  const markerRef = useRef(null);
  const radarLayerRef = useRef(null);

  const [host, setHost] = useState('https://tilecache.rainviewer.com');
  const [frames, setFrames] = useState([]);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingRadar, setIsLoadingRadar] = useState(true);
  const [radarError, setRadarError] = useState('');

  const { latitude, longitude } = city;
  const timezone = weather?.timezone;
  const weatherCode = weather?.current?.weatherCode ?? 2;
  const isDay = weather?.current?.isDay ?? 1;

  // Choose Positron for bright clear daytime, Dark Matter otherwise
  const isLightMap = useMemo(() => {
    const info = getWeatherInfo(weatherCode, isDay);
    return info.isDay && (info.category === 'clear' || info.category === 'partlyCloudy');
  }, [weatherCode, isDay]);

  const loadRadarFrames = useCallback(async () => {
    setIsLoadingRadar(true);
    setRadarError('');
    try {
      const response = await fetch(RAINVIEWER_API);
      if (!response.ok) {
        throw new Error('Không thể tải lớp radar từ RainViewer.');
      }
      const data = await response.json();
      const apiHost = data.host || 'https://tilecache.rainviewer.com';
      const past = (data.radar?.past || []).map((f) => ({
        ...f,
        type: 'past',
      }));
      const nowcast = (data.radar?.nowcast || []).map((f) => ({
        ...f,
        type: 'nowcast',
      }));
      const combined = [...past, ...nowcast];

      if (combined.length === 0) {
        throw new Error('Hiện chưa có khung dữ liệu radar mới.');
      }

      setHost(apiHost);
      setFrames(combined);
      // Start at the latest observed frame
      setFrameIndex(Math.max(past.length - 1, 0));
    } catch (err) {
      setRadarError(err.message || 'Không thể kết nối RainViewer API.');
    } finally {
      setIsLoadingRadar(false);
    }
  }, []);

  // Fetch RainViewer frames on mount
  useEffect(() => {
    loadRadarFrames();
  }, [loadRadarFrames]);

  // Initialize Leaflet map once and clean up on unmount
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return undefined;

    const map = L.map(mapContainerRef.current, {
      center: [latitude, longitude],
      zoom: 7,
      minZoom: 3,
      maxZoom: 12,
      zoomControl: true,
      attributionControl: true,
    });

    const markerIcon = L.divIcon({
      className: 'custom-city-pin',
      html: `<span class="city-pin-pulse"></span><span class="city-pin-dot"></span>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    markerRef.current = L.marker([latitude, longitude], {
      icon: markerIcon,
      interactive: false,
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (radarLayerRef.current) {
        map.removeLayer(radarLayerRef.current);
        radarLayerRef.current = null;
      }
      if (baseLayerRef.current) {
        map.removeLayer(baseLayerRef.current);
        baseLayerRef.current = null;
      }
      if (markerRef.current) {
        map.removeLayer(markerRef.current);
        markerRef.current = null;
      }
      map.remove();
      mapInstanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update base tile layer (free Esri Dark/Light Gray Canvas — no API key required)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (baseLayerRef.current) {
      map.removeLayer(baseLayerRef.current);
    }

    const baseStyle = isLightMap
      ? 'World_Light_Gray_Base'
      : 'World_Dark_Gray_Base';
    const refStyle = isLightMap
      ? 'World_Light_Gray_Reference'
      : 'World_Dark_Gray_Reference';

    const baseLayer = L.tileLayer(
      `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/${baseStyle}/MapServer/tile/{z}/{y}/{x}`,
      {
        attribution: 'Tiles &copy; Esri &copy; RainViewer',
        maxZoom: 16,
        zIndex: 1,
      }
    );

    const refLayer = L.tileLayer(
      `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/${refStyle}/MapServer/tile/{z}/{y}/{x}`,
      {
        maxZoom: 16,
        zIndex: 2,
      }
    );

    const group = L.layerGroup([baseLayer, refLayer]).addTo(map);
    baseLayerRef.current = group;
  }, [isLightMap]);

  // Smoothly recenter map & marker when city changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;

    marker.setLatLng([latitude, longitude]);
    map.flyTo([latitude, longitude], Math.max(map.getZoom(), 7), {
      duration: 0.9,
    });
  }, [latitude, longitude]);

  // Render active RainViewer radar frame
  useEffect(() => {
    const map = mapInstanceRef.current;
    const activeFrame = frames[frameIndex];
    if (!map || !activeFrame) return;

    const radarUrl = `${host}${activeFrame.path}/256/{z}/{x}/{y}/2/1_1.png`;

    const nextLayer = L.tileLayer(radarUrl, {
      opacity: 0.68,
      zIndex: 10,
      maxNativeZoom: 7,
      maxZoom: 12,
    }).addTo(map);

    const prevLayer = radarLayerRef.current;
    radarLayerRef.current = nextLayer;

    if (prevLayer) {
      // Short overlap avoids white flash while switching frames
      const timer = setTimeout(() => {
        if (mapInstanceRef.current && mapInstanceRef.current.hasLayer(prevLayer)) {
          mapInstanceRef.current.removeLayer(prevLayer);
        }
      }, 220);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [host, frames, frameIndex]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying || frames.length <= 1) return undefined;
    const interval = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % frames.length);
    }, 850);
    return () => clearInterval(interval);
  }, [isPlaying, frames.length]);

  const activeFrame = frames[frameIndex];
  const lastPastIndex = useMemo(() => {
    let idx = -1;
    frames.forEach((f, i) => {
      if (f.type === 'past') idx = i;
    });
    return idx;
  }, [frames]);

  const statusBadge = useMemo(() => {
    if (!activeFrame) return null;
    if (activeFrame.type === 'nowcast') {
      return { text: 'Dự báo', className: 'bg-amber-400/25 text-amber-100 border-amber-300/40' };
    }
    if (frameIndex === lastPastIndex) {
      return { text: 'Hiện tại', className: 'bg-emerald-400/25 text-emerald-100 border-emerald-300/40' };
    }
    return { text: 'Đã qua', className: 'bg-white/15 text-white/80 border-white/25' };
  }, [activeFrame, frameIndex, lastPastIndex]);

  return (
    <section className="glass-panel rounded-[2rem] p-5 sm:p-6">
      {/* Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/70">
          <Radar className="h-3.5 w-3.5 text-sky-300" />
          <h2>Bản đồ Radar mưa</h2>
          <span className="hidden text-[11px] font-normal normal-case tracking-normal text-white/55 sm:inline">
            • {city.name}
          </span>
        </div>

        {/* Intensity Legend */}
        <div className="flex items-center gap-2 text-[11px] text-white/70">
          <span>Nhẹ</span>
          <span
            className="h-2 w-16 rounded-full"
            style={{
              background:
                'linear-gradient(90deg, #38bdf8 0%, #22c55e 35%, #facc15 68%, #ef4444 100%)',
            }}
          />
          <span>Lớn</span>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative overflow-hidden rounded-2xl border border-white/20 shadow-inner">
        <div
          ref={mapContainerRef}
          className="leaflet-glass-map h-[280px] w-full sm:h-[340px]"
          aria-label={`Bản đồ radar mưa tại ${city.name}`}
        />

        {/* Loading overlay */}
        {isLoadingRadar && (
          <div className="absolute inset-0 z-[500] flex items-center justify-center bg-slate-950/40 backdrop-blur-xs">
            <div className="glass-dropdown inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-white">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-300" />
              Đang tải dữ liệu radar mưa...
            </div>
          </div>
        )}

        {/* Error overlay */}
        {!isLoadingRadar && radarError && (
          <div className="absolute bottom-3 left-3 right-3 z-[500] flex items-center justify-between gap-3 rounded-2xl border border-rose-300/30 bg-slate-900/85 px-3.5 py-2.5 text-xs text-rose-100 backdrop-blur-md">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
              {radarError}
            </span>
            <button
              type="button"
              onClick={loadRadarFrames}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/25 cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              Thử lại
            </button>
          </div>
        )}
      </div>

      {/* Playback & Timeline Controls */}
      <div className="mt-3.5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          disabled={frames.length <= 1 || isLoadingRadar}
          aria-label={isPlaying ? 'Tạm dừng radar' : 'Phát chuyển động radar'}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white transition hover:bg-white/25 disabled:opacity-45 cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4 translate-x-[1px]" />
          )}
        </button>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <input
            type="range"
            min={0}
            max={Math.max(frames.length - 1, 0)}
            value={Math.min(frameIndex, Math.max(frames.length - 1, 0))}
            onChange={(e) => {
              setIsPlaying(false);
              setFrameIndex(Number(e.target.value));
            }}
            disabled={frames.length <= 1}
            aria-label="Thanh thời gian radar mưa"
            className="radar-slider w-full cursor-pointer disabled:opacity-45"
          />

          <div className="flex items-center justify-between text-[11px] text-white/70">
            <span className="tabular-nums font-medium text-white/90">
              {activeFrame ? formatFrameTime(activeFrame.time, timezone) : '--:--'}
            </span>
            {statusBadge && (
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusBadge.className}`}
              >
                {statusBadge.text}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={loadRadarFrames}
          disabled={isLoadingRadar}
          title="Cập nhật khung radar mới nhất"
          aria-label="Cập nhật radar"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white disabled:opacity-45 cursor-pointer"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isLoadingRadar ? 'animate-spin' : ''}`}
          />
        </button>
      </div>
    </section>
  );
}
