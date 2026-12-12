# Ứng dụng Ôn thi Toán Quốc tế ITMC Lớp 3

Ứng dụng web giúp bé ôn thi Toán ITMC Lớp 3 cùng **giấy bút** bên ngoài, tích hợp **Bài giảng động có giọng cô giáo Hoài My** (giọng nữ Hà Nội chuẩn, Edge Neural TTS), **123 thuật ngữ Toán Anh – Việt**, **10 dạng đề trọng tâm** và **Kho Luyện đề** gồm **4 bộ đề (90 câu hỏi)**.

- **Truy cập học hằng ngày trên Web (khuyên dùng)**: **https://vphong3192.github.io/itmc-grade3-webapp/**
- **Kho mã nguồn & Deploy tự động**: [GitHub Repo](https://github.com/vphong3192/itmc-grade3-webapp) *(mỗi lần push lên nhánh `main`, GitHub Actions tự động kiểm định và cập nhật bản web qua `.github/workflows/deploy.yml`)*.
- **Kho đề hiện có (4 bộ đề – 90 câu)**:
  - **ITMC 2019 Lớp 3** (`itmc-2019-g3` — 30 câu chính thức, đủ 83 bước giảng `.mp3`, chấm chuẩn thang điểm ITMC tối đa 175 điểm).
  - **Đề 1 – GMaths October** (`gmaths-oct-12-10-g3` — 20 câu, đã có audio `.mp3`).
  - **Đề 2 – GMaths November** (`gmaths-de-02-nov-g3` — 20 câu, chạy phụ đề theo nhịp thời gian hoặc chạy `npm run generate:audio:all` để sinh `.mp3`).
  - **Đề 3 – GMaths September** (`gmaths-de-03-sep-g3` — 20 câu, chạy phụ đề theo nhịp thời gian hoặc chạy `npm run generate:audio:all` để sinh `.mp3`).

---

## 1. Cách học hằng ngày trên Web (Không cần cài đặt)

1. Mở trình duyệt trên máy tính (Chrome hoặc Edge) và vào địa chỉ:
   **https://vphong3192.github.io/itmc-grade3-webapp/**
2. Bé có thể chọn **Luyện tập** từng câu, **Thi thử** bấm giờ theo thang điểm ITMC, tra **Thuật ngữ** (123 từ + Flashcard) hoặc học **10 Dạng đề** (mỗi dạng đều có **video bài giảng ~2 phút** kèm bí kíp nháp 3 bước).
3. Chuẩn bị sẵn **giấy nháp và bút** bên cạnh để đặt tính và vẽ hình theo thẻ nhắc trên màn hình.

---

## 2. Cách sao lưu & khôi phục tiến độ học của bé

Toàn bộ sao thưởng, chuỗi ngày học, lịch sử thi thử và thống kê 10 dạng đề được lưu trong trình duyệt (`localStorage`) của máy/trình duyệt đang mở. Để đồng bộ khi đổi máy, đổi trình duyệt hoặc tránh mất dữ liệu khi xóa cache web:

- **Sao lưu**: Ở **Trang chủ**, kéo xuống mục **Bảng thống kê 10 Dạng đề (Dành cho Phụ huynh)** → bấm nút **Sao lưu JSON**. Trình duyệt sẽ tải về file `.json` (ví dụ: `itmc-grade3-progress-2026-12-12.json`).
- **Khôi phục**: Ở máy hoặc trình duyệt mới, mở web → vào cùng mục đó → bấm nút **Khôi phục** → chọn file `.json` đã sao lưu.

---

## 3. Thêm đề mới & Làm video hướng dẫn (Phối hợp AGY + Claude)

Dự án đã cấu hình sẵn tài liệu chung để **Antigravity (AGY)** và **Claude Code** phối hợp phát triển (thêm đề mới, tạo video hướng dẫn mẹo & 10 dạng đề ở Giai đoạn 5):

- **Tài liệu điều phối chung**: [`CLAUDE.md`](./CLAUDE.md) và [`AGENTS.md`](./AGENTS.md) (quy chuẩn cấu trúc thư mục `public/videos/`, `resolveAssetUrl()` cho đường dẫn GitHub Pages, giới hạn dung lượng video web và quy trình kiểm định trước khi push `main`).
- **Nhật ký & Trạng thái chi tiết**: [`PROJECT_PROGRESS.md`](./PROJECT_PROGRESS.md).
- **Thêm đề JSON mới**: Bỏ file vào `src/data/exams/<exam-id>.json` (xem mẫu prompt trong [`SESSION_GUIDE.md`](./SESSION_GUIDE.md)), chạy `npm run validate:exams` và `node scripts/generate-audio.mjs --exam=<exam-id>`, sau đó push lên `main` để tự động cập nhật bản web.

---

## 4. Chạy trên máy nội bộ (Dành cho phát triển / kiểm thử offline)

Chỉ cần dùng khi chỉnh sửa code, thêm đề hoặc sinh audio/video mới trên máy tính:

```powershell
npm run dev -- --host
```

*(Hoặc bấm đúp `Mo_App_ITMC.bat` nếu chạy từ bản sao cục bộ; yêu cầu máy có Node.js v20+ và Python 3.10+ kèm `edge-tts` nếu sinh audio mới).*

### Các lệnh kiểm tra & phát triển chính

| Lệnh | Công dụng |
|---|---|
| `npm run dev` | Chạy webapp nội bộ tại `http://localhost:5173/` |
| `npm run validate:exams` | Kiểm tra cấu trúc JSON, mã câu, đáp án, `problemType` và thuật ngữ của toàn bộ đề |
| `npm run verify:math` | Kiểm chứng toán học độc lập 30/30 đáp án đề `itmc-2019-g3` |
| `node scripts/generate-audio.mjs --exam=<exam-id>` | Sinh file `.mp3` thuyết minh bài giảng cho 1 đề cụ thể |
| `npm run generate:audio:all` | Quét và sinh `.mp3` còn thiếu cho tất cả các đề |
| `npx tsc --noEmit` & `npm run build` | Kiểm tra TypeScript và đóng gói bản production vào `dist/` |
