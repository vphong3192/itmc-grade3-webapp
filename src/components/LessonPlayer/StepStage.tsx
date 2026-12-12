import { Award, CheckCircle2, Info, Lightbulb, TriangleAlert } from "lucide-react";
import type { LessonStep } from "../../data/examSchema";
import { DiagramRenderer } from "../diagrams";

interface StepStageProps {
  step: LessonStep;
  stepIndex: number;
  stepProgress: number; // 0..1
}

const TONE_STYLES = {
  info: {
    container: "bg-sky-50/90 border-sky-200",
    headerText: "text-sky-900",
    badge: "bg-sky-100 text-sky-800 border-sky-200",
    accentBorder: "border-sky-400 bg-white",
    iconColor: "text-sky-600",
  },
  tip: {
    container: "bg-amber-50/90 border-amber-200",
    headerText: "text-amber-900",
    badge: "bg-amber-100 text-amber-800 border-amber-200",
    accentBorder: "border-amber-400 bg-white",
    iconColor: "text-amber-600",
  },
  warning: {
    container: "bg-rose-50/90 border-rose-200",
    headerText: "text-rose-900",
    badge: "bg-rose-100 text-rose-800 border-rose-200",
    accentBorder: "border-rose-400 bg-white",
    iconColor: "text-rose-600",
  },
  success: {
    container: "bg-emerald-50/90 border-emerald-200",
    headerText: "text-emerald-900",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    accentBorder: "border-emerald-500 bg-white",
    iconColor: "text-emerald-600",
  },
} as const;

export function StepStage({ step, stepIndex, stepProgress }: StepStageProps) {
  const { visual } = step;
  const tone = visual.tone ?? (visual.kind === "answer-reveal" ? "success" : "info");
  const styles = TONE_STYLES[tone];

  const lines = visual.lines ?? [];
  const totalLines = lines.length;
  // Reveal lines progressively during the first 80% of step duration
  const visibleCount =
    totalLines === 0
      ? 0
      : Math.min(
          totalLines,
          Math.max(1, Math.ceil(Math.min(1, stepProgress / 0.8 + 0.15) * totalLines))
        );
  const activeLineIdx =
    totalLines > 0
      ? Math.min(totalLines - 1, Math.floor(Math.min(0.999, stepProgress) * totalLines))
      : -1;

  const renderToneIcon = () => {
    switch (tone) {
      case "tip":
        return <Lightbulb className={`w-5 h-5 shrink-0 ${styles.iconColor}`} />;
      case "warning":
        return <TriangleAlert className={`w-5 h-5 shrink-0 ${styles.iconColor}`} />;
      case "success":
        return <CheckCircle2 className={`w-5 h-5 shrink-0 ${styles.iconColor}`} />;
      case "info":
      default:
        return <Info className={`w-5 h-5 shrink-0 ${styles.iconColor}`} />;
    }
  };

  return (
    <div
      key={step.id}
      className={`rounded-2xl border-2 p-5 transition-colors animate-lesson-fade-up ${styles.container}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          {renderToneIcon()}
          <h4 className={`text-base sm:text-lg font-bold ${styles.headerText}`}>
            {visual.title || step.titleVi}
          </h4>
        </div>
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${styles.badge}`}
        >
          Bước {stepIndex + 1}
        </span>
      </div>

      {visual.kind === "diagram" && visual.diagram && (
        <div className="my-3 rounded-xl bg-white border border-slate-200 p-4 shadow-xs animate-lesson-pop-in">
          <DiagramRenderer spec={visual.diagram} />
        </div>
      )}

      {lines.length > 0 && (
        <div className="space-y-2.5 my-3">
          {lines.map((line, idx) => {
            const isVisible = idx < visibleCount;
            const isCurrent = idx === activeLineIdx;
            const baseCard =
              visual.kind === "equation"
                ? "font-mono text-sm sm:text-base tracking-tight"
                : "text-sm sm:text-base";

            return (
              <div
                key={`${step.id}-line-${idx}`}
                className={`rounded-xl border px-4 py-2.5 transition-all duration-300 ${baseCard} ${
                  isVisible
                    ? isCurrent
                      ? `${styles.accentBorder} border-l-4 shadow-sm font-semibold text-slate-900 scale-[1.01]`
                      : "bg-white/85 border-slate-200 text-slate-700"
                    : "opacity-20 bg-white/40 border-slate-200/60 text-slate-400"
                }`}
              >
                {line}
              </div>
            );
          })}
        </div>
      )}

      {visual.highlight && (
        <div
          className={`mt-3 rounded-xl px-4 py-3 font-bold text-sm sm:text-base border animate-lesson-pop-in ${
            visual.kind === "answer-reveal"
              ? "bg-emerald-600 text-white border-emerald-700 shadow-sm flex items-center justify-between gap-3"
              : "bg-white text-slate-900 border-slate-300 shadow-xs"
          }`}
        >
          <span>{visual.highlight}</span>
          {visual.kind === "answer-reveal" && <Award className="w-6 h-6 shrink-0 text-amber-300" />}
        </div>
      )}

      {visual.badge && (
        <div className="mt-3 flex justify-center animate-lesson-pop-in">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 border-2 border-amber-400 px-5 py-1.5 text-base font-extrabold text-amber-900 shadow-xs">
            <span>🎯</span>
            <span>{visual.badge}</span>
          </span>
        </div>
      )}
    </div>
  );
}
