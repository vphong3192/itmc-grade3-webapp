import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Eraser,
  Languages,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import type { ExamData, Question, ScoringRule } from "../data/examSchema";
import { GLOSSARY_MAP, type GlossaryTerm } from "../data/glossary";
import { PROBLEM_TYPES } from "../data/problemTypes";
import { formatSignedScore, getScoringRuleForQuestion } from "../utils/scoring";
import { tokenizeWithGlossary, type GlossaryToken } from "../utils/glossaryMatcher";
import { isSpeechSupported, speakEnglish, speakGlossaryTerm } from "../utils/speech";
import { DiagramRenderer, GeoShape } from "./diagrams";

interface QuestionCardProps {
  exam: ExamData;
  question: Question;
  mode: "practice" | "exam";
  selectedAnswer: string;
  onSelectAnswer: (answer: string) => void;
  showTranslation: boolean;
  onToggleTranslation: () => void;
  checkedResult?: "correct" | "incorrect" | null;
  disabled?: boolean;
}

const SECTION_BADGE_STYLE: Record<string, string> = {
  part1: "bg-sky-100 text-sky-800 border-sky-200",
  part2: "bg-indigo-100 text-indigo-800 border-indigo-200",
  part3: "bg-emerald-100 text-emerald-800 border-emerald-200",
  bonus: "bg-rose-100 text-rose-800 border-rose-200",
};

export function QuestionCard({
  exam,
  question,
  mode,
  selectedAnswer,
  onSelectAnswer,
  showTranslation,
  onToggleTranslation,
  checkedResult = null,
  disabled = false,
}: QuestionCardProps) {
  const [activeTerm, setActiveTerm] = useState<GlossaryTerm | null>(null);
  const speechReady = isSpeechSupported();

  // Clear inline glossary popover when switching question
  useEffect(() => {
    setActiveTerm(null);
  }, [question.id]);

  const sectionMeta = useMemo(
    () => exam.sections.find((s) => s.id === question.section),
    [exam.sections, question.section]
  );

  const scoringRule: ScoringRule = useMemo(
    () => getScoringRuleForQuestion(exam, question),
    [exam, question]
  );

  const sharedContext = useMemo(
    () =>
      question.sharedContextId
        ? exam.sharedContexts?.find((c) => c.id === question.sharedContextId)
        : undefined,
    [exam.sharedContexts, question.sharedContextId]
  );

  const problemGuide = useMemo(
    () => PROBLEM_TYPES.find((p) => p.id === question.problemType),
    [question.problemType]
  );

  const promptTokens = useMemo(
    () => tokenizeWithGlossary(question.promptEn, question.glossaryTerms),
    [question.promptEn, question.glossaryTerms]
  );

  const sharedContextTokens = useMemo(
    () =>
      sharedContext
        ? tokenizeWithGlossary(sharedContext.bodyEn, question.glossaryTerms)
        : [],
    [sharedContext, question.glossaryTerms]
  );

  const renderGlossaryTokens = (tokens: GlossaryToken[]) =>
    tokens.map((tok, idx) =>
      tok.term ? (
        <button
          key={`${idx}-${tok.term.id}`}
          type="button"
          onClick={() => setActiveTerm(tok.term ?? null)}
          title={`Bấm để xem nghĩa: ${tok.term.meaningVi}`}
          className={`inline underline decoration-dotted decoration-2 underline-offset-4 rounded px-0.5 transition cursor-pointer ${
            activeTerm?.id === tok.term.id
              ? "bg-amber-200 text-amber-950 decoration-amber-700"
              : "decoration-sky-500 hover:bg-sky-100 text-slate-900"
          }`}
        >
          {tok.text}
        </button>
      ) : (
        <span key={idx}>{tok.text}</span>
      )
    );

  const relatedGlossaryTerms = useMemo(
    () =>
      question.glossaryTerms
        .map((id) => GLOSSARY_MAP[id])
        .filter((t): t is GlossaryTerm => Boolean(t)),
    [question.glossaryTerms]
  );

  const handleOptionClick = (key: string) => {
    if (disabled) return;
    if (mode === "exam" && selectedAnswer === key) {
      // Tactical blank: clicking the active option clears it
      onSelectAnswer("");
      return;
    }
    onSelectAnswer(key);
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
      {/* Top Question Meta Header */}
      <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center justify-center rounded-xl bg-slate-900 text-white font-extrabold text-sm px-3 py-1">
            Câu {question.number}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${
              SECTION_BADGE_STYLE[question.section] ?? "bg-slate-100 text-slate-800"
            }`}
          >
            {sectionMeta?.titleVi ?? question.section}
          </span>
          {problemGuide && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              <span>{problemGuide.emoji}</span>
              <span>{problemGuide.titleVi}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg px-2.5 py-1">
            Đúng {formatSignedScore(scoringRule.correct)}đ • Trống{" "}
            {formatSignedScore(scoringRule.blank)}đ • Sai{" "}
            {formatSignedScore(scoringRule.incorrect)}đ
          </span>

          <button
            type="button"
            onClick={onToggleTranslation}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
              showTranslation
                ? "bg-sky-600 text-white border-sky-600"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
            }`}
          >
            <Languages className="w-4 h-4" />
            {showTranslation ? "Ẩn dịch Việt" : "Dịch tiếng Việt"}
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Bonus Warning Banner in Exam Mode (and informative notice in Practice) */}
        {question.section === "bonus" && (
          <div className="rounded-xl border-2 border-rose-300 bg-rose-50 px-4 py-3 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-sm text-rose-950">
              <span className="font-extrabold">Cảnh báo Câu Bonus (Câu 30): </span>
              <span>
                Làm đúng được <strong>+20 điểm</strong>, nhưng{" "}
                <strong className="text-rose-700">nếu trả lời sai sẽ bị TRỪ 7 điểm</strong>.
                Nếu chưa chắc chắn, con có thể chọn bỏ trống để giữ 0 điểm an toàn!
              </span>
            </div>
          </div>
        )}

        {/* Shared Context (e.g., World Cup 2018 for Q22-Q24) */}
        {sharedContext && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wide text-indigo-700">
              {sharedContext.titleVi}
            </div>
            <p className="text-sm sm:text-base text-slate-900 leading-relaxed whitespace-pre-line font-medium">
              {renderGlossaryTokens(sharedContextTokens)}
            </p>
            {showTranslation && (
              <p className="text-sm text-indigo-950 leading-relaxed whitespace-pre-line pt-2 border-t border-indigo-200/70">
                {sharedContext.bodyVi}
              </p>
            )}
          </div>
        )}

        {/* English Prompt with clickable glossary terms */}
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <p className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed whitespace-pre-line">
              {renderGlossaryTokens(promptTokens)}
            </p>

            {speechReady && (
              <button
                type="button"
                onClick={() => speakEnglish(question.promptEn, 0.85)}
                title="Đọc đề tiếng Anh"
                className="shrink-0 inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-sky-600" />
                Nghe đề
              </button>
            )}
          </div>

          {/* Vietnamese Translation */}
          {showTranslation && (
            <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm sm:text-base text-sky-950 leading-relaxed whitespace-pre-line animate-lesson-fade-up">
              <span className="font-bold text-sky-800 mr-1.5">Tiếng Việt:</span>
              {question.promptVi}
            </div>
          )}

          {/* Quick clickable glossary chips */}
          {relatedGlossaryTerms.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 mr-1">
                <BookOpen className="w-3.5 h-3.5" />
                Từ khóa trong câu:
              </span>
              {relatedGlossaryTerms.map((term) => (
                <button
                  key={term.id}
                  type="button"
                  onClick={() =>
                    setActiveTerm((curr) => (curr?.id === term.id ? null : term))
                  }
                  className={`rounded-lg px-2 py-0.5 text-xs font-semibold border transition cursor-pointer ${
                    activeTerm?.id === term.id
                      ? "bg-amber-100 border-amber-400 text-amber-950"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-sky-50 hover:border-sky-300"
                  }`}
                >
                  {term.termEn}
                </button>
              ))}
            </div>
          )}

          {/* Inline Glossary Popover Card */}
          {activeTerm && (
            <div className="rounded-xl border-2 border-amber-300 bg-amber-50/90 p-4 shadow-sm animate-lesson-fade-up">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {activeTerm.illustrationSvg && (
                    <div
                      className="w-12 h-12 rounded-lg bg-white border border-amber-200 p-1 shrink-0 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                      dangerouslySetInnerHTML={{ __html: activeTerm.illustrationSvg }}
                    />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-base text-slate-900">
                        {activeTerm.termEn}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">
                        {activeTerm.phonetic}
                      </span>
                      {speechReady && (
                        <button
                          type="button"
                          onClick={() => speakGlossaryTerm(activeTerm.termEn)}
                          className="inline-flex items-center gap-1 rounded-md bg-white border border-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          Phát âm
                        </button>
                      )}
                    </div>
                    <div className="text-sm font-bold text-amber-900 mt-0.5">
                      Nghĩa: {activeTerm.meaningVi}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTerm(null)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-amber-200/60 cursor-pointer"
                  aria-label="Đóng giải nghĩa từ"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 mt-2">
                {activeTerm.explanationVi}
              </p>
            </div>
          )}
        </div>

        {/* Diagram if any */}
        {question.diagram && (
          <div className="rounded-xl bg-slate-50/80 border border-slate-200 p-4">
            <DiagramRenderer spec={question.diagram} />
          </div>
        )}

        {/* Answer Input Area */}
        {question.kind === "multiple-choice" && question.options ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {question.options.map((opt) => {
                const isSelected = selectedAnswer === opt.key;
                const isCorrectHighlight =
                  checkedResult === "correct" && isSelected;
                const isIncorrectHighlight =
                  checkedResult === "incorrect" && isSelected;

                let cardStyle =
                  "bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50/50 text-slate-900";
                let keyBadgeStyle = "bg-slate-100 text-slate-700";

                if (isCorrectHighlight) {
                  cardStyle = "bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950";
                  keyBadgeStyle = "bg-emerald-600 text-white";
                } else if (isIncorrectHighlight) {
                  cardStyle = "bg-rose-50 border-rose-400 ring-2 ring-rose-200 text-rose-950";
                  keyBadgeStyle = "bg-rose-600 text-white";
                } else if (isSelected) {
                  cardStyle = "bg-sky-50 border-sky-600 ring-2 ring-sky-200 text-sky-950";
                  keyBadgeStyle = "bg-sky-600 text-white";
                }

                return (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleOptionClick(opt.key)}
                    className={`rounded-2xl border-2 p-3.5 text-left flex items-center gap-3.5 transition cursor-pointer disabled:cursor-default ${cardStyle}`}
                  >
                    <span
                      className={`w-9 h-9 rounded-xl font-extrabold text-sm flex items-center justify-center shrink-0 transition ${keyBadgeStyle}`}
                    >
                      {opt.key}
                    </span>

                    <div className="flex-1 min-w-0 flex flex-wrap items-center gap-2.5">
                      {opt.shape && (
                        <GeoShape shape={opt.shape} size={42} className="shrink-0" />
                      )}

                      {opt.numberBoxes && opt.numberBoxes.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {opt.numberBoxes.map((num, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center justify-center min-w-9 h-9 px-2 rounded-lg bg-white border border-slate-300 font-bold text-base text-slate-900 shadow-2xs"
                            >
                              {num}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-0.5">
                          <div className="font-semibold text-base leading-snug">
                            {opt.textEn}
                          </div>
                          {showTranslation && opt.textVi && (
                            <div className="text-xs text-sky-800 font-medium">
                              ({opt.textVi})
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {isCorrectHighlight && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    )}
                    {isIncorrectHighlight && (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {mode === "exam" && selectedAnswer && !disabled && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onSelectAnswer("")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  Bỏ trống chiến thuật ({formatSignedScore(scoringRule.blank)}đ)
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            <label
              htmlFor={`answer-input-${question.id}`}
              className="block text-sm font-bold text-slate-700"
            >
              {question.inputType === "text"
                ? "Nhập đáp án của con:"
                : "Nhập đáp án số nguyên của con:"}
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                id={`answer-input-${question.id}`}
                type="text"
                inputMode={question.inputType === "text" ? "text" : "numeric"}
                disabled={disabled}
                value={selectedAnswer}
                onChange={(e) => onSelectAnswer(e.target.value)}
                placeholder={
                  question.answerPlaceholder ??
                  (question.inputType === "text"
                    ? "Nhập câu trả lời..."
                    : "Ví dụ: 368")
                }
                className={`w-full sm:w-64 rounded-2xl border-2 px-4 py-3 text-xl font-extrabold tracking-wide outline-none transition ${
                  checkedResult === "correct"
                    ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                    : checkedResult === "incorrect"
                    ? "bg-rose-50 border-rose-400 text-rose-900"
                    : "bg-white border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 text-slate-900"
                }`}
              />
              {question.answerUnitVi && (
                <span className="text-sm font-semibold text-slate-600">
                  ({question.answerUnitVi})
                </span>
              )}
              {mode === "exam" && selectedAnswer && !disabled && (
                <button
                  type="button"
                  onClick={() => onSelectAnswer("")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  Xóa để bỏ trống ({formatSignedScore(scoringRule.blank)}đ)
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
