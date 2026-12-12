# SESSION_GUIDE.md — Hướng dẫn chạy từng Giai đoạn qua nhiều Session

Tài liệu này giúp anh/chị chia nhỏ dự án thành các phiên làm việc (session) gọn gàng mà **không bị mất mạch**. Mỗi lần mở một cuộc trò chuyện (session) mới, anh/chị chỉ cần copy-paste đúng đoạn prompt tương ứng bên dưới.

---

## 1. Cách sử dụng qua nhiều session (3 bước đơn giản)

1. **Mở đúng thư mục dự án**: Đảm bảo workspace đang mở tại `C:\Users\Phong\OneDrive\Pho\AI\ITMC` *(file đề mẫu gốc `Grade-3_ITMC2019.pdf` nằm ngay trong thư mục này)*.
2. **Copy-paste đúng Prompt của giai đoạn hiện tại** ở Mục 2 vào khung chat của session mới.
3. **Kiểm tra bàn giao cuối phiên**: Trước khi chuyển sang session tiếp theo, kiểm tra nhanh xem AI đã đánh dấu `[x]` và ghi dòng nhật ký mới vào [`PROJECT_PROGRESS.md`](./PROJECT_PROGRESS.md) chưa.

---

## 2. Prompt chuẩn copy-paste cho từng phiên

### Phiên 1 — Giai đoạn 1: Khởi tạo dự án & Số hóa dữ liệu đề ITMC 2019

> **Copy toàn bộ khung dưới đây gửi vào session mới:**

```text
Hãy đọc file PROJECT_PROGRESS.md trong thư mục dự án để nắm toàn bộ bối cảnh và các quyết định đã chốt.

Thực hiện Giai đoạn 1 (Khởi tạo dự án & Số hóa dữ liệu):
1. Khởi tạo dự án Vite + React + TypeScript + Tailwind CSS ngay trong thư mục làm việc hiện tại.
2. Tạo .gitignore (có .env, node_modules, dist) và .env.example cho ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID, ELEVENLABS_MODEL_ID.
3. Thiết kế schema đề thi chuẩn trong src/data/examSchema.ts (hỗ trợ multi-exam với sourceType: "official" | "ai-generated" | "topic-drill", year, difficulty, verified) và tạo src/data/exams/index.ts tự động nạp mọi file *.json qua import.meta.glob.
4. Đọc file đề mẫu gốc tại "C:\Users\Phong\OneDrive\Pho\AI\ITMC\Grade-3_ITMC2019.pdf", số hóa chính xác toàn bộ 30 câu hỏi vào src/data/exams/itmc-2019-g3.json (bao gồm: đề tiếng Anh gốc, bản dịch tiếng Việt, phân loại Phần I/II/III/Bonus, dạng đề, đáp án đúng, cấu hình hình vẽ data-driven và kịch bản bài giảng từng bước bằng tiếng Việt sư phạm dễ hiểu cho học sinh lớp 3).
5. Tạo bộ primitive SVG khai báo từ JSON (clock, table, picture-chart, grid, shape-sequence, number-line, bar-model) và file SVG riêng trong public/diagrams/itmc-2019-g3/ (nếu câu có hình đặc biệt).
6. Viết scripts/validate-exam.mjs (thêm script "validate:exams" vào package.json) để kiểm tra cấu trúc JSON, và viết script/test kiểm chứng toán học độc lập 100% đáp án của cả 30 câu trước khi gắn verified: true.
7. Tạo 2 bộ dữ liệu học liệu:
   - src/data/glossary.ts: 50+ thuật ngữ Toán Anh–Việt (5 nhóm, có ví dụ trong đề và hình minh họa đơn giản).
   - src/data/problemTypes.ts: Thư viện 8 dạng đề ITMC lớp 3 (dấu hiệu nhận biết, 3 bước nháp trên giấy, bẫy hay gặp, ví dụ, danh sách câu liên quan).
8. Chạy kiểm tra npx tsc --noEmit, npm run validate:exams và npm run build đảm bảo không có lỗi.
9. Cập nhật checkbox Giai đoạn 1 và thêm dòng Session 1 vào PROJECT_PROGRESS.md.
```

---

### Phiên 2 — Giai đoạn 2: Xây dựng Webapp & Trình phát Bài giảng động trên web

> **Copy toàn bộ khung dưới đây gửi vào session mới:**

```text
Hãy đọc file PROJECT_PROGRESS.md để nắm bối cảnh dự án và trạng thái hiện tại.

Thực hiện Giai đoạn 2 (Xây dựng Webapp & Trình phát Bài giảng động trên web):
1. Xây dựng hệ thống chấm điểm chuẩn ITMC trong src/utils/scoring.ts (Phần I: +4/+1/0; Phần II: +6/+1.5/0; Phần III: +7/0; Bonus Câu 30: +20/-7/0) và lưu tiến độ tách theo từng examId vào localStorage (src/utils/storage.ts), kèm hàm tổng hợp tỷ lệ đúng theo 8 dạng đề xuyên suốt mọi đề đã làm.
2. Xây dựng giao diện chính, Kho Đề & hệ thống tạo động lực cho bé lớp 3:
   - Kho Đề (ExamSelector) tự động hiển thị mọi file đề JSON (gắn nhãn rõ: Đề ITMC chính thức / Đề AI tự soạn / Luyện chuyên đề yếu).
   - Bản đồ chinh phục 4 chặng, sao thưởng, chuỗi ngày học (streak), huy hiệu chuyên đề, hiệu ứng chúc mừng.
   - Bảng thống kê tỷ lệ đúng theo 8 dạng đề dành cho phụ huynh (cộng dồn tất cả các đề bé đã làm).
   - Không làm bảng vẽ/nháp điện tử; thay bằng thẻ nhắc bé dùng giấy bút.
3. Xây dựng đầy đủ 4 phân hệ:
   - Luyện tập: làm từng câu, gợi ý nhẹ, bật/tắt dịch tiếng Việt, bấm vào thuật ngữ trong đề để xem nghĩa ngay, mở bài giảng tại chỗ.
   - Thi thử: đồng hồ đếm ngược, hỗ trợ bỏ trống chiến thuật và cảnh báo câu Bonus bị trừ 7 điểm nếu sai, chấm điểm chuẩn ITMC và lọc nhanh câu sai.
   - Sổ tay Thuật ngữ Toán Anh–Việt: tìm kiếm, lọc theo 5 nhóm, phát âm tiếng Anh (Web Speech API), chế độ Flashcard.
   - Thư viện 8 Dạng đề: xem phương pháp nháp 3 bước trên giấy, bẫy hay gặp và nút nhảy thẳng tới các câu tương ứng để luyện.
4. Xây dựng Trình phát Bài giảng động data-driven trên web (LessonPlayer) cho cả 30 câu (đọc các bước và hoạt hình SVG/HTML trực tiếp từ JSON để sau này thêm đề mới không phải sửa code React): Play/Pause, thanh tiến trình theo bước, chọn bước, "Nghe lại bước này", tốc độ 0.85x/1x/1.15x, phụ đề tiếng Việt (chạy mượt bằng timer dự phòng khi chưa có file .mp3).
5. Chạy npx tsc --noEmit và npm run build, kiểm tra giao diện chạy thực tế trên trình duyệt, sau đó cập nhật Giai đoạn 2 vào PROJECT_PROGRESS.md.
```

---

### Phiên 3A — Giai đoạn 3A: Nghe thử & Chọn giọng cô giáo ElevenLabs

> **Lưu ý trước khi chạy Phiên 3A**: Anh/chị hãy tạo file `.env` từ `.env.example` và điền sẵn `ELEVENLABS_API_KEY` vào đó trước (xem Mục 5 bên dưới), rồi mới chạy prompt này.

> **Copy toàn bộ khung dưới đây gửi vào session mới:**

```text
Hãy đọc file PROJECT_PROGRESS.md để nắm bối cảnh và các quyết định về giọng đọc ElevenLabs.

Thực hiện Giai đoạn 3A (Nghe thử & Chọn giọng cô giáo):
1. Kiểm tra an toàn xem file .env đã có ELEVENLABS_API_KEY chưa (tuyệt đối không in giá trị key ra màn hình hoặc log). Nếu chưa có thì hướng dẫn tôi điền rồi dừng lại.
2. Viết script scripts/audition-voices.mjs gọi API ElevenLabs (/v1/shared-voices với language=vi, gender=female, age=young; kèm dự phòng các giọng premade như Alice, Matilda, Sarah chạy model eleven_multilingual_v2) để chọn ra 4–5 giọng nữ trẻ, ấm áp kiểu giáo viên.
   - Ưu tiên vùng giọng: [ĐIỀN: Miền Bắc / Miền Nam / Cả hai vùng để tôi nghe chọn]
3. Dùng 4–5 giọng đó sinh các đoạn audio mẫu ngắn (~10 giây) lưu vào public/audio/audition/ đọc cùng một lời chào bé và giảng thử Câu 1.
4. Thêm một mục/khung "Nghe thử giọng cô giáo" trên webapp để tôi và bé bấm nghe so sánh từng giọng.
5. Cập nhật Giai đoạn 3A vào PROJECT_PROGRESS.md và dừng lại để tôi nghe chọn 1 giọng ưng ý nhất trước khi sinh toàn bộ 30 câu.
```

---

### Phiên 3B — Giai đoạn 3B: Sinh thuyết minh cho đủ 30 câu & Đồng bộ bài giảng

> **Lưu ý trước khi chạy Phiên 3B**: Điền tên giọng hoặc `VOICE_ID` anh/chị đã chọn ở Phiên 3A vào chỗ `[ĐIỀN ...]` trong prompt dưới đây.

> **Copy toàn bộ khung dưới đây gửi vào session mới:**

```text
Hãy đọc file PROJECT_PROGRESS.md để nắm bối cảnh dự án.

Tôi đã nghe thử ở Giai đoạn 3A và chốt giọng cô giáo sau:
- Tên giọng / Voice ID đã chọn: [ĐIỀN TÊN GIỌNG HOẶC VOICE_ID ĐÃ CHỌN]
- Tốc độ mong muốn (nếu có chỉnh): [VD: 1.0 hoặc 0.95]

Hãy thực hiện Giai đoạn 3B (Sinh thuyết minh 30 câu & Đồng bộ bài giảng):
1. Ghi thông tin giọng đã chọn vào mục "Thông tin giọng đã chốt" trong PROJECT_PROGRESS.md (và .env nếu cần).
2. Viết script scripts/generate-audio.mjs hỗ trợ tham số --exam=<exam-id> (và --all) để sinh file .mp3 từng bước giảng cho đề itmc-2019-g3 (lưu vào public/audio/itmc-2019-g3/), bắt buộc có cơ chế cache theo hash nội dung văn bản để không tốn quota nếu chạy lại.
3. Xuất file public/audio/itmc-2019-g3/manifest.json chứa đường dẫn và thời lượng từng bước audio.
4. Kết nối LessonPlayer với hệ thống audio + manifest theo examId để hoạt hình, highlight bước và phụ đề khớp nhịp giọng đọc cô giáo.
5. Kiểm tra đủ 100% file audio không lỗi, chạy npm run build pass và cập nhật Giai đoạn 3B vào PROJECT_PROGRESS.md.
```

---

### Phiên 4 — Giai đoạn 4: Kiểm thử toàn diện & Viết hướng dẫn sử dụng

> **Copy toàn bộ khung dưới đây gửi vào session mới:**

```text
Hãy đọc file PROJECT_PROGRESS.md để nắm toàn bộ trạng thái dự án.

Thực hiện Giai đoạn 4 (Kiểm thử toàn diện & Viết hướng dẫn sử dụng):
1. Kiểm tra chéo 30/30 câu hỏi: nội dung đề, hình SVG, bản dịch tiếng Việt, đáp án đúng, thang điểm ITMC (Phần I, II, III, Bonus) và âm thanh/hoạt hình trong LessonPlayer.
2. Kiểm tra Sổ tay Thuật ngữ (tìm kiếm, phát âm, Flashcard) và Thư viện 8 Dạng đề (liên kết chuyển sang đúng câu luyện tập).
3. Sửa toàn bộ lỗi phát sinh (nếu có) và chạy npm run validate:exams + npx tsc --noEmit + npm run build sạch sẽ.
4. Viết file README.md ngắn gọn, dễ hiểu dành cho phụ huynh: cách mở app học hằng ngày trên máy tính, cách sao lưu tiến độ, cách dùng các prompt thêm đề mới / tự soạn đề bằng AI, kiểm định bằng npm run validate:exams và sinh audio bằng node scripts/generate-audio.mjs --exam=<exam-id>.
5. Cập nhật hoàn tất Giai đoạn 4 và ghi dòng Session cuối vào PROJECT_PROGRESS.md.
```

---

## 3. Prompt mở rộng dùng lâu dài (Sau khi hoàn thành Webapp)

Sau khi hoàn tất 4 giai đoạn, anh/chị có thể dùng AI để **nhập thêm đề ITMC các năm khác** hoặc **tự soạn đề luyện chuyên đề bé còn yếu** mà không cần sửa code giao diện:

### Prompt A — Nhập một đề ITMC mới tìm được (PDF / ảnh / link)

```text
Hãy đọc PROJECT_PROGRESS.md và src/data/examSchema.ts để nắm chuẩn dữ liệu của dự án.

Tôi có một đề ôn thi Toán ITMC lớp 3 mới tại: [ĐIỀN ĐƯỜNG DẪN FILE PDF/ẢNH HOẶC DÁN NỘI DUNG ĐỀ].
Hãy thêm đề này vào webapp với mã đề: [VD: itmc-2023-g3]

Yêu cầu bắt buộc:
1. Số hóa đầy đủ câu hỏi tiếng Anh gốc, bản dịch tiếng Việt, phân loại Phần I/II/III/Bonus (nếu khác cấu trúc 2019 thì khai báo rõ trong metadata của JSON) và gắn sourceType: "official".
2. Dùng cấu hình primitive SVG trong JSON hoặc tạo file SVG sắc nét vào public/diagrams/[exam-id]/ nếu có hình vẽ mới.
3. Soạn kịch bản bài giảng động từng bước (tiếng Việt sư phạm lớp 3) cho từng câu.
4. Chạy code Python hoặc JS tính toán kiểm chứng độc lập 100% đáp án trước khi đặt verified: true.
5. Kiểm tra xem có thuật ngữ Toán tiếng Anh mới nào chưa có trong src/data/glossary.ts thì bổ sung vào (giữ nguyên các từ cũ).
6. Chạy npm run validate:exams, npx tsc --noEmit và npm run build đảm bảo sạch lỗi.
7. Chạy node scripts/generate-audio.mjs --exam=[exam-id] (mặc định dùng giọng Hà Nội Cô Hoài My vi-VN-HoaiMyNeural miễn phí 100%; có thể thêm --provider=elevenlabs nếu muốn dùng ElevenLabs) để tạo thuyết minh cho đề mới.
```

### Prompt B — Tự soạn đề luyện chuyên đề bé còn yếu bằng AI

```text
Hãy đọc PROJECT_PROGRESS.md, src/data/examSchema.ts và danh sách các đề hiện có trong src/data/exams/ để tránh trùng lặp câu hỏi cũ.

Dựa trên kết quả học tập của bé, hãy tự soạn một bộ đề luyện tập mới đúng chuẩn trình độ Toán ITMC Lớp 3 với yêu cầu:
- Mã đề: [VD: drill-hinh-hoc-01]
- Dạng đề trọng tâm: [VD: Hình học (Chu vi, Diện tích, Đối xứng, Đa giác) hoặc Thời gian & Lịch]
- Số lượng câu: [VD: 10 câu (8 câu trắc nghiệm A–E + 2 câu điền số)]
- Ngôn ngữ: Đề tiếng Anh chuẩn văn phong ITMC + bản dịch tiếng Việt + bài giảng từng bước tiếng Việt cho học sinh lớp 3.
- Gắn sourceType: "topic-drill" (hoặc "ai-generated" nếu là đề thi thử tổng hợp 30 câu).

Yêu cầu kiểm định bắt buộc:
1. Viết và chạy script Python/JS giải độc lập toàn bộ câu hỏi vừa soạn để chứng minh đề đủ dữ kiện, chỉ có 1 đáp án đúng duy nhất và không trùng số liệu/câu hỏi với các đề cũ, sau đó mới đặt verified: true.
2. Lưu vào src/data/exams/[exam-id].json, bổ sung thuật ngữ mới vào src/data/glossary.ts (nếu có).
3. Chạy npm run validate:exams, npx tsc --noEmit và npm run build sạch lỗi.
4. Chạy node scripts/generate-audio.mjs --exam=[exam-id] (mặc định giọng Hà Nội Cô Hoài My vi-VN-HoaiMyNeural miễn phí) để tạo giọng cô giáo giảng bài cho bộ đề mới.
```

---

## 4. Prompt cứu hộ khi một session bị ngắt giữa chừng (Resume Prompt)

Nếu đang chạy một giai đoạn mà bị dừng giữa chừng (hết giới hạn lượt, rớt mạng, hoặc chuyển máy), anh/chị mở session mới và dán đoạn sau:

```text
Hãy đọc file PROJECT_PROGRESS.md và SESSION_GUIDE.md, sau đó kiểm tra nhanh các file hiện có trong workspace để xem công việc đang dừng ở bước nào.
Tiếp tục hoàn thành phần còn dang dở của giai đoạn hiện tại mà không làm lại những phần đã hoàn chỉnh, rồi cập nhật tiến độ vào PROJECT_PROGRESS.md.
```

---

## 5. Hướng dẫn bảo mật ElevenLabs API Key (file `.env`)

- **Tuyệt đối không** dán API key vào khung chat hoặc đẩy lên Git.
- Khi Giai đoạn 1 tạo xong file `.env.example`, anh/chị chỉ cần copy thành file `.env` ngay trong thư mục gốc `C:\Users\Phong\OneDrive\Pho\AI\ITMC` và điền key của mình theo mẫu:

```env
ELEVENLABS_API_KEY=sk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
ELEVENLABS_MODEL_ID=eleven_v3
ELEVENLABS_VOICE_ID=2VozU7Otb8AvGqzNAtnE
```

*(File `.gitignore` sẽ chặn không cho file `.env` bị đẩy lên Git).*
