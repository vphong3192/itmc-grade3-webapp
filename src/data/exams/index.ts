import type { ExamData, ExamSourceType } from "../examSchema";

const examModules = import.meta.glob<ExamData>("./*.json", {
  eager: true,
  import: "default",
});

const SOURCE_ORDER: Record<ExamSourceType, number> = {
  official: 0,
  worksheet: 1,
  "ai-generated": 2,
  "topic-drill": 3,
};

export const EXAMS: ExamData[] = Object.values(examModules).sort((a, b) => {
  const sourceDiff = SOURCE_ORDER[a.sourceType] - SOURCE_ORDER[b.sourceType];
  if (sourceDiff !== 0) return sourceDiff;
  if (a.sourceType === "worksheet" && b.sourceType === "worksheet") {
    return a.titleVi.localeCompare(b.titleVi, "vi", { numeric: true });
  }
  if (b.year !== a.year) return b.year - a.year;
  return a.titleVi.localeCompare(b.titleVi, "vi", { numeric: true });
});

export function getExamById(examId: string): ExamData | undefined {
  return EXAMS.find((exam) => exam.id === examId);
}

export function getExamsBySourceType(sourceType: ExamSourceType): ExamData[] {
  return EXAMS.filter((exam) => exam.sourceType === sourceType);
}
