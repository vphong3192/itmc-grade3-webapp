import {
  BookOpen,
  FlaskConical,
  Languages,
  Leaf,
  RotateCcw,
  Search,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { LivingEnvironmentView } from "../components/science/LivingEnvironmentView";
import { LunchToLungsView } from "../components/science/LunchToLungsView";
import { ScienceGuideView } from "../components/science/ScienceGuideView";
import { ScienceWordHuntView } from "../components/science/ScienceWordHuntView";
import {
  getScienceCompletionSummary,
  getScienceProgress,
  type ScienceActivityId,
  type StoredAppData,
} from "../utils/storage";

export type ScienceTab = "guide" | "lunch-lungs" | "living-env" | "word-hunt";

interface SciencePageProps {
  progress: StoredAppData;
  activeTab: ScienceTab;
  showVi: boolean;
  onChangeTab: (tab: ScienceTab) => void;
  onToggleShowVi: () => void;
  onToggleGuideSection: (sectionId: string) => void;
  onRecordActivity: (
    activityId: ScienceActivityId,
    correctCount: number,
    totalItems: number
  ) => void;
  onUpdateWordHuntFound: (foundWords: string[]) => void;
  onResetScience: () => void;
}

const TABS: {
  id: ScienceTab;
  label: string;
  pageLabel: string;
  icon: typeof BookOpen;
}[] = [
  { id: "guide", label: "Cẩm nang ôn tập", pageLabel: "Trang 1", icon: BookOpen },
  {
    id: "lunch-lungs",
    label: "Từ bữa trưa đến phổi",
    pageLabel: "Bài 1–3",
    icon: Stethoscope,
  },
  {
    id: "living-env",
    label: "Sinh vật & Môi trường",
    pageLabel: "Bài 4–7",
    icon: Leaf,
  },
  {
    id: "word-hunt",
    label: "Săn từ Khoa học",
    pageLabel: "15 từ",
    icon: Search,
  },
];

export function SciencePage({
  progress,
  activeTab,
  showVi,
  onChangeTab,
  onToggleShowVi,
  onToggleGuideSection,
  onRecordActivity,
  onUpdateWordHuntFound,
  onResetScience,
}: SciencePageProps) {
  const sci = getScienceProgress(progress);
  const summary = getScienceCompletionSummary(progress);
  const pct = Math.round(
    (summary.completedActivities / summary.totalActivities) * 100
  );

  const handleReset = () => {
    if (
      window.confirm(
        "Làm mới toàn bộ tiến độ ôn tập Science? (Tiến độ môn Toán và tổng sao thưởng vẫn giữ nguyên!)"
      )
    ) {
      onResetScience();
    }
  };

  return (
    <div className="space-y-6">
      {/* Science Subject Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 text-white p-6 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
              <FlaskConical className="w-3.5 h-3.5" />
              Grade 3 / Science Revision • Đang ôn thi
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              Ôn thi Khoa học (Science) Lớp 3 🔬
            </h1>
            <p className="text-sm text-emerald-50 leading-relaxed">
              Gồm trọn bộ 4 trang phiếu ôn tập: Cẩm nang tóm tắt, 7 bài luyện tương tác (Thức ăn, Tiêu hóa, Hệ cơ quan, Quang hợp, Động vật, Ô nhiễm) và bảng Săn 15 từ vựng!
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-white/15 border border-white/20 px-3.5 py-2.5 text-center">
              <div className="text-xl sm:text-2xl font-extrabold">
                {summary.completedActivities}/{summary.totalActivities}
              </div>
              <div className="text-[11px] font-semibold text-emerald-100">
                Bài hoàn thành
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 border border-white/20 px-3.5 py-2.5 text-center">
              <div className="text-xl sm:text-2xl font-extrabold">
                {summary.wordsFound}/{summary.totalWords}
              </div>
              <div className="text-[11px] font-semibold text-emerald-100">
                Từ đã săn
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 border border-white/20 px-3.5 py-2.5 text-center">
              <div className="text-xl sm:text-2xl font-extrabold">
                {summary.guideReadCount}/{summary.totalGuideSections}
              </div>
              <div className="text-[11px] font-semibold text-emerald-100">
                Mục đã ôn
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-50">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Tiến độ chinh phục Science
            </span>
            <span>{pct}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-black/20 overflow-hidden">
            <div
              className="h-full bg-amber-300 rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Sub-navigation + Language Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 rounded-2xl p-1.5 shadow-xs"
          role="tablist"
          aria-label="Các phần ôn thi Science"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                  active
                    ? "bg-teal-600 text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] font-extrabold rounded-full px-1.5 py-0.5 ${
                    active
                      ? "bg-white/25 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {tab.pageLabel}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleShowVi}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold border transition cursor-pointer ${
              showVi
                ? "bg-sky-600 text-white border-sky-700"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            {showVi ? "Bật tiếng Việt" : "Tắt tiếng Việt"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Làm mới tiến độ Science"
            className="inline-flex items-center gap-1 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-rose-700 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm mới
          </button>
        </div>
      </div>

      {/* Active Science Tab Content */}
      {activeTab === "guide" && (
        <ScienceGuideView
          readSectionIds={sci.guideSectionsRead}
          showVi={showVi}
          onToggleShowVi={onToggleShowVi}
          onToggleReadSection={onToggleGuideSection}
          onGoToPractice={(nextTab) => onChangeTab(nextTab)}
        />
      )}

      {activeTab === "lunch-lungs" && (
        <LunchToLungsView
          activities={sci.activities}
          showVi={showVi}
          onActivityChecked={onRecordActivity}
        />
      )}

      {activeTab === "living-env" && (
        <LivingEnvironmentView
          activities={sci.activities}
          showVi={showVi}
          onActivityChecked={onRecordActivity}
        />
      )}

      {activeTab === "word-hunt" && (
        <ScienceWordHuntView
          foundWords={sci.wordHuntFound}
          showVi={showVi}
          onUpdateFoundWords={onUpdateWordHuntFound}
        />
      )}
    </div>
  );
}
