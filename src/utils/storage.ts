import {
  PROBLEM_TYPE_IDS,
  type ExamData,
  type ExamSectionMeta,
  type ProblemTypeId,
  type Question,
} from "../data/examSchema";
import { PROBLEM_TYPES } from "../data/problemTypes";
import {
  scoreExam,
  type AnswerStatus,
  type ExamScoreResult,
} from "./scoring";

export const STORAGE_KEY = "itmc_grade3_progress_v1";

export type LessonSpeed = 0.85 | 1 | 1.15;

export interface PracticeQuestionRecord {
  questionId: string;
  questionNumber: number;
  problemType: ProblemTypeId;
  attempts: number;
  correctAttempts: number;
  solved: boolean;
  lastAnswer: string;
  lastCorrect: boolean;
  lessonWatched: boolean;
  updatedAt: string;
}

export interface ExamAttemptQuestionSnapshot {
  questionId: string;
  questionNumber: number;
  problemType: ProblemTypeId;
  status: AnswerStatus;
  userAnswer: string;
  points: number;
}

export interface ExamAttemptRecord {
  id: string;
  examId: string;
  submittedAt: string;
  durationUsedSec: number;
  totalScore: number;
  maxScore: number;
  correctCount: number;
  blankCount: number;
  incorrectCount: number;
  rankTitleVi: string;
  starsEarned: number;
  questions: ExamAttemptQuestionSnapshot[];
}

export interface ExamProgress {
  examId: string;
  practice: Record<string, PracticeQuestionRecord>;
  examAttempts: ExamAttemptRecord[];
  bestScore: number | null;
  lastQuestionNumber: number;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string | null;
  studyDates: string[];
}

export interface UserSettings {
  showViByDefault: boolean;
  lessonSpeed: LessonSpeed;
  showLessonSubtitles: boolean;
}

export type ScienceActivityId =
  | "act-1-lunch-tray"
  | "act-2-digestion"
  | "act-3-body-systems"
  | "act-4-body-riddles"
  | "act-5-plant-food"
  | "act-6-who-eats-what"
  | "act-7-pollution"
  | "act-8-word-hunt";

export interface ScienceActivityRecord {
  activityId: ScienceActivityId;
  completed: boolean;
  bestCorrect: number;
  totalItems: number;
  attempts: number;
  starsAwarded: boolean;
  updatedAt: string;
}

export interface ScienceProgress {
  guideSectionsRead: string[];
  activities: Partial<Record<ScienceActivityId, ScienceActivityRecord>>;
  wordHuntFound: string[];
}

export const SCIENCE_TOTAL_ACTIVITIES = 8;
export const SCIENCE_TOTAL_WORDS = 15;
export const SCIENCE_TOTAL_GUIDE_SECTIONS = 4;

export interface StoredAppData {
  version: 1;
  activeExamId: string;
  exams: Record<string, ExamProgress>;
  streak: StreakData;
  totalStars: number;
  flashcardKnownIds: string[];
  settings: UserSettings;
  science?: ScienceProgress;
}

export interface ProblemTypeAggregateStat {
  problemType: ProblemTypeId;
  titleVi: string;
  emoji: string;
  color: string;
  totalAttempts: number;
  totalCorrect: number;
  accuracyPercent: number | null;
  uniqueSolved: number;
  uniqueTotal: number;
  status: "not-started" | "needs-practice" | "good" | "mastered";
  badgeEarned: boolean;
}

export interface SectionMasteryStat {
  section: ExamSectionMeta;
  totalQuestions: number;
  solvedCount: number;
  percent: number;
  firstQuestionNumber: number;
}

export interface EarnedBadge {
  id: string;
  titleVi: string;
  descriptionVi: string;
  emoji: string;
  earned: boolean;
  category: "topic" | "milestone";
}

function createEmptyExamProgress(examId: string): ExamProgress {
  return {
    examId,
    practice: {},
    examAttempts: [],
    bestScore: null,
    lastQuestionNumber: 1,
  };
}

function createEmptyScienceProgress(): ScienceProgress {
  return {
    guideSectionsRead: [],
    activities: {},
    wordHuntFound: [],
  };
}

function normalizeScienceProgress(raw?: Partial<ScienceProgress>): ScienceProgress {
  if (!raw || typeof raw !== "object") {
    return createEmptyScienceProgress();
  }
  return {
    guideSectionsRead: Array.isArray(raw.guideSectionsRead)
      ? raw.guideSectionsRead.filter((id): id is string => typeof id === "string")
      : [],
    activities:
      raw.activities && typeof raw.activities === "object"
        ? { ...raw.activities }
        : {},
    wordHuntFound: Array.isArray(raw.wordHuntFound)
      ? Array.from(
          new Set(
            raw.wordHuntFound
              .filter((w): w is string => typeof w === "string")
              .map((w) => w.trim().toUpperCase())
              .filter(Boolean)
          )
        )
      : [],
  };
}

export function createDefaultProgress(defaultExamId = "itmc-2019-g3"): StoredAppData {
  return {
    version: 1,
    activeExamId: defaultExamId,
    exams: {},
    streak: {
      currentStreak: 0,
      longestStreak: 0,
      lastStudyDate: null,
      studyDates: [],
    },
    totalStars: 0,
    flashcardKnownIds: [],
    settings: {
      showViByDefault: false,
      lessonSpeed: 1,
      showLessonSubtitles: true,
    },
    science: createEmptyScienceProgress(),
  };
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

function bumpStreak(streak: StreakData, date = new Date()): StreakData {
  const today = getLocalDateKey(date);
  if (streak.lastStudyDate === today) {
    return streak;
  }

  const yesterday = getPreviousDateKey(today);
  const currentStreak =
    streak.lastStudyDate === yesterday ? streak.currentStreak + 1 : 1;
  const longestStreak = Math.max(streak.longestStreak, currentStreak);
  const studyDates = streak.studyDates.includes(today)
    ? streak.studyDates
    : [...streak.studyDates, today].slice(-60);

  return {
    currentStreak,
    longestStreak,
    lastStudyDate: today,
    studyDates,
  };
}

export function loadProgress(defaultExamId = "itmc-2019-g3"): StoredAppData {
  const fallback = createDefaultProgress(defaultExamId);
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredAppData>;
    if (!parsed || parsed.version !== 1) return fallback;

    return {
      version: 1,
      activeExamId: parsed.activeExamId || defaultExamId,
      exams: parsed.exams && typeof parsed.exams === "object" ? parsed.exams : {},
      streak: {
        currentStreak: parsed.streak?.currentStreak ?? 0,
        longestStreak: parsed.streak?.longestStreak ?? 0,
        lastStudyDate: parsed.streak?.lastStudyDate ?? null,
        studyDates: Array.isArray(parsed.streak?.studyDates)
          ? parsed.streak.studyDates
          : [],
      },
      totalStars: typeof parsed.totalStars === "number" ? parsed.totalStars : 0,
      flashcardKnownIds: Array.isArray(parsed.flashcardKnownIds)
        ? parsed.flashcardKnownIds
        : [],
      settings: {
        showViByDefault: parsed.settings?.showViByDefault ?? false,
        lessonSpeed:
          parsed.settings?.lessonSpeed === 0.85 ||
          parsed.settings?.lessonSpeed === 1 ||
          parsed.settings?.lessonSpeed === 1.15
            ? parsed.settings.lessonSpeed
            : 1,
        showLessonSubtitles: parsed.settings?.showLessonSubtitles ?? true,
      },
      science: normalizeScienceProgress(parsed.science),
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(data: StoredAppData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota/private-mode storage errors safely
  }
}

export function getExamProgress(data: StoredAppData, examId: string): ExamProgress {
  return data.exams[examId] ?? createEmptyExamProgress(examId);
}

export function getSolvedQuestionIdsForExam(
  data: StoredAppData,
  exam: ExamData
): Set<string> {
  const examProg = getExamProgress(data, exam.id);
  const solved = new Set<string>();

  for (const rec of Object.values(examProg.practice)) {
    if (rec.solved) solved.add(rec.questionId);
  }
  for (const attempt of examProg.examAttempts) {
    for (const q of attempt.questions) {
      if (q.status === "correct") solved.add(q.questionId);
    }
  }
  return solved;
}

export function recordPracticeAnswer(
  data: StoredAppData,
  exam: ExamData,
  question: Question,
  userAnswer: string,
  isCorrect: boolean
): { nextData: StoredAppData; newlySolved: boolean; starsAdded: number } {
  const examProg = getExamProgress(data, exam.id);
  const prevRec = examProg.practice[question.id];
  const wasSolved = prevRec?.solved ?? false;
  const newlySolved = isCorrect && !wasSolved;
  const starsAdded = newlySolved ? 3 : 0;

  const updatedRec: PracticeQuestionRecord = {
    questionId: question.id,
    questionNumber: question.number,
    problemType: question.problemType,
    attempts: (prevRec?.attempts ?? 0) + 1,
    correctAttempts: (prevRec?.correctAttempts ?? 0) + (isCorrect ? 1 : 0),
    solved: wasSolved || isCorrect,
    lastAnswer: userAnswer,
    lastCorrect: isCorrect,
    lessonWatched: prevRec?.lessonWatched ?? false,
    updatedAt: new Date().toISOString(),
  };

  const nextData: StoredAppData = {
    ...data,
    activeExamId: exam.id,
    streak: bumpStreak(data.streak),
    totalStars: data.totalStars + starsAdded,
    exams: {
      ...data.exams,
      [exam.id]: {
        ...examProg,
        lastQuestionNumber: question.number,
        practice: {
          ...examProg.practice,
          [question.id]: updatedRec,
        },
      },
    },
  };

  saveProgress(nextData);
  return { nextData, newlySolved, starsAdded };
}

export function recordLessonWatched(
  data: StoredAppData,
  exam: ExamData,
  question: Question
): { nextData: StoredAppData; starsAdded: number } {
  const examProg = getExamProgress(data, exam.id);
  const prevRec = examProg.practice[question.id];
  const alreadyWatched = prevRec?.lessonWatched ?? false;
  const starsAdded = alreadyWatched ? 0 : 1;

  const updatedRec: PracticeQuestionRecord = {
    questionId: question.id,
    questionNumber: question.number,
    problemType: question.problemType,
    attempts: prevRec?.attempts ?? 0,
    correctAttempts: prevRec?.correctAttempts ?? 0,
    solved: prevRec?.solved ?? false,
    lastAnswer: prevRec?.lastAnswer ?? "",
    lastCorrect: prevRec?.lastCorrect ?? false,
    lessonWatched: true,
    updatedAt: new Date().toISOString(),
  };

  const nextData: StoredAppData = {
    ...data,
    streak: bumpStreak(data.streak),
    totalStars: data.totalStars + starsAdded,
    exams: {
      ...data.exams,
      [exam.id]: {
        ...examProg,
        practice: {
          ...examProg.practice,
          [question.id]: updatedRec,
        },
      },
    },
  };

  saveProgress(nextData);
  return { nextData, starsAdded };
}

export function recordExamAttempt(
  data: StoredAppData,
  exam: ExamData,
  answers: Record<string, string>,
  durationUsedSec: number
): { nextData: StoredAppData; result: ExamScoreResult; attempt: ExamAttemptRecord } {
  const result = scoreExam(exam, answers);
  const examProg = getExamProgress(data, exam.id);

  const attempt: ExamAttemptRecord = {
    id: `attempt-${Date.now()}`,
    examId: exam.id,
    submittedAt: new Date().toISOString(),
    durationUsedSec,
    totalScore: result.totalScore,
    maxScore: result.maxScore,
    correctCount: result.correctCount,
    blankCount: result.blankCount,
    incorrectCount: result.incorrectCount,
    rankTitleVi: result.rankTitleVi,
    starsEarned: result.starsEarned,
    questions: result.questionResults.map((qr) => ({
      questionId: qr.questionId,
      questionNumber: qr.questionNumber,
      problemType: qr.problemType,
      status: qr.status,
      userAnswer: qr.userAnswer,
      points: qr.points,
    })),
  };

  const prevBest = examProg.bestScore;
  const bestScore =
    prevBest === null ? result.totalScore : Math.max(prevBest, result.totalScore);

  const nextData: StoredAppData = {
    ...data,
    activeExamId: exam.id,
    streak: bumpStreak(data.streak),
    totalStars: data.totalStars + result.starsEarned,
    exams: {
      ...data.exams,
      [exam.id]: {
        ...examProg,
        bestScore,
        examAttempts: [attempt, ...examProg.examAttempts].slice(0, 20),
      },
    },
  };

  saveProgress(nextData);
  return { nextData, result, attempt };
}

export function setActiveExamId(data: StoredAppData, examId: string): StoredAppData {
  const nextData: StoredAppData = {
    ...data,
    activeExamId: examId,
  };
  saveProgress(nextData);
  return nextData;
}

export function setLastQuestionNumber(
  data: StoredAppData,
  examId: string,
  questionNumber: number
): StoredAppData {
  const examProg = getExamProgress(data, examId);
  const nextData: StoredAppData = {
    ...data,
    exams: {
      ...data.exams,
      [examId]: {
        ...examProg,
        lastQuestionNumber: questionNumber,
      },
    },
  };
  saveProgress(nextData);
  return nextData;
}

export function toggleFlashcardKnown(
  data: StoredAppData,
  termId: string
): StoredAppData {
  const exists = data.flashcardKnownIds.includes(termId);
  const flashcardKnownIds = exists
    ? data.flashcardKnownIds.filter((id) => id !== termId)
    : [...data.flashcardKnownIds, termId];

  const nextData: StoredAppData = {
    ...data,
    flashcardKnownIds,
  };
  saveProgress(nextData);
  return nextData;
}

export function updateSettings(
  data: StoredAppData,
  patch: Partial<UserSettings>
): StoredAppData {
  const nextData: StoredAppData = {
    ...data,
    settings: {
      ...data.settings,
      ...patch,
    },
  };
  saveProgress(nextData);
  return nextData;
}

export function resetExamProgress(data: StoredAppData, examId: string): StoredAppData {
  const nextExams = { ...data.exams };
  delete nextExams[examId];
  const nextData: StoredAppData = {
    ...data,
    exams: nextExams,
  };
  saveProgress(nextData);
  return nextData;
}

export function exportProgressJson(data: StoredAppData): string {
  return JSON.stringify(data, null, 2);
}

export function importProgressJson(rawJson: string): StoredAppData | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<StoredAppData>;
    if (!parsed || parsed.version !== 1 || typeof parsed.exams !== "object") {
      return null;
    }
    const base = createDefaultProgress(parsed.activeExamId || "itmc-2019-g3");
    const merged: StoredAppData = {
      ...base,
      ...parsed,
      version: 1,
      streak: {
        ...base.streak,
        ...(parsed.streak ?? {}),
      },
      settings: {
        ...base.settings,
        ...(parsed.settings ?? {}),
      },
      science: normalizeScienceProgress(parsed.science),
    };
    saveProgress(merged);
    return merged;
  } catch {
    return null;
  }
}

export function getAggregatedProblemTypeStats(
  data: StoredAppData,
  exams: ExamData[]
): ProblemTypeAggregateStat[] {
  const guideMap = new Map(PROBLEM_TYPES.map((g) => [g.id, g]));
  const questionTypeMap = new Map<string, ProblemTypeId>();
  for (const exam of exams) {
    for (const q of exam.questions) {
      questionTypeMap.set(`${exam.id}:${q.id}`, q.problemType);
    }
  }

  return PROBLEM_TYPE_IDS.map((typeId) => {
    const guide = guideMap.get(typeId);
    let totalAttempts = 0;
    let totalCorrect = 0;
    let uniqueTotal = 0;
    const solvedKeys = new Set<string>();

    for (const exam of exams) {
      const matchingQuestions = exam.questions.filter(
        (q) => q.problemType === typeId
      );
      uniqueTotal += matchingQuestions.length;
    }

    for (const [examId, examProg] of Object.entries(data.exams)) {
      for (const rec of Object.values(examProg.practice)) {
        const effectiveType =
          questionTypeMap.get(`${examId}:${rec.questionId}`) ?? rec.problemType;
        if (effectiveType !== typeId) continue;
        totalAttempts += rec.attempts;
        totalCorrect += rec.correctAttempts;
        if (rec.solved) {
          solvedKeys.add(`${examId}:${rec.questionId}`);
        }
      }

      for (const attempt of examProg.examAttempts) {
        for (const q of attempt.questions) {
          const effectiveType =
            questionTypeMap.get(`${examId}:${q.questionId}`) ?? q.problemType;
          if (effectiveType !== typeId) continue;
          if (q.status === "blank") continue;
          totalAttempts += 1;
          if (q.status === "correct") {
            totalCorrect += 1;
            solvedKeys.add(`${examId}:${q.questionId}`);
          }
        }
      }
    }

    const accuracyPercent =
      totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

    let status: ProblemTypeAggregateStat["status"] = "not-started";
    if (accuracyPercent !== null) {
      if (accuracyPercent >= 80 && solvedKeys.size >= 2) {
        status = "mastered";
      } else if (accuracyPercent >= 60) {
        status = "good";
      } else {
        status = "needs-practice";
      }
    }

    return {
      problemType: typeId,
      titleVi: guide?.titleVi ?? typeId,
      emoji: guide?.emoji ?? "📘",
      color: guide?.color ?? "blue",
      totalAttempts,
      totalCorrect,
      accuracyPercent,
      uniqueSolved: solvedKeys.size,
      uniqueTotal,
      status,
      badgeEarned: status === "mastered",
    };
  });
}

export function getExamSectionMastery(
  data: StoredAppData,
  exam: ExamData
): SectionMasteryStat[] {
  const solvedIds = getSolvedQuestionIdsForExam(data, exam);

  return exam.sections.map((section) => {
    const questionsInSection = exam.questions.filter(
      (q) => q.section === section.id
    );
    const solvedCount = questionsInSection.filter((q) =>
      solvedIds.has(q.id)
    ).length;
    const totalQuestions = questionsInSection.length;
    const percent =
      totalQuestions > 0 ? Math.round((solvedCount / totalQuestions) * 100) : 0;

    return {
      section,
      totalQuestions,
      solvedCount,
      percent,
      firstQuestionNumber:
        questionsInSection[0]?.number ?? section.questionRange[0],
    };
  });
}

export function getEarnedBadges(
  data: StoredAppData,
  exams: ExamData[]
): EarnedBadge[] {
  const topicStats = getAggregatedProblemTypeStats(data, exams);

  let totalSolvedQuestions = 0;
  let totalExamAttempts = 0;
  let solvedBonusCount = 0;

  for (const exam of exams) {
    const solved = getSolvedQuestionIdsForExam(data, exam);
    totalSolvedQuestions += solved.size;

    const bonusQs = exam.questions.filter((q) => q.section === "bonus");
    for (const bq of bonusQs) {
      if (solved.has(bq.id)) solvedBonusCount += 1;
    }
  }

  for (const prog of Object.values(data.exams)) {
    totalExamAttempts += prog.examAttempts.length;
  }

  const milestoneBadges: EarnedBadge[] = [
    {
      id: "first-step",
      titleVi: "Khởi hành ITMC",
      descriptionVi: "Giải đúng ít nhất 1 câu hỏi đầu tiên.",
      emoji: "🚀",
      earned: totalSolvedQuestions >= 1,
      category: "milestone",
    },
    {
      id: "streak-3",
      titleVi: "Chăm chỉ 3 ngày",
      descriptionVi: "Giữ chuỗi học tập liên tiếp từ 3 ngày trở lên.",
      emoji: "🔥",
      earned: data.streak.longestStreak >= 3,
      category: "milestone",
    },
    {
      id: "mock-finisher",
      titleVi: "Chiến sĩ Phòng thi",
      descriptionVi: "Hoàn thành ít nhất 1 bài Thi thử trọn vẹn.",
      emoji: "⏱️",
      earned: totalExamAttempts >= 1,
      category: "milestone",
    },
    {
      id: "bonus-conqueror",
      titleVi: "Chinh phục Câu Bonus",
      descriptionVi: "Giải đúng câu Siêu thử thách (+20 điểm).",
      emoji: "👑",
      earned: solvedBonusCount >= 1,
      category: "milestone",
    },
  ];

  const topicBadges: EarnedBadge[] = topicStats.map((stat) => ({
    id: `topic-${stat.problemType}`,
    titleVi: `Cao thủ ${stat.titleVi.split("(")[0].trim()}`,
    descriptionVi: `Đạt tỷ lệ đúng ≥ 80% và giải ít nhất 2 câu dạng ${stat.titleVi}.`,
    emoji: stat.emoji,
    earned: stat.badgeEarned,
    category: "topic",
  }));

  return [...milestoneBadges, ...topicBadges];
}

// ==========================================
// Science Revision Progress Helpers
// ==========================================

export function getScienceProgress(data: StoredAppData): ScienceProgress {
  return normalizeScienceProgress(data.science);
}

export function toggleScienceGuideSection(
  data: StoredAppData,
  sectionId: string
): StoredAppData {
  const sci = getScienceProgress(data);
  const exists = sci.guideSectionsRead.includes(sectionId);
  const guideSectionsRead = exists
    ? sci.guideSectionsRead.filter((id) => id !== sectionId)
    : [...sci.guideSectionsRead, sectionId];

  const nextData: StoredAppData = {
    ...data,
    streak: exists ? data.streak : bumpStreak(data.streak),
    science: {
      ...sci,
      guideSectionsRead,
    },
  };
  saveProgress(nextData);
  return nextData;
}

export function recordScienceActivityResult(
  data: StoredAppData,
  activityId: ScienceActivityId,
  correctCount: number,
  totalItems: number,
  rewardStars = 5
): { nextData: StoredAppData; newlyCompleted: boolean; starsAdded: number } {
  const sci = getScienceProgress(data);
  const prev = sci.activities[activityId];
  const isPerfect = totalItems > 0 && correctCount >= totalItems;
  const alreadyAwarded = prev?.starsAwarded ?? false;
  const newlyCompleted = isPerfect && !alreadyAwarded;
  const starsAdded = newlyCompleted ? rewardStars : 0;

  const updated: ScienceActivityRecord = {
    activityId,
    completed: (prev?.completed ?? false) || isPerfect,
    bestCorrect: Math.max(prev?.bestCorrect ?? 0, correctCount),
    totalItems,
    attempts: (prev?.attempts ?? 0) + 1,
    starsAwarded: alreadyAwarded || isPerfect,
    updatedAt: new Date().toISOString(),
  };

  const nextData: StoredAppData = {
    ...data,
    streak: bumpStreak(data.streak),
    totalStars: data.totalStars + starsAdded,
    science: {
      ...sci,
      activities: {
        ...sci.activities,
        [activityId]: updated,
      },
    },
  };
  saveProgress(nextData);
  return { nextData, newlyCompleted, starsAdded };
}

export function recordScienceWordHuntFound(
  data: StoredAppData,
  foundWords: string[],
  totalWords = SCIENCE_TOTAL_WORDS
): { nextData: StoredAppData; newlyCompleted: boolean; starsAdded: number } {
  const sci = getScienceProgress(data);
  const normalized = Array.from(
    new Set(foundWords.map((w) => w.trim().toUpperCase()).filter(Boolean))
  );
  const prev = sci.activities["act-8-word-hunt"];
  const isComplete = normalized.length >= totalWords;
  const alreadyAwarded = prev?.starsAwarded ?? false;
  const newlyCompleted = isComplete && !alreadyAwarded;
  const starsAdded = newlyCompleted ? 10 : 0;

  const updated: ScienceActivityRecord = {
    activityId: "act-8-word-hunt",
    completed: (prev?.completed ?? false) || isComplete,
    bestCorrect: Math.max(prev?.bestCorrect ?? 0, normalized.length),
    totalItems: totalWords,
    attempts: (prev?.attempts ?? 0) + (normalized.length > sci.wordHuntFound.length ? 1 : 0),
    starsAwarded: alreadyAwarded || isComplete,
    updatedAt: new Date().toISOString(),
  };

  const nextData: StoredAppData = {
    ...data,
    streak: bumpStreak(data.streak),
    totalStars: data.totalStars + starsAdded,
    science: {
      ...sci,
      wordHuntFound: normalized,
      activities: {
        ...sci.activities,
        "act-8-word-hunt": updated,
      },
    },
  };
  saveProgress(nextData);
  return { nextData, newlyCompleted, starsAdded };
}

export function resetScienceProgress(data: StoredAppData): StoredAppData {
  const nextData: StoredAppData = {
    ...data,
    science: createEmptyScienceProgress(),
  };
  saveProgress(nextData);
  return nextData;
}

export function getScienceCompletionSummary(data: StoredAppData): {
  completedActivities: number;
  totalActivities: number;
  wordsFound: number;
  totalWords: number;
  guideReadCount: number;
  totalGuideSections: number;
} {
  const sci = getScienceProgress(data);
  const completedActivities = Object.values(sci.activities).filter(
    (rec) => rec && rec.completed
  ).length;
  return {
    completedActivities,
    totalActivities: SCIENCE_TOTAL_ACTIVITIES,
    wordsFound: sci.wordHuntFound.length,
    totalWords: SCIENCE_TOTAL_WORDS,
    guideReadCount: sci.guideSectionsRead.length,
    totalGuideSections: SCIENCE_TOTAL_GUIDE_SECTIONS,
  };
}
