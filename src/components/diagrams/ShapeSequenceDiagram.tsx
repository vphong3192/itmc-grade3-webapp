import type { ShapeSequenceDiagramSpec } from "../../data/examSchema";
import { GeoShape } from "./GeoShape";

interface ShapeSequenceDiagramProps {
  spec: ShapeSequenceDiagramSpec;
}

export function ShapeSequenceDiagram({ spec }: ShapeSequenceDiagramProps) {
  const { items, ellipsis = true, highlightIndices = [], groupSize, captionVi } = spec;

  return (
    <figure className="flex flex-col items-center gap-2 w-full">
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        {items.map((shape, idx) => {
          const isHighlighted = highlightIndices.includes(idx);
          const isGroupBoundary =
            typeof groupSize === "number" &&
            groupSize > 0 &&
            idx > 0 &&
            idx % groupSize === 0;

          return (
            <div key={idx} className="flex items-center gap-2">
              {isGroupBoundary && (
                <div
                  className="h-10 w-0.5 bg-indigo-300 mx-0.5"
                  aria-hidden="true"
                />
              )}
              <div
                className={`flex flex-col items-center rounded-lg p-1 ${
                  isHighlighted
                    ? "bg-amber-100 ring-2 ring-amber-400"
                    : "bg-transparent"
                }`}
              >
                <GeoShape
                  shape={shape}
                  size={44}
                  stroke={isHighlighted ? "#b45309" : "#0f172a"}
                  fill={isHighlighted ? "#fef3c7" : "#ffffff"}
                />
                {isHighlighted && (
                  <span className="text-[11px] font-bold text-amber-800">
                    #{idx + 1}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {ellipsis && (
          <span className="text-2xl font-bold tracking-widest text-slate-700 pl-1">
            …
          </span>
        )}
      </div>
      {captionVi && (
        <figcaption className="text-sm text-slate-600 text-center">
          {captionVi}
        </figcaption>
      )}
    </figure>
  );
}
