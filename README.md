# Ứng dụng Ôn thi Toán Quốc tế ITMC Lớp 3

Ứng dụng web chạy ngay trên máy tính Windows giúp bé luyện thi Toán ITMC Lớp 3 cùng **giấy bút** bên ngoài, kèm **Bài giảng động có giọng cô giáo Hoài My** (giọng nữ Hà Nội chuẩn, Edge Neural TTS miễn phí 100%), **65 thuật ngữ Toán Anh – Việt** và **8 dạng đề trọng tâm**.

- **Thư mục dự án chính thức**: `C:\Users\Phong\OneDrive\Pho\AI\ITMC`
- **Đề mẫu đã tích hợp sẵn**: Đề ITMC 2019 Lớp 3 (`itmc-2019-g3`, 30 câu hỏi, đủ 83 bước giảng `.mp3`, chấm chuẩn thang điểm ITMC tối đa 175 điểm).

---

## 1. Cách mở app học hằng ngày trên máy tính Windows

### Cách A — Bấm đúp file `Mo_App_ITMC.bat` (Tiện nhất)

Trong thư mục `C:\Users\Phong\OneDrive\Pho\AI\ITMC`, phụ huynh chỉ cần **bấm đúp vào file `Mo_App_ITMC.bat`** (có thể tạo shortcut đưa ra Desktop).
- Cửa sổ sẽ tự khởi chạy server với `--host`, mở trình duyệt trên máy này (`http://localhost:5173/`) và in ra địa chỉ mạng LAN để bé học trên máy tính khác trong cùng Wi‑Fi.
- Khi bé học xong, đóng cửa sổ màn hình đen lại (hoặc bấm `Ctrl + C`).

### Cách B — Mở nhanh bằng dòng lệnh (PowerShell / Command Prompt)

1. Mở **PowerShell** hoặc **Command Prompt**.
2. Chạy lần lượt 2 lệnh:

```powershell
cd "C:\Users\Phong\OneDrive\Pho\AI\ITMC"
npm run dev -- --host
```

3. Mở trình duyệt (Chrome hoặc Edge) và truy cập: **http://localhost:5173/** (hoặc địa chỉ dòng `Network:` nếu mở từ máy khác cùng Wi‑Fi).

> **Lưu ý khi chuyển sang máy tính mới lần đầu**: Máy cần cài sẵn **Node.js (v20 trở lên)** và **Python 3.10+ kèm `edge-tts`** (`pip install --upgrade edge-tts`) nếu muốn sinh thêm audio cho đề mới. Trước khi chạy `npm run dev` lần đầu ở máy mới, chạy `npm install` một lần trong thư mục dự án.

---

## 2. Cách sao lưu & khôi phục tiến độ học của bé

Toàn bộ sao thưởng, chuỗi ngày học, lịch sử thi thử và thống kê 8 dạng đề được lưu trong trình duyệt (`localStorage`). Để tránh mất dữ liệu khi đổi trình duyệt, xóa lịch sử web hoặc chuyển máy:

- **Sao lưu**: Ở **Trang chủ**, kéo xuống mục **Bảng thống kê 8 Dạng đề (Dành cho Phụ huynh)** → bấm nút **Sao lưu JSON**. Trình duyệt sẽ tải về một file `.json` (ví dụ: `itmc-grade3-progress-2026-12-05.json`).
- **Khôi phục**: Ở máy/trình duyệt mới, mở cùng mục đó → bấm nút **Khôi phục** → chọn file `.json` đã sao lưu.

---

## 3. Quy trình thêm đề ITMC mới hoặc nhờ AI tự soạn đề chuyên đề yếu

Ứng dụng tự động nhận diện mọi file đề JSON nằm trong `src/data/exams/` — **không cần sửa code giao diện**.

1. **Mở khung chat AI** ngay tại thư mục `C:\Users\Phong\OneDrive\Pho\AI\ITMC`.
2. **Copy-paste mẫu prompt trong [`SESSION_GUIDE.md`](./SESSION_GUIDE.md)** (Mục 3):
   - **Prompt A**: Dùng khi anh/chị có đề ITMC các năm khác (file PDF, ảnh chụp hoặc nội dung text) muốn nhập vào kho đề.
   - **Prompt B**: Dùng khi muốn AI **tự soạn bộ đề luyện riêng cho dạng bài bé đang yếu** (dựa trên bảng thống kê 8 dạng đề của phụ huynh).
3. **Kiểm định đề tự động**: Sau khi AI tạo file `src/data/exams/<exam-id>.json` (và kiểm chứng độc lập 100% đáp án bằng code trước khi đặt `verified: true`), chạy kiểm định:

```powershell
npm run validate:exams
```

4. **Sinh giọng cô giáo cho đề mới**:

```powershell
node scripts/generate-audio.mjs --exam=<exam-id>
```

   - Script mặc định dùng giọng nữ Hà Nội **Cô Hoài My (`vi-VN-HoaiMyNeural`, Edge Neural TTS)** — **miễn phí 100%, đồng nhất giọng Miền Bắc, không cần API key** *(yêu cầu có kết nối mạng và gói Python `edge-tts`, cài/cập nhật bằng `python -m pip install --upgrade edge-tts`)*.
   - Nếu muốn dùng ElevenLabs thay thế, có thể thêm cờ `--provider=elevenlabs` (đọc `ELEVENLABS_API_KEY` trong `.env`).
   - Có sẵn **cơ chế cache theo mã băm SHA-256**: những câu/bước nào không đổi lời thoại sẽ được bỏ qua ngay, không sinh lại để tiết kiệm thời gian.
   - *(Bảo mật: Nếu dùng `.env` lưu `ELEVENLABS_API_KEY`, file này đã được liệt kê trong `.gitignore`; tuyệt đối không chia sẻ hay đẩy `.env` lên mạng).*

---

## 4. Các lệnh hữu ích khác

| Lệnh | Công dụng |
|---|---|
| `npm run dev` | Chạy webapp học tập hằng ngày tại `http://localhost:5173/` |
| `npm run validate:exams` | Kiểm tra cấu trúc JSON, mã câu, đáp án và từ khóa của toàn bộ đề |
| `npm run verify:math` | Kiểm chứng toán học độc lập 30/30 đáp án đề `itmc-2019-g3` |
| `node scripts/generate-audio.mjs --exam=<exam-id>` | Sinh file `.mp3` thuyết minh bài giảng cho 1 đề cụ thể |
| `npm run generate:audio:all` | Quét và sinh `.mp3` còn thiếu cho tất cả các đề |
| `npm run build` | Kiểm tra TypeScript và đóng gói bản chạy production vào `dist/` |
