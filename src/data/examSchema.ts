export const EXAM_SOURCE_TYPES = ["official", "worksheet", "ai-generated", "topic-drill"] as const;
export type ExamSourceType = (typeof EXAM_SOURCE_TYPES)[number];

export const EXAM_DIFFICULTIES = ["easy", "standard", "challenge"] as const;
export type ExamDifficulty = (typeof EXAM_DIFFICULTIES)[number];

export const EXAM_SECTION_IDS = ["part1", "part2", "part3", "bonus"] as const;
export type ExamSectionId = (typeof EXAM_SECTION_IDS)[number];

export const QUESTION_KINDS = ["multiple-choice", "short-answer"] as const;
export type QuestionKind = (typeof QUESTION_KINDS)[number];

export const PROBLEM_TYPE_IDS = [
  "fast-calc",
  "number-sense",
  "cryptarithm",
  "word-problems",
  "geometry",
  "time-calendar",
  "measurement",
  "patterns",
  "charts-probability",
  "combinatorics-logic",
] as const;
export type ProblemTypeId = (typeof PROBLEM_TYPE_IDS)[number];

export const OPTION_KEYS = ["A", "B", "C", "D", "E"] as const;
export type OptionKey = (typeof OPTION_KEYS)[number];

export const GEO_SHAPE_NAMES = [
  "square",
  "rectangle",
  "trapezoid",
  "parallelogram",
  "rhombus",
  "triangle",
  "circle",
  "pentagon",
  "hexagon",
] as const;
export type GeoShapeName = (typeof GEO_SHAPE_NAMES)[number];

export interface ScoringRule {
  correct: number;
  blank: number;
  incorrect: number;
}

export interface ExamSectionMeta {
  id: ExamSectionId;
  titleEn: string;
  titleVi: string;
  questionRange: [number, number];
  scoring: ScoringRule;
  instructionsEn: string;
  instructionsVi: string;
}

export interface ClockDiagramSpec {
  type: "clock";
  hour: number;
  minute: number;
  showNumbers?: boolean;
  showTickMarks?: boolean;
  captionVi?: string;
}

export interface TableDiagramSpec {
  type: "table";
  headers: string[];
  groupHeaders?: { label: string; colSpan: number }[];
  rows: (string | number)[][];
  footerRow?: (string | number)[];
  highlightCells?: [number, number][];
  highlightRows?: number[];
  captionVi?: string;
}

export interface PictureChartDiagramSpec {
  type: "picture-chart";
  headers: [string, string];
  icon: "cow" | "apple" | "star" | "book" | "marble" | "candy";
  iconValue: number;
  unitLabelEn: string;
  unitLabelVi: string;
  rows: { label: string; count: number }[];
  captionVi?: string;
}

export interface GridCellSpec {
  r: number;
  c: number;
  state: "filled" | "removed" | "highlight" | "empty" | "label";
  label?: string;
  color?: string;
}

export interface GridDiagramSpec {
  type: "grid";
  variant: "squares" | "dots" | "marble-row";
  rows: number;
  cols: number;
  cells?: GridCellSpec[];
  dotMask?: number[][];
  showRemovedPiece?: boolean;
  rowExamples?: { title: string; cells: string[] }[];
  captionVi?: string;
}

export interface ShapeSequenceDiagramSpec {
  type: "shape-sequence";
  items: GeoShapeName[];
  ellipsis?: boolean;
  highlightIndices?: number[];
  groupSize?: number;
  captionVi?: string;
}

export interface NumberLineDiagramSpec {
  type: "number-line";
  min: number;
  max: number;
  step: number;
  marks?: { value: number; label?: string; highlight?: boolean }[];
  jumps?: { from: number; to: number; label: string; color?: string }[];
  captionVi?: string;
}

export interface BarModelDiagramSpec {
  type: "bar-model";
  totalLabel?: string;
  bars: {
    label: string;
    value: number;
    displayValue?: string;
    color?: string;
    unknown?: boolean;
  }[];
  orientation?: "horizontal" | "stacked";
  captionVi?: string;
}

export interface SvgDiagramSpec {
  type: "svg";
  src: string;
  altEn: string;
  altVi: string;
  width?: number;
  height?: number;
  captionVi?: string;
}

export type DiagramSpec =
  | ClockDiagramSpec
  | TableDiagramSpec
  | PictureChartDiagramSpec
  | GridDiagramSpec
  | ShapeSequenceDiagramSpec
  | NumberLineDiagramSpec
  | BarModelDiagramSpec
  | SvgDiagramSpec;

export interface LessonStepVisual {
  kind: "highlight-text" | "equation" | "diagram" | "callout" | "answer-reveal";
  title?: string;
  lines?: string[];
  highlight?: string;
  diagram?: DiagramSpec;
  badge?: string;
  tone?: "info" | "tip" | "warning" | "success";
}

export interface LessonStep {
  id: string;
  titleVi: string;
  narrationVi: string;
  subtitleVi?: string;
  durationSec: number;
  visual: LessonStepVisual;
}

export interface QuestionOption {
  key: OptionKey;
  textEn: string;
  textVi?: string;
  shape?: GeoShapeName;
  numberBoxes?: number[];
}

export interface SharedContext {
  id: string;
  titleEn: string;
  titleVi: string;
  bodyEn: string;
  bodyVi: string;
  questionNumbers: number[];
}

export interface Question {
  id: string;
  number: number;
  section: ExamSectionId;
  kind: QuestionKind;
  problemType: ProblemTypeId;
  sharedContextId?: string;
  promptEn: string;
  promptVi: string;
  hintVi: string;
  paperTipVi: string;
  options?: QuestionOption[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  inputType?: "integer" | "text";
  answerPlaceholder?: string;
  answerUnitVi?: string;
  diagram?: DiagramSpec;
  glossaryTerms: string[];
  lessonSteps: LessonStep[];
}

export interface ExamData {
  id: string;
  titleEn: string;
  titleVi: string;
  subtitleEn?: string;
  subtitleVi?: string;
  grade: number;
  year: number;
  sourceType: ExamSourceType;
  difficulty: ExamDifficulty;
  verified: boolean;
  durationMinutes: number;
  maxScore: number;
  sections: ExamSectionMeta[];
  sharedContexts?: SharedContext[];
  questions: Question[];
}
