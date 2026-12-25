import { useEffect, useRef, useState } from 'react';
import { Search, MapPin, Loader2, LocateFixed, X } from 'lucide-react';
import { searchCities } from '../services/weatherApi';

export default function SearchBar({
  onSelectCity,
  onUseCurrentLocation,
  isLocating,
  unit,
  onToggleUnit,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Debounced city search
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearchError('');
      setIsSearching(false);
      setActiveIndex(-1);
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      setSearchError('');
      try {
        const cities = await searchCities(trimmed, controller.signal);
        setResults(cities);
        setIsOpen(true);
        setActiveIndex(cities.length > 0 ? 0 : -1);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setSearchError(err.message || 'Không thể tìm kiếm thành phố.');
          setResults([]);
          setIsOpen(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (city) => {
    onSelectCity(city);
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
  };

  const handleKeyDown = (event) => {
    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'Enter')) {
      if (query.trim().length >= 2) setIsOpen(true);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (activeIndex >= 0 && results[activeIndex]) {
        handleSelect(results[activeIndex]);
      } else if (results.length > 0) {
        handleSelect(results[0]);
      }
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const showDropdown = isOpen && query.trim().length >= 2;

  return (
    <header className="relative z-40 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Brand mark */}
      <div className="flex items-center justify-between sm:justify-start">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 border border-white/25 shadow-inner backdrop-blur-md">
            <span className="h-3.5 w-3.5 rounded-full bg-gradient-to-tr from-amber-300 via-yellow-200 to-sky-100 shadow-[0_0_12px_rgba(253,224,71,0.8)]" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-white leading-none">
              SkyPulse
            </h1>
            <p className="text-[11px] text-white/65 leading-tight mt-0.5">
              Thời tiết thời gian thực
            </p>
          </div>
        </div>

        {/* Unit toggle on mobile */}
        <div className="flex items-center gap-2 sm:hidden">
          <button
            type="button"
            onClick={onUseCurrentLocation}
            disabled={isLocating}
            title="Vị trí hiện tại"
            className="glass-input flex h-10 w-10 items-center justify-center rounded-2xl text-white/85 transition hover:bg-white/20 disabled:opacity-60 cursor-pointer"
          >
            {isLocating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LocateFixed className="h-4 w-4" />
            )}
          </button>
          <UnitToggle unit={unit} onToggleUnit={onToggleUnit} />
        </div>
      </div>

      {/* Search + Desktop Actions */}
      <div className="flex flex-1 items-center justify-end gap-2.5 sm:max-w-xl">
        <div ref={containerRef} className="relative flex-1">
          <div className="glass-input flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 transition-all">
            <Search className="h-4 w-4 shrink-0 text-white/65" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => {
                if (query.trim().length >= 2) setIsOpen(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Tìm thành phố (VD: Hà Nội, Tokyo, London)..."
              aria-label="Tìm kiếm thành phố"
              autoComplete="off"
              className="w-full bg-transparent text-sm text-white placeholder:text-white/55 focus:outline-none"
            />
            {isSearching && (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-white/75" />
            )}
            {!isSearching && query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setResults([]);
                  setIsOpen(false);
                  inputRef.current?.focus();
                }}
                aria-label="Xóa từ khóa"
                className="rounded-full p-0.5 text-white/60 transition hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {showDropdown && (
            <div
              role="listbox"
              className="glass-dropdown absolute left-0 right-0 top-[calc(100%+8px)] overflow-hidden rounded-2xl"
            >
              {isSearching && results.length === 0 ? (
                <div className="flex items-center gap-2 px-4 py-3.5 text-sm text-white/75">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang tìm kiếm địa điểm...
                </div>
              ) : searchError ? (
                <div className="px-4 py-3.5 text-sm text-rose-200">{searchError}</div>
              ) : results.length === 0 ? (
                <div className="px-4 py-3.5 text-sm text-white/70">
                  Không tìm thấy thành phố phù hợp với “{query.trim()}”.
                </div>
              ) : (
                <ul className="max-h-72 divide-y divide-white/10 overflow-y-auto py-1">
                  {results.map((city, idx) => {
                    const isHighlighted = idx === activeIndex;
                    const subtitle = [city.admin1, city.country].filter(Boolean).join(', ');
                    return (
                      <li key={city.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isHighlighted}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleSelect(city)}
                          className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition cursor-pointer ${
                            isHighlighted ? 'bg-white/18 text-white' : 'text-white/85 hover:bg-white/12'
                          }`}
                        >
                          <MapPin className="h-4 w-4 shrink-0 text-sky-300" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{city.name}</p>
                            {subtitle && (
                              <p className="truncate text-xs text-white/60">{subtitle}</p>
                            )}
                          </div>
                          <span className="shrink-0 text-[11px] tabular-nums text-white/45">
                            {city.latitude.toFixed(1)}°, {city.longitude.toFixed(1)}°
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Desktop controls */}
        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={onUseCurrentLocation}
            disabled={isLocating}
            title="Sử dụng vị trí hiện tại"
            className="glass-input flex h-10 w-10 items-center justify-center rounded-2xl text-white/85 transition hover:bg-white/20 disabled:opacity-60 cursor-pointer"
          >
            {isLocating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LocateFixed className="h-4 w-4" />
            )}
          </button>
          <UnitToggle unit={unit} onToggleUnit={onToggleUnit} />
        </div>
      </div>
    </header>
  );
}

function UnitToggle({ unit, onToggleUnit }) {
  return (
    <div
      className="glass-input flex h-10 items-center rounded-2xl p-1"
      role="group"
      aria-label="Chọn đơn vị nhiệt độ"
    >
      <button
        type="button"
        onClick={() => onToggleUnit('C')}
        className={`rounded-xl px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
          unit === 'C'
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-white/75 hover:text-white'
        }`}
      >
        °C
      </button>
      <button
        type="button"
        onClick={() => onToggleUnit('F')}
        className={`rounded-xl px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
          unit === 'F'
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-white/75 hover:text-white'
        }`}
      >
        °F
      </button>
    </div>
  );
}
