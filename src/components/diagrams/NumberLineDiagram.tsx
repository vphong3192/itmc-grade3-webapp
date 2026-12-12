import type { NumberLineDiagramSpec } from "../../data/examSchema";

interface NumberLineDiagramProps {
  spec: NumberLineDiagramSpec;
}

export function NumberLineDiagram({ spec }: NumberLineDiagramProps) {
  const { min, max, step, marks = [], jumps = [], captionVi } = spec;
  const width = 560;
  const height = jumps.length > 0 ? 132 : 84;
  const padX = 36;
  const lineY = jumps.length > 0 ? 84 : 42;
  const span = Math.max(1, max - min);

  const toX = (val: number) => padX + ((val - min) / span) * (width - padX * 2);

  const ticks: number[] = [];
  if (step > 0) {
    for (let v = min; v <= max + 1e-9; v += step) {
      ticks.push(Math.round(v * 1000) / 1000);
    }
  }

  return (
    <figure className="flex flex-col items-center gap-2 w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full max-w-xl h-auto"
        role="img"
        aria-label={`Number line from ${min} to ${max}`}
      >
        <defs>
          <marker
            id="nl-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="4"
            orient="auto"
          >
            <path d="M0,0 L8,4 L0,8 Z" fill="#2563eb" />
          </marker>
        </defs>

        {/* Jump arcs */}
        {jumps.map((jump, idx) => {
          const x1 = toX(jump.from);
          const x2 = toX(jump.to);
          const midX = (x1 + x2) / 2;
          const arcHeight = Math.min(48, Math.max(24, Math.abs(x2 - x1) * 0.25));
          const color = jump.color ?? "#2563eb";
          return (
            <g key={idx}>
              <path
                d={`M ${x1} ${lineY - 6} Q ${midX} ${lineY - 6 - arcHeight} ${x2} ${lineY - 6}`}
                fill="none"
                stroke={color}
                strokeWidth="2.2"
                markerEnd="url(#nl-arrow)"
              />
              <text
                x={midX}
                y={lineY - 12 - arcHeight * 0.55}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={color}
              >
                {jump.label}
              </text>
            </g>
          );
        })}

        {/* Main horizontal line */}
        <line
          x1={padX - 10}
          y1={lineY}
          x2={width - padX + 10}
          y2={lineY}
          stroke="#0f172a"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Regular ticks */}
        {ticks.map((v) => {
          const x = toX(v);
          return (
            <g key={v}>
              <line
                x1={x}
                y1={lineY - 5}
                x2={x}
                y2={lineY + 5}
                stroke="#475569"
                strokeWidth="1.8"
              />
              {marks.length === 0 && (
                <text
                  x={x}
                  y={lineY + 22}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#475569"
                >
                  {v}
                </text>
              )}
            </g>
          );
        })}

        {/* Highlighted/labeled marks */}
        {marks.map((m, idx) => {
          const x = toX(m.value);
          return (
            <g key={idx}>
              <circle
                cx={x}
                cy={lineY}
                r={m.highlight ? 6.5 : 4.5}
                fill={m.highlight ? "#f59e0b" : "#0f172a"}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <text
                x={x}
                y={lineY + 24}
                textAnchor="middle"
                fontSize="12"
                fontWeight={m.highlight ? "700" : "600"}
                fill={m.highlight ? "#b45309" : "#0f172a"}
              >
                {m.label ?? m.value}
              </text>
            </g>
          );
        })}
      </svg>
      {captionVi && (
        <figcaption className="text-sm text-slate-600 text-center">
          {captionVi}
        </figcaption>
      )}
    </figure>
  );
}
