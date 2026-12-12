import { useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  BarChart3,
  BookOpen,
  Download,
  Play,
  RotateCcw,
  Upload,
} from "lucide-react";
import type { ExamData, ProblemTypeId } from "../data/examSchema";
import { formatScore } from "../utils/scoring";
import {
  exportProgressJson,
  getAggregatedProblemTypeStats,
  getExamProgress,
  importProgressJson,
  type StoredAppData,
} from "../utils/storage";

interface ParentStatsPanelProps {
  exams: ExamData[];
  activeExam: ExamData;
  progress: StoredAppData;
  onPracticeProblemType: (problemType: ProblemTypeId) => void;
  onOpenLibraryType: (problemType: ProblemTypeId) => void;
  onImportProgress: (nextData: StoredAppData) => void;
  onResetActiveExam: () => void;
}

const STATUS_BADGE = {
  "not-started": {
    label: "Chưa luyện",
    className: "bg-slate-100 text-slate-600",
    bar: "bg-slate-300",
  },
  "needs-practice": {
    label: "Cần luyện thêm",
    className: "bg-rose-100 text-rose-800",
    bar: "bg-rose-500",
  },
  good: {
    label: "Khá tốt",
    className: "bg-amber-100 text-amber-800",
    bar: "bg-amber-500",
  },
  mastered: {
    label: "Vững vàng",
    className: "bg-emerald-100 text-emerald-800",
    bar: "bg-emerald-500",
  },
} as const;

export function ParentStatsPanel({
  exams,
  activeExam,
  progress,
  onPracticeProblemType,
  onOpenLibraryType,
  onImportProgress,
  onResetActiveExam,
}: ParentStatsPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);

  const stats = useMemo(
    () => getAggregatedProblemTypeStats(progress, exams),
    [progress, exams]
  );

  const activeExamProg = getExamProgress(progress, activeExam.id);

  const attemptedStats = stats.filter((s) => s.accuracyPercent !== null);
  const weakest = useMemo(() => {
    if (attemptedStats.length === 0) return null;
    return [...attemptedStats].sort(
      (a, b) => (a.accuracyPercent ?? 0) - (b.accuracyPercent ?? 0)
    )[0];
  }, [attemptedStats]);

  const strongest = useMemo(() => {
    if (attemptedStats.length === 0) return null;
    return [...attemptedStats].sort(
      (a, b) => (b.accuracyPercent ?? 0) - (a.accuracyPercent ?? 0)
    )[0];
  }, [attemptedStats]);

  const handleExport = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `itmc-grade3-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg("Đã tải xuống file sao lưu tiến độ học tập!");
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const restored = importProgressJson(text);
    if (restored) {
      onImportProgress(restored);
      setBackupMsg("Đã khôi phục dữ liệu tiến độ thành công!");
    } else {
      setBackupMsg("File không đúng định dạng tiến độ ITMC Lớp 3.");
    }
    e.target.value = "";
  };

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            Bảng thống kê 10 Dạng đề (Dành cho Phụ huynh)
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Tổng hợp tỷ lệ làm đúng cộng dồn xuyên suốt tất cả các đề bé đã làm để phát hiện sớm dạng bài cần ôn thêm.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Sao lưu JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Khôi phục
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {backupMsg && (
        <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-2 text-xs font-semibold text-sky-900">
          {backupMsg}
        </div>
      )}

      {/* Quick parent insights */}
      {attemptedStats.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {strongest && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-emerald-800 uppercase">
                  Điểm mạnh nổi bật
                </div>
                <div className="font-bold text-sm text-slate-900 mt-0.5">
                  {strongest.emoji} {strongest.titleVi}
                </div>
                <div className="text-xs text-emerald-900 mt-0.5">
                  Đạt <strong>{strongest.accuracyPercent}%</strong> ({strongest.totalCorrect}/
                  {strongest.totalAttempts} lượt đúng)
                </div>
              </div>
            </div>
          )}

          {weakest && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-rose-800 uppercase">
                  Chuyên đề cần chú ý
                </div>
                <div className="font-bold text-sm text-slate-900 mt-0.5">
                  {weakest.emoji} {weakest.titleVi}
                </div>
                <div className="text-xs text-rose-900 mt-0.5">
                  Tỷ lệ đúng hiện tại: <strong>{weakest.accuracyPercent}%</strong> (
                  {weakest.totalCorrect}/{weakest.totalAttempts} lượt)
                </div>
              </div>
              <button
                type="button"
                onClick={() => onPracticeProblemType(weakest.problemType)}
                className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-3 py-2 text-xs font-bold cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Luyện ngay
              </button>
            </div>
          )}
        </div>
      )}

      {/* 8 problem types breakdown table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
              <th className="py-2.5 pr-3">Dạng đề</th>
              <th className="py-2.5 px-2.5 whitespace-nowrap">Đã chinh phục</th>
              <th className="py-2.5 px-2.5 min-w-36 whitespace-nowrap">Tỷ lệ đúng</th>
              <th className="py-2.5 px-2.5 whitespace-nowrap">Đánh giá</th>
              <th className="py-2.5 pl-2.5 text-right whitespace-nowrap">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {stats.map((row) => {
              const badge = STATUS_BADGE[row.status];
              return (
                <tr key={row.problemType} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-3 font-semibold text-slate-900">
                    <span className="mr-2">{row.emoji}</span>
                    {row.titleVi}
                  </td>
                  <td className="py-3 px-2.5 text-slate-700 font-medium whitespace-nowrap">
                    {row.uniqueSolved}/{row.uniqueTotal} câu
                  </td>
                  <td className="py-3 px-2.5">
                    {row.accuracyPercent === null ? (
                      <span className="text-xs text-slate-400 whitespace-nowrap">
                        Chưa có lượt làm
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 min-w-16 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full ${badge.bar}`}
                            style={{ width: `${row.accuracyPercent}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-800 whitespace-nowrap text-right">
                          {row.accuracyPercent}% ({row.totalCorrect}/{row.totalAttempts})
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-2.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </td>
                  <td className="py-3 pl-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenLibraryType(row.problemType)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Bí kíp
                      </button>
                      <button
                        type="button"
                        onClick={() => onPracticeProblemType(row.problemType)}
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-600 hover:bg-sky-700 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        Luyện
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Recent Mock Exam Attempts for Active Exam */}
      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-600">
          {activeExamProg.examAttempts.length > 0 ? (
            <span>
              Lịch sử thi thử đề <strong>{activeExam.titleVi}</strong>:{" "}
              {activeExamProg.examAttempts.length} lần • Lần gần nhất:{" "}
              <strong>
                {formatScore(activeExamProg.examAttempts[0].totalScore)}/
                {activeExamProg.examAttempts[0].maxScore} điểm
              </strong>{" "}
              ({activeExamProg.examAttempts[0].rankTitleVi})
            </span>
          ) : (
            <span>
              Bé chưa làm bài Thi thử nào cho đề <strong>{activeExam.titleVi}</strong>.
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onResetActiveExam}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Làm mới tiến độ đề này
        </button>
      </div>
    </section>
  );
}
