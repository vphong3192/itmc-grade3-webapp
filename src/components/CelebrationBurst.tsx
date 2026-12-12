import { useEffect } from "react";

interface CelebrationBurstProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  onDone: () => void;
}

const CONFETTI_PIECES = [
  { left: "10%", color: "#f59e0b", delay: "0s" },
  { left: "20%", color: "#10b981", delay: "0.1s" },
  { left: "30%", color: "#3b82f6", delay: "0.05s" },
  { left: "40%", color: "#ec4899", delay: "0.15s" },
  { left: "50%", color: "#8b5cf6", delay: "0.08s" },
  { left: "60%", color: "#f59e0b", delay: "0.18s" },
  { left: "70%", color: "#06b6d4", delay: "0.04s" },
  { left: "80%", color: "#22c55e", delay: "0.12s" },
  { left: "90%", color: "#ef4444", delay: "0.07s" },
];

export function CelebrationBurst({
  visible,
  title,
  subtitle,
  onDone,
}: CelebrationBurstProps) {
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(onDone, 2600);
    return () => window.clearTimeout(timer);
  }, [visible, onDone]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-x-0 top-16 z-50 flex justify-center pointer-events-none px-4"
      role="status"
      aria-live="polite"
    >
      <div className="relative max-w-md w-full">
        {CONFETTI_PIECES.map((piece, idx) => (
          <span
            key={idx}
            className="absolute top-0 w-2.5 h-4 rounded-xs animate-confetti-fall"
            style={{
              left: piece.left,
              backgroundColor: piece.color,
              animationDelay: piece.delay,
            }}
          />
        ))}
        <div className="relative rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-5 py-3.5 shadow-xl border-2 border-white/40 flex items-center gap-3 animate-lesson-pop-in">
          <span className="text-2xl shrink-0">🎉</span>
          <div className="min-w-0">
            <div className="font-extrabold text-base">{title}</div>
            {subtitle && (
              <div className="text-xs text-emerald-50 font-medium">{subtitle}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
