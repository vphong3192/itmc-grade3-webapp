import { useState, type ReactNode } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Languages,
  Volume2,
} from "lucide-react";
import {
  SCIENCE_GUIDE_SECTIONS,
  SCIENCE_VOCABULARY,
  type ScienceGuideSection,
} from "../../data/science/grade3ScienceRevision";
import { speakEnglish } from "../../utils/speech";
import {
  AnimalDietSvg,
  BodySystemSvg,
  EatWellPlateSvg,
  PollutedRiverSvg,
} from "./ScienceIllustrations";

interface ScienceGuideViewProps {
  readSectionIds: string[];
  showVi: boolean;
  onToggleShowVi: () => void;
  onToggleReadSection: (sectionId: string) => void;
  onGoToPractice: (tab: "lunch-lungs" | "living-env" | "word-hunt") => void;
}

const ACCENT_STYLES: Record<
  ScienceGuideSection["accentColor"],
  { badge: string; border: string; headerBg: string }
> = {
  emerald: {
    badge: "bg-emerald-600 text-white",
    border: "border-emerald-200",
    headerBg: "bg-emerald-50/70",
  },
  rose: {
    badge: "bg-rose-600 text-white",
    border: "border-rose-200",
    headerBg: "bg-rose-50/70",
  },
  lime: {
    badge: "bg-lime-600 text-white",
    border: "border-lime-200",
    headerBg: "bg-lime-50/70",
  },
  amber: {
    badge: "bg-amber-600 text-white",
    border: "border-amber-200",
    headerBg: "bg-amber-50/70",
  },
};

function GuideIllustration({ kind }: { kind: ScienceGuideSection["illustration"] }) {
  if (kind === "eat-well-plate") return <EatWellPlateSvg className="w-28 h-28 shrink-0" />;
  if (kind === "circulatory") return <BodySystemSvg system="circulatory" className="w-24 h-28 shrink-0" />;
  if (kind === "sheep") return <AnimalDietSvg animal="sheep" className="w-36 h-24 shrink-0" />;
  return <PollutedRiverSvg className="w-36 h-24 shrink-0" />;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderClueText(
  text: string,
  highlightTerms: string[],
  quizMode: boolean,
  lineKey: string,
  revealedKeys: Set<string>,
  onReveal: (key: string) => void
): ReactNode {
  if (highlightTerms.length === 0) return text;

  const sorted = [...highlightTerms].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(${sorted.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    const isMatch = sorted.some((t) => t.toLowerCase() === part.toLowerCase());
    if (!isMatch) return <span key={idx}>{part}</span>;

    const pillKey = `${lineKey}:${idx}`;
    const isRevealed = revealedKeys.has(pillKey);

    if (quizMode && !isRevealed) {
      return (
        <button
          key={idx}
          type="button"
          onClick={() => onReveal(pillKey)}
          title="Bấm để xem từ khóa"
          className="inline-flex items-center px-2 py-0.5 mx-0.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-white text-xs font-bold tracking-wide transition cursor-pointer align-baseline"
        >
          ? ? ?
        </button>
      );
    }

    return (
      <span
        key={idx}
        className="inline font-extrabold text-teal-800 bg-teal-100/80 px-1 rounded"
      >
        {part}
      </span>
    );
  });
}

export function ScienceGuideView({
  readSectionIds,
  showVi,
  onToggleShowVi,
  onToggleReadSection,
  onGoToPractice,
}: ScienceGuideViewProps) {
  const [quizMode, setQuizMode] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(() => new Set());
  const [showVocab, setShowVocab] = useState(true);
  const [vocabFilter, setVocabFilter] = useState<string>("all");

  const handleToggleQuizMode = () => {
    setQuizMode((prev) => !prev);
    setRevealedKeys(new Set());
  };

  const handleReveal = (key: string) => {
    setRevealedKeys((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  };

  const filteredVocab =
    vocabFilter === "all"
      ? SCIENCE_VOCABULARY
      : SCIENCE_VOCABULARY.filter((v) => v.category === vocabFilter);

  const categories = [
    "all",
    "Food & Digestion",
    "Body Systems",
    "Plants & Animals",
    "Waste & Pollution",
  ];

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            My science revision guide
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Đọc gợi ý tiếng Anh, bật thử thách trí nhớ để tự nhẩm lại trước khi làm bài luyện tập!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleShowVi}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold border transition cursor-pointer ${
              showVi
                ? "bg-sky-600 text-white border-sky-700"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
            }`}
          >
            <Languages className="w-4 h-4" />
            {showVi ? "Đang hiện nghĩa Việt" : "Hiện dịch tiếng Việt"}
          </button>

          <button
            type="button"
            onClick={handleToggleQuizMode}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold border transition cursor-pointer ${
              quizMode
                ? "bg-indigo-600 text-white border-indigo-700"
                : "bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100"
            }`}
          >
            {quizMode ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {quizMode ? "Tắt kiểm tra trí nhớ" : "Kiểm tra trí nhớ"}
          </button>
        </div>
      </div>

      {/* 4 Revision Guide Cards */}
      <div className="grid grid-cols-1 gap-4">
        {SCIENCE_GUIDE_SECTIONS.map((section) => {
          const style = ACCENT_STYLES[section.accentColor];
          const isRead = readSectionIds.includes(section.id);
          return (
            <article
              key={section.id}
              className={`rounded-2xl bg-white border ${style.border} overflow-hidden shadow-xs`}
            >
              <div
                className={`${style.headerBg} px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 border-b ${style.border}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-xl ${style.badge} font-extrabold text-sm flex items-center justify-center shadow-xs`}
                  >
                    {section.number}
                  </span>
                  <div>
                    <h3 className="font-extrabold text-base sm:text-lg text-slate-900 leading-tight">
                      {section.titleEn}
                    </h3>
                    {showVi && (
                      <div className="text-xs font-semibold text-slate-600">
                        {section.titleVi}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      speakEnglish(
                        `${section.titleEn}. ${section.lines.map((l) => l.en).join(" ")}`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-teal-600" />
                    Nghe cả mục
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleReadSection(section.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                      isRead
                        ? "bg-emerald-600 text-white border-emerald-700"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-emerald-50 hover:border-emerald-300"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isRead ? "Đã ôn xong" : "Đánh dấu đã ôn"}
                  </button>
                </div>
              </div>

              <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-5">
                <ul className="flex-1 space-y-2.5">
                  {section.lines.map((line, idx) => (
                    <li key={idx} className="space-y-0.5">
                      <div className="flex items-start gap-2">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
                        <div className="flex-1 text-base text-slate-900 leading-relaxed font-medium">
                          {renderClueText(
                            line.en,
                            line.highlightTerms,
                            quizMode,
                            `${section.id}-${idx}`,
                            revealedKeys,
                            handleReveal
                          )}
                          <button
                            type="button"
                            onClick={() => speakEnglish(line.en)}
                            title="Nghe câu này"
                            className="inline-flex ml-1.5 text-slate-400 hover:text-teal-600 align-middle cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      {showVi && (
                        <p className="pl-3.5 text-xs sm:text-sm text-slate-500">
                          {line.vi}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>

                <div className="flex justify-center sm:justify-end">
                  <GuideIllustration kind={section.illustration} />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Quick Practice CTA */}
      <div className="rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="font-extrabold text-base sm:text-lg">
            Sẵn sàng thử sức rồi phải không bé? 🚀
          </div>
          <div className="text-xs sm:text-sm text-teal-50 mt-0.5">
            Chuyển sang làm các bài luyện tương tác ngay nhé (có thể quay lại cẩm nang bất cứ lúc nào).
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onGoToPractice("lunch-lungs")}
            className="rounded-xl bg-white text-teal-800 hover:bg-teal-50 px-4 py-2 text-xs sm:text-sm font-extrabold shadow-xs cursor-pointer"
          >
            Làm Bài 1–3 →
          </button>
          <button
            type="button"
            onClick={() => onGoToPractice("living-env")}
            className="rounded-xl bg-teal-800/60 hover:bg-teal-800/80 text-white px-4 py-2 text-xs sm:text-sm font-extrabold border border-white/25 cursor-pointer"
          >
            Làm Bài 4–7 →
          </button>
          <button
            type="button"
            onClick={() => onGoToPractice("word-hunt")}
            className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 px-4 py-2 text-xs sm:text-sm font-extrabold cursor-pointer"
          >
            Săn từ (15 từ) →
          </button>
        </div>
      </div>

      {/* Key Vocabulary Mini Glossary */}
      <section className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setShowVocab((v) => !v)}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 bg-slate-50 hover:bg-slate-100 transition cursor-pointer"
        >
          <div className="flex items-center gap-2 font-extrabold text-slate-900">
            <BookOpen className="w-5 h-5 text-teal-600" />
            Từ vựng Science trọng tâm ({SCIENCE_VOCABULARY.length} từ)
          </div>
          {showVocab ? (
            <ChevronUp className="w-5 h-5 text-slate-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-500" />
          )}
        </button>

        {showVocab && (
          <div className="p-5 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setVocabFilter(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                    vocabFilter === cat
                      ? "bg-teal-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {cat === "all" ? "Tất cả" : cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {filteredVocab.map((item) => (
                <button
                  key={item.termEn}
                  type="button"
                  onClick={() => speakEnglish(item.termEn)}
                  className="text-left rounded-xl border border-slate-200 hover:border-teal-300 hover:bg-teal-50/40 p-3 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-sm text-slate-900">
                      {item.termEn}
                    </span>
                    <Volume2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  </div>
                  <div className="text-xs font-bold text-teal-800 mt-0.5">
                    {item.meaningVi}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{item.noteVi}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
