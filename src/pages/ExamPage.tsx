import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  GraduationCap,
  MinusCircle,
  Pause,
  Play,
  RotateCcw,
  Send,
  Trophy,
  XCircle,
} from "lucide-react";
import { LessonPlayer } from "../components/LessonPlayer";
import { PaperTipCard } from "../components/PaperTipCard";
import { QuestionCard } from "../components/QuestionCard";
import type { ExamData, Question } from "../data/examSchema";
import {
  formatAcceptedAnswers,
  formatScore,
  formatSignedScore,
  type AnswerStatus,
  type ExamScoreResult,
} from "../utils/scoring";
import type { LessonSpeed, StoredAppData } from "../utils/storage";

interface ExamPageProps {
  exam: ExamData;
  progress: StoredAppData;
  onSubmitExam: (
    answers: Record<string, string>,
    durationUsedSec: number
  ) => ExamScoreResult;
  onLessonComplete: (question: Question) => void;
  onChangeLessonSpeed: (speed: LessonSpeed) => void;
  onChangeLessonSubtitles: (show: boolean) => void;
  onBackHome: () => void;
}

type ExamPhase = "intro" | "running" | "review";
type ReviewFilter = "all" | "incorrect" | "blank" | "correct";

function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ExamPage({
  exam,
  progress,
  onSubmitExam,
  onLessonComplete,
  onChangeLessonSpeed,
  onChangeLessonSubtitles,
  onBackHome,
}: ExamPageProps) {
  const totalSeconds = exam.durationMinutes * 60;
  const [phase, setPhase] = useState<ExamPhase>("intro");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [isPaused, setIsPaused] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [result, setResult] = useState<ExamScoreResult | null>(null);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");
  const [lessonQuestion, setLessonQuestion] = useState<Question | null>(null);

  // Reset when switching exam
  useEffect(() => {
    setPhase("intro");
    setAnswers({});
    setFlaggedIds([]);
    setCurrentIdx(0);
    setSecondsLeft(exam.durationMinutes * 60);
    setIsPaused(false);
    setConfirmSubmitOpen(false);
    setResult(null);
    setLessonQuestion(null);
  }, [exam.id, exam.durationMinutes]);

  const finishExam = () => {
    const usedSec = Math.max(0, totalSeconds - secondsLeft);
    const scored = onSubmitExam(answers, usedSec);
    setResult(scored);
    setConfirmSubmitOpen(false);
    setPhase("review");
    setReviewFilter(scored.incorrectCount > 0 ? "incorrect" : "all");
  };

  // Countdown timer
  useEffect(() => {
    if (phase !== "running" || isPaused) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, isPaused]);

  // Auto-submit when clock hits 0
  useEffect(() => {
    if (phase === "running" && secondsLeft === 0) {
      finishExam();
    }
  }, [phase, secondsLeft]);

  const currentQuestion = exam.questions[currentIdx] ?? exam.questions[0];

  const answeredCount = useMemo(
    () =>
      exam.questions.filter((q) => (answers[q.id] ?? "").trim().length > 0)
        .length,
    [exam.questions, answers]
  );

  const bonusQuestions = useMemo(
    () => exam.questions.filter((q) => q.section === "bonus"),
    [exam.questions]
  );
  const hasAnsweredBonus = bonusQuestions.some(
    (q) => (answers[q.id] ?? "").trim().length > 0
  );

  const startNewMock = () => {
    setAnswers({});
    setFlaggedIds([]);
    setCurrentIdx(0);
    setSecondsLeft(totalSeconds);
    setIsPaused(false);
    setConfirmSubmitOpen(false);
    setResult(null);
    setLessonQuestion(null);
    setPhase("running");
  };

  const toggleFlag = (questionId: string) => {
    setFlaggedIds((prev) =>
      prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId]
    );
  };

  if (!currentQuestion) return null;

  // PHASE 1: INTRO SCREEN
  if (phase === "intro") {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200 px-3 py-1 text-xs font-extrabold">
              <Clock className="w-3.5 h-3.5" />
              Phòng Thi thử chuẩn ITMC
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {exam.titleVi}
            </h1>
            <p className="text-sm text-slate-600">
              {exam.titleEn} • {exam.questions.length} câu hỏi • Thời gian{" "}
              <strong>{exam.durationMinutes} phút</strong> • Tổng điểm tối đa{" "}
              <strong>{exam.maxScore} điểm</strong>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <h2 className="font-extrabold text-sm sm:text-base text-slate-900">
              {exam.sections.some((s) => s.scoring.blank > 0 || s.scoring.incorrect < 0)
                ? "Quy tắc tính điểm chuẩn ITMC (Chú ý chiến thuật bỏ trống!)"
                : "Quy tắc tính điểm bài thi"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {exam.sections.map((sec) => (
                <div
                  key={sec.id}
                  className={`rounded-xl border p-3.5 bg-white ${
                    sec.id === "bonus" ? "border-rose-300 bg-rose-50/40" : "border-slate-200"
                  }`}
                >
                  <div className="font-bold text-sm text-slate-900">{sec.titleVi}</div>
                  <div className="text-xs text-slate-600 mt-1">{sec.instructionsVi}</div>
                </div>
              ))}
            </div>
          </div>

          <PaperTipCard tipVi="Con hãy chuẩn bị sẵn vài tờ giấy nháp và bút chì trước khi bấm Bắt đầu làm bài nhé!" />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={startNewMock}
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white px-6 py-3.5 text-base font-extrabold shadow-sm transition cursor-pointer"
            >
              <Play className="w-5 h-5" />
              Bắt đầu tính giờ làm bài ({exam.durationMinutes} phút)
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 px-5 py-3.5 text-sm font-bold text-slate-700 cursor-pointer"
            >
              Quay lại Trang chủ
            </button>
          </div>
        </section>
      </div>
    );
  }

  // PHASE 3: REVIEW & RESULT SCREEN
  if (phase === "review" && result) {
    const filteredResults = result.questionResults.filter((qr) =>
      reviewFilter === "all" ? true : qr.status === reviewFilter
    );

    const statusBadge = (status: AnswerStatus) => {
      switch (status) {
        case "correct":
          return (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Đúng
            </span>
          );
        case "blank":
          return (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-bold">
              <MinusCircle className="w-3.5 h-3.5" /> Bỏ trống
            </span>
          );
        case "incorrect":
          return (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 text-rose-800 px-2.5 py-0.5 text-xs font-bold">
              <XCircle className="w-3.5 h-3.5" /> Sai
            </span>
          );
      }
    };

    return (
      <div className="space-y-6">
        {/* Score Summary Hero */}
        <section className="rounded-3xl bg-gradient-to-br from-indigo-700 via-sky-700 to-emerald-600 text-white p-6 sm:p-8 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                <Trophy className="w-4 h-4 text-amber-300" />
                Kết quả Thi thử chuẩn ITMC
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold">
                {result.rankEmoji} {formatScore(result.totalScore)} /{" "}
                {result.maxScore} điểm
              </h1>
              <p className="text-base font-bold text-amber-200">
                Danh hiệu: {result.rankTitleVi} • Thưởng +{result.starsEarned} ⭐
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center shrink-0">
              <div className="rounded-2xl bg-white/15 border border-white/20 px-4 py-3">
                <div className="text-2xl font-extrabold text-emerald-200">
                  {result.correctCount}
                </div>
                <div className="text-xs font-semibold">Câu đúng</div>
              </div>
              <div className="rounded-2xl bg-white/15 border border-white/20 px-4 py-3">
                <div className="text-2xl font-extrabold text-sky-100">
                  {result.blankCount}
                </div>
                <div className="text-xs font-semibold">Bỏ trống</div>
              </div>
              <div className="rounded-2xl bg-white/15 border border-white/20 px-4 py-3">
                <div className="text-2xl font-extrabold text-rose-200">
                  {result.incorrectCount}
                </div>
                <div className="text-xs font-semibold">Câu sai</div>
              </div>
            </div>
          </div>
        </section>

        {/* Breakdown by exam sections */}
        <section
          className={`grid grid-cols-1 sm:grid-cols-2 gap-3.5 ${
            result.sectionSummaries.length >= 4 ? "lg:grid-cols-4" : ""
          }`}
        >
          {result.sectionSummaries.map((sum) => (
            <div
              key={sum.section.id}
              className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-1.5"
            >
              <div className="text-xs font-bold text-slate-500">
                {sum.section.titleVi}
              </div>
              <div className="text-xl font-extrabold text-slate-900">
                {formatScore(sum.pointsEarned)} / {formatScore(sum.maxPoints)}đ
              </div>
              <div className="text-xs text-slate-600">
                ✅ {sum.correctCount} đúng • ⬜ {sum.blankCount} trống • ❌{" "}
                {sum.incorrectCount} sai
              </div>
            </div>
          ))}
        </section>

        {/* Filter bar & Action buttons */}
        <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: `Tất cả (${result.questionResults.length})` },
                  { id: "incorrect", label: `❌ Câu làm sai (${result.incorrectCount})` },
                  { id: "blank", label: `⬜ Bỏ trống (${result.blankCount})` },
                  { id: "correct", label: `✅ Câu đúng (${result.correctCount})` },
                ] as { id: ReviewFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition cursor-pointer ${
                    reviewFilter === tab.id
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={startNewMock}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Thi lại đề này
              </button>
              <button
                type="button"
                onClick={onBackHome}
                className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Về Trang chủ
              </button>
            </div>
          </div>

          {filteredResults.length === 0 ? (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-6 text-center text-sm text-slate-600">
              Không có câu nào trong nhóm lọc này!
            </div>
          ) : (
            <div className="space-y-3">
              {filteredResults.map((qr) => {
                const q = exam.questions.find((item) => item.id === qr.questionId);
                if (!q) return null;

                return (
                  <div
                    key={qr.questionId}
                    className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-900">
                          Câu {q.number}
                        </span>
                        {statusBadge(qr.status)}
                        <span
                          className={`text-xs font-extrabold px-2 py-0.5 rounded-md ${
                            qr.points > 0
                              ? "bg-emerald-50 text-emerald-700"
                              : qr.points < 0
                              ? "bg-rose-100 text-rose-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {formatSignedScore(qr.points)} điểm
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 line-clamp-2">
                        {q.promptVi}
                      </p>
                      <div className="text-xs text-slate-600 flex flex-wrap gap-4">
                        <span>
                          Con chọn:{" "}
                          <strong>{qr.userAnswer ? qr.userAnswer : "(Bỏ trống)"}</strong>
                        </span>
                        <span>
                          Đáp án đúng:{" "}
                          <strong className="text-emerald-700">
                            {formatAcceptedAnswers(q)}
                          </strong>
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setLessonQuestion(q)}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 px-3.5 py-2 text-xs font-bold cursor-pointer"
                    >
                      <GraduationCap className="w-4 h-4" />
                      Xem bài giảng chữa câu này
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Modal LessonPlayer when reviewing a question */}
        {lessonQuestion && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto flex items-start justify-center">
            <div className="w-full max-w-4xl my-6">
              <LessonPlayer
                examId={exam.id}
                question={lessonQuestion}
                initialSpeed={progress.settings.lessonSpeed}
                initialShowSubtitles={progress.settings.showLessonSubtitles}
                onSpeedChange={onChangeLessonSpeed}
                onSubtitlesChange={onChangeLessonSubtitles}
                onComplete={() => onLessonComplete(lessonQuestion)}
                onClose={() => setLessonQuestion(null)}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // PHASE 2: RUNNING MOCK EXAM
  const isLowTime = secondsLeft <= 300;
  const isFlagged = flaggedIds.includes(currentQuestion.id);

  return (
    <div className="space-y-5">
      {/* Sticky Exam Timer Bar */}
      <div className="sticky top-2 z-30 rounded-2xl bg-white/95 backdrop-blur-xs border-2 border-slate-200 px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-base sm:text-lg font-extrabold border ${
              isLowTime
                ? "bg-rose-50 text-rose-700 border-rose-300"
                : "bg-slate-900 text-white border-slate-900"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTimer(secondsLeft)}</span>
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
          >
            {isPaused ? (
              <>
                <Play className="w-3.5 h-3.5" /> Tiếp tục
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5" /> Tạm dừng
              </>
            )}
          </button>

          <span className="text-xs sm:text-sm font-bold text-slate-600">
            Đã trả lời: {answeredCount}/{exam.questions.length} • Bỏ trống:{" "}
            {exam.questions.length - answeredCount}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setConfirmSubmitOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-sm font-extrabold shadow-xs cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Nộp bài chấm điểm
        </button>
      </div>

      {isPaused ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-4">
          <div className="text-2xl font-extrabold text-slate-900">
            Đồng hồ đang tạm dừng ⏸️
          </div>
          <p className="text-sm text-slate-600">
            Con nghỉ tay hoặc uống nước một chút rồi bấm Tiếp tục nhé!
          </p>
          <button
            type="button"
            onClick={() => setIsPaused(false)}
            className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white px-6 py-3 text-sm font-extrabold cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Tiếp tục làm bài
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-5 items-start">
          <div className="space-y-4">
            <QuestionCard
              exam={exam}
              question={currentQuestion}
              mode="exam"
              selectedAnswer={answers[currentQuestion.id] ?? ""}
              onSelectAnswer={(val) =>
                setAnswers((prev) => ({
                  ...prev,
                  [currentQuestion.id]: val,
                }))
              }
              showTranslation={showTranslation}
              onToggleTranslation={() => setShowTranslation((p) => !p)}
            />

            <PaperTipCard tipVi={currentQuestion.paperTipVi} compact />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => toggleFlag(currentQuestion.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer ${
                  isFlagged
                    ? "bg-amber-100 border-amber-400 text-amber-950"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {isFlagged ? "Đã đánh dấu xem lại" : "Đánh dấu xem lại"}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 px-4 py-2 text-sm font-bold text-slate-700 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Câu trước
                </button>
                <button
                  type="button"
                  disabled={currentIdx === exam.questions.length - 1}
                  onClick={() =>
                    setCurrentIdx((i) =>
                      Math.min(exam.questions.length - 1, i + 1)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white px-4 py-2 text-sm font-bold cursor-pointer"
                >
                  Câu tiếp
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Question Palette */}
          <aside className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-3 lg:sticky lg:top-20">
            <h3 className="font-extrabold text-sm text-slate-900">
              Phiếu câu hỏi ({exam.questions.length} câu)
            </h3>
            <div className="grid grid-cols-5 gap-1.5">
              {exam.questions.map((q, idx) => {
                const hasAns = (answers[q.id] ?? "").trim().length > 0;
                const flagged = flaggedIds.includes(q.id);
                const active = idx === currentIdx;
                const isBonus = q.section === "bonus";

                let cls = "bg-slate-100 text-slate-700 border-slate-200";
                if (active) {
                  cls = "bg-sky-600 text-white border-sky-700 ring-2 ring-sky-200";
                } else if (hasAns) {
                  cls = "bg-emerald-100 text-emerald-900 border-emerald-300";
                } else if (isBonus) {
                  cls = "bg-rose-50 text-rose-700 border-rose-200";
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`relative h-9 rounded-lg border text-xs font-extrabold transition cursor-pointer ${cls}`}
                  >
                    {q.number}
                    {flagged && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] text-slate-500 space-y-1 pt-2 border-t border-slate-100">
              <div>🟩 Đã điền đáp án • ⬜ Đang bỏ trống</div>
              <div>🟠 Chấm cam: Đánh dấu xem lại</div>
              {bonusQuestions.length > 0 && (
                <div className="text-rose-700 font-semibold">
                  Câu 30 (Bonus): Sai bị trừ 7 điểm!
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {confirmSubmitOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs p-4 flex items-center justify-center">
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-6 shadow-xl space-y-4">
            <h3 className="text-xl font-extrabold text-slate-900">
              Xác nhận nộp bài Thi thử?
            </h3>
            <p className="text-sm text-slate-700">
              Con đã trả lời <strong>{answeredCount}</strong>/{exam.questions.length} câu
              và bỏ trống <strong>{exam.questions.length - answeredCount}</strong> câu.
            </p>
            {hasAnsweredBonus && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 flex items-start gap-2.5 text-xs text-rose-900">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>
                  Con đã điền đáp án cho <strong>Câu Bonus (Câu 30)</strong>. Nếu chắc chắn đúng hãy giữ nguyên (+20đ), nếu chưa chắc chắn con có thể quay lại xóa để không bị trừ 7 điểm!
                </span>
              </div>
            )}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSubmitOpen(false)}
                className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-700 cursor-pointer"
              >
                Kiểm tra lại
              </button>
              <button
                type="button"
                onClick={finishExam}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-sm font-extrabold cursor-pointer"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
