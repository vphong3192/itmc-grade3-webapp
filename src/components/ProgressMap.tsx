import { Award, CheckCircle2, ChevronRight, Lock, MapPin } from "lucide-react";
import type { ExamData } from "../data/examSchema";
import { formatSignedScore } from "../utils/scoring";
import {
  getEarnedBadges,
  getExamSectionMastery,
  type StoredAppData,
} from "../utils/storage";

interface ProgressMapProps {
  exam: ExamData;
  allExams: ExamData[];
  progress: StoredAppData;
  onJumpToQuestion: (examId: string, questionNumber: number) => void;
}

const STAGE_COLORS = [
  {
    ring: "border-sky-300 bg-sky-50/70",
    badge: "bg-sky-600 text-white",
    bar: "bg-sky-500",
  },
  {
    ring: "border-indigo-300 bg-indigo-50/70",
    badge: "bg-indigo-600 text-white",
    bar: "bg-indigo-500",
  },
  {
    ring: "border-emerald-300 bg-emerald-50/70",
    badge: "bg-emerald-600 text-white",
    bar: "bg-emerald-500",
  },
  {
    ring: "border-rose-300 bg-rose-50/70",
    badge: "bg-rose-600 text-white",
    bar: "bg-rose-500",
  },
];

export function ProgressMap({
  exam,
  allExams,
  progress,
  onJumpToQuestion,
}: ProgressMapProps) {
  const stages = getExamSectionMastery(progress, exam);
  const badges = getEarnedBadges(progress, allExams);
  const earnedCount = badges.filter((b) => b.earned).length;

  return (
    <div className="space-y-6">
      {/* 4-Stage ITMC Conquest Map */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-600" />
              {exam.sections.length === 4
                ? "Bản đồ Chinh phục 4 Chặng ITMC"
                : `Bản đồ Chinh phục ${exam.sections.length} Chặng`}
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Đề đang xem: <strong>{exam.titleVi}</strong> — bấm vào từng chặng để luyện ngay!
            </p>
          </div>
        </div>

        <div
          className={`grid grid-cols-1 md:grid-cols-2 gap-3.5 ${
            stages.length >= 4 ? "xl:grid-cols-4" : ""
          }`}
        >
          {stages.map((stage, idx) => {
            const palette = STAGE_COLORS[idx % STAGE_COLORS.length];
            const isComplete =
              stage.totalQuestions > 0 && stage.solvedCount === stage.totalQuestions;

            return (
              <div
                key={stage.section.id}
                className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${palette.ring}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-extrabold ${palette.badge}`}
                    >
                      Chặng {idx + 1}
                    </span>
                    {isComplete && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        Hoàn tất!
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                      {stage.section.titleVi}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Đúng {formatSignedScore(stage.section.scoring.correct)}đ • Trống{" "}
                      {formatSignedScore(stage.section.scoring.blank)}đ • Sai{" "}
                      {formatSignedScore(stage.section.scoring.incorrect)}đ
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>
                      {stage.solvedCount}/{stage.totalQuestions} câu
                    </span>
                    <span>{stage.percent}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white border border-slate-200 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${palette.bar}`}
                      style={{ width: `${stage.percent}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onJumpToQuestion(exam.id, stage.firstQuestionNumber)
                    }
                    className="w-full inline-flex items-center justify-center gap-1 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800 transition cursor-pointer"
                  >
                    Luyện chặng này (Câu {stage.section.questionRange[0]}–
                    {stage.section.questionRange[1]})
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Badges & Milestones */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Bộ sưu tập Huy hiệu ({earnedCount}/{badges.length})
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Bé đạt tỷ lệ đúng từ 80% trở lên (và giải ít nhất 2 câu) ở mỗi dạng đề để mở khóa huy hiệu chuyên đề!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-xl border p-3 flex items-start gap-2.5 transition ${
                badge.earned
                  ? "bg-amber-50/80 border-amber-300 shadow-2xs"
                  : "bg-slate-50/70 border-slate-200 opacity-70"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                  badge.earned
                    ? "bg-white border border-amber-200 shadow-2xs"
                    : "bg-slate-200/70 grayscale"
                }`}
              >
                {badge.earned ? badge.emoji : <Lock className="w-4 h-4 text-slate-500" />}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-xs sm:text-sm text-slate-900 leading-tight">
                  {badge.titleVi}
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                  {badge.descriptionVi}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
