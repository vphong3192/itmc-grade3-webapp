import type { ClockDiagramSpec } from "../../data/examSchema";

interface ClockDiagramProps {
  spec: ClockDiagramSpec;
}

export function ClockDiagram({ spec }: ClockDiagramProps) {
  const {
    hour,
    minute,
    showNumbers = false,
    showTickMarks = true,
    captionVi,
  } = spec;

  const cx = 110;
  const cy = 110;
  const r = 92;

  const minuteAngleDeg = minute * 6;
  const hourAngleDeg = ((hour % 12) + minute / 60) * 30;

  const polar = (angleDeg: number, radius: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  const hourEnd = polar(hourAngleDeg, 50);
  const minuteEnd = polar(minuteAngleDeg, 74);

  return (
    <figure className="flex flex-col items-center gap-2">
      <svg
        viewBox="0 0 220 220"
        className="w-48 h-48 sm:w-52 sm:h-52"
        role="img"
        aria-label={`Analog clock showing ${hour}:${String(minute).padStart(2, "0")}`}
      >
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="#ffffff"
          stroke="#cbd5e1"
          strokeWidth="2.5"
        />

        {showTickMarks &&
          Array.from({ length: 12 }, (_, idx) => {
            const angle = idx * 30;
            const outer = polar(angle, r - 6);
            const inner = polar(angle, r - 18);
            return (
              <line
                key={idx}
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                stroke="#0f172a"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            );
          })}

        {showNumbers &&
          Array.from({ length: 12 }, (_, idx) => {
            const num = idx === 0 ? 12 : idx;
            const pos = polar(idx * 30, r - 30);
            return (
              <text
                key={num}
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="13"
                fontWeight="700"
                fill="#334155"
              >
                {num}
              </text>
            );
          })}

        {/* Hour hand (shorter, thicker) */}
        <line
          x1={cx}
          y1={cy}
          x2={hourEnd.x}
          y2={hourEnd.y}
          stroke="#0f172a"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Minute hand (longer, slightly thinner) */}
        <line
          x1={cx}
          y1={cy}
          x2={minuteEnd.x}
          y2={minuteEnd.y}
          stroke="#1e293b"
          strokeWidth="2.75"
          strokeLinecap="round"
        />

        <circle cx={cx} cy={cy} r="5.5" fill="#0f172a" />
      </svg>
      {captionVi && (
        <figcaption className="text-sm text-slate-600 text-center">
          {captionVi}
        </figcaption>
      )}
    </figure>
  );
}
