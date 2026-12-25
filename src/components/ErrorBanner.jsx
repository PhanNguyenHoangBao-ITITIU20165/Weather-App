import { WifiOff, RefreshCw, MapPin } from 'lucide-react';

export default function ErrorBanner({ message, onRetry, onFallbackDefault }) {
  return (
    <div className="glass-panel mx-auto flex max-w-lg flex-col items-center rounded-[2rem] px-6 py-10 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-300/30 bg-rose-500/20 text-rose-200">
        <WifiOff className="h-7 w-7" />
      </div>

      <h3 className="text-lg font-semibold text-white">
        Không thể tải dữ liệu thời tiết
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-white/75">
        {message ||
          'Đã xảy ra sự cố khi kết nối với máy chủ thời tiết. Vui lòng kiểm tra kết nối mạng và thử lại.'}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-lg transition hover:bg-white/90 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Thử lại
        </button>

        <button
          type="button"
          onClick={onFallbackDefault}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/20 cursor-pointer"
        >
          <MapPin className="h-4 w-4" />
          Về TP. Hồ Chí Minh
        </button>
      </div>
    </div>
  );
}
