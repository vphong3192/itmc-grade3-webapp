import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  GraduationCap,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { LessonPlayer } from "../components/LessonPlayer";
import { PaperTipCard } from "../components/PaperTipCard";
import { QuestionCard } from "../components/QuestionCard";
import type { ExamData, ProblemTypeId, Question } from "../data/examSchema";
import { PROBLEM_TYPES } from "../data/problemTypes";
import {
  formatAcceptedAnswers,
  isAnswerBlank,
  isAnswerCorrect,
} from "../utils/scoring";
import {
  getExamProgress,
  type LessonSpeed,
  type StoredAppData,
} from "../utils/storage";

interface PracticePageProps {
  exam: ExamData;
  questionNumber: number;
  problemTypeFilter: ProblemTypeId | null;
  progress: StoredAppData;
  onSelectQuestion: (qNum: number) => void;
  onClearProblemTypeFilter: () => void;
  onSubmitPracticeAnswer: (
    question: Question,
    answer: string,
    isCorrect: boolean
  ) => void;
  onLessonComplete: (question: Question) => void;
  onChangeShowViDefault: (show: boolean) => void;
  onChangeLessonSpeed: (speed: LessonSpeed) => void;
  onChangeLessonSubtitles: (show: boolean) => void;
}

export function PracticePage({
  exam,
  questionNumber,
  problemTypeFilter,
  progress,
  onSelectQuestion,
  onClearProblemTypeFilter,
  onSubmitPracticeAnswer,
  onLessonComplete,
  onChangeShowViDefault,
  onChangeLessonSpeed,
  onChangeLessonSubtitles,
}: PracticePageProps) {
  const examProg = getExamProgress(progress, exam.id);

  const visibleQuestions = useMemo(() => {
    if (!problemTypeFilter) return exam.questions;
    const filtered = exam.questions.filter(
      (q) => q.problemType === problemTypeFilter
    );
    return filtered.length > 0 ? filtered : exam.questions;
  }, [exam.questions, problemTypeFilter]);

  const currentQuestion = useMemo(
    () =>
      visibleQuestions.find((q) => q.number === questionNumber) ??
      visibleQuestions[0] ??
      exam.questions[0],
    [visibleQuestions, questionNumber, exam.questions]
  );

  const [draftAnswer, setDraftAnswer] = useState("");
  const [checkedResult, setCheckedResult] = useState<
    "correct" | "incorrect" | null
  >(null);
  const [showHint, setShowHint] = useState(false);
  const [showLesson, setShowLesson] = useState(false);
  const [showTranslation, setShowTranslation] = useState(
    progress.settings.showViByDefault
  );

  useEffect(() => {
    setShowTranslation(progress.settings.showViByDefault);
  }, [progress.settings.showViByDefault]);

  useEffect(() => {
    if (!currentQuestion) return;
    const prevRec = examProg.practice[currentQuestion.id];
    setDraftAnswer(prevRec?.lastAnswer ?? "");
    setCheckedResult(
      prevRec && prevRec.attempts > 0
        ? prevRec.lastCorrect
          ? "correct"
          : "incorrect"
        : null
    );
    setShowHint(false);
    setShowLesson(false);
  }, [exam.id, currentQuestion?.id]);

  if (!currentQuestion) {
    return null;
  }

  const currentIdx = visibleQuestions.findIndex(
    (q) => q.id === currentQuestion.id
  );
  const prevQuestion =
    currentIdx > 0 ? visibleQuestions[currentIdx - 1] : undefined;
  const nextQuestion =
    currentIdx >= 0 && currentIdx < visibleQuestions.length - 1
      ? visibleQuestions[currentIdx + 1]
      : undefined;

  const activeFilterGuide = problemTypeFilter
    ? PROBLEM_TYPES.find((p) => p.id === problemTypeFilter)
    : undefined;

  const handleToggleTranslation = () => {
    const next = !showTranslation;
    setShowTranslation(next);
    onChangeShowViDefault(next);
  };

  const handleCheckAnswer = () => {
    if (isAnswerBlank(draftAnswer)) return;
    const correct = isAnswerCorrect(currentQuestion, draftAnswer);
    setCheckedResult(correct ? "correct" : "incorrect");
    onSubmitPracticeAnswer(currentQuestion, draftAnswer, correct);
  };

  const handleRetry = () => {
    setDraftAnswer("");
    setCheckedResult(null);
  };

  return (
    <div className="space-y-5">
      {/* Filter banner when launched from Library / Parent Stats */}
      {activeFilterGuide && (
        <div className="rounded-2xl bg-indigo-50 border border-indigo-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-indigo-950 font-semibold">
            <Filter className="w-4 h-4 text-indigo-600" />
            <span>
              Đang lọc luyện chuyên đề:{" "}
              <strong>
                {activeFilterGuide.emoji} {activeFilterGuide.titleVi}
              </strong>{" "}
              ({visibleQuestions.length} câu trong đề này)
            </span>
          </div>
          <button
            type="button"
            onClick={onClearProblemTypeFilter}
            className="rounded-xl bg-white border border-indigo-200 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
          >
            Hiện đủ cả {exam.questions.length} câu
          </button>
        </div>
      )}

      {/* Question Navigator Strip */}
      <section className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-extrabold text-slate-800">
            {exam.titleVi} — Chọn câu luyện tập
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Đã đúng
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" /> Cần làm lại
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" /> Chưa làm
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {visibleQuestions.map((q) => {
            const rec = examProg.practice[q.id];
            const isCurrent = q.id === currentQuestion.id;
            let btnClass =
              "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200";
            if (isCurrent) {
              btnClass =
                "bg-sky-600 text-white border-sky-700 ring-2 ring-sky-200";
            } else if (rec?.solved) {
              btnClass =
                "bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200";
            } else if (rec && rec.attempts > 0 && !rec.lastCorrect) {
              btnClass =
                "bg-rose-100 text-rose-900 border-rose-300 hover:bg-rose-200";
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onSelectQuestion(q.number)}
                className={`min-w-9 h-9 px-2 rounded-xl border text-xs sm:text-sm font-extrabold transition cursor-pointer ${btnClass}`}
              >
                {q.number}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Question Card */}
      <QuestionCard
        exam={exam}
        question={currentQuestion}
        mode="practice"
        selectedAnswer={draftAnswer}
        onSelectAnswer={(val) => {
          setDraftAnswer(val);
          if (checkedResult !== null) setCheckedResult(null);
        }}
        showTranslation={showTranslation}
        onToggleTranslation={handleToggleTranslation}
        checkedResult={checkedResult}
      />

      {/* Paper & Pen Reminder (never digital canvas) */}
      <PaperTipCard tipVi={currentQuestion.paperTipVi} />

      {/* Action Controls Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isAnswerBlank(draftAnswer)}
            onClick={handleCheckAnswer}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-5 py-2.5 text-sm font-extrabold shadow-xs transition cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            Kiểm tra đáp án
          </button>

          {checkedResult === "incorrect" && (
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-3.5 py-2.5 text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Làm lại
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-bold transition cursor-pointer ${
              showHint
                ? "bg-amber-100 border-amber-300 text-amber-950"
                : "bg-white border-slate-300 text-slate-700 hover:bg-amber-50"
            }`}
          >
            <Lightbulb className="w-4 h-4 text-amber-500" />
            {showHint ? "Ẩn gợi ý" : "Gợi ý nhẹ"}
          </button>

          <button
            type="button"
            onClick={() => setShowLesson((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
              showLesson
                ? "bg-indigo-600 border-indigo-600 text-white"
                : "bg-indigo-50 border-indigo-200 text-indigo-800 hover:bg-indigo-100"
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            {showLesson ? "Thu gọn bài giảng" : "Xem bài giảng cô giáo"}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!prevQuestion}
            onClick={() => prevQuestion && onSelectQuestion(prevQuestion.number)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed px-3.5 py-2.5 text-sm font-bold text-slate-700 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Câu trước
          </button>
          <button
            type="button"
            disabled={!nextQuestion}
            onClick={() => nextQuestion && onSelectQuestion(nextQuestion.number)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed px-3.5 py-2.5 text-sm font-bold text-slate-700 cursor-pointer"
          >
            Câu tiếp
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {checkedResult === "correct" && (
        <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-4 flex flex-wrap items-center justify-between gap-3 animate-lesson-fade-up">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-base text-emerald-900">
                Tuyệt vời! Chính xác rồi! 🎉
              </div>
              <div className="text-sm text-emerald-800">
                Đáp án đúng là{" "}
                <strong>{formatAcceptedAnswers(currentQuestion)}</strong>. Con có thể mở{" "}
                <em>Bài giảng cô giáo</em> để xem thêm mẹo giải nhanh nhé!
              </div>
            </div>
          </div>
          {nextQuestion && (
            <button
              type="button"
              onClick={() => onSelectQuestion(nextQuestion.number)}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-sm font-bold cursor-pointer"
            >
              Sang Câu {nextQuestion.number} →
            </button>
          )}
        </div>
      )}

      {checkedResult === "incorrect" && (
        <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 flex flex-wrap items-center justify-between gap-3 animate-lesson-fade-up">
          <div className="flex items-center gap-3">
            <XCircle className="w-8 h-8 text-rose-600 shrink-0" />
            <div>
              <div className="font-extrabold text-base text-rose-950">
                Chưa đúng rồi! Con thử nháp lại trên giấy nhé.
              </div>
              <div className="text-sm text-rose-900">
                Gợi ý: bấm <strong>Gợi ý nhẹ</strong> hoặc mở{" "}
                <strong>Bài giảng cô giáo</strong> để cô hướng dẫn từng bước!
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowLesson(true)}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-sm font-bold cursor-pointer"
          >
            Mở bài giảng ngay
          </button>
        </div>
      )}

      {/* Hint Drawer */}
      {showHint && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 flex items-start gap-3 animate-lesson-fade-up">
          <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-sm sm:text-base text-amber-950 leading-relaxed">
            <span className="font-bold">Gợi ý của cô giáo: </span>
            {currentQuestion.hintVi}
          </div>
        </div>
      )}

      {/* Inline Animated Lesson Player */}
      {showLesson && (
        <LessonPlayer
          examId={exam.id}
          question={currentQuestion}
          initialSpeed={progress.settings.lessonSpeed}
          initialShowSubtitles={progress.settings.showLessonSubtitles}
          onSpeedChange={onChangeLessonSpeed}
          onSubtitlesChange={onChangeLessonSubtitles}
          onComplete={() => onLessonComplete(currentQuestion)}
          onClose={() => setShowLesson(false)}
        />
      )}
    </div>
  );
}
