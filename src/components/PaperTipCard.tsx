import { PenTool } from "lucide-react";

interface PaperTipCardProps {
  tipVi: string;
  compact?: boolean;
}

export function PaperTipCard({ tipVi, compact = false }: PaperTipCardProps) {
  return (
    <div
      className={`rounded-2xl border border-amber-200 bg-amber-50/90 flex items-start gap-3 ${
        compact ? "px-3.5 py-2.5" : "px-4 py-3.5"
      }`}
    >
      <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
        <PenTool className="w-4 h-4" />
      </div>
      <div className="text-sm text-amber-950 leading-relaxed">
        <span className="font-bold text-amber-900">
          Nháp bằng giấy bút nhé!{" "}
        </span>
        <span>{tipVi}</span>
      </div>
    </div>
  );
}
