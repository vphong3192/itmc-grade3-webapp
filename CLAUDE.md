# CLAUDE.md — ITMC Grade 3 Bilingual Math Prep Web App

> Shared project guide for **Claude Code** and **Antigravity (AGY)**. Read this file and [`PROJECT_PROGRESS.md`](./PROJECT_PROGRESS.md) at the start of every session before editing files.

---

## 1. Project Overview & Live Web App

- **Purpose**: General Grade 3 bilingual exam revision web app (**Ôn thi Lớp 3**):
  - **Hub (`src/pages/HubPage.tsx`)**: Subject switcher separating **Science (Khoa học Lớp 3)** (active) and **Toán (ITMC & Nâng cao)** (all existing math content grouped under one subject tab).
  - **Science Revision (`src/pages/SciencePage.tsx` + `src/data/science/grade3ScienceRevision.ts` + `src/components/science/*`)**: Digitized 4-page Grade 3 Science Revision worksheet (Guide with memory-check mode & 32 vocab items, 7 interactive activities across Food/Digestion/Body Systems/Plants/Animals/Pollution, and a 15×15 interactive Word Hunt + Bonus Clue game).
  - **Math (`ITMC & Advanced`)**: All 6 exams (130 questions), Practice, Mock Exam, 123 Glossary terms, 10 Problem Types + videos, Teacher voice audition, and Parent analytics grouped cleanly under `activeSubject === "math"`.
- **Primary Access (Web)**: **https://vphong3192.github.io/itmc-grade3-webapp/**
  - Deployed automatically via GitHub Actions ([`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)) on every push to `main` (builds with `VITE_BASE_PATH=/itmc-grade3-webapp/`).
- **Repository**: `https://github.com/vphong3192/itmc-grade3-webapp.git`
- **Stack**: Vite 6 + React 19 + TypeScript + Tailwind CSS v4 (`localStorage` persistence + JSON export/import backup).
- **Local Toolchain**: Node.js v24.18, npm 11.16, Python 3.12 (`edge-tts` 7.4.2), FFmpeg 7.1.

---

## 2. Current Content & Data Snapshot

- **6 Exams (130 questions total)** auto-loaded from `src/data/exams/*.json` via `import.meta.glob`:
  - `itmc-2019-g3` — 30 questions (`official`, ITMC scoring: Part I +4/+1/0, Part II +6/+1.5/0, Part III +7/0, Bonus +20/-7/0, max 175). Audio `.mp3` generated (`83/83` steps).
  - `gmaths-oct-12-10-g3` — 20 questions (`worksheet`, Đề 1 – GMaths October). Audio `.mp3` generated.
  - `gmaths-de-02-nov-g3` — 20 questions (`worksheet`, Đề 2 – GMaths November). Runs on timer fallback until audio is generated.
  - `gmaths-de-03-sep-g3` — 20 questions (`worksheet`, Đề 3 – GMaths September). Runs on timer fallback until audio is generated.
  - `imas-de-04-mp-r1-2020` — 25 questions (`worksheet`, Đề 4 – IMAS Middle Primary Round 1 2019–2020, 12 custom SVGs). Runs on timer fallback until audio is generated.
  - `imas-de-05-mp-r2-2021` — 15 questions (`worksheet`, Đề 5 – IMAS Middle Primary Round 2 2020–2021, 10 custom SVGs). Runs on timer fallback until audio is generated.
- **10 Problem Types** (`PROBLEM_TYPE_IDS` in `src/data/examSchema.ts` & `src/data/problemTypes.ts`):
  1. `fast-calc` — Tính nhanh, bù tròn & phân phối
  2. `number-sense` — Cấu tạo số, Giá trị hàng & Phép chia có dư
  3. `cryptarithm` — Tìm chữ số ẩn (Cryptarithm)
  4. `word-problems` — Toán lời văn, Sơ đồ đoạn thẳng & Tính ngược
  5. `geometry` — Hình học (Chu vi, Diện tích, Đối xứng, 3D & Ghép hình)
  6. `time-calendar` — Thời gian, Đồng hồ & Lịch
  7. `measurement` — Đo lường & Quy đổi đơn vị
  8. `patterns` — Quy luật hình lặp & Dãy số
  9. `charts-probability` — Biểu đồ (Tranh, Cột, Tròn), Phân số & Xác suất
  10. `combinatorics-logic` — Đếm tổ hợp, Biểu đồ Venn & Chiến thuật logic
- **123 Glossary Terms** (`src/data/glossary.ts`, 5 groups) with clickable in-question matching (`src/utils/glossaryMatcher.ts`), Web Speech pronunciation, and flashcards.

---

## 3. Core Architectural Rules (Must Follow)

1. **No on-screen scratchpad/drawing canvas**: Keep paper-and-pencil reminders (`PaperTipCard`) only.
2. **Always resolve public asset paths with `resolveAssetUrl()`** (`src/utils/assets.ts`):
   - Production builds run under `/itmc-grade3-webapp/`. Never hardcode bare `"/diagrams/..."`, `"/audio/..."`, or `"/videos/..."` directly in `<img src>`, `<video src>`, `poster`, or `fetch()` without wrapping in `resolveAssetUrl(...)`.
   - `resolveAssetUrl()` preserves `https://...`, `data:`, and `blob:` URLs untouched.
3. **Never commit secrets**: `.env` (containing `ELEVENLABS_API_KEY` if used) is gitignored. Never print or commit API keys.
4. **Data-driven exams & independent math verification**: New exam JSONs go in `src/data/exams/<exam-id>.json` and must pass `npm run validate:exams` plus independent math verification before setting `verified: true`.

---

## 4. Phase 5 Spec: Instructional Videos (Tips & 10 Problem Types)

Status: **10 problem-type videos integrated** (`dang-01`..`dang-10`); general exam-taking tip videos remain optional/planned.

- **Current Video Integration (10 Problem Types)**:
  - Assets in `public/videos/`: `dang-01.mp4`..`dang-10.mp4` (~4.6–5.5 MB each, ~2 min, burned-in Vietnamese subtitles) + `dang-01.jpg`..`dang-10.jpg` posters.
  - Component: `src/components/ProblemTypeVideo.tsx` rendered above English Signals in `src/pages/LibraryPage.tsx`, using `resolveAssetUrl('/videos/dang-${id}.mp4')` and `resolveAssetUrl('/videos/dang-${id}.jpg')`.
  - Production note: generated by Claude (Python + Cairo + ElevenLabs `eleven_v4` Phuong Anh voice + background music).
- **Remaining / Future Tips Videos**:
  - `public/videos/tips/<slug>.mp4` (for general exam-taking tips, e.g., strategic blanking in ITMC Part I/II, Bonus -7 rule, paper scratchpad habits).
  - Keep encoding at H.264 (`libx264`) + AAC, max `720p`, `-movflags +faststart`, 3–8 MB/video (well under GitHub's 100 MB file limit and Pages 1 GB limit). Always wrap `/videos/...` paths with `resolveAssetUrl()`.

---

## 5. AGY ↔ Claude Collaboration Protocol

1. **Session Start**: Read `CLAUDE.md` and `PROJECT_PROGRESS.md`, then check `git status --short` and `git log -n 5 --oneline`.
2. **Verification Gates (Required Before Every Commit)**:
   - `npm run validate:exams`
   - `npx tsc --noEmit`
   - `npx tsc -p tsconfig.app.json --noEmit`
   - `npm run build`
3. **Deploying to Web (GitHub Pages)**:
   - Commit clean changes and push to `origin/main` (if working in a worktree branch such as `phase_one_data_digitization`, run `git push origin HEAD:main`).
   - GitHub Actions builds and deploys automatically to `https://vphong3192.github.io/itmc-grade3-webapp/`.
4. **Handoff Log**: Append a 1-line summary row in Section 6 of `PROJECT_PROGRESS.md` tagged with **`[Claude]`** or **`[AGY]`** so both agents stay synchronized.
