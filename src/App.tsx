import { useMemo, useState } from "react";
import {
  BookMarked,
  BookOpen,
  Flame,
  Headphones,
  Home,
  Layers,
  PlayCircle,
  Star,
  Timer,
} from "lucide-react";
import { CelebrationBurst } from "./components/CelebrationBurst";
import { VoiceAuditionModal } from "./components/VoiceAuditionModal";
import type { ProblemTypeId, Question } from "./data/examSchema";
import { EXAMS, getExamById } from "./data/exams";
import { ExamPage } from "./pages/ExamPage";
import { ExamSetsPage } from "./pages/ExamSetsPage";
import { GlossaryPage } from "./pages/GlossaryPage";
import { HomePage } from "./pages/HomePage";
import { LibraryPage } from "./pages/LibraryPage";
import { PracticePage } from "./pages/PracticePage";
import { formatScore } from "./utils/scoring";
import {
  getExamProgress,
  loadProgress,
  recordExamAttempt,
  recordLessonWatched,
  recordPracticeAnswer,
  resetExamProgress,
  setActiveExamId,
  setLastQuestionNumber,
  toggleFlashcardKnown,
  updateSettings,
  type LessonSpeed,
  type StoredAppData,
} from "./utils/storage";

type NavTab = "home" | "exam-sets" | "practice" | "exam" | "glossary" | "library";

export function App() {
  const defaultExamId = EXAMS[0]?.id ?? "itmc-2019-g3";
  const [progress, setProgress] = useState<StoredAppData>(() =>
    loadProgress(defaultExamId)
  );
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [practiceQuestionNum, setPracticeQuestionNum] = useState<number>(() => {
    const initial = loadProgress(defaultExamId);
    return getExamProgress(initial, initial.activeExamId).lastQuestionNumber || 1;
  });
  const [practiceFilter, setPracticeFilter] = useState<ProblemTypeId | null>(
    null
  );
  const [libraryFocusType, setLibraryFocusType] =
    useState<ProblemTypeId | null>(null);
  const [celebration, setCelebration] = useState<{
    visible: boolean;
    title: string;
    subtitle?: string;
  }>({ visible: false, title: "" });
  const [showVoiceAudition, setShowVoiceAudition] = useState(false);

  const activeExam = useMemo(
    () => getExamById(progress.activeExamId) ?? EXAMS[0],
    [progress.activeExamId]
  );

  if (!activeExam) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-slate-700">
        Chưa tìm thấy dữ liệu đề thi nào trong <code>src/data/exams/</code>.
      </div>
    );
  }

  const handleSelectExam = (examId: string) => {
    const next = setActiveExamId(progress, examId);
    setProgress(next);
  };

  const handleStartPractice = (examId: string, qNum?: number) => {
    const next = setActiveExamId(progress, examId);
    setProgress(next);
    const targetExam = getExamById(examId) ?? activeExam;
    const savedNum = getExamProgress(next, examId).lastQuestionNumber || 1;
    const finalNum = qNum ?? savedNum;
    setPracticeFilter(null);
    setPracticeQuestionNum(
      targetExam.questions.some((q) => q.number === finalNum)
        ? finalNum
        : targetExam.questions[0]?.number ?? 1
    );
    setActiveTab("practice");
  };

  const handleStartMockExam = (examId: string) => {
    const next = setActiveExamId(progress, examId);
    setProgress(next);
    setActiveTab("exam");
  };

  const handlePracticeProblemType = (problemType: ProblemTypeId) => {
    const matching = activeExam.questions.filter(
      (q) => q.problemType === problemType
    );
    setPracticeFilter(problemType);
    setPracticeQuestionNum(matching[0]?.number ?? 1);
    setActiveTab("practice");
  };

  const handleOpenLibraryType = (problemType: ProblemTypeId) => {
    setLibraryFocusType(problemType);
    setActiveTab("library");
  };

  const handleSelectPracticeQuestion = (qNum: number) => {
    setPracticeQuestionNum(qNum);
    setProgress((prev) => setLastQuestionNumber(prev, activeExam.id, qNum));
  };

  const handleSubmitPracticeAnswer = (
    question: Question,
    answer: string,
    isCorrect: boolean
  ) => {
    const { nextData, newlySolved, starsAdded } = recordPracticeAnswer(
      progress,
      activeExam,
      question,
      answer,
      isCorrect
    );
    setProgress(nextData);
    if (newlySolved) {
      setCelebration({
        visible: true,
        title: `Chinh phục thành công Câu ${question.number}!`,
        subtitle: `Bé nhận thêm +${starsAdded} sao thưởng ⭐`,
      });
    }
  };

  const handleLessonComplete = (question: Question) => {
    const { nextData, starsAdded } = recordLessonWatched(
      progress,
      activeExam,
      question
    );
    setProgress(nextData);
    if (starsAdded > 0) {
      setCelebration({
        visible: true,
        title: `Đã học xong bài giảng Câu ${question.number}!`,
        subtitle: `Thưởng +${starsAdded} sao chăm chỉ ⭐`,
      });
    }
  };

  const handleSubmitMockExam = (
    answers: Record<string, string>,
    durationUsedSec: number
  ) => {
    const { nextData, result } = recordExamAttempt(
      progress,
      activeExam,
      answers,
      durationUsedSec
    );
    setProgress(nextData);
    setCelebration({
      visible: true,
      title: `${result.rankEmoji} Hoàn thành Thi thử: ${formatScore(
        result.totalScore
      )}/${result.maxScore} điểm!`,
      subtitle: `${result.rankTitleVi} • Thưởng +${result.starsEarned} sao ⭐`,
    });
    return result;
  };

  const navItems: { id: NavTab; label: string; icon: typeof Home }[] = [
    { id: "home", label: "Trang chủ", icon: Home },
    { id: "practice", label: "Luyện tập", icon: PlayCircle },
    { id: "exam", label: "Thi thử", icon: Timer },
    { id: "glossary", label: "Thuật ngữ", icon: BookOpen },
    { id: "library", label: "10 Dạng đề", icon: BookMarked },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <CelebrationBurst
        visible={celebration.visible}
        title={celebration.title}
        subtitle={celebration.subtitle}
        onDone={() => setCelebration((c) => ({ ...c, visible: false }))}
      />

      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-600 to-indigo-600 text-white font-extrabold text-lg flex items-center justify-center shadow-xs">
              3+
            </div>
            <div>
              <div className="font-extrabold text-base text-slate-900 leading-tight">
                ITMC Toán Lớp 3
              </div>
              <div className="text-[11px] font-semibold text-slate-500">
                Học vui cùng giấy bút & bài giảng động
              </div>
            </div>
          </button>

          <nav className="flex flex-wrap items-center gap-1.5" aria-label="Điều hướng chính">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                    active
                      ? "bg-sky-600 text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setActiveTab("exam-sets")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-extrabold border transition cursor-pointer ${
                activeTab === "exam-sets"
                  ? "bg-emerald-600 text-white border-emerald-700 shadow-xs"
                  : "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100"
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Luyện đề</span>
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowVoiceAudition(true)}
              title="Nghe thử & chọn giọng cô giáo ElevenLabs"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 text-xs font-extrabold text-indigo-700 transition cursor-pointer"
            >
              <Headphones className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden sm:inline">Giọng cô giáo</span>
            </button>
            <span
              title="Tổng sao thưởng"
              className="inline-flex items-center gap-1 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-extrabold text-amber-800"
            >
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              {progress.totalStars}
            </span>
            <span
              title="Chuỗi ngày học liên tiếp"
              className="inline-flex items-center gap-1 rounded-xl bg-orange-50 border border-orange-200 px-3 py-1.5 text-xs font-extrabold text-orange-800"
            >
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              {progress.streak.currentStreak} ngày
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === "home" && (
          <HomePage
            exams={EXAMS}
            activeExam={activeExam}
            progress={progress}
            onStartPractice={handleStartPractice}
            onStartMockExam={handleStartMockExam}
            onOpenExamSets={() => setActiveTab("exam-sets")}
            onPracticeProblemType={handlePracticeProblemType}
            onOpenLibraryType={handleOpenLibraryType}
            onImportProgress={(restored) => setProgress(restored)}
            onResetActiveExam={() =>
              setProgress((prev) => resetExamProgress(prev, activeExam.id))
            }
          />
        )}

        {activeTab === "exam-sets" && (
          <ExamSetsPage
            exams={EXAMS}
            activeExamId={activeExam.id}
            progress={progress}
            onSelectExam={handleSelectExam}
            onStartPractice={(id) => handleStartPractice(id)}
            onStartMockExam={handleStartMockExam}
          />
        )}

        {activeTab === "practice" && (
          <PracticePage
            exam={activeExam}
            questionNumber={practiceQuestionNum}
            problemTypeFilter={practiceFilter}
            progress={progress}
            onSelectQuestion={handleSelectPracticeQuestion}
            onClearProblemTypeFilter={() => setPracticeFilter(null)}
            onSubmitPracticeAnswer={handleSubmitPracticeAnswer}
            onLessonComplete={handleLessonComplete}
            onChangeShowViDefault={(show) =>
              setProgress((prev) =>
                updateSettings(prev, { showViByDefault: show })
              )
            }
            onChangeLessonSpeed={(speed: LessonSpeed) =>
              setProgress((prev) => updateSettings(prev, { lessonSpeed: speed }))
            }
            onChangeLessonSubtitles={(show) =>
              setProgress((prev) =>
                updateSettings(prev, { showLessonSubtitles: show })
              )
            }
          />
        )}

        {activeTab === "exam" && (
          <ExamPage
            exam={activeExam}
            progress={progress}
            onSubmitExam={handleSubmitMockExam}
            onLessonComplete={handleLessonComplete}
            onChangeLessonSpeed={(speed: LessonSpeed) =>
              setProgress((prev) => updateSettings(prev, { lessonSpeed: speed }))
            }
            onChangeLessonSubtitles={(show) =>
              setProgress((prev) =>
                updateSettings(prev, { showLessonSubtitles: show })
              )
            }
            onBackHome={() => setActiveTab("home")}
          />
        )}

        {activeTab === "glossary" && (
          <GlossaryPage
            knownTermIds={progress.flashcardKnownIds}
            onToggleKnown={(termId) =>
              setProgress((prev) => toggleFlashcardKnown(prev, termId))
            }
            onJumpToQuestion={(qNum) => handleStartPractice(activeExam.id, qNum)}
          />
        )}

        {activeTab === "library" && (
          <LibraryPage
            exams={EXAMS}
            activeExam={activeExam}
            progress={progress}
            initialProblemType={libraryFocusType}
            onJumpToQuestion={(examId, qNum) =>
              handleStartPractice(examId, qNum)
            }
            onPracticeProblemType={handlePracticeProblemType}
          />
        )}
      </main>

      <VoiceAuditionModal
        isOpen={showVoiceAudition}
        onClose={() => setShowVoiceAudition(false)}
      />
    </div>
  );
}

export default App;
