import { useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Calculator,
  CheckCircle2,
  Download,
  Flame,
  FlaskConical,
  Layers,
  Leaf,
  Search,
  Sparkles,
  Star,
  Stethoscope,
  Upload,
} from "lucide-react";
import type { ExamData } from "../data/examSchema";
import {
  exportProgressJson,
  getScienceCompletionSummary,
  getSolvedQuestionIdsForExam,
  importProgressJson,
  type StoredAppData,
} from "../utils/storage";
import type { ScienceTab } from "./SciencePage";

interface HubPageProps {
  exams: ExamData[];
  progress: StoredAppData;
  onOpenScience: (tab?: ScienceTab) => void;
  onOpenMath: (
    tab?: "home" | "exam-sets" | "practice" | "exam" | "glossary" | "library"
  ) => void;
  onImportProgress: (nextData: StoredAppData) => void;
}

export function HubPage({
  exams,
  progress,
  onOpenScience,
  onOpenMath,
  onImportProgress,
}: HubPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);

  const scienceSummary = useMemo(
    () => getScienceCompletionSummary(progress),
    [progress]
  );

  const mathSummary = useMemo(() => {
    let solvedTotal = 0;
    let questionsTotal = 0;
    for (const exam of exams) {
      questionsTotal += exam.questions.length;
      solvedTotal += getSolvedQuestionIdsForExam(progress, exam).size;
    }
    return { solvedTotal, questionsTotal, examCount: exams.length };
  }, [exams, progress]);

  const sciencePct = Math.round(
    (scienceSummary.completedActivities / scienceSummary.totalActivities) * 100
  );
  const mathPct =
    mathSummary.questionsTotal > 0
      ? Math.round((mathSummary.solvedTotal / mathSummary.questionsTotal) * 100)
      : 0;

  const handleExport = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `on-thi-lop3-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg("Đã tải xuống file sao lưu tiến độ cả Toán và Science!");
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const restored = importProgressJson(text);
    if (restored) {
      onImportProgress(restored);
      setBackupMsg("Đã khôi phục dữ liệu tiến độ thành công!");
    } else {
      setBackupMsg("File không đúng định dạng sao lưu tiến độ.");
    }
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      {/* Welcome Hub Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-900 to-teal-900 text-white p-6 sm:p-8 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-200">
              <Sparkles className="w-3.5 h-3.5" />
              Trung tâm Ôn thi Lớp 3
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              Chào bé! Hôm nay mình ôn môn nào nhé? 🚀
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Bé đã thi xong ITMC rồi — tất cả bài luyện <strong>Toán</strong> được gom gọn vào 1 mục. Giờ mình tập trung chinh phục mục <strong>Science (Khoa học)</strong> với đầy đủ 4 trang ôn tập tương tác nhé!
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 px-5 py-3.5 text-center">
              <Star className="w-6 h-6 text-amber-300 mx-auto mb-1 fill-amber-300/30" />
              <div className="text-2xl font-extrabold">{progress.totalStars}</div>
              <div className="text-xs text-slate-200 font-semibold">Tổng sao thưởng</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 px-5 py-3.5 text-center">
              <Flame className="w-6 h-6 text-orange-300 mx-auto mb-1" />
              <div className="text-2xl font-extrabold">
                {progress.streak.currentStreak}
              </div>
              <div className="text-xs text-slate-200 font-semibold">Chuỗi ngày học</div>
            </div>
          </div>
        </div>
      </section>

      {/* Two Main Subject Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SCIENCE — Active focus */}
        <section className="rounded-3xl bg-white border-2 border-emerald-300 p-6 shadow-sm flex flex-col justify-between gap-5 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-emerald-100/70 pointer-events-none" />

          <div className="relative space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm">
                  <FlaskConical className="w-6 h-6" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[11px] font-extrabold">
                    <Sparkles className="w-3 h-3" />
                    Đang ôn thi
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                    Science (Khoa học Lớp 3)
                  </h2>
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Ôn tập trọn bộ 4 trang phiếu <strong>Grade 3 Science Revision</strong>: Cẩm nang ghi nhớ, phân loại thức ăn, hệ tiêu hóa & cơ quan, câu đố cơ thể, quang hợp, động vật, ô nhiễm và Săn 15 từ vựng!
            </p>

            {/* Progress bar */}
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-emerald-900">
                <span>
                  Đã hoàn thành {scienceSummary.completedActivities}/
                  {scienceSummary.totalActivities} bài luyện
                </span>
                <span>
                  Săn từ: {scienceSummary.wordsFound}/{scienceSummary.totalWords}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-emerald-200/70 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all"
                  style={{ width: `${sciencePct}%` }}
                />
              </div>
            </div>

            {/* Quick jump chips */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onOpenScience("guide")}
                className="flex items-center gap-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 px-3 py-2 text-xs font-bold text-slate-800 transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate">Cẩm nang (Trang 1)</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenScience("lunch-lungs")}
                className="flex items-center gap-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 px-3 py-2 text-xs font-bold text-slate-800 transition cursor-pointer"
              >
                <Stethoscope className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="truncate">Bài 1–3 (Trang 2)</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenScience("living-env")}
                className="flex items-center gap-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 px-3 py-2 text-xs font-bold text-slate-800 transition cursor-pointer"
              >
                <Leaf className="w-4 h-4 text-lime-600 shrink-0" />
                <span className="truncate">Bài 4–7 (Trang 3)</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenScience("word-hunt")}
                className="flex items-center gap-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 px-3 py-2 text-xs font-bold text-slate-800 transition cursor-pointer"
              >
                <Search className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="truncate">Săn từ (Trang 4)</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenScience("guide")}
            className="relative w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-5 py-3.5 text-sm sm:text-base font-extrabold shadow-sm transition cursor-pointer"
          >
            Vào ôn Science ngay
            <ArrowRight className="w-5 h-5" />
          </button>
        </section>

        {/* MATH — Grouped ITMC & Advanced Math */}
        <section className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-5 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-sky-100/70 pointer-events-none" />

          <div className="relative space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-600 to-indigo-600 text-white flex items-center justify-center shadow-sm">
                  <Calculator className="w-6 h-6" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 text-sky-800 px-2.5 py-0.5 text-[11px] font-extrabold">
                    <CheckCircle2 className="w-3 h-3" />
                    Đã thi ITMC • {mathSummary.examCount} bộ đề
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                    Toán (ITMC & Nâng cao)
                  </h2>
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Toàn bộ nội dung Toán đã được gom gọn vào đây: <strong>{mathSummary.examCount} bộ đề</strong> ({mathSummary.questionsTotal} câu hỏi), Luyện tập, Thi thử tính giờ, 123 thuật ngữ Anh–Việt, 10 dạng đề có video và giọng cô giáo thuyết minh.
            </p>

            {/* Progress bar */}
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-sky-900">
                <span>
                  Đã chinh phục {mathSummary.solvedTotal}/{mathSummary.questionsTotal} câu hỏi
                </span>
                <span>{mathPct}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-sky-200/70 overflow-hidden">
                <div
                  className="h-full bg-sky-600 rounded-full transition-all"
                  style={{ width: `${mathPct}%` }}
                />
              </div>
            </div>

            {/* Quick jump chips */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onOpenMath("exam-sets")}
                className="flex flex-col items-center gap-1 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 px-2.5 py-2.5 text-xs font-bold text-slate-800 transition cursor-pointer"
              >
                <Layers className="w-4 h-4 text-emerald-600" />
                <span>Kho {mathSummary.examCount} đề</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenMath("library")}
                className="flex flex-col items-center gap-1 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 px-2.5 py-2.5 text-xs font-bold text-slate-800 transition cursor-pointer"
              >
                <BookMarked className="w-4 h-4 text-indigo-600" />
                <span>10 Dạng đề</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenMath("glossary")}
                className="flex flex-col items-center gap-1 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 px-2.5 py-2.5 text-xs font-bold text-slate-800 transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-sky-600" />
                <span>Thuật ngữ</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenMath("home")}
            className="relative w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white px-5 py-3.5 text-sm sm:text-base font-extrabold shadow-sm transition cursor-pointer"
          >
            Mở mục Toán
            <ArrowRight className="w-5 h-5" />
          </button>
        </section>
      </div>

      {/* Parent Backup Bar */}
      <section className="rounded-2xl bg-white border border-slate-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="text-xs sm:text-sm text-slate-600">
          <strong className="text-slate-900">Phụ huynh:</strong> Tiến độ học của cả hai môn Toán & Science đều được tự động lưu trên máy.
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Sao lưu JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Khôi phục
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
        {backupMsg && (
          <div className="w-full rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2 text-xs font-semibold text-sky-900">
            {backupMsg}
          </div>
        )}
      </section>
    </div>
  );
}
