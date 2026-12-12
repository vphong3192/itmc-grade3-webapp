import type { PictureChartDiagramSpec } from "../../data/examSchema";

interface PictureChartDiagramProps {
  spec: PictureChartDiagramSpec;
}

function ChartIcon({
  icon,
  size = 38,
}: {
  icon: PictureChartDiagramSpec["icon"];
  size?: number;
}) {
  switch (icon) {
    case "cow":
      return (
        <svg width={size} height={size} viewBox="0 0 64 52" aria-hidden="true">
          {/* Ears & horns */}
          <ellipse cx="14" cy="18" rx="7" ry="4" fill="#1e293b" />
          <ellipse cx="50" cy="18" rx="7" ry="4" fill="#1e293b" />
          <path d="M20 12 Q16 4 22 6" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
          <path d="M44 12 Q48 4 42 6" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
          {/* Head */}
          <ellipse cx="32" cy="24" rx="18" ry="15" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
          {/* Spots */}
          <path d="M22 12 C27 12 29 18 25 22 C20 22 17 17 22 12 Z" fill="#1e293b" />
          <circle cx="42" cy="18" r="4" fill="#1e293b" />
          {/* Eyes */}
          <circle cx="25" cy="24" r="2.2" fill="#0f172a" />
          <circle cx="39" cy="24" r="2.2" fill="#0f172a" />
          {/* Pink snout */}
          <ellipse cx="32" cy="36" rx="14" ry="9" fill="#fbcfe8" stroke="#1e293b" strokeWidth="2" />
          <circle cx="27" cy="35" r="1.8" fill="#831843" />
          <circle cx="37" cy="35" r="1.8" fill="#831843" />
        </svg>
      );
    case "apple":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 10 C24 5 28 3 31 4" stroke="#78350f" strokeWidth="2.5" fill="none" />
          <ellipse cx="29" cy="8" rx="5" ry="2.5" fill="#22c55e" />
          <path d="M24 14 C16 10 10 17 11 27 C12 37 19 42 24 40 C29 42 36 37 37 27 C38 17 32 10 24 14 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
        </svg>
      );
    case "star":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <polygon
            points="24,4 30,17 44,19 34,29 36,43 24,36 12,43 14,29 4,19 18,17"
            fill="#facc15"
            stroke="#ca8a04"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "book":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="8" y="8" width="15" height="30" rx="2" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2" />
          <rect x="25" y="8" width="15" height="30" rx="2" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="2" />
        </svg>
      );
    case "marble":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="16" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
          <circle cx="19" cy="18" r="4" fill="#e0f2fe" />
        </svg>
      );
    case "candy":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <polygon points="6,18 14,24 6,30" fill="#f472b6" stroke="#9d174d" strokeWidth="1.5" />
          <polygon points="42,18 34,24 42,30" fill="#f472b6" stroke="#9d174d" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="10" fill="#ec4899" stroke="#9d174d" strokeWidth="2" />
        </svg>
      );
  }
}

export function PictureChartDiagram({ spec }: PictureChartDiagramProps) {
  const { headers, icon, iconValue, unitLabelEn, unitLabelVi, rows, captionVi } = spec;

  return (
    <figure className="flex flex-col items-center gap-3 w-full">
      <table className="border-collapse border-2 border-slate-800 bg-white text-sm sm:text-base shadow-sm">
        <thead>
          <tr className="bg-slate-100 text-slate-900">
            <th className="border border-slate-700 px-5 py-2.5 font-bold text-center">
              {headers[0]}
            </th>
            <th className="border border-slate-700 px-6 py-2.5 font-bold text-center">
              {headers[1]}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="bg-white">
              <td className="border border-slate-700 px-5 py-3 font-semibold text-center text-slate-800">
                {row.label}
              </td>
              <td className="border border-slate-700 px-5 py-3">
                <div className="flex flex-wrap items-center gap-2 justify-start min-w-[160px]">
                  {Array.from({ length: row.count }, (_, idx) => (
                    <ChartIcon key={idx} icon={icon} size={40} />
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-800">
        <span className="font-medium">Quy ước:</span>
        <ChartIcon icon={icon} size={28} />
        <span>
          = <strong>{iconValue}</strong> {unitLabelEn} ({unitLabelVi})
        </span>
      </div>

      {captionVi && (
        <figcaption className="text-sm text-slate-600 text-center">
          {captionVi}
        </figcaption>
      )}
    </figure>
  );
}
