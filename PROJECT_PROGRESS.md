# PROJECT_PROGRESS.md — Ứng dụng Ôn thi Toán ITMC Lớp 3

> **Tài liệu nguồn chân lý duy nhất (Single Source of Truth)** cho toàn bộ dự án. Mọi session AI mới (**AGY** hoặc **Claude Code**) **BẮT BUỘC** đọc [`CLAUDE.md`](./CLAUDE.md), file này và [`SESSION_GUIDE.md`](./SESSION_GUIDE.md) trước khi thực hiện bất kỳ thay đổi nào.

---

## 1. Tổng quan & Bối cảnh dự án

- **Mục tiêu**: Xây dựng ứng dụng web (webapp) giúp bé lớp 3 ôn thi Toán quốc tế ITMC trên máy tính, kèm bài giảng động chạy trực tiếp trên web có giọng cô giáo thuyết minh tiếng Việt (`vi-VN-HoaiMyNeural`).
- **Kênh học chính thức của bé (Web)**: **https://vphong3192.github.io/itmc-grade3-webapp/** *(deploy tự động qua `.github/workflows/deploy.yml` mỗi khi push lên `main` của repo `https://github.com/vphong3192/itmc-grade3-webapp.git`)*.
- **Đối tượng & Thói quen học tập**:
  - Bé học **trực tiếp trên bản web** bằng máy tính (không dùng iPad / máy tính bảng).
  - Bé thực hành **vẽ hình và làm nháp bằng giấy bút** bên ngoài — ứng dụng chỉ tập trung hiển thị đề rõ ràng, theo dõi tiến độ tạo hứng thú và giảng bài trực quan.
- **Kho đề hiện có (6 bộ đề – 130 câu)**:
  - `itmc-2019-g3` (*2018 Pre-NE / Bộ đề ITMC 2019*, 30 câu chính thức, đủ 83/83 file `.mp3`).
  - `gmaths-oct-12-10-g3` (*Đề 1 – Toán nâng cao Lớp 3 GMaths October*, 20 câu, đã có `.mp3`).
  - `gmaths-de-02-nov-g3` (*Đề 2 – GMaths November*, 20 câu, chạy phụ đề theo nhịp thời gian đến khi sinh `.mp3`).
  - `gmaths-de-03-sep-g3` (*Đề 3 – GMaths September*, 20 câu, chạy phụ đề theo nhịp thời gian đến khi sinh `.mp3`).
  - `imas-de-04-mp-r1-2020` (*Đề 4 – IMAS Middle Primary Vòng 1 2019–2020*, 25 câu + 12 hình SVG, chạy phụ đề theo nhịp thời gian đến khi sinh `.mp3`).
  - `imas-de-05-mp-r2-2021` (*Đề 5 – IMAS Middle Primary Vòng 2 2020–2021*, 15 câu + 10 hình SVG, chạy phụ đề theo nhịp thời gian đến khi sinh `.mp3`).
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
   - **Kho Đề tự động (`Multi-Exam`)**: Mỗi đề là 1 file JSON độc lập (`src/data/exams/<exam-id>.json`), tự động nạp qua Vite `import.meta.glob`. Mỗi đề có metadata `sourceType` (`"official"` | `"worksheet"` | `"ai-generated"` | `"topic-drill"`), `year`, `difficulty`, `verified: boolean` để hiển thị rõ trên Trang chủ.
   - **Đường dẫn tài nguyên tĩnh cho Web / GitHub Pages**: Mọi đường dẫn `/diagrams/...`, `/audio/...`, `/videos/...` bắt buộc đi qua `resolveAssetUrl()` (`src/utils/assets.ts`) để chạy đúng cả ở `/` lẫn subpath `/itmc-grade3-webapp/`.
   - **Tiến độ tách theo đề & tổng hợp điểm yếu xuyên suốt**: `localStorage` lưu kết quả riêng từng `examId`, đồng thời **bảng thống kê 10 dạng đề của phụ huynh cộng dồn xuyên suốt mọi đề đã làm** (tự map `problemType` hiện hành theo `${examId}:${questionId}`) để dễ phát hiện chuyên đề bé cần luyện thêm.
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
   - **Sổ tay tra cứu Thuật ngữ Toán Anh – Việt (ITMC Glossary)**: **123 thuật ngữ** chia 5 nhóm, có hình minh họa (đặc biệt với hình học & đo lường), ví dụ trích từ đề, nút phát âm tiếng Anh (Web Speech API), tìm kiếm không dấu và chế độ **Flashcard**.
   - **Thư viện giải thích 10 Dạng đề ITMC & Nâng cao Lớp 3**: Dấu hiệu nhận biết tiếng Anh, 3 bước nháp trên giấy, bẫy học sinh hay mắc, ví dụ minh họa, kèm nút mở thẳng các câu tương ứng trong đề (sẵn sàng tích hợp video hướng dẫn ở Giai đoạn 5).
8. **Giọng đọc ElevenLabs & Audio CLI tham số hóa**:
   - Phong cách: **Nữ trẻ, kiểu giáo viên** (ấm áp, rõ ràng, tốc độ vừa phải cho học sinh lớp 3).
   - Model: `eleven_v3` (hoặc `eleven_flash_v2_5`) kèm `language_code: "vi"` *(lưu ý: `eleven_multilingual_v2` không hỗ trợ tiếng Việt nên không dùng)*.
   - Quy trình bắt buộc: Tạo **4–5 giọng mẫu nghe thử trước** (từ `/v1/shared-voices?language=vi&gender=female&age=young` kết hợp giọng premade dự phòng) để phụ huynh và bé nghe chọn 1 `VOICE_ID` chốt hạ rồi mới sinh audio hàng loạt.
   - Lệnh sinh audio hỗ trợ tham số theo từng đề (`node scripts/generate-audio.mjs --exam=<exam-id>` hoặc `--all`), lưu cache `.mp3` theo hash nội dung văn bản để tránh gọi trùng API gây tốn quota.
   - `ELEVENLABS_API_KEY` chỉ lưu trong file `.env` (được liệt kê trong `.gitignore`), tuyệt đối không commit hay dán lên khung chat.

---

## 3. Danh mục 10 Dạng đề & Phân bố 90 câu hiện có

Sau khi bổ sung 3 đề GMaths (60 câu mới), danh mục được mở rộng từ 8 lên **10 dạng đề** (`src/data/examSchema.ts` & `src/data/problemTypes.ts`):

| STT | ID (`ProblemTypeId`) | Dạng đề trọng tâm | Tổng số câu (4 đề) | Phạm vi nội dung chính |
|---|---|---|---|---|
| **1** | `fast-calc` | **Tính nhanh, bù tròn & phân phối** | **8** | Ghép cặp tròn chục/trăm, đặt thừa số chung, bù tròn, so sánh biểu thức. |
| **2** | `number-sense` | **Cấu tạo số, Giá trị hàng & Phép chia có dư** | **17** | Hàng trăm/chục/đơn vị, `place value`, lập số chẵn/lẻ lớn/nhỏ nhất, phép chia có dư (`r_max = d - 1`). |
| **3** | `cryptarithm` | **Tìm chữ số ẩn (Cryptarithm)** | **2** | Thay chữ cái (`a, b, c` hoặc `T, M, C`) bằng chữ số `0–9` trong phép cộng/nhân có nhớ. |
| **4** | `word-problems` | **Toán lời văn, Sơ đồ đoạn thẳng & Tính ngược** | **11** | Sơ đồ đoạn thẳng, tính ngược từ cuối, toán tuổi, rút về đơn vị, bài toán vỏ bình nước. |
| **5** | `geometry` | **Hình học (Chu vi, Diện tích, Đối xứng, 3D & Ghép hình)** | **10** | Đa giác, trục đối xứng, chu vi hình ghép, diện tích/phân số tô đậm, lập phương 6 màu, ghép mảnh. |
| **6** | `time-calendar` | **Thời gian, Đồng hồ & Lịch** | **6** | Đồng hồ kim, đổi phút qua mốc 60, lịch tháng/tuần, khoảng thời gian qua nửa đêm (`PM → AM`). |
| **7** | `measurement` | **Đo lường & Quy đổi đơn vị** | **2** | Quy đổi `L ↔ mL` (`1 L = 1000 mL`), `kg ↔ g` (`1 kg = 1000 g`), chia phần dư. |
| **8** | `patterns` | **Quy luật hình lặp & Dãy số** | **6** | Chu kỳ lặp hình/màu (chia lấy dư), dãy số xen kẽ, quy luật sơ đồ hình (đoàn tàu, hình thoi). |
| **9** | `charts-probability` | **Biểu đồ (Tranh, Cột, Tròn), Phân số & Xác suất** | **15** | Biểu đồ tranh, biểu đồ cột, biểu đồ tròn & phân số phần, bảng số liệu, xác suất & chia kẹo. |
| **10** | `combinatorics-logic` | **Đếm tổ hợp, Biểu đồ Venn & Chiến thuật logic** | **13** | Lập số khác nhau, đếm chữ số trang sách, Biểu đồ Venn, đếm trận vòng tròn, trò chơi chiến thuật & đoán số. |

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

### Giai đoạn 5 — Video hướng dẫn Mẹo làm bài & 10 Dạng đề tích hợp trên Web `[~] Đang triển khai (10 Dạng đề xong)`
- [x] Chuẩn bị sẵn môi trường phối hợp **AGY ↔ Claude Code**: tạo [`CLAUDE.md`](./CLAUDE.md), [`AGENTS.md`](./AGENTS.md), cập nhật `README.md` & `PROJECT_PROGRESS.md` theo trạng thái Web chính thức (`https://vphong3192.github.io/itmc-grade3-webapp/`).
- [x] **[Claude]** Dựng trọn bộ **10 video bài giảng (~2 phút/video, ~49 MB tổng)** `dang-01.mp4`..`dang-10.mp4` kèm 10 ảnh poster `.jpg` trong `public/videos/`, tích hợp component `src/components/ProblemTypeVideo.tsx` vào `src/pages/LibraryPage.tsx` (dùng `resolveAssetUrl()`).
- [x] **[AGY]** Kiểm định `npm run validate:exams`, `npx tsc --noEmit`, `npm run build` và đẩy lên `origin/main` để tự động deploy lên GitHub Pages.
- [ ] **[Claude / AGY]** Bổ sung video **Mẹo làm bài thi ITMC** (`public/videos/tips/<slug>.mp4`: bỏ trống chiến thuật, bẫy Bonus `-7`, thói quen giấy bút) nếu cần mở rộng thêm.

---

## 6. Nhật ký phiên làm việc (Session Log) & Quy tắc bàn giao

### Quy tắc bắt buộc cho AI Agent ở mỗi phiên mới
1. **Đầu phiên**: Đọc [`CLAUDE.md`](./CLAUDE.md), `PROJECT_PROGRESS.md` và `SESSION_GUIDE.md` trước khi làm việc; kiểm tra `git status` để không làm lại hoặc phá hỏng phần đã hoàn thành.
2. **Trong phiên**: Tuân thủ đúng các quyết định đã chốt ở Mục 2 và quy chuẩn trong `CLAUDE.md` (`resolveAssetUrl`, không thêm bảng nháp điện tử).
3. **Cuối phiên**: Cập nhật dấu `[x]` vào các đầu việc đã xong trong Mục 5 và ghi thêm 1 dòng vào bảng Nhật ký dưới đây (gắn thẻ `[AGY]` hoặc `[Claude]`) trước khi kết thúc câu trả lời.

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
| **Session 6** | 2026-12-12 | Mở rộng Đề & Deploy Web | Tích hợp thêm 3 bộ đề GMaths (`gmaths-oct-12-10-g3`, `gmaths-de-02-nov-g3`, `gmaths-de-03-sep-g3`, tổng 4 đề / 90 câu), trang Luyện đề (`ExamSetsPage.tsx`), `resolveAssetUrl()` cho subpath GitHub Pages và workflow `.github/workflows/deploy.yml` tự động deploy lên `https://vphong3192.github.io/itmc-grade3-webapp/`. | Quét phân loại 10 dạng đề cho toàn bộ 90 câu. |
| **Session 7** | 2026-12-12 | Nâng cấp 10 Dạng đề & Môi trường AGY+Claude | `[AGY]` Nâng cấp phân loại từ 8 → **10 Dạng đề** (thêm `number-sense`, `word-problems`, mở rộng `geometry`, `time-calendar`, `patterns`, `charts-probability`, `combinatorics-logic`), phân loại lại 90/90 câu, cập nhật `storage.ts` tương thích ngược lịch sử `localStorage`, push deploy `b638d5a` lên GitHub Pages. Tạo `CLAUDE.md`, `AGENTS.md`, cập nhật `README.md` + `PROJECT_PROGRESS.md` chuẩn bị Giai đoạn 5. | Dựng video mẹo & 10 dạng đề bằng Claude. |
| **Session 8** | 2026-12-12 | Giai đoạn 5 (10 Video Dạng đề) | `[Claude + AGY]` Claude dựng trọn bộ 10 video bài giảng `dang-01.mp4`..`dang-10.mp4` + 10 poster `.jpg` (~2 phút/video, ~49 MB tổng, lưu tại `public/videos/`) và component `ProblemTypeVideo.tsx`; AGY tích hợp vào `LibraryPage.tsx`, đồng bộ tài liệu, kiểm định build sạch và push lên `origin/main` để cập nhật bản web. | Bổ sung thêm video mẹo thi chung (`public/videos/tips/`) khi cần. |
| **Session 9** | 2026-12-16 | Mở rộng Đề (Đề 4 & Đề 5 IMAS) | `[AGY]` Số hóa thêm 2 bộ đề IMAS Middle Primary thành **Đề 4** (`imas-de-04-mp-r1-2020`, 25 câu, 12 SVG) và **Đề 5** (`imas-de-05-mp-r2-2021`, 15 câu, 10 SVG, nâng tổng lên 6 đề / 130 câu); sửa sắp xếp `worksheet` theo thứ tự số học `Đề 1 → Đề 5` trong `src/data/exams/index.ts` và `ExamSelector.tsx`; viết `scripts/verify-imas-de-04-05.mjs` kiểm chứng độc lập 40/40 đáp án, chạy pass toàn bộ `validate:exams`, `tsc` và `vite build`, push lên `origin/main` deploy GitHub Pages. | Sinh `.mp3` cho Đề 2–5 nếu muốn nghe giọng cô giáo thay cho phụ đề theo nhịp thời gian. |
| **Session 10** | 2026-12-23 | Nâng cấp Ôn thi Chung (Toán + Science) | `[AGY]` Nâng cấp app thành **Ôn thi Lớp 3** với `HubPage.tsx` (Trang chủ chọn môn); gom toàn bộ phần Toán ITMC (6 bộ đề, Luyện tập, Thi thử, Thuật ngữ, 10 Dạng đề, Giọng cô giáo) vào mục **Toán (ITMC)**; bổ sung mục **Science** số hóa trọn bộ 4 trang phiếu *Grade 3 Science Revision* (`src/data/science/grade3ScienceRevision.ts`, `ScienceIllustrations.tsx`, `ScienceGuideView.tsx`, `LunchToLungsView.tsx`, `LivingEnvironmentView.tsx`, `ScienceWordHuntView.tsx`, `SciencePage.tsx`) gồm Cẩm nang + chế độ kiểm tra trí nhớ, 7 bài luyện tương tác và bảng Săn 15 từ vựng 15×15 (kèm trò chơi Bonus đố từ); mở rộng `storage.ts` tương thích ngược (`science?: ScienceProgress`). Kiểm chứng 15/15 tọa độ Word Hunt, `validate:exams`, `tsc`, `tsc -p tsconfig.app.json` và `vite build` đều pass sạch. | Kiểm thử trực tiếp trên trình duyệt; commit & push lên `origin/main` nếu muốn cập nhật bản web GitHub Pages. |
