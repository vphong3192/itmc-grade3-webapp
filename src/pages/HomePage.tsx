import { Flame, Layers, PlayCircle, Sparkles, Star, Timer, Trophy } from "lucide-react";
import { ParentStatsPanel } from "../components/ParentStatsPanel";
import { ProgressMap } from "../components/ProgressMap";
import type { ExamData, ProblemTypeId } from "../data/examSchema";
import {
  getExamProgress,
  getSolvedQuestionIdsForExam,
  type StoredAppData,
} from "../utils/storage";

interface HomePageProps {
  exams: ExamData[];
  activeExam: ExamData;
  progress: StoredAppData;
  onStartPractice: (examId: string, questionNumber?: number) => void;
  onStartMockExam: (examId: string) => void;
  onOpenExamSets: () => void;
  onPracticeProblemType: (problemType: ProblemTypeId) => void;
  onOpenLibraryType: (problemType: ProblemTypeId) => void;
  onImportProgress: (nextData: StoredAppData) => void;
  onResetActiveExam: () => void;
}

export function HomePage({
  exams,
  activeExam,
  progress,
  onStartPractice,
  onStartMockExam,
  onOpenExamSets,
  onPracticeProblemType,
  onOpenLibraryType,
  onImportProgress,
  onResetActiveExam,
}: HomePageProps) {
  const activeProg = getExamProgress(progress, activeExam.id);
  const solvedCount = getSolvedQuestionIdsForExam(progress, activeExam).size;
  const resumeQuestion = activeProg.lastQuestionNumber || 1;

  return (
    <div className="space-y-6">
      {/* Friendly Grade 3 Welcome Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-sky-600 via-indigo-600 to-violet-600 text-white p-6 sm:p-8 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Hành trình chinh phục Toán Quốc tế ITMC Lớp 3
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              Chào bé! Hôm nay mình cùng luyện Toán với giấy bút nhé! ✏️
            </h1>
            <p className="text-sm sm:text-base text-sky-100 leading-relaxed">
              Đang chọn: <strong className="text-white">{activeExam.titleVi}</strong> • Đã chinh phục{" "}
              <strong className="text-white">
                {solvedCount}/{activeExam.questions.length}
              </strong>{" "}
              câu hỏi.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartPractice(activeExam.id, resumeQuestion)}
                className="inline-flex items-center gap-2 rounded-2xl bg-white text-indigo-700 hover:bg-sky-50 px-5 py-3 text-sm font-extrabold shadow-sm transition cursor-pointer"
              >
                <PlayCircle className="w-5 h-5" />
                {solvedCount > 0
                  ? `Tiếp tục Luyện tập (Câu ${resumeQuestion})`
                  : "Bắt đầu Luyện tập ngay"}
              </button>
              <button
                type="button"
                onClick={() => onStartMockExam(activeExam.id)}
                className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-900 px-5 py-3 text-sm font-extrabold shadow-sm transition cursor-pointer"
              >
                <Timer className="w-5 h-5" />
                Thi thử chuẩn ITMC
              </button>
              <button
                type="button"
                onClick={onOpenExamSets}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-5 py-3 text-sm font-extrabold shadow-sm transition cursor-pointer"
              >
                <Layers className="w-5 h-5" />
                Luyện đề ({exams.length} bộ đề)
              </button>
            </div>
          </div>

          {/* Motivation Stat Cards */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 p-3.5 text-center">
              <Star className="w-6 h-6 text-amber-300 mx-auto mb-1" />
              <div className="text-2xl font-extrabold">{progress.totalStars}</div>
              <div className="text-xs text-sky-100 font-semibold">Sao thưởng</div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 p-3.5 text-center">
              <Flame className="w-6 h-6 text-orange-300 mx-auto mb-1" />
              <div className="text-2xl font-extrabold">
                {progress.streak.currentStreak}
              </div>
              <div className="text-xs text-sky-100 font-semibold">Chuỗi ngày</div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 p-3.5 text-center">
              <Trophy className="w-6 h-6 text-emerald-300 mx-auto mb-1" />
              <div className="text-2xl font-extrabold">
                {activeProg.bestScore !== null ? activeProg.bestScore : "—"}
              </div>
              <div className="text-xs text-sky-100 font-semibold">Điểm cao nhất</div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Stage Map & Badges */}
      <ProgressMap
        exam={activeExam}
        allExams={exams}
        progress={progress}
        onJumpToQuestion={(examId, qNum) => onStartPractice(examId, qNum)}
      />

      {/* Parent 8-Topic Aggregated Analytics */}
      <ParentStatsPanel
        exams={exams}
        activeExam={activeExam}
        progress={progress}
        onPracticeProblemType={onPracticeProblemType}
        onOpenLibraryType={onOpenLibraryType}
        onImportProgress={onImportProgress}
        onResetActiveExam={onResetActiveExam}
      />
    </div>
  );
}
