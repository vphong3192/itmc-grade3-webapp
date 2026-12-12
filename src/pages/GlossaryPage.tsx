import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Layers,
  RotateCw,
  Search,
  Shuffle,
  Volume2,
  X,
} from "lucide-react";
import {
  GLOSSARY_GROUPS,
  GLOSSARY_TERMS,
  type GlossaryGroupId,
  type GlossaryTerm,
} from "../data/glossary";
import { isSpeechSupported, speakGlossaryTerm } from "../utils/speech";

interface GlossaryPageProps {
  knownTermIds: string[];
  onToggleKnown: (termId: string) => void;
  onJumpToQuestion: (questionNumber: number) => void;
}

type GlossaryMode = "dictionary" | "flashcard";

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

function matchesSearchQuery(term: GlossaryTerm, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const qNorm = normalizeText(rawQuery.trim());
  const fields = [
    term.termEn,
    term.meaningVi,
    term.explanationVi,
    term.exampleEn,
    term.exampleVi,
    ...(term.aliasesEn ?? []),
  ];
  return fields.some((field) => {
    const lower = field.toLowerCase();
    return lower.includes(q) || normalizeText(lower).includes(qNorm);
  });
}

export function GlossaryPage({
  knownTermIds,
  onToggleKnown,
  onJumpToQuestion,
}: GlossaryPageProps) {
  const [mode, setMode] = useState<GlossaryMode>("dictionary");
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<"all" | GlossaryGroupId>("all");
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const speechReady = isSpeechSupported();

  const hasQuery = search.trim().length > 0;

  const searchMatchedTerms = useMemo(
    () => GLOSSARY_TERMS.filter((term) => matchesSearchQuery(term, search)),
    [search]
  );

  const filteredTerms = useMemo(() => {
    if (groupFilter === "all") return searchMatchedTerms;
    return searchMatchedTerms.filter((term) => term.group === groupFilter);
  }, [searchMatchedTerms, groupFilter]);

  const otherGroupMatchesCount =
    hasQuery && groupFilter !== "all"
      ? searchMatchedTerms.length - filteredTerms.length
      : 0;

  const deckTerms: GlossaryTerm[] = useMemo(() => {
    const list = [...filteredTerms];
    if (shuffleSeed === 0) return list;
    // Deterministic Fisher-Yates seeded by shuffleSeed
    let s = shuffleSeed * 9301 + 49297;
    for (let i = list.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = s % (i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }, [filteredTerms, shuffleSeed]);

  const safeIndex =
    deckTerms.length > 0 ? Math.min(cardIndex, deckTerms.length - 1) : 0;
  const currentCard = deckTerms[safeIndex];

  const handleGroupSelect = (nextGroup: "all" | GlossaryGroupId) => {
    setGroupFilter(nextGroup);
    setCardIndex(0);
    setIsFlipped(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-sky-600" />
              Sổ tay Thuật ngữ Toán Anh – Việt ITMC
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              {GLOSSARY_TERMS.length} từ khóa cốt lõi chia 5 nhóm • Đã thuộc{" "}
              <strong>{knownTermIds.length}</strong>/{GLOSSARY_TERMS.length} từ
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode("dictionary")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                mode === "dictionary"
                  ? "bg-white text-sky-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Tra cứu từ điển
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("flashcard");
                setIsFlipped(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                mode === "flashcard"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Layers className="w-4 h-4" />
              Luyện Flashcard
            </button>
          </div>
        </div>

        {/* Search & 5-group Filter */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCardIndex(0);
                setIsFlipped(false);
              }}
              placeholder="Tìm từ tiếng Anh hoặc tiếng Việt (ví dụ: capacity, dung tich, hình thoi)..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-10 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
            />
            {hasQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleGroupSelect("all")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
              groupFilter === "all"
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
            }`}
          >
            Tất cả 5 nhóm ({hasQuery ? searchMatchedTerms.length : GLOSSARY_TERMS.length})
          </button>
          {GLOSSARY_GROUPS.map((g) => {
            const count = (hasQuery ? searchMatchedTerms : GLOSSARY_TERMS).filter(
              (t) => t.group === g.id
            ).length;
            const active = groupFilter === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => handleGroupSelect(g.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                  active
                    ? "bg-sky-600 text-white border-sky-600"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {g.titleVi} ({count})
              </button>
            );
          })}
        </div>

        {otherGroupMatchesCount > 0 && filteredTerms.length > 0 && (
          <div className="rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-sky-950">
            <span>
              Tìm thấy thêm <strong>{otherGroupMatchesCount}</strong> thuật ngữ khớp với “{search.trim()}” ở các nhóm khác.
            </span>
            <button
              type="button"
              onClick={() => handleGroupSelect("all")}
              className="rounded-lg bg-sky-600 hover:bg-sky-700 text-white px-3 py-1 font-bold cursor-pointer"
            >
              Xem tất cả ({searchMatchedTerms.length})
            </button>
          </div>
        )}
      </section>

      {/* DICTIONARY MODE */}
      {mode === "dictionary" ? (
        filteredTerms.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-600 space-y-3">
            <div>Không tìm thấy thuật ngữ nào khớp với “{search.trim()}”{groupFilter !== "all" ? " trong nhóm đang chọn" : ""}.</div>
            {otherGroupMatchesCount > 0 && (
              <button
                type="button"
                onClick={() => handleGroupSelect("all")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 text-xs font-bold cursor-pointer"
              >
                Tìm thấy {otherGroupMatchesCount} thuật ngữ khớp ở các nhóm khác — Xem tất cả ({searchMatchedTerms.length})
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTerms.map((term) => {
              const isKnown = knownTermIds.includes(term.id);
              const groupMeta = GLOSSARY_GROUPS.find((g) => g.id === term.group);

              return (
                <article
                  key={term.id}
                  className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        {term.illustrationSvg && (
                          <div
                            className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 p-1.5 shrink-0 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                            dangerouslySetInnerHTML={{
                              __html: term.illustrationSvg,
                            }}
                          />
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-extrabold text-lg text-slate-900">
                              {term.termEn}
                            </h2>
                            <span className="text-xs font-mono text-slate-500">
                              {term.phonetic}
                            </span>
                          </div>
                          <div className="text-sm font-bold text-sky-700 mt-0.5">
                            {term.meaningVi}
                          </div>
                          <span className="inline-block mt-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                            {groupMeta?.titleVi}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {speechReady && (
                          <button
                            type="button"
                            onClick={() => speakGlossaryTerm(term.termEn)}
                            title="Phát âm tiếng Anh"
                            className="rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 p-2 text-sky-700 cursor-pointer"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleKnown(term.id)}
                          title={isKnown ? "Đã thuộc" : "Đánh dấu đã thuộc"}
                          className={`rounded-xl border p-2 transition cursor-pointer ${
                            isKnown
                              ? "bg-emerald-100 border-emerald-300 text-emerald-700"
                              : "bg-slate-50 border-slate-200 text-slate-400 hover:text-emerald-600"
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed">
                      {term.explanationVi}
                    </p>

                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
                      <div className="font-semibold text-slate-800">
                        Ví dụ: “{term.exampleEn}”
                      </div>
                      <div className="text-slate-600">→ {term.exampleVi}</div>
                    </div>
                  </div>

                  {term.relatedQuestions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                      <span className="text-xs font-semibold text-slate-500">
                        Gặp ở câu:
                      </span>
                      {term.relatedQuestions.map((qNum) => (
                        <button
                          key={qNum}
                          type="button"
                          onClick={() => onJumpToQuestion(qNum)}
                          className="inline-flex items-center gap-0.5 rounded-lg bg-slate-100 hover:bg-sky-100 hover:text-sky-800 px-2 py-0.5 text-xs font-bold text-slate-700 transition cursor-pointer"
                        >
                          Câu {qNum}
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )
      ) : (
        /* FLASHCARD MODE */
        <section className="max-w-2xl mx-auto space-y-4">
          {!currentCard ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-600">
              Không có thẻ từ nào trong bộ lọc hiện tại.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>
                  Thẻ {safeIndex + 1} / {deckTerms.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShuffleSeed((s) => s + 1);
                    setCardIndex(0);
                    setIsFlipped(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Trộn ngẫu nhiên
                </button>
              </div>

              <div
                onClick={() => setIsFlipped((f) => !f)}
                className={`rounded-3xl border-2 p-8 min-h-72 flex flex-col items-center justify-center text-center shadow-sm transition cursor-pointer select-none ${
                  isFlipped
                    ? "bg-indigo-50 border-indigo-300"
                    : "bg-white border-sky-200 hover:border-sky-400"
                }`}
              >
                {!isFlipped ? (
                  <div className="space-y-4">
                    {currentCard.illustrationSvg && (
                      <div
                        className="w-20 h-20 mx-auto rounded-2xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                        dangerouslySetInnerHTML={{
                          __html: currentCard.illustrationSvg,
                        }}
                      />
                    )}
                    <div className="text-3xl font-extrabold text-slate-900">
                      {currentCard.termEn}
                    </div>
                    <div className="text-sm font-mono text-slate-500">
                      {currentCard.phonetic}
                    </div>
                    {speechReady && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakGlossaryTerm(currentCard.termEn);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 text-xs font-bold cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                        Nghe phát âm tiếng Anh
                      </button>
                    )}
                    <div className="text-xs text-slate-400 pt-2">
                      (Bấm vào thẻ để lật xem nghĩa tiếng Việt)
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 max-w-lg animate-lesson-fade-up">
                    <div className="text-xs font-extrabold uppercase text-indigo-600">
                      Nghĩa tiếng Việt
                    </div>
                    <div className="text-2xl font-extrabold text-indigo-950">
                      {currentCard.meaningVi}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {currentCard.explanationVi}
                    </p>
                    <div className="rounded-xl bg-white border border-indigo-200 p-3 text-xs text-slate-700">
                      <div>“{currentCard.exampleEn}”</div>
                      <div className="text-indigo-800 font-semibold mt-0.5">
                        → {currentCard.exampleVi}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCardIndex((i) =>
                      i === 0 ? deckTerms.length - 1 : i - 1
                    );
                    setIsFlipped(false);
                  }}
                  className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-700 cursor-pointer"
                >
                  ← Thẻ trước
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFlipped((f) => !f)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-4 py-2.5 text-sm font-bold text-slate-800 cursor-pointer"
                  >
                    <RotateCw className="w-4 h-4" />
                    Lật thẻ
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleKnown(currentCard.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
                      knownTermIds.includes(currentCard.id)
                        ? "bg-emerald-600 text-white"
                        : "bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {knownTermIds.includes(currentCard.id)
                      ? "Đã thuộc"
                      : "Đánh dấu đã thuộc"}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCardIndex((i) => (i + 1) % deckTerms.length);
                    setIsFlipped(false);
                  }}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 text-sm font-bold cursor-pointer"
                >
                  Thẻ tiếp →
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
