# PROJECT_PROGRESS.md — Ứng dụng Ôn thi Toán ITMC Lớp 3

> **Tài liệu nguồn chân lý duy nhất (Single Source of Truth)** cho toàn bộ dự án. Mọi session AI mới **BẮT BUỘC** đọc file này và [`SESSION_GUIDE.md`](./SESSION_GUIDE.md) trước khi thực hiện bất kỳ thay đổi nào.

---

## 1. Tổng quan & Bối cảnh dự án

- **Mục tiêu**: Xây dựng ứng dụng web (webapp) giúp bé lớp 3 ôn thi Toán quốc tế ITMC trên máy tính, kèm bài giảng động chạy trực tiếp trên web có giọng cô giáo thuyết minh tiếng Việt (ElevenLabs).
- **Đối tượng & Thói quen học tập**:
  - Bé học **trên máy tính** (không dùng iPad / máy tính bảng).
  - Bé thực hành **vẽ hình và làm nháp bằng giấy bút** bên ngoài — ứng dụng chỉ tập trung hiển thị đề rõ ràng, theo dõi tiến độ tạo hứng thú và giảng bài trực quan.
- **Đề mẫu gốc**: `C:\Users\Phong\OneDrive\Pho\AI\ITMC\Grade-3_ITMC2019.pdf` (*2018 Preliminary National Examinations (Pre-NE) – Grade 3*, 11 trang, 30 câu bằng tiếng Anh).
- **Thang điểm ITMC chuẩn cần mô phỏng chính xác**:
  - **Phần I (Câu 1–12, trắc nghiệm A–E)**: Đúng **+4 điểm** | Bỏ trống **+1 điểm** | Sai **0 điểm** *(tối đa 48 điểm)*.
  - **Phần II (Câu 13–24, trắc nghiệm A–E; Câu 22–24 dùng chung ngữ cảnh World Cup 2018)**: Đúng **+6 điểm** | Bỏ trống **+1.5 điểm** | Sai **0 điểm** *(tối đa 72 điểm)*.
  - **Phần III (Câu 25–29, điền số nguyên)**: Đúng **+7 điểm** | Sai hoặc bỏ trống **0 điểm** *(tối đa 35 điểm)*.
  - **Câu Bonus (Câu 30, tùy chọn, điền số)**: Đúng **+20 điểm** | **Sai -7 điểm** | Bỏ trống **0 điểm**.
  - **Tổng điểm tối đa**: **175 điểm**.
- **Môi trường phát triển đã kiểm chứng trên máy**:
  - `Node.js`: v24.18.0
  - `npm`: 11.16.0
  - `Python`: 3.12.10
  - `FFmpeg`: 7.1

---

## 2. Các quyết định đã chốt (Không tự ý thay đổi ở session sau)

1. **Không làm bảng vẽ/nháp điện tử**: Bỏ hoàn toàn canvas nháp trên màn hình; thay bằng thẻ nhắc nhở nhẹ nhàng khuyến khích bé *"Lấy giấy bút đặt tính / vẽ hình ra nháp nhé!"*.
2. **Stack Webapp**: **Vite + React + TypeScript + Tailwind CSS**, lưu toàn bộ tiến độ học tập bằng `localStorage`.
3. **Hiển thị đề thi & Hình vẽ khai báo dữ liệu (Data-driven)**:
   - Hiển thị **tiếng Anh gốc** rõ ràng, cỡ chữ lớn thân thiện với học sinh lớp 3.
   - Có nút **bật/tắt bản dịch tiếng Việt** cho từng câu.
   - Hỗ trợ **di chuột hoặc bấm trực tiếp vào thuật ngữ Toán tiếng Anh trong đề** để hiện nghĩa tiếng Việt ngay tại chỗ.
   - **Hình vẽ & minh họa khai báo bằng dữ liệu**: Xây sẵn bộ primitive SVG dùng lại được cấu hình từ JSON (`clock`, `table`, `picture-chart`, `grid`, `shape-sequence`, `number-line`, `bar-model`) và hỗ trợ nhúng file `.svg` độc lập trong `public/diagrams/<exam-id>/`. Nhờ đó, đề do AI thêm sau này không cần sửa code React.
4. **Hệ thống Tiến độ, Kho Đề & Động lực học tập**:
   - **Kho Đề tự động (`Multi-Exam`)**: Mỗi đề là 1 file JSON độc lập (`src/data/exams/<exam-id>.json`), tự động nạp qua Vite `import.meta.glob`. Mỗi đề có metadata `sourceType` (`"official"` | `"ai-generated"` | `"topic-drill"`), `year`, `difficulty`, `verified: boolean` để hiển thị rõ trên Trang chủ.
   - **Tiến độ tách theo đề & tổng hợp điểm yếu xuyên suốt**: `localStorage` lưu kết quả riêng từng `examId`, đồng thời **bảng thống kê 8 dạng đề của phụ huynh cộng dồn xuyên suốt mọi đề đã làm** để dễ phát hiện chuyên đề bé cần luyện thêm.
   - Bản đồ chinh phục ITMC 4 chặng (*Khởi động Phần I → Tăng tốc Phần II → Về đích Phần III → Siêu thử thách Bonus*).
   - Sao thưởng, chuỗi ngày học (*streak*), huy hiệu theo chuyên đề, hiệu ứng pháo giấy khi hoàn thành/đạt điểm cao.
   - Hỗ trợ 2 chế độ: **Luyện tập** (từng câu, có gợi ý, xem bài giảng ngay) và **Thi thử** (đồng hồ đếm ngược, chấm đúng thang điểm bỏ trống và điểm trừ câu Bonus của ITMC).
5. **Bài giảng động chạy trực tiếp trên web (Web Animated Lesson Player)**:
   - Chạy trực tiếp trên trình duyệt (SVG + HTML hoạt hình từng bước theo kiểu **data-driven** khai báo trong JSON), **nhẹ, không xuất video `.mp4`**.
   - Đồng bộ từng bước giảng với các file âm thanh `.mp3` tạo sẵn từ ElevenLabs.
   - Đầy đủ điều khiển: Play/Pause, thanh tiến trình theo bước, bấm chọn từng bước, nút *"Nghe lại bước này"*, chọn tốc độ (`0.85x`, `1x`, `1.15x`), bật/tắt phụ đề tiếng Việt.
6. **Kiểm định đề tự động chống AI tính nhầm (`scripts/validate-exam.mjs`)**:
   - Có lệnh `npm run validate:exams` kiểm tra schema JSON, mã câu không trùng, đáp án khớp phương án A–E, tham chiếu thuật ngữ hợp lệ.
   - Quy tắc bắt buộc khi thêm hoặc tự soạn đề bằng AI: Phải viết/chạy code Python hoặc JS kiểm chứng độc lập 100% đáp án trước khi gắn `verified: true`.
7. **Hai phân hệ học liệu bắt buộc**:
   - **Sổ tay tra cứu Thuật ngữ Toán Anh – Việt (ITMC Glossary)**: 50+ từ trích từ đề mẫu và từ vựng cốt lõi ITMC lớp 3, chia 5 nhóm, có hình minh họa (đặc biệt với hình học), ví dụ trích từ đề, nút phát âm tiếng Anh (Web Speech API), ô tìm kiếm nhanh và chế độ **Flashcard**.
   - **Thư viện giải thích 8 Dạng đề ITMC Lớp 3**: Dấu hiệu nhận biết tiếng Anh, 3 bước nháp trên giấy, bẫy học sinh hay mắc, ví dụ minh họa, kèm nút mở thẳng các câu tương ứng trong đề.
8. **Giọng đọc ElevenLabs & Audio CLI tham số hóa**:
   - Phong cách: **Nữ trẻ, kiểu giáo viên** (ấm áp, rõ ràng, tốc độ vừa phải cho học sinh lớp 3).
   - Model: `eleven_v3` (hoặc `eleven_flash_v2_5`) kèm `language_code: "vi"` *(lưu ý: `eleven_multilingual_v2` không hỗ trợ tiếng Việt nên không dùng)*.
   - Quy trình bắt buộc: Tạo **4–5 giọng mẫu nghe thử trước** (từ `/v1/shared-voices?language=vi&gender=female&age=young` kết hợp giọng premade dự phòng) để phụ huynh và bé nghe chọn 1 `VOICE_ID` chốt hạ rồi mới sinh audio hàng loạt.
   - Lệnh sinh audio hỗ trợ tham số theo từng đề (`node scripts/generate-audio.mjs --exam=<exam-id>` hoặc `--all`), lưu cache `.mp3` theo hash nội dung văn bản để tránh gọi trùng API gây tốn quota.
   - `ELEVENLABS_API_KEY` chỉ lưu trong file `.env` (được liệt kê trong `.gitignore`), tuyệt đối không commit hay dán lên khung chat.

---

## 3. Danh mục 8 Dạng đề & Bản đồ 30 câu của đề mẫu

| STT | Dạng đề trọng tâm | Các câu tương ứng | Mô tả ngắn nội dung từng câu trong đề mẫu |
|---|---|---|---|
| **1** | **Tính nhanh, bù tròn & phân phối** | **1, 2, 3, 13, 15, 27** | **C1**: Tìm phép trừ có hiệu 563; **C2**: Tập hợp các số chẵn có tổng bằng 100; **C3**: `9 × □ = 4608`, tìm tích bằng `□`; **C13**: Tổng `9+99+999+9999+99999` có bao nhiêu chữ số 9; **C15**: `45×19 + 23×19 + 32×19`; **C27**: Số chia hết cho 6 gần 1000 nhất. |
| **2** | **Tìm chữ số ẩn (Cryptarithm)** | **14, 28** | **C14**: `a23 + 2b9 + 31c = 1000` (tìm phát biểu đúng về `a, b, c`); **C28**: `TMC × T × M = 2560`, tính `TMC + T + M` (`T, M, C` khác nhau). |
| **3** | **Hình học (Chu vi, Diện tích, Đối xứng, Đa giác)** | **4, 5, 6, 18, 26** | **C4**: Hình chữ nhật `ABCD` cắt hình vuông `AEFD` (`AE=5, EB=4`), tính chu vi `BCFE`; **C5**: Sắp xếp giảm dần số trục đối xứng của *square, rectangle, kite*; **C6**: Đếm đa giác có số cạnh chẵn trong hình; **C18**: Lưới 4×4 bỏ 3 ô vuông nhỏ để tạo đa giác nhiều cạnh nhất có thể; **C26**: Bát giác đều cạnh ghép từ tam giác đều `ABH`, hình vuông `BCGH` (S=196) và ngũ giác đều `CDEFG`, tính chu vi. |
| **4** | **Thời gian, Đồng hồ & Lịch** | **7, 8, 21** | **C7**: 5/8 là Chủ nhật → 5/9 cùng năm là thứ mấy; **C8**: Tàu khởi hành `11:40`, đi `75` phút → đến lúc mấy giờ; **C21**: Làm pizza 4 bước (`15+30+20+10` phút) bắt đầu theo đồng hồ kim (`11:55`) → xong lúc mấy giờ. |
| **5** | **Đo lường & Quy đổi đơn vị** | **16, 17** | **C16**: Hộp sữa `2 lít 50 ml` rót đầy các ly `200 ml` được tối đa bao nhiêu ly; **C17**: 3 thùng táo tổng `42 kg 400 g`, biết thùng 1 (`14 kg 800 g`) và thùng 2 (`13 kg 900 g`), tính `x + (y ÷ 100)`. |
| **6** | **Quy luật hình lặp & Dãy số xen kẽ** | **19, 25** | **C19**: Chuỗi 5 hình lặp lại theo chu kỳ, tìm hình thứ 29; **C25**: Dãy số xen kẽ `125, 362, 127, 364, 129, 366, 131, ...` tìm số tiếp theo. |
| **7** | **Biểu đồ tranh, Bảng số liệu & Xác suất** | **10, 11, 12, 20** | **C10**: Biểu đồ tranh số bò 3 trang trại (1 hình = 15 con); **C11**: Bảng số học sinh khối 1–6 (tổng 826), tìm khối 3; **C12**: Túi bi nhiều màu, chọn màu có khả năng bốc trúng cao nhất; **C20**: Đếm số kẹo hình chữ L trên lưới chấm và chia đều nhất vào 3 hộp. |
| **8** | **Đếm trận đấu & Trò chơi chiến thuật logic** | **9, 22, 23, 24, 29, 30** | **C9**: 10 đội đấu vòng tròn 1 lượt, tổng số trận; **C22–24**: World Cup 2018 (8 bảng × 4 đội, thắng 3đ, hòa 1đ, thua 0đ) — tính tổng điểm bảng F, tổng số trận vòng 1, tổng điểm nhỏ nhất có thể của 1 bảng 4 đội; **C29**: Trò chơi đặt 1–5 viên bi trên hàng 30 ô (ai đặt viên cuối thua), lượt 1 đặt mấy viên để chắc thắng; **C30 (Bonus)**: Trò chơi đoán 4 chữ số khác nhau qua 5 lượt phản hồi (đúng chữ số / đúng vị trí). |

---

## 4. Cấu trúc thư mục mục tiêu

```text
itmc_math_webapp_prep/
├── PROJECT_PROGRESS.md              # Tài liệu tiến độ & nguồn chân lý duy nhất
├── SESSION_GUIDE.md                 # Hướng dẫn & prompt chuẩn cho từng session
├── README.md                        # Hướng dẫn sử dụng & thêm đề mới (Giai đoạn 4)
├── .env.example                     # Mẫu cấu hình ElevenLabs (an toàn khi commit)
├── .env                             # Key thật trên máy (gitignored)
├── .gitignore
├── package.json
├── tsconfig.json
├── vite.config.ts
├── index.html
├── public/
│   ├── diagrams/
│   │   └── itmc-2019-g3/            # Hình SVG độc lập (nếu câu cần vẽ hình riêng ngoài primitive)
│   └── audio/
│       ├── audition/                # 4–5 file nghe thử giọng giáo viên (~10s)
│       └── <exam-id>/               # VD: itmc-2019-g3/ — .mp3 từng bước + manifest.json
├── scripts/
│   ├── validate-exam.mjs            # Kiểm định JSON schema, đáp án & tính hợp lệ mọi đề
│   ├── audition-voices.mjs          # Lọc & tạo mẫu giọng nữ trẻ giáo viên ElevenLabs
│   └── generate-audio.mjs           # Sinh .mp3 theo --exam=<exam-id> / --all có cache hash
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── types/                       # Định nghĩa TypeScript (Exam, Question, Lesson, Glossary...)
    ├── data/
    │   ├── examSchema.ts            # Kiểu dữ liệu & schema chuẩn cho file đề JSON
    │   ├── exams/
    │   │   ├── index.ts             # Tự động nạp mọi file *.json qua import.meta.glob
    │   │   └── itmc-2019-g3.json    # Đề mẫu 2019 (30 câu + dịch + SVG/data + bài giảng)
    │   ├── glossary.ts              # 50+ thuật ngữ Toán Anh–Việt (5 nhóm)
    │   └── problemTypes.ts          # Thư viện 8 dạng đề ITMC lớp 3
    ├── utils/
    │   ├── scoring.ts               # Logic chấm điểm chuẩn ITMC (Phần I, II, III, Bonus)
    │   └── storage.ts               # Lưu tiến độ theo examId + thống kê tổng hợp mọi đề
    ├── components/
    │   ├── diagrams/                # Bộ primitive SVG data-driven (clock, grid, table, bar-model...)
    │   ├── LessonPlayer/            # Trình phát Bài giảng động data-driven (sync audio + animation)
    │   ├── ExamSelector.tsx         # Kho Đề (lọc Đề chính thức / AI tự soạn / Luyện chuyên đề)
    │   ├── QuestionCard.tsx         # Hiển thị đề, nút dịch Việt, tra từ nhanh tại chỗ
    │   ├── ProgressMap.tsx          # Bản đồ 4 chặng, sao, streak, huy hiệu
    │   └── VoiceAuditionModal.tsx   # Trang/khung nghe thử & so sánh giọng cô giáo
    └── pages/
        ├── HomePage.tsx             # Kho Đề, tổng quan, bản đồ tiến độ, thống kê 8 dạng đề
        ├── PracticePage.tsx         # Chế độ Luyện tập từng câu
        ├── ExamPage.tsx             # Chế độ Thi thử tính giờ & chấm chuẩn ITMC
        ├── GlossaryPage.tsx         # Sổ tay Thuật ngữ + Flashcard
        └── LibraryPage.tsx          # Thư viện 8 Dạng đề ITMC lớp 3
```

---

## 5. Bảng tiến độ chi tiết các Giai đoạn

### Giai đoạn 0 — Lập kế hoạch & Thiết lập mạch dự án `[x] Hoàn tất`
- [x] Đọc và phân tích trọn vẹn 11 trang / 30 câu đề `Grade-3_ITMC2019.pdf`.
- [x] Thống nhất kiến trúc với phụ huynh (nháp giấy bút, bài giảng động trên web, Sổ tay thuật ngữ, Thư viện 8 dạng đề, nghe thử giọng nữ trẻ giáo viên ElevenLabs).
- [x] Tạo `PROJECT_PROGRESS.md` và `SESSION_GUIDE.md`.

### Giai đoạn 1 — Khởi tạo dự án & Số hóa dữ liệu `[x] Hoàn tất`
- [x] Khởi tạo dự án Vite + React + TypeScript + Tailwind CSS.
- [x] Tạo `.gitignore` (bỏ qua `node_modules/`, `dist/`, `.env`, cache) và `.env.example`.
- [x] Thiết kế schema đề thi chuẩn (`src/data/examSchema.ts`) hỗ trợ `sourceType` (`"official"` | `"ai-generated"` | `"topic-drill"`), `year`, `difficulty`, `verified` và tạo bộ tự động nạp đề `src/data/exams/index.ts` qua `import.meta.glob`.
- [x] Số hóa chính xác 30 câu từ `Grade-3_ITMC2019.pdf` vào `src/data/exams/itmc-2019-g3.json` (đề tiếng Anh gốc, bản dịch tiếng Việt, đáp án đúng, phân loại Phần I/II/III/Bonus, dạng đề, và kịch bản bài giảng từng bước data-driven).
- [x] Xây dựng bộ primitive SVG khai báo từ JSON (`clock`, `table`, `picture-chart`, `grid`, `shape-sequence`, `number-line`, `bar-model`) và tạo các hình SVG riêng trong `public/diagrams/itmc-2019-g3/` nếu cần.
- [x] Viết `scripts/validate-exam.mjs` + script `npm run validate:exams` trong `package.json`, đồng thời kiểm chứng độc lập 100% đáp án toán học của cả 30 câu bằng code trước khi đặt `verified: true`.
- [x] Tạo dữ liệu `src/data/glossary.ts` (50+ thuật ngữ chia 5 nhóm, ví dụ, hình minh họa) và `src/data/problemTypes.ts` (8 dạng đề trọng tâm).
- **Tiêu chí nghiệm thu**: `npx tsc --noEmit`, `npm run validate:exams` và `npm run build` pass không lỗi; 30/30 câu có đáp án được kiểm chứng rõ ràng.

### Giai đoạn 2 — Xây dựng Webapp & Trình phát Bài giảng động `[x] Hoàn tất`
- [x] Xây dựng hệ thống chấm điểm chuẩn ITMC (`src/utils/scoring.ts`) và lưu tiến độ theo từng `examId` + thống kê tổng hợp 8 chuyên đề xuyên suốt mọi đề trong `localStorage` (`src/utils/storage.ts`).
- [x] Hoàn thiện **Kho Đề (`ExamSelector`)** trên Trang chủ (phân biệt rõ *Đề ITMC chính thức*, *Đề AI tự soạn*, *Luyện chuyên đề yếu*), Bản đồ tiến độ 4 chặng + Sao thưởng + Streak + Huy hiệu + Bảng thống kê phụ huynh.
- [x] Hoàn thiện chế độ **Luyện tập** (từng câu, gợi ý nhẹ, nhắc nháp giấy bút, mở bài giảng ngay, bấm vào thuật ngữ để xem nghĩa).
- [x] Hoàn thiện chế độ **Thi thử** (đồng hồ đếm ngược, cho phép bỏ trống chiến thuật, cảnh báo trừ điểm câu Bonus, màn hình tổng kết & lọc nhanh câu sai).
- [x] Hoàn thiện **Trình phát Bài giảng động data-driven (`LessonPlayer`)**: đọc cấu hình hoạt hình từng bước từ JSON, Play/Pause, thanh tiến trình, chọn bước, "Nghe lại bước này", tốc độ 0.85x/1x/1.15x, phụ đề tiếng Việt (chạy mượt ở chế độ giả lập thời gian ngay cả khi chưa có file `.mp3`).
- [x] Hoàn thiện **Sổ tay Thuật ngữ + Flashcard + Phát âm tiếng Anh** và **Thư viện 8 Dạng đề** (có nút nhảy thẳng sang câu tương ứng để luyện).
- **Tiêu chí nghiệm thu**: `npm run build` pass; kiểm thử toàn bộ luồng giao diện chạy trơn tru trên trình duyệt máy tính (cả khi chưa có `.mp3`) và hỗ trợ nạp thêm file JSON đề thứ 2 không cần sửa code UI.

### Giai đoạn 3A — Cấu hình `.env` & Nghe thử giọng cô giáo ElevenLabs `[x] Hoàn tất`
- [x] Kiểm tra sự tồn tại của `ELEVENLABS_API_KEY` trong `.env` (không in ra terminal/chat).
- [x] Viết `scripts/audition-voices.mjs` gọi `/v1/shared-voices?language=vi&gender=female&age=young` (ưu tiên **Miền Bắc**, sinh bằng `eleven_v3` + `language_code="vi"` và thêm 1 mẫu đối chứng `eleven_flash_v2_5` để phụ huynh so sánh).
- [x] Sinh 5 file mẫu tiếng Việt chuẩn (9.9–15.7 giây) lưu vào `public/audio/audition/` đọc cùng một đoạn cô giáo chào bé và giảng thử Câu 1, kèm `public/audio/audition/manifest.json`.
- [x] Gắn giao diện/khung **Nghe thử giọng cô giáo** (`VoiceAuditionModal.tsx`, nút mở trên thanh điều hướng & Trang chủ) để phụ huynh và bé bấm nghe so sánh và chọn giọng ưng ý nhất.
- **Danh sách 5 giọng ứng viên đã sinh mẫu nghe thử** *(100% giọng Miền Bắc, `language_code="vi"`)*:

| STT | Tên giọng | Voice ID | Model | Vùng giọng | Thời lượng | File mẫu |
|---|---|---|---|---|---|---|
| **1** | `Hiền Anh - Warm Vietnamese Female` | `hmFd9o2cAm591QXCRbgD` | `eleven_v3` | Miền Bắc | 14.8s | `/audio/audition/01-hien-anh-warm-vietnamese-female-eleven-v3.mp3` |
| **2** | `Phuong Anh - Warm & Clear` | `2VozU7Otb8AvGqzNAtnE` | `eleven_v3` | Miền Bắc | 14.2s | `/audio/audition/02-phuong-anh-warm-clear-eleven-v3.mp3` |
| **3** | `My Duyen - Warm, Gentle & Clear` | `0LaAsXsT37yFLfYl1fZr` | `eleven_v3` | Miền Bắc | 15.5s | `/audio/audition/03-my-duyen-warm-gentle-clear-eleven-v3.mp3` |
| **4** | `Phương Ly - Warm & Expressive` | `OHy1K8BPA6QhMuuaY5XU` | `eleven_v3` | Miền Bắc | 15.7s | `/audio/audition/04-phuong-ly-warm-expressive-eleven-v3.mp3` |
| **5** | `Hiền Anh - Warm Vietnamese Female` | `hmFd9o2cAm591QXCRbgD` | `eleven_flash_v2_5` | Miền Bắc | 9.9s | `/audio/audition/05-hien-anh-warm-vietnamese-female-eleven-flash-v2-5.mp3` |

- **Thông tin giọng đã chốt cuối cùng** *(sau khi kiểm thử thực tế phát hiện `eleven_v3` tự trôi sang giọng Nam ở nhiều câu và `v2.5` bị méo thanh điệu tiếng Việt, phụ huynh đã nghe so sánh Câu 18 và chốt phương án #3)*:
  - `TTS_PROVIDER`: `edge` *(mặc định trong `scripts/generate-audio.mjs`; giữ tùy chọn `--provider=elevenlabs`)*
  - `SELECTED_VOICE_ID`: `vi-VN-HoaiMyNeural`
  - `VOICE_NAME`: `Cô Hoài My - Hà Nội`
  - `VOICE_REGION` (Bắc / Nam / Khác): `Miền Bắc (Hà Nội chuẩn)`
  - `MODEL_ID`: `edge-tts` *(miễn phí 100%, không cần API key, đồng nhất 83/83 bước)*
  - `SPEECH_RATE`: `1.0` (`+0%`)

### Giai đoạn 3B — Sinh toàn bộ thuyết minh 30 câu & Đồng bộ Bài giảng `[x] Hoàn tất`
- [x] Viết `scripts/generate-audio.mjs` hỗ trợ tham số `--exam=<exam-id>` (và `--all`) để sinh `.mp3` từng phân đoạn cho đủ 30 câu dựa trên `SELECTED_VOICE_ID`, có cơ chế **cache theo hash văn bản** (không gọi lại API nếu lời thoại không đổi).
- [x] Xuất file `public/audio/itmc-2019-g3/manifest.json` ghi nhận đường dẫn và thời lượng chính xác từng phân đoạn audio (`83/83` bước, tổng `1330.8s`).
- [x] Kết nối `LessonPlayer` với audio `.mp3` + `manifest.json` (tự nhận diện theo `examId`) để hoạt hình từng bước và phụ đề khớp nhịp giọng đọc.
- **Tiêu chí nghiệm thu**: Đủ file `.mp3` cho toàn bộ các bước của 30 câu; `LessonPlayer` phát mượt, khớp nhịp và đổi bước chính xác.

### Giai đoạn 4 — Kiểm thử toàn diện & Hướng dẫn sử dụng `[x] Hoàn tất`
- [x] Kiểm tra chéo nội dung đề, hình SVG (7 primitive + 6 file `.svg`), đáp án, thang điểm ITMC (Phần I +4/+1/0, Phần II +6/+1.5/0, Phần III +7/0, Bonus +20/-7/0), âm thanh (`83/83` `.mp3` + `manifest.json`) và hoạt hình `LessonPlayer` của 30 câu.
- [x] Kiểm tra 65 thuật ngữ (tìm kiếm, lọc 5 nhóm, phát âm, Flashcard), 8 dạng đề (nút nhảy thẳng tới câu hỏi), Thi thử và Trang chủ trên trình duyệt thực tế; tinh gọn Trang chủ (ẩn banner Giai đoạn 3A, giữ nút `Giọng cô giáo` trên thanh điều hướng) và sửa lỗi hiển thị 6 file `.svg` + tràn bảng `ParentStatsPanel`.
- [x] Viết `README.md` ngắn gọn, dễ hiểu cho phụ huynh (cách mở app hằng ngày trên Windows/shortcut `.bat`, sao lưu/khôi phục JSON, quy trình thêm/soạn đề qua `SESSION_GUIDE.md`, kiểm định `npm run validate:exams` và sinh audio `--exam=<exam-id>`), đồng thời bàn giao toàn bộ dự án sang `C:\Users\Phong\OneDrive\Pho\AI\ITMC`.
- **Tiêu chí nghiệm thu**: `npm run validate:exams`, `npm run verify:math`, `npx tsc --noEmit`, `npx tsc -p tsconfig.app.json --noEmit` và `npm run build` pass sạch 100%, không còn lỗi console hay audio/SVG thiếu, `README.md` đầy đủ và rõ ràng.

---

## 6. Nhật ký phiên làm việc (Session Log) & Quy tắc bàn giao

### Quy tắc bắt buộc cho AI Agent ở mỗi phiên mới
1. **Đầu phiên**: Đọc `PROJECT_PROGRESS.md` và `SESSION_GUIDE.md` trước khi làm việc; kiểm tra tình trạng thư mục hiện tại để không làm lại hoặc phá hỏng phần đã hoàn thành.
2. **Trong phiên**: Tuân thủ đúng các quyết định đã chốt ở Mục 2; không tự ý thêm bảng nháp điện tử hoặc chuyển sang render `.mp4`.
3. **Cuối phiên**: Cập nhật dấu `[x]` vào các đầu việc đã xong trong Mục 5, điền thông số (nếu ở Giai đoạn 3A) và ghi thêm 1 dòng vào bảng Nhật ký dưới đây trước khi kết thúc câu trả lời.

### Nhật ký phiên làm việc

| Phiên | Ngày | Giai đoạn | Tóm tắt công việc đã hoàn thành | Việc cần làm tiếp theo |
|---|---|---|---|---|
| **Session 0** | 2026-12-04 | Giai đoạn 0 | Đọc đề mẫu `Grade-3_ITMC2019.pdf` (30 câu), thống nhất kiến trúc webapp (bổ sung kiến trúc Multi-Exam JSON, data-driven SVG/Lesson, `validate-exam`, tổng hợp điểm yếu xuyên suốt để AI dễ thêm/soạn đề), tạo `PROJECT_PROGRESS.md` & `SESSION_GUIDE.md`. | Chạy **Phiên 1 (Giai đoạn 1)**: Khởi tạo Vite+React+TS+Tailwind & số hóa dữ liệu. |
| **Session 1** | 2026-12-04 | Giai đoạn 1 | Khởi tạo dự án Vite + React + TypeScript + Tailwind CSS, `.gitignore`, `.env.example`; thiết kế `src/data/examSchema.ts` & `src/data/exams/index.ts`; dựng 7 primitive SVG (`clock`, `table`, `picture-chart`, `grid`, `shape-sequence`, `number-line`, `bar-model`) + 6 file SVG trong `public/diagrams/itmc-2019-g3/`; số hóa đủ 30 câu vào `src/data/exams/itmc-2019-g3.json`; tạo `src/data/glossary.ts` (65 thuật ngữ, 5 nhóm) & `src/data/problemTypes.ts` (8 dạng đề); viết `scripts/validate-exam.mjs` & `scripts/verify-itmc-2019-g3.mjs`. Kiểm tra `npx tsc --noEmit`, `npm run validate:exams`, `npm run verify:math` (30/30 OK) và `npm run build` đều pass sạch. *(Đồng bộ `PROJECT_PROGRESS.md` & `SESSION_GUIDE.md` vào worktree hiện tại).* | Chạy **Phiên 2 (Giai đoạn 2)**: Xây dựng Webapp, Kho Đề, chấm điểm ITMC, `localStorage` & `LessonPlayer`. |
| **Session 2** | 2026-12-04 | Giai đoạn 2 | Xây dựng `src/utils/scoring.ts` (chuẩn ITMC +4/+1/0, +6/+1.5/0, +7/0, Bonus +20/-7/0), `src/utils/storage.ts` (lưu tách `examId` + thống kê 8 dạng đề cộng dồn), `src/utils/speech.ts` & `glossaryMatcher.ts`; hoàn thiện `LessonPlayer` data-driven (`StepStage`, `audioManifest` sẵn sàng cho `.mp3` & chạy mượt bằng timer dự phòng), `ExamSelector`, `ProgressMap`, `ParentStatsPanel`, `QuestionCard`, `PaperTipCard`, `CelebrationBurst` và đủ 5 trang (`HomePage`, `PracticePage`, `ExamPage`, `GlossaryPage`, `LibraryPage`). Kiểm tra `npx tsc --noEmit`, `npx tsc -p tsconfig.app.json --noEmit`, `npm run build` pass sạch; kiểm thử thực tế toàn bộ 5 phân hệ trên trình duyệt tại `http://localhost:5173/` không lỗi console. | Chạy **Phiên 3A (Giai đoạn 3A)**: Điền `ELEVENLABS_API_KEY` vào `.env`, nghe thử & chọn giọng cô giáo ElevenLabs. |
| **Session 3A** | 2026-12-04 | Giai đoạn 3A | Nạp `.env` an toàn vào thư mục dự án (gitignored, kiểm tra tồn tại `ELEVENLABS_API_KEY` không lộ key); cập nhật `scripts/audition-voices.mjs` dùng `eleven_v3` & `eleven_flash_v2_5` kèm `language_code: "vi"` để đọc tiếng Việt chuẩn; sinh 5 file mẫu + `public/audio/audition/manifest.json`; hoàn thiện `src/components/VoiceAuditionModal.tsx` gắn vào `App.tsx` và `HomePage.tsx`. Phụ huynh đã nghe thử (lưu ý: một số giọng trên Shared Library gắn nhãn `northern` nhưng thực tế phát âm miền Nam) và chốt **Giọng #2: `Phuong Anh - Warm & Clear` (`2VozU7Otb8AvGqzNAtnE`, `eleven_v3`, Miền Bắc)**; đã lưu cấu hình vào `.env` và `PROJECT_PROGRESS.md`. | Chạy **Phiên 3B (Giai đoạn 3B)**: Sinh file `.mp3` từng bước cho đủ 30 câu (có cache hash) và đồng bộ `LessonPlayer`. |
| **Session 3B** | 2026-12-05 | Giai đoạn 3B | Viết `scripts/generate-audio.mjs` (hỗ trợ `--exam=<exam-id>`, `--all`, `--force`, `--dry-run`, chuẩn hóa công thức Toán/đơn vị sang tiếng Việt, cache SHA-256 theo nội dung + voice + model, retry & flush manifest từng bước) + thêm `generate:audio` & `generate:audio:all` vào `package.json`; sinh trọn vẹn **83/83 file `.mp3`** cho đủ 30 câu của `itmc-2019-g3` bằng giọng **Phuong Anh** (`2VozU7Otb8AvGqzNAtnE`, `eleven_v3`, `language_code: "vi"`, tổng thời lượng `1330.8s`) và xuất `public/audio/itmc-2019-g3/manifest.json` (kiểm tra lại đạt 83/83 cache hit). Nâng cấp `audioManifest.ts` & `LessonPlayer.tsx` (giữ vị trí Pause/Resume, đổi tốc độ `0.85x/1x/1.15x` mượt, sửa nút "Nghe lại bước này", preload bước kế tiếp). Pass `npx tsc --noEmit`, `npx tsc -p tsconfig.app.json --noEmit`, `npm run validate:exams`, `npm run build`, và kiểm thử phát `.mp3` thực tế trên `http://localhost:5173/`. | Chạy **Phiên 4 (Giai đoạn 4)**: Kiểm thử toàn diện 30 câu + Sổ tay + 8 Dạng đề và viết `README.md` cho phụ huynh. |
| **Session 4** | 2026-12-05 | Giai đoạn 4 | Hoàn tất kiểm tra chéo 30/30 câu, thang điểm ITMC (`175`/`30`/`-7`), 65 thuật ngữ, 8 dạng đề, 7 primitive SVG + 6 file `.svg` và 83/83 `.mp3` + `manifest.json`. Tinh gọn `HomePage.tsx` & `App.tsx` (ẩn banner Giai đoạn 3A, giữ nút `Giọng cô giáo` trên navbar). Kiểm thử trình duyệt thực tế toàn bộ 5 phân hệ + `LessonPlayer`, sửa 2 lỗi (bổ sung `width`/`height` gốc cho 6 file `.svg` hết co `0×0px`, và tối ưu cột bảng `ParentStatsPanel.tsx` hết tràn ngang ở `1280×800`). Khi phụ huynh phát hiện `eleven_v3` vẫn trôi giọng Nam và `v2.5` bị méo thanh điệu trên Câu 18, đã tạo 3 mẫu so sánh Câu 18 và phụ huynh chốt phương án **#3: `vi-VN-HoaiMyNeural` (Cô Hoài My - Hà Nội, Edge Neural TTS miễn phí 100%)**. Nâng cấp `edge-tts` lên `7.4.2`, cập nhật `scripts/generate-audio.mjs` dùng mặc định `edge` (`--provider=edge|elevenlabs`), bổ sung chuẩn hóa đọc giờ (`11:55` → `11 giờ 55`), sinh lại trọn vẹn **83/83 file `.mp3`** (`1198.3s`, cache hit 83/83) và nghe kiểm chứng chuẩn giọng Hà Nội. Tạo `Mo_App_ITMC.bat` chạy `--host` cho mạng LAN, viết `README.md`, cập nhật `SESSION_GUIDE.md` & `PROJECT_PROGRESS.md`, pass 100% kiểm định và bàn giao tại `C:\Users\Phong\OneDrive\Pho\AI\ITMC`. | Dự án hoàn tất 100%. Mở app hằng ngày bằng `Mo_App_ITMC.bat` tại `C:\Users\Phong\OneDrive\Pho\AI\ITMC` hoặc dùng `SESSION_GUIDE.md` để thêm đề mới. |
| **Session 5** | 2026-12-05 | Bảo trì Từ điển | Mở rộng `src/data/glossary.ts` từ 65 lên **123 thuật ngữ** (bổ sung 58 từ khó cho học sinh lớp 3 từ đề ITMC 2019 như `weight`, `carton`, `fully poured`, `glass`, `consists of`, `taken out`, `respectively`, `obtain`, `draw`, `marble`, `tournament/league`, `round`, `point/score`, `result`, `highest`, `row`, `most left`, `rule`, `player`, `guess`, `greater/less than`, `equal to`, `none of these`, `following`, `given`, `suppose`, `figure`, `geometric shape`, `reach`, `station`, `during`, `finish`, v.v.); nâng cấp `capacity` với minh họa SVG bình đong & giải thích cụ thể; sửa `glossaryMatcher.ts` (bỏ ghi chú trong ngoặc, sửa bẫy `most left` Câu 29 khỏi nhầm `remainder`, tách alias trùng `total`/`minimum`); bật bấm tra từ trực tiếp trong `sharedContext` World Cup 2018 (`QuestionCard.tsx`); thêm `speakGlossaryTerm` (`speech.ts`) và tìm kiếm không dấu / gợi ý kết quả ở nhóm khác (`GlossaryPage.tsx`). | Kiểm thử và dùng app bình thường. |
