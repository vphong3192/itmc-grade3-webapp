import { useMemo, useState } from "react";
import {
  BadgeCheck,
  Clock,
  PlayCircle,
  Sparkles,
  Target,
  Timer,
  Trophy,
} from "lucide-react";
import type {
  ExamData,
  ExamDifficulty,
  ExamSourceType,
} from "../data/examSchema";
import { formatScore } from "../utils/scoring";
import {
  getExamProgress,
  getSolvedQuestionIdsForExam,
  type StoredAppData,
} from "../utils/storage";

interface ExamSelectorProps {
  exams: ExamData[];
  activeExamId: string;
  progress: StoredAppData;
  onSelectExam: (examId: string) => void;
  onStartPractice: (examId: string) => void;
  onStartMockExam: (examId: string) => void;
}

type FilterTab = "all" | ExamSourceType;

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "Tất cả đề" },
  { id: "worksheet", label: "Bộ đề luyện tập" },
  { id: "official", label: "Đề ITMC chính thức" },
  { id: "ai-generated", label: "Đề AI tự soạn" },
  { id: "topic-drill", label: "Luyện chuyên đề yếu" },
];

const SOURCE_BADGE: Record<
  ExamSourceType,
  { label: string; className: string }
> = {
  official: {
    label: "Đề ITMC chính thức",
    className: "bg-sky-100 text-sky-800 border-sky-200",
  },
  worksheet: {
    label: "Bộ đề luyện tập",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  "ai-generated": {
    label: "Đề AI tự soạn",
    className: "bg-violet-100 text-violet-800 border-violet-200",
  },
  "topic-drill": {
    label: "Luyện chuyên đề yếu",
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
};

const DIFFICULTY_LABEL: Record<ExamDifficulty, string> = {
  easy: "Cơ bản",
  standard: "Chuẩn thi ITMC",
  challenge: "Nâng cao",
};

export function ExamSelector({
  exams,
  activeExamId,
  progress,
  onSelectExam,
  onStartPractice,
  onStartMockExam,
}: ExamSelectorProps) {
  const [filter, setFilter] = useState<FilterTab>("all");

  const filteredExams = useMemo(() => {
    const list =
      filter === "all"
        ? exams
        : exams.filter((exam) => exam.sourceType === filter);
    // In "Luyện đề", show practice worksheets (Đề 1, Đề 2, Đề 3...) before official exams
    const displayOrder: Record<ExamSourceType, number> = {
      worksheet: 0,
      official: 1,
      "ai-generated": 2,
      "topic-drill": 3,
    };
    return [...list].sort((a, b) => {
      const diff = displayOrder[a.sourceType] - displayOrder[b.sourceType];
      if (diff !== 0) return diff;
      if (a.sourceType === "worksheet" && b.sourceType === "worksheet") {
        return a.titleVi.localeCompare(b.titleVi, "vi", { numeric: true });
      }
      if (b.year !== a.year) return b.year - a.year;
      return a.titleVi.localeCompare(b.titleVi, "vi", { numeric: true });
    });
  }, [exams, filter]);

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-600" />
            Kho Đề Toán ITMC Lớp 3
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Tự động nhận diện mọi bộ đề JSON — chọn đề để Luyện tập từng câu hoặc Thi thử tính giờ.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTER_TABS.map((tab) => {
            const count =
              tab.id === "all"
                ? exams.length
                : exams.filter((e) => e.sourceType === tab.id).length;
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filteredExams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
          Chưa có bộ đề nào trong nhóm này. Khi thêm file <code>.json</code> mới vào{" "}
          <code>src/data/exams/</code>, đề sẽ tự động hiển thị tại đây!
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredExams.map((exam) => {
            const isSelected = exam.id === activeExamId;
            const examProg = getExamProgress(progress, exam.id);
            const solvedSet = getSolvedQuestionIdsForExam(progress, exam);
            const totalQ = exam.questions.length;
            const solvedCount = solvedSet.size;
            const percent = totalQ > 0 ? Math.round((solvedCount / totalQ) * 100) : 0;
            const sourceMeta = SOURCE_BADGE[exam.sourceType];

            return (
              <div
                key={exam.id}
                onClick={() => onSelectExam(exam.id)}
                className={`rounded-2xl border-2 p-5 transition cursor-pointer flex flex-col justify-between gap-4 ${
                  isSelected
                    ? "border-sky-500 bg-sky-50/40 shadow-sm"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${sourceMeta.className}`}
                      >
                        {sourceMeta.label}
                      </span>
                      {exam.verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 px-2.5 py-0.5 text-xs font-bold">
                          <BadgeCheck className="w-3.5 h-3.5" />
                          Đã kiểm chứng
                        </span>
                      )}
                    </div>

                    {isSelected && (
                      <span className="text-xs font-extrabold text-sky-700 bg-sky-100 rounded-lg px-2 py-0.5">
                        Đang chọn
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
                      {exam.titleVi}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{exam.titleEn}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Target className="w-3.5 h-3.5 text-sky-600" />
                      {totalQ} câu • Tối đa {exam.maxScore}đ
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      {exam.durationMinutes} phút
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5">
                      Năm {exam.year} • {DIFFICULTY_LABEL[exam.difficulty]}
                    </span>
                  </div>

                  {/* Per-exam progress bar */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700">
                        Tiến độ: {solvedCount}/{totalQ} câu đã chinh phục ({percent}%)
                      </span>
                      {examProg.bestScore !== null && (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-bold">
                          <Trophy className="w-3.5 h-3.5" />
                          Cao nhất: {formatScore(examProg.bestScore)}/{exam.maxScore}đ
                        </span>
                      )}
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div
                  className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onStartPractice(exam.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-4 py-2.5 text-sm font-bold transition cursor-pointer"
                  >
                    <PlayCircle className="w-4 h-4" />
                    Luyện tập
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartMockExam(exam.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 text-sm font-bold transition cursor-pointer"
                  >
                    <Timer className="w-4 h-4" />
                    Thi thử ({exam.durationMinutes}p)
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
