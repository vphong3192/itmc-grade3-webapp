import type { GridDiagramSpec } from "../../data/examSchema";

interface GridDiagramProps {
  spec: GridDiagramSpec;
}

export function GridDiagram({ spec }: GridDiagramProps) {
  const { variant, rows, cols, cells = [], dotMask, showRemovedPiece, rowExamples, captionVi } = spec;

  if (variant === "dots") {
    const mask =
      dotMask ??
      Array.from({ length: rows }, () => Array.from({ length: cols }, () => 1));
    const spacing = 22;
    const pad = 16;
    const w = pad * 2 + (cols - 1) * spacing;
    const h = pad * 2 + (rows - 1) * spacing;

    return (
      <figure className="flex flex-col items-center gap-3">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-60 sm:w-64 h-auto" role="img" aria-label="Dot grid">
          {mask.map((rowArr, r) =>
            rowArr.map((val, c) =>
              val === 1 ? (
                <circle
                  key={`${r}-${c}`}
                  cx={pad + c * spacing}
                  cy={pad + r * spacing}
                  r={4.2}
                  fill="#0f172a"
                />
              ) : null
            )
          )}
        </svg>

        {/* Three isometric boxes illustration matching Q20 */}
        <svg viewBox="0 0 210 56" className="w-52 h-auto" aria-hidden="true">
          {[14, 82, 150].map((x) => (
            <g key={x} transform={`translate(${x}, 6)`}>
              <polygon points="0,12 12,0 44,0 32,12" fill="#f8fafc" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
              <rect x="0" y="12" width="32" height="32" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
              <polygon points="32,12 44,0 44,32 32,44" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
            </g>
          ))}
        </svg>

        {captionVi && (
          <figcaption className="text-sm text-slate-600 text-center">
            {captionVi}
          </figcaption>
        )}
      </figure>
    );
  }

  if (variant === "marble-row") {
    const examples = rowExamples ?? [
      {
        title: "Sample",
        cells: Array.from({ length: cols }, (_, i) => {
          const found = cells.find((cell) => cell.c === i);
          return found?.label ?? "";
        }),
      },
    ];

    return (
      <figure className="flex flex-col items-center gap-3 w-full">
        <div className="flex flex-col gap-3 w-full max-w-xl">
          {examples.map((ex, exIdx) => (
            <div
              key={exIdx}
              className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 rounded-lg border border-slate-200 bg-white px-3 py-2.5"
            >
              <span className="text-xs sm:text-sm font-semibold text-slate-700 min-w-[175px]">
                {ex.title}
              </span>
              <div className="flex flex-col">
                <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-0.5 px-0.5">
                  <span>start ↓</span>
                  <span>↓ end</span>
                </div>
                <div className="flex border-2 border-slate-800">
                  {ex.cells.map((val, cIdx) => (
                    <div
                      key={cIdx}
                      className={`w-6 h-6 sm:w-7 sm:h-7 border-r last:border-r-0 border-slate-700 flex items-center justify-center text-xs font-bold ${
                        val === "A"
                          ? "bg-sky-100 text-sky-900"
                          : val === "B"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-white text-slate-400"
                      }`}
                    >
                      {val}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        {captionVi && (
          <figcaption className="text-sm text-slate-600 text-center">
            {captionVi}
          </figcaption>
        )}
      </figure>
    );
  }

  // Default: "squares"
  const cellSize = 34;
  const offsetX = showRemovedPiece ? 78 : 12;
  const offsetY = 12;
  const width = offsetX + cols * cellSize + 12;
  const height = offsetY + rows * cellSize + 12;

  const cellMap = new Map(cells.map((c) => [`${c.r},${c.c}`, c]));

  return (
    <figure className="flex flex-col items-center gap-2">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-60 sm:w-64 h-auto"
        role="img"
        aria-label={`${rows} by ${cols} square grid`}
      >
        {showRemovedPiece && (
          <g>
            <rect
              x={10}
              y={offsetY + (rows - 1) * cellSize}
              width={cellSize - 2}
              height={cellSize - 2}
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <line
              x1={66}
              y1={offsetY + (rows - 1) * cellSize + cellSize / 2}
              x2={48}
              y2={offsetY + (rows - 1) * cellSize + cellSize / 2}
              stroke="#0f172a"
              strokeWidth="2.2"
            />
            <polygon
              points={`48,${offsetY + (rows - 1) * cellSize + cellSize / 2} 55,${
                offsetY + (rows - 1) * cellSize + cellSize / 2 - 4
              } 55,${offsetY + (rows - 1) * cellSize + cellSize / 2 + 4}`}
              fill="#0f172a"
            />
          </g>
        )}

        {Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => {
            const cell = cellMap.get(`${r},${c}`);
            const state = cell?.state ?? "filled";
            const fill =
              cell?.color ??
              (state === "removed"
                ? "#fee2e2"
                : state === "highlight"
                  ? "#fef08a"
                  : state === "empty"
                    ? "#f8fafc"
                    : "#ffffff");
            const strokeDasharray = state === "removed" ? "4 3" : undefined;
            const x = offsetX + c * cellSize;
            const y = offsetY + r * cellSize;

            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={x}
                  y={y}
                  width={cellSize}
                  height={cellSize}
                  fill={fill}
                  stroke={state === "removed" ? "#dc2626" : "#0f172a"}
                  strokeWidth="2"
                  strokeDasharray={strokeDasharray}
                />
                {cell?.label && (
                  <text
                    x={x + cellSize / 2}
                    y={y + cellSize / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="13"
                    fontWeight="700"
                    fill="#0f172a"
                  >
                    {cell.label}
                  </text>
                )}
              </g>
            );
          })
        )}
      </svg>
      {captionVi && (
        <figcaption className="text-sm text-slate-600 text-center">
          {captionVi}
        </figcaption>
      )}
    </figure>
  );
}
