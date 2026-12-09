# MyCv

Trình tạo CV trực tuyến theo phong cách WYSIWYG (chỉnh sửa trực tiếp trên tờ A4, kéo thả bố cục linh hoạt) và xuất PDF chuẩn khổ A4 không watermark.

## Tính năng chính
- **Sửa trực tiếp trên CV (WYSIWYG):** Bấm trực tiếp vào mọi trường để chỉnh sửa, hỗ trợ xuống dòng tự do, tải và nén ảnh thẻ trực tiếp.
- **Kéo thả block mở rộng:** Thêm, xóa, sắp xếp thứ tự mục hoặc kéo thả qua lại giữa 2 cột; dễ mở rộng thêm loại mục mới qua `src/data/blockRegistry.js`.
- **4 mẫu CV chuyên nghiệp:** `Classic ATS`, `Harvard Standard`, `Modern 2-Col`, `Tech Minimal`.
- **Đo trang A4 & Xuất PDF sạch:** Theo dõi tỉ lệ vừa 1 trang A4 theo thời gian thực, hỗ trợ `Auto-fit 1 trang`, `Undo/Redo`, tự lưu `localStorage` và sao lưu/khôi phục JSON.

## Chạy cục bộ

```bash
npm install
npm run dev
```

## Build production

```bash
npm run build
```
