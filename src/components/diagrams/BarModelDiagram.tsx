import type { BarModelDiagramSpec } from "../../data/examSchema";

interface BarModelDiagramProps {
  spec: BarModelDiagramSpec;
}

const DEFAULT_COLORS = ["#60a5fa", "#34d399", "#fbbf24", "#f87171", "#a78bfa"];

export function BarModelDiagram({ spec }: BarModelDiagramProps) {
  const { totalLabel, bars, orientation = "horizontal", captionVi } = spec;
  const totalValue = Math.max(
    1,
    bars.reduce((acc, b) => acc + Math.max(0, b.value), 0)
  );
  const maxBar = Math.max(1, ...bars.map((b) => Math.max(0, b.value)));

  return (
    <figure className="flex flex-col items-center gap-2.5 w-full max-w-lg mx-auto">
      {totalLabel && (
        <div className="w-full flex flex-col items-center">
          <span className="text-xs sm:text-sm font-bold text-slate-800 bg-slate-100 px-3 py-1 rounded-full border border-slate-300">
            Tổng: {totalLabel}
          </span>
        </div>
      )}

      {orientation === "stacked" ? (
        <div className="w-full flex rounded-lg overflow-hidden border-2 border-slate-800 min-h-[48px]">
          {bars.map((bar, idx) => {
            const pct = (Math.max(0, bar.value) / totalValue) * 100;
            const bg = bar.unknown
              ? "#fef3c7"
              : (bar.color ?? DEFAULT_COLORS[idx % DEFAULT_COLORS.length]);
            return (
              <div
                key={idx}
                style={{ width: `${Math.max(pct, 12)}%`, backgroundColor: bg }}
                className="flex flex-col items-center justify-center px-2 py-2 border-r last:border-r-0 border-slate-800 text-center"
              >
                <span className="text-[11px] font-semibold text-slate-800 leading-tight">
                  {bar.label}
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-950">
                  {bar.unknown ? "?" : (bar.displayValue ?? bar.value)}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="w-full flex flex-col gap-2">
          {bars.map((bar, idx) => {
            const pct = (Math.max(0, bar.value) / maxBar) * 100;
            const bg = bar.unknown
              ? "#fef3c7"
              : (bar.color ?? DEFAULT_COLORS[idx % DEFAULT_COLORS.length]);
            return (
              <div key={idx} className="flex items-center gap-3 w-full">
                <span className="w-24 sm:w-28 text-xs sm:text-sm font-semibold text-slate-700 text-right shrink-0">
                  {bar.label}
                </span>
                <div className="flex-1 bg-slate-100 rounded-md h-8 overflow-hidden border border-slate-300">
                  <div
                    style={{ width: `${Math.max(pct, 14)}%`, backgroundColor: bg }}
                    className="h-full flex items-center px-2.5 border-r border-slate-700 font-bold text-xs sm:text-sm text-slate-900"
                  >
                    {bar.unknown ? "?" : (bar.displayValue ?? bar.value)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {captionVi && (
        <figcaption className="text-sm text-slate-600 text-center">
          {captionVi}
        </figcaption>
      )}
    </figure>
  );
}
