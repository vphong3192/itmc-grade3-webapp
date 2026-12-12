import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  BookMarked,
  CheckCircle2,
  PenTool,
  Play,
  Sparkles,
  Volume2,
} from "lucide-react";
import type { ExamData, ProblemTypeId } from "../data/examSchema";
import { PROBLEM_TYPES } from "../data/problemTypes";
import { ProblemTypeVideo } from "../components/ProblemTypeVideo";
import { isSpeechSupported, speakEnglish } from "../utils/speech";
import {
  getAggregatedProblemTypeStats,
  type StoredAppData,
} from "../utils/storage";

interface LibraryPageProps {
  exams: ExamData[];
  activeExam: ExamData;
  progress: StoredAppData;
  initialProblemType: ProblemTypeId | null;
  onJumpToQuestion: (examId: string, questionNumber: number) => void;
  onPracticeProblemType: (problemType: ProblemTypeId) => void;
}

export function LibraryPage({
  exams,
  activeExam,
  progress,
  initialProblemType,
  onJumpToQuestion,
  onPracticeProblemType,
}: LibraryPageProps) {
  const [selectedId, setSelectedId] = useState<ProblemTypeId>(
    initialProblemType ?? PROBLEM_TYPES[0].id
  );

  useEffect(() => {
    if (initialProblemType) {
      setSelectedId(initialProblemType);
    }
  }, [initialProblemType]);

  const stats = useMemo(
    () => getAggregatedProblemTypeStats(progress, exams),
    [progress, exams]
  );

  const guide =
    PROBLEM_TYPES.find((p) => p.id === selectedId) ?? PROBLEM_TYPES[0];
  const statForGuide = stats.find((s) => s.problemType === guide.id);
  const speechReady = isSpeechSupported();

  // Dynamically discover matching questions across all loaded exams
  const matchingByExam = useMemo(
    () =>
      exams
        .map((ex) => ({
          exam: ex,
          questions: ex.questions.filter((q) => q.problemType === guide.id),
        }))
        .filter((item) => item.questions.length > 0),
    [exams, guide.id]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-2">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <BookMarked className="w-6 h-6 text-indigo-600" />
          Thư viện Bí kíp 10 Dạng đề Toán ITMC Lớp 3
        </h1>
        <p className="text-sm text-slate-600">
          Nắm vững dấu hiệu nhận biết tiếng Anh, phương pháp nháp 3 bước trên giấy, bẫy hay gặp và nhảy thẳng vào các câu thực hành.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-6 items-start">
        {/* Left Topic List */}
        <aside className="rounded-2xl bg-white border border-slate-200 p-3 shadow-xs space-y-1.5">
          {PROBLEM_TYPES.map((item) => {
            const st = stats.find((s) => s.problemType === item.id);
            const active = item.id === guide.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left rounded-xl p-3 border transition cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                    : "bg-white text-slate-800 border-transparent hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xl shrink-0">{item.emoji}</span>
                  <div className="min-w-0">
                    <div className="font-bold text-xs sm:text-sm truncate">
                      {item.order}. {item.titleVi}
                    </div>
                    <div
                      className={`text-[11px] truncate ${
                        active ? "text-indigo-100" : "text-slate-500"
                      }`}
                    >
                      {item.titleEn}
                    </div>
                  </div>
                </div>
                {st && st.accuracyPercent !== null && (
                  <span
                    className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {st.accuracyPercent}%
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Right Detail Panel */}
        <div className="space-y-5">
          <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-3xl">{guide.emoji}</span>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                      Dạng {guide.order}: {guide.titleVi}
                    </h2>
                    <p className="text-xs sm:text-sm font-semibold text-slate-500">
                      {guide.titleEn}
                    </p>
                  </div>
                </div>
                <p className="text-sm sm:text-base text-slate-700 mt-3 leading-relaxed">
                  {guide.summaryVi}
                </p>
              </div>

              {statForGuide && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-center shrink-0">
                  <div className="text-xs font-bold text-slate-500">
                    Thành tích của bé
                  </div>
                  <div className="text-xl font-extrabold text-indigo-700 mt-0.5">
                    {statForGuide.accuracyPercent !== null
                      ? `${statForGuide.accuracyPercent}% đúng`
                      : "Chưa làm"}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {statForGuide.uniqueSolved}/{statForGuide.uniqueTotal} câu đã chinh phục
                  </div>
                </div>
              )}
            </div>

            {/* Lesson video */}
            <ProblemTypeVideo order={guide.order} title={guide.titleVi} />

            {/* English Signals */}
            <div className="space-y-2.5">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-sky-600" />
                Dấu hiệu nhận biết trong đề tiếng Anh
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {guide.englishSignals.map((sig, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-sky-200 bg-sky-50/60 px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-sm text-sky-950">
                        “{sig.phraseEn}”
                      </div>
                      <div className="text-xs text-slate-700">
                        → {sig.meaningVi}
                      </div>
                    </div>
                    {speechReady && (
                      <button
                        type="button"
                        onClick={() => speakEnglish(sig.phraseEn)}
                        title="Nghe phát âm"
                        className="rounded-lg bg-white border border-sky-200 p-1.5 text-sky-700 hover:bg-sky-100 shrink-0 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 3 Steps on Paper */}
            <div className="space-y-2.5">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <PenTool className="w-4 h-4 text-amber-600" />
                Phương pháp nháp 3 bước trên giấy bút
              </h3>
              <div className="space-y-2">
                {guide.threeStepsOnPaper.map((stepText, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-950 font-medium"
                  >
                    {stepText}
                  </div>
                ))}
              </div>
            </div>

            {/* Common Traps */}
            <div className="space-y-2.5">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-600" />
                Bẫy học sinh lớp 3 hay mắc phải
              </h3>
              <div className="space-y-2">
                {guide.commonTraps.map((trap, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-sm text-rose-950"
                  >
                    ⚠️ {trap}
                  </div>
                ))}
              </div>
            </div>

            {/* Worked Example */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-emerald-800">
                <CheckCircle2 className="w-4 h-4" />
                Ví dụ minh họa mẫu
              </div>
              <div className="font-bold text-sm sm:text-base text-slate-900">
                {guide.workedExample.promptEn}
              </div>
              <div className="text-xs sm:text-sm text-slate-700">
                {guide.workedExample.promptVi}
              </div>
              <ul className="space-y-1 text-sm text-slate-800 list-disc list-inside pt-1">
                {guide.workedExample.solutionStepsVi.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
              <div className="inline-block rounded-lg bg-emerald-600 text-white px-3 py-1 text-xs font-extrabold">
                Kết quả: {guide.workedExample.answerVi}
              </div>
            </div>

            {/* Jump directly to matching questions */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-extrabold text-sm text-slate-900">
                  Mở thẳng câu hỏi thuộc dạng này để luyện ngay:
                </h3>
                <button
                  type="button"
                  onClick={() => onPracticeProblemType(guide.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Luyện lọc riêng dạng này ({activeExam.titleVi})
                </button>
              </div>

              {matchingByExam.map(({ exam, questions }) => (
                <div
                  key={exam.id}
                  className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2"
                >
                  <div className="text-xs font-bold text-slate-700">
                    {exam.titleVi}:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {questions.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => onJumpToQuestion(exam.id, q.number)}
                        className="rounded-xl bg-white hover:bg-sky-50 border border-slate-300 hover:border-sky-400 px-3 py-1.5 text-xs font-extrabold text-slate-800 transition cursor-pointer"
                      >
                        Làm Câu {q.number} →
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
