import { useMemo, useState } from "react";
import {
  BookMarked,
  BookOpen,
  Calculator,
  Flame,
  FlaskConical,
  GraduationCap,
  Headphones,
  Home,
  Layers,
  LayoutDashboard,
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
import { HubPage } from "./pages/HubPage";
import { LibraryPage } from "./pages/LibraryPage";
import { PracticePage } from "./pages/PracticePage";
import { SciencePage, type ScienceTab } from "./pages/SciencePage";
import { formatScore } from "./utils/scoring";
import {
  getExamProgress,
  getScienceCompletionSummary,
  loadProgress,
  recordExamAttempt,
  recordLessonWatched,
  recordPracticeAnswer,
  recordScienceActivityResult,
  recordScienceWordHuntFound,
  resetExamProgress,
  resetScienceProgress,
  setActiveExamId,
  setLastQuestionNumber,
  toggleFlashcardKnown,
  toggleScienceGuideSection,
  updateSettings,
  type LessonSpeed,
  type ScienceActivityId,
  type StoredAppData,
} from "./utils/storage";

type SubjectView = "hub" | "science" | "math";
type MathTab = "home" | "exam-sets" | "practice" | "exam" | "glossary" | "library";

export function App() {
  const defaultExamId = EXAMS[0]?.id ?? "itmc-2019-g3";
  const [progress, setProgress] = useState<StoredAppData>(() =>
    loadProgress(defaultExamId)
  );
  const [activeSubject, setActiveSubject] = useState<SubjectView>("hub");
  const [scienceTab, setScienceTab] = useState<ScienceTab>("guide");
  const [mathTab, setMathTab] = useState<MathTab>("home");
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

  const scienceSummary = useMemo(
    () => getScienceCompletionSummary(progress),
    [progress]
  );

  if (!activeExam) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-slate-700">
        Chưa tìm thấy dữ liệu đề thi nào trong <code>src/data/exams/</code>.
      </div>
    );
  }

  // === Navigation helpers ===
  const handleOpenScience = (tab: ScienceTab = "guide") => {
    setScienceTab(tab);
    setActiveSubject("science");
  };

  const handleOpenMath = (tab: MathTab = "home") => {
    setMathTab(tab);
    setActiveSubject("math");
  };

  // === Math handlers ===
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
    setActiveSubject("math");
    setMathTab("practice");
  };

  const handleStartMockExam = (examId: string) => {
    const next = setActiveExamId(progress, examId);
    setProgress(next);
    setActiveSubject("math");
    setMathTab("exam");
  };

  const handlePracticeProblemType = (problemType: ProblemTypeId) => {
    const matching = activeExam.questions.filter(
      (q) => q.problemType === problemType
    );
    setPracticeFilter(problemType);
    setPracticeQuestionNum(matching[0]?.number ?? 1);
    setActiveSubject("math");
    setMathTab("practice");
  };

  const handleOpenLibraryType = (problemType: ProblemTypeId) => {
    setLibraryFocusType(problemType);
    setActiveSubject("math");
    setMathTab("library");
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

  // === Science handlers ===
  const handleToggleScienceGuide = (sectionId: string) => {
    setProgress((prev) => toggleScienceGuideSection(prev, sectionId));
  };

  const handleRecordScienceActivity = (
    activityId: ScienceActivityId,
    correctCount: number,
    totalItems: number
  ) => {
    const { nextData, newlyCompleted, starsAdded } = recordScienceActivityResult(
      progress,
      activityId,
      correctCount,
      totalItems,
      5
    );
    setProgress(nextData);
    if (newlyCompleted) {
      setCelebration({
        visible: true,
        title: "Hoàn thành xuất sắc bài Science! 🎉",
        subtitle: `Bé trả lời đúng ${correctCount}/${totalItems} câu • Thưởng +${starsAdded} sao ⭐`,
      });
    }
  };

  const handleUpdateWordHunt = (foundWords: string[]) => {
    const { nextData, newlyCompleted, starsAdded } = recordScienceWordHuntFound(
      progress,
      foundWords
    );
    setProgress(nextData);
    if (newlyCompleted) {
      setCelebration({
        visible: true,
        title: "Siêu thám tử Khoa học — Đủ 15/15 từ! 🔍",
        subtitle: `Bé nhận thưởng đặc biệt +${starsAdded} sao ⭐`,
      });
    }
  };

  const handleResetScience = () => {
    setProgress((prev) => resetScienceProgress(prev));
  };

  const mathNavItems: { id: MathTab; label: string; icon: typeof Home }[] = [
    { id: "home", label: "Tổng quan", icon: LayoutDashboard },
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

      {/* Top Navigation Bar — Subject Hub */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveSubject("hub")}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-indigo-600 text-white font-extrabold flex items-center justify-center shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-base text-slate-900 leading-tight">
                Ôn thi Lớp 3
              </div>
              <div className="text-[11px] font-semibold text-slate-500">
                Science & Toán Quốc tế (ITMC)
              </div>
            </div>
          </button>

          <nav
            className="flex flex-wrap items-center gap-1.5"
            aria-label="Chọn môn ôn tập"
          >
            <button
              type="button"
              onClick={() => setActiveSubject("hub")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeSubject === "hub"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Trang chủ</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenScience(scienceTab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-extrabold border transition cursor-pointer ${
                activeSubject === "science"
                  ? "bg-emerald-600 text-white border-emerald-700 shadow-xs"
                  : "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
              }`}
            >
              <FlaskConical className="w-4 h-4" />
              <span>Science</span>
              <span
                className={`text-[10px] font-extrabold rounded-full px-1.5 py-0.5 ${
                  activeSubject === "science"
                    ? "bg-white/25 text-white"
                    : "bg-emerald-200/70 text-emerald-900"
                }`}
              >
                {scienceSummary.completedActivities}/{scienceSummary.totalActivities}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenMath(mathTab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold border transition cursor-pointer ${
                activeSubject === "math"
                  ? "bg-sky-600 text-white border-sky-700 shadow-xs"
                  : "bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100"
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>Toán (ITMC)</span>
            </button>
          </nav>

          <div className="flex items-center gap-2">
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
        {activeSubject === "hub" && (
          <HubPage
            exams={EXAMS}
            progress={progress}
            onOpenScience={handleOpenScience}
            onOpenMath={handleOpenMath}
            onImportProgress={(restored) => setProgress(restored)}
          />
        )}

        {activeSubject === "science" && (
          <SciencePage
            progress={progress}
            activeTab={scienceTab}
            showVi={progress.settings.showViByDefault}
            onChangeTab={setScienceTab}
            onToggleShowVi={() =>
              setProgress((prev) =>
                updateSettings(prev, {
                  showViByDefault: !prev.settings.showViByDefault,
                })
              )
            }
            onToggleGuideSection={handleToggleScienceGuide}
            onRecordActivity={handleRecordScienceActivity}
            onUpdateWordHuntFound={handleUpdateWordHunt}
            onResetScience={handleResetScience}
          />
        )}

        {activeSubject === "math" && (
          <div className="space-y-6">
            {/* Contextual Math Sub-navigation */}
            <div className="bg-white border border-sky-200 rounded-2xl p-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="tablist"
                aria-label="Điều hướng môn Toán"
              >
                {mathNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = mathTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setMathTab(item.id)}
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
                  onClick={() => setMathTab("exam-sets")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-extrabold border transition cursor-pointer ${
                    mathTab === "exam-sets"
                      ? "bg-emerald-600 text-white border-emerald-700 shadow-xs"
                      : "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100"
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>Luyện đề</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowVoiceAudition(true)}
                title="Nghe thử & chọn giọng cô giáo"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 text-xs font-extrabold text-indigo-700 transition cursor-pointer"
              >
                <Headphones className="w-3.5 h-3.5 text-indigo-600" />
                <span>Giọng cô giáo</span>
              </button>
            </div>

            {mathTab === "home" && (
              <HomePage
                exams={EXAMS}
                activeExam={activeExam}
                progress={progress}
                onStartPractice={handleStartPractice}
                onStartMockExam={handleStartMockExam}
                onOpenExamSets={() => setMathTab("exam-sets")}
                onPracticeProblemType={handlePracticeProblemType}
                onOpenLibraryType={handleOpenLibraryType}
                onImportProgress={(restored) => setProgress(restored)}
                onResetActiveExam={() =>
                  setProgress((prev) => resetExamProgress(prev, activeExam.id))
                }
              />
            )}

            {mathTab === "exam-sets" && (
              <ExamSetsPage
                exams={EXAMS}
                activeExamId={activeExam.id}
                progress={progress}
                onSelectExam={handleSelectExam}
                onStartPractice={(id) => handleStartPractice(id)}
                onStartMockExam={handleStartMockExam}
              />
            )}

            {mathTab === "practice" && (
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

            {mathTab === "exam" && (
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
                onBackHome={() => setMathTab("home")}
              />
            )}

            {mathTab === "glossary" && (
              <GlossaryPage
                knownTermIds={progress.flashcardKnownIds}
                onToggleKnown={(termId) =>
                  setProgress((prev) => toggleFlashcardKnown(prev, termId))
                }
                onJumpToQuestion={(qNum) =>
                  handleStartPractice(activeExam.id, qNum)
                }
              />
            )}

            {mathTab === "library" && (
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
          </div>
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
