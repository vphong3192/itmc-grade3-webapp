import {
  PROBLEM_TYPE_IDS,
  type ExamData,
  type ExamSectionId,
  type ExamSectionMeta,
  type ProblemTypeId,
  type Question,
  type QuestionKind,
  type ScoringRule,
} from "../data/examSchema";

export const DEFAULT_ITMC_SCORING: Record<ExamSectionId, ScoringRule> = {
  part1: { correct: 4, blank: 1, incorrect: 0 },
  part2: { correct: 6, blank: 1.5, incorrect: 0 },
  part3: { correct: 7, blank: 0, incorrect: 0 },
  bonus: { correct: 20, blank: 0, incorrect: -7 },
};

export type AnswerStatus = "correct" | "incorrect" | "blank";

export interface QuestionScoreResult {
  questionId: string;
  questionNumber: number;
  section: ExamSectionId;
  problemType: ProblemTypeId;
  userAnswer: string;
  normalizedAnswer: string;
  status: AnswerStatus;
  points: number;
  rule: ScoringRule;
}

export interface SectionScoreSummary {
  section: ExamSectionMeta;
  totalQuestions: number;
  correctCount: number;
  blankCount: number;
  incorrectCount: number;
  pointsEarned: number;
  maxPoints: number;
}

export interface ProblemTypeScoreSummary {
  problemType: ProblemTypeId;
  totalQuestions: number;
  correctCount: number;
  blankCount: number;
  incorrectCount: number;
}

export interface ExamScoreResult {
  examId: string;
  totalScore: number;
  maxScore: number;
  correctCount: number;
  blankCount: number;
  incorrectCount: number;
  questionResults: QuestionScoreResult[];
  sectionSummaries: SectionScoreSummary[];
  byProblemType: Record<ProblemTypeId, ProblemTypeScoreSummary>;
  starsEarned: number;
  rankTitleVi: string;
  rankEmoji: string;
}

export function roundScore(value: number): number {
  return Math.round(value * 10) / 10;
}

export function formatScore(value: number): string {
  const rounded = roundScore(value);
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatSignedScore(value: number): string {
  const rounded = roundScore(value);
  if (rounded > 0) return `+${formatScore(rounded)}`;
  return formatScore(rounded);
}

export function getScoringRuleForQuestion(
  exam: ExamData,
  question: Question
): ScoringRule {
  const sectionMeta = exam.sections.find((s) => s.id === question.section);
  return sectionMeta?.scoring ?? DEFAULT_ITMC_SCORING[question.section];
}

export function normalizeAnswer(
  raw: string | undefined | null,
  kind: QuestionKind
): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (kind === "multiple-choice") {
    return trimmed.toUpperCase();
  }
  return trimmed.toLowerCase().replace(/[\s,.$]/g, "");
}

export function isAnswerBlank(raw: string | undefined | null): boolean {
  return !raw || raw.trim().length === 0;
}

export function isAnswerCorrect(
  question: Question,
  rawAnswer: string | undefined | null
): boolean {
  const normalized = normalizeAnswer(rawAnswer, question.kind);
  if (!normalized) return false;

  const accepted = new Set<string>([
    normalizeAnswer(question.correctAnswer, question.kind),
    ...(question.acceptedAnswers ?? []).map((ans) =>
      normalizeAnswer(ans, question.kind)
    ),
  ]);

  return accepted.has(normalized);
}

export function formatAcceptedAnswers(question: Question): string {
  const unique: string[] = [];
  const candidates = [question.correctAnswer, ...(question.acceptedAnswers ?? [])];
  for (const item of candidates) {
    const trimmed = item.trim();
    if (trimmed && !unique.includes(trimmed)) {
      unique.push(trimmed);
    }
  }
  if (unique.length <= 1) {
    return unique[0] ?? question.correctAnswer;
  }
  return `${unique[0]} (hoặc ${unique.slice(1).join(", ")})`;
}

export function scoreQuestion(
  question: Question,
  rawAnswer: string | undefined | null,
  rule?: ScoringRule
): QuestionScoreResult {
  const appliedRule = rule ?? DEFAULT_ITMC_SCORING[question.section];
  const userAnswer = rawAnswer ?? "";
  const normalizedAnswer = normalizeAnswer(userAnswer, question.kind);

  let status: AnswerStatus;
  let points: number;

  if (normalizedAnswer.length === 0) {
    status = "blank";
    points = appliedRule.blank;
  } else if (isAnswerCorrect(question, userAnswer)) {
    status = "correct";
    points = appliedRule.correct;
  } else {
    status = "incorrect";
    points = appliedRule.incorrect;
  }

  return {
    questionId: question.id,
    questionNumber: question.number,
    section: question.section,
    problemType: question.problemType,
    userAnswer,
    normalizedAnswer,
    status,
    points: roundScore(points),
    rule: appliedRule,
  };
}

export function getRankForScore(
  totalScore: number,
  maxScore: number
): { rankTitleVi: string; rankEmoji: string } {
  const ratio = maxScore > 0 ? totalScore / maxScore : 0;
  if (ratio >= 150 / 175) {
    return { rankTitleVi: "Siêu sao ITMC", rankEmoji: "🏆" };
  }
  if (ratio >= 125 / 175) {
    return { rankTitleVi: "Huy chương Vàng", rankEmoji: "🥇" };
  }
  if (ratio >= 100 / 175) {
    return { rankTitleVi: "Huy chương Bạc", rankEmoji: "🥈" };
  }
  if (ratio >= 75 / 175) {
    return { rankTitleVi: "Huy chương Đồng", rankEmoji: "🥉" };
  }
  return { rankTitleVi: "Chiến binh Chăm chỉ", rankEmoji: "🌟" };
}

export function scoreExam(
  exam: ExamData,
  answers: Record<string, string>
): ExamScoreResult {
  const questionResults = exam.questions.map((question) => {
    const rule = getScoringRuleForQuestion(exam, question);
    return scoreQuestion(question, answers[question.id], rule);
  });

  let totalScore = 0;
  let correctCount = 0;
  let blankCount = 0;
  let incorrectCount = 0;

  for (const res of questionResults) {
    totalScore += res.points;
    if (res.status === "correct") correctCount += 1;
    else if (res.status === "blank") blankCount += 1;
    else incorrectCount += 1;
  }

  totalScore = roundScore(totalScore);

  const sectionSummaries: SectionScoreSummary[] = exam.sections.map((section) => {
    const items = questionResults.filter((r) => r.section === section.id);
    const pointsEarned = roundScore(
      items.reduce((sum, item) => sum + item.points, 0)
    );
    return {
      section,
      totalQuestions: items.length,
      correctCount: items.filter((r) => r.status === "correct").length,
      blankCount: items.filter((r) => r.status === "blank").length,
      incorrectCount: items.filter((r) => r.status === "incorrect").length,
      pointsEarned,
      maxPoints: roundScore(items.length * section.scoring.correct),
    };
  });

  const byProblemType = Object.fromEntries(
    PROBLEM_TYPE_IDS.map((typeId) => {
      const items = questionResults.filter((r) => r.problemType === typeId);
      return [
        typeId,
        {
          problemType: typeId,
          totalQuestions: items.length,
          correctCount: items.filter((r) => r.status === "correct").length,
          blankCount: items.filter((r) => r.status === "blank").length,
          incorrectCount: items.filter((r) => r.status === "incorrect").length,
        },
      ];
    })
  ) as Record<ProblemTypeId, ProblemTypeScoreSummary>;

  const { rankTitleVi, rankEmoji } = getRankForScore(totalScore, exam.maxScore);
  const starsEarned = 10 + correctCount;

  return {
    examId: exam.id,
    totalScore,
    maxScore: exam.maxScore,
    correctCount,
    blankCount,
    incorrectCount,
    questionResults,
    sectionSummaries,
    byProblemType,
    starsEarned,
    rankTitleVi,
    rankEmoji,
  };
}
