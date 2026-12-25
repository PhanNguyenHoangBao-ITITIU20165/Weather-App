# Weather App (SkyPulse Weather)

Ứng dụng web dự báo thời tiết hiện đại xây dựng bằng **React (Vite)**, **Tailwind CSS**, và **lucide-react**, mang phong cách **Glassmorphism** lấy cảm hứng từ Apple Weather.

## Tính năng nổi bật
- **Dữ liệu thời gian thực (không cần API key)** từ [Open-Meteo API](https://open-meteo.com/) (Geocoding & Forecast).
- **Tự động định vị** bằng Geolocation (fallback về **Ho Chi Minh City** nếu người dùng từ chối quyền vị trí).
- **Giao diện Glassmorphism động**: nền gradient chuyển động thay đổi theo trạng thái thời tiết và thời gian (ngày/đêm).
- **Tìm kiếm thành phố thông minh**: debounce 350ms, dropdown gợi ý hỗ trợ bàn phím (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`).
- **Chuyển đổi đơn vị `°C` / `°F`** tức thì (đồng bộ cả nhiệt độ và tốc độ gió).
- **Khối thời tiết hiện tại (Hero Card)** và **5 chỉ số chi tiết**: Cảm giác thực tế, Độ ẩm, Tốc độ gió, Chỉ số UV, Lượng mưa dự kiến.
- **Dự báo 24 giờ tới** với chế độ chuyển đổi tab **Danh sách** (cuộn ngang) và **Biểu đồ** (`recharts` AreaChart nhiệt độ mượt mà + lớp cột xác suất mưa `%` có thể bật/tắt + Custom Glassmorphism Tooltip).
- **Bản đồ Radar mưa trực quan** (`leaflet` + nền Esri Dark/Light Gray Canvas + [RainViewer API](https://www.rainviewer.com/) miễn phí) kèm nút Play/Pause, thanh trượt thời gian, nhãn trạng thái (`Đã qua` / `Hiện tại` / `Dự báo`) và chú thích mức độ mưa.
- **Dự báo 7 ngày tới** với thanh nhiệt độ min-max.
- **Danh sách yêu thích (Favorites)** lưu tự động vào `localStorage`.
- Xử lý đầy đủ trạng thái **Skeleton Loading** và **Error Banner**.

## Cài đặt & Chạy local
```bash
npm install
npm run dev
```

Build bản production:
```bash
npm run build
```

## Công nghệ sử dụng
- React 19 + Vite
- Tailwind CSS v4
- `lucide-react`
- Open-Meteo Geocoding & Forecast API
