export default function WeatherSkeleton() {
  return (
    <div className="space-y-4 sm:space-y-5" aria-busy="true" aria-label="Đang tải dữ liệu thời tiết">
      {/* Hero Skeleton */}
      <div className="glass-panel rounded-[2rem] p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3">
            <div className="skeleton-shimmer h-9 w-56 rounded-xl" />
            <div className="skeleton-shimmer h-4 w-40 rounded-lg" />
            <div className="skeleton-shimmer h-4 w-48 rounded-lg" />
            <div className="flex gap-2 pt-2">
              <div className="skeleton-shimmer h-7 w-28 rounded-full" />
              <div className="skeleton-shimmer h-7 w-28 rounded-full" />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="space-y-3 sm:flex sm:flex-col sm:items-end">
              <div className="skeleton-shimmer h-20 w-36 rounded-2xl" />
              <div className="skeleton-shimmer h-5 w-32 rounded-lg" />
            </div>
            <div className="skeleton-shimmer hidden h-24 w-24 rounded-3xl sm:block" />
          </div>
        </div>
      </div>

      {/* Metrics Grid Skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className={`glass-panel rounded-3xl p-4 sm:p-5 space-y-3 ${
              i === 4 ? 'col-span-2 md:col-span-1' : ''
            }`}
          >
            <div className="skeleton-shimmer h-3.5 w-24 rounded-md" />
            <div className="skeleton-shimmer h-8 w-20 rounded-xl" />
            <div className="skeleton-shimmer h-3 w-32 rounded-md" />
          </div>
        ))}
      </div>

      {/* Hourly Skeleton */}
      <div className="glass-panel rounded-[2rem] p-5 sm:p-6">
        <div className="skeleton-shimmer mb-4 h-3.5 w-36 rounded-md" />
        <div className="flex gap-2.5 overflow-hidden">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className="skeleton-shimmer h-28 min-w-[74px] rounded-2xl"
            />
          ))}
        </div>
      </div>

      {/* Weekly Skeleton */}
      <div className="glass-panel rounded-[2rem] p-5 sm:p-6 space-y-3">
        <div className="skeleton-shimmer mb-2 h-3.5 w-36 rounded-md" />
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="skeleton-shimmer h-10 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
