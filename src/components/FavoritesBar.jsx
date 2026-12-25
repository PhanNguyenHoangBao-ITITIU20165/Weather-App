import { Star, X } from 'lucide-react';

export default function FavoritesBar({
  favorites,
  activeCityId,
  onSelectCity,
  onRemoveFavorite,
}) {
  if (!favorites || favorites.length === 0) return null;

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 hourly-scroll">
      <div className="flex shrink-0 items-center gap-1.5 pr-1 text-xs font-medium text-white/65">
        <Star className="h-3.5 w-3.5 fill-amber-300/80 text-amber-300" />
        <span>Yêu thích:</span>
      </div>

      {favorites.map((city) => {
        const isActive = city.id === activeCityId;
        return (
          <div
            key={city.id}
            className={`group flex shrink-0 items-center gap-1 rounded-full border pl-3 pr-1.5 py-1 text-xs transition backdrop-blur-md ${
              isActive
                ? 'border-white/45 bg-white/25 text-white shadow-sm font-medium'
                : 'border-white/15 bg-white/10 text-white/80 hover:bg-white/18 hover:text-white'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectCity(city)}
              className="cursor-pointer whitespace-nowrap"
            >
              {city.name}
            </button>
            <button
              type="button"
              onClick={() => onRemoveFavorite(city.id)}
              aria-label={`Xóa ${city.name} khỏi yêu thích`}
              className="ml-0.5 rounded-full p-0.5 text-white/55 transition hover:bg-white/20 hover:text-white cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
