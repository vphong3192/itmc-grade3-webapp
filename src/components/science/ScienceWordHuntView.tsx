import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import {
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Sparkles,
  Volume2,
} from "lucide-react";
import {
  ALLOWED_WORD_HUNT_DIRS,
  WORD_HUNT_GRID,
  WORD_HUNT_WORDS,
  type WordHuntEntry,
} from "../../data/science/grade3ScienceRevision";
import { speakEnglish } from "../../utils/speech";

interface ScienceWordHuntViewProps {
  foundWords: string[];
  showVi: boolean;
  onUpdateFoundWords: (nextFound: string[]) => void;
}

interface CellCoord {
  row: number;
  col: number;
}

const HIGHLIGHT_COLORS = [
  "#34d399", // emerald
  "#38bdf8", // sky
  "#fbbf24", // amber
  "#fb7185", // rose
  "#a78bfa", // violet
  "#2dd4bf", // teal
  "#f472b6", // pink
  "#a3e635", // lime
  "#fb923c", // orange
  "#818cf8", // indigo
];

const GRID_SIZE = 15;

function getSnappedEnd(start: CellCoord, current: CellCoord): { end: CellCoord; validDir: boolean } {
  const drRaw = current.row - start.row;
  const dcRaw = current.col - start.col;

  if (drRaw === 0 && dcRaw === 0) {
    return { end: start, validDir: true };
  }

  let bestDir: { dr: number; dc: number } | null = null;
  let bestScore = -Infinity;
  let bestSteps = 0;

  for (const dir of ALLOWED_WORD_HUNT_DIRS) {
    const dot = drRaw * dir.dr + dcRaw * dir.dc;
    if (dot <= 0) continue;
    const lenSq = dir.dr * dir.dr + dir.dc * dir.dc;
    const steps = Math.round(dot / lenSq);
    if (steps <= 0) continue;

    // Cosine similarity check so drag snaps smoothly to nearest valid direction
    const rawLen = Math.hypot(drRaw, dcRaw);
    const dirLen = Math.sqrt(lenSq);
    const cos = dot / (rawLen * dirLen);

    if (cos > bestScore) {
      bestScore = cos;
      bestDir = dir;
      bestSteps = steps;
    }
  }

  if (!bestDir || bestScore < 0.85) {
    return { end: start, validDir: false };
  }

  const endRow = Math.max(0, Math.min(GRID_SIZE - 1, start.row + bestDir.dr * bestSteps));
  const endCol = Math.max(0, Math.min(GRID_SIZE - 1, start.col + bestDir.dc * bestSteps));
  const actualSteps =
    bestDir.dr !== 0
      ? Math.round((endRow - start.row) / bestDir.dr)
      : Math.round((endCol - start.col) / bestDir.dc);

  return {
    end: {
      row: start.row + bestDir.dr * actualSteps,
      col: start.col + bestDir.dc * actualSteps,
    },
    validDir: true,
  };
}

function readWordAlong(start: CellCoord, end: CellCoord): string {
  const drRaw = end.row - start.row;
  const dcRaw = end.col - start.col;
  const steps = Math.max(Math.abs(drRaw), Math.abs(dcRaw));
  if (steps === 0) return WORD_HUNT_GRID[start.row]?.[start.col] ?? "";
  const dr = drRaw === 0 ? 0 : drRaw / Math.abs(drRaw);
  const dc = dcRaw === 0 ? 0 : dcRaw / Math.abs(dcRaw);

  let str = "";
  for (let i = 0; i <= steps; i++) {
    str += WORD_HUNT_GRID[start.row + dr * i]?.[start.col + dc * i] ?? "";
  }
  return str;
}

function buildBonusQuiz(target: WordHuntEntry): {
  target: WordHuntEntry;
  choices: string[];
} {
  const pool = WORD_HUNT_WORDS.filter((w) => w.word !== target.word);
  const distractors: string[] = [];
  const copy = [...pool];
  while (distractors.length < 3 && copy.length > 0) {
    const idx = Math.floor(Math.random() * copy.length);
    distractors.push(copy.splice(idx, 1)[0].word);
  }
  const choices = [...distractors, target.word].sort(() => Math.random() - 0.5);
  return { target, choices };
}

export function ScienceWordHuntView({
  foundWords,
  showVi,
  onUpdateFoundWords,
}: ScienceWordHuntViewProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [dragStart, setDragStart] = useState<CellCoord | null>(null);
  const [dragEnd, setDragEnd] = useState<CellCoord | null>(null);
  const [clickAnchor, setClickAnchor] = useState<CellCoord | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ text: string; tone: "ok" | "info" | "warn" } | null>(
    null
  );
  const [hintCell, setHintCell] = useState<{ row: number; col: number; word: string } | null>(
    null
  );

  // Bonus Clue Game state
  const [bonusMode, setBonusMode] = useState<"app-quiz" | "partner">("app-quiz");
  const [quizState, setQuizState] = useState(() =>
    buildBonusQuiz(WORD_HUNT_WORDS[Math.floor(Math.random() * WORD_HUNT_WORDS.length)])
  );
  const [quizPicked, setQuizPicked] = useState<string | null>(null);
  const [partnerWord, setPartnerWord] = useState<WordHuntEntry>(WORD_HUNT_WORDS[0]);

  useEffect(() => {
    if (!hintCell) return;
    const t = window.setTimeout(() => setHintCell(null), 2600);
    return () => window.clearTimeout(t);
  }, [hintCell]);

  const foundSet = useMemo(() => new Set(foundWords.map((w) => w.toUpperCase())), [foundWords]);

  const wordMap = useMemo(() => {
    const map = new Map<string, WordHuntEntry>();
    for (const w of WORD_HUNT_WORDS) map.set(w.word, w);
    return map;
  }, []);

  const getCellFromClient = (clientX: number, clientY: number): CellCoord | null => {
    const el = gridRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;
    const col = Math.floor((x / rect.width) * GRID_SIZE);
    const row = Math.floor((y / rect.height) * GRID_SIZE);
    if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) return null;
    return { row, col };
  };

  const tryCommitSelection = (start: CellCoord, end: CellCoord) => {
    if (start.row === end.row && start.col === end.col) {
      return false;
    }
    const word = readWordAlong(start, end);
    const entry = wordMap.get(word);
    if (!entry) {
      setStatusMsg({
        text: `"${word}" chưa nằm trong danh sách 15 từ. Thử kéo lại nhé!`,
        tone: "info",
      });
      return false;
    }
    if (foundSet.has(entry.word)) {
      setStatusMsg({
        text: `Bé đã tìm thấy từ ${entry.word} rồi!`,
        tone: "info",
      });
      return true;
    }
    const nextFound = [...foundWords, entry.word];
    onUpdateFoundWords(nextFound);
    speakEnglish(entry.word);
    setHintCell(null);
    setStatusMsg({
      text: `Tuyệt vời! Tìm thấy ${entry.word} (${entry.meaningVi}) — ${nextFound.length}/15 từ!`,
      tone: "ok",
    });
    return true;
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>, row: number, col: number) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDragStart({ row, col });
    setDragEnd({ row, col });
  };

  const handleGridPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStart) return;
    const cell = getCellFromClient(e.clientX, e.clientY);
    if (!cell) return;
    const { end, validDir } = getSnappedEnd(dragStart, cell);
    if (validDir) {
      setDragEnd(end);
    }
  };

  const handleGridPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStart) return;
    const cell = getCellFromClient(e.clientX, e.clientY);
    const start = dragStart;
    const end = dragEnd ?? start;
    setDragStart(null);
    setDragEnd(null);

    if (cell && (cell.row !== start.row || cell.col !== start.col)) {
      const snapped = getSnappedEnd(start, cell);
      if (!snapped.validDir) {
        setStatusMsg({
          text: "Lưu ý: Từ chỉ đi sang phải (→), xuống (↓), chéo xuống-trái (↙) hoặc chéo xuống-phải (↘). Không đi ngược hay đi lên!",
          tone: "warn",
        });
        return;
      }
      setClickAnchor(null);
      tryCommitSelection(start, snapped.end);
      return;
    }

    if (end.row !== start.row || end.col !== start.col) {
      setClickAnchor(null);
      tryCommitSelection(start, end);
      return;
    }

    // Fallback 2-click mode for easy mouse/trackpad use
    if (!clickAnchor) {
      setClickAnchor(start);
      setStatusMsg({
        text: `Đã chọn chữ "${WORD_HUNT_GRID[start.row][start.col]}". Bấm tiếp chữ cái cuối của từ nhé!`,
        tone: "info",
      });
    } else if (clickAnchor.row === start.row && clickAnchor.col === start.col) {
      setClickAnchor(null);
    } else {
      const snapped = getSnappedEnd(clickAnchor, start);
      if (!snapped.validDir) {
        setStatusMsg({
          text: "Không đi ngược hay đi lên! Mình chỉ chọn phải (→), xuống (↓), chéo xuống-trái (↙) hoặc xuống-phải (↘).",
          tone: "warn",
        });
        setClickAnchor(null);
        return;
      }
      tryCommitSelection(clickAnchor, snapped.end);
      setClickAnchor(null);
    }
  };

  const handleHint = () => {
    const remaining = WORD_HUNT_WORDS.filter((w) => !foundSet.has(w.word));
    if (remaining.length === 0) return;
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    setHintCell({ row: pick.row, col: pick.col, word: pick.word });
    setStatusMsg({
      text: `Gợi ý: Chữ cái đầu tiên của từ "${pick.word}" (${pick.meaningVi}) đang nhấp nháy trên bảng!`,
      tone: "info",
    });
  };

  const handleReset = () => {
    onUpdateFoundWords([]);
    setClickAnchor(null);
    setHintCell(null);
    setStatusMsg({ text: "Đã làm mới bảng săn từ. Chúc bé săn vui!", tone: "info" });
  };

  const cellCenterPct = (idx: number) => ((idx + 0.5) / GRID_SIZE) * 100;

  const groupedColumns: [1, 2, 3] = [1, 2, 3];

  const handleNextQuiz = () => {
    const nextTarget =
      WORD_HUNT_WORDS[Math.floor(Math.random() * WORD_HUNT_WORDS.length)];
    setQuizState(buildBonusQuiz(nextTarget));
    setQuizPicked(null);
  };

  const activeWordPreview =
    dragStart && dragEnd && (dragStart.row !== dragEnd.row || dragStart.col !== dragEnd.col)
      ? readWordAlong(dragStart, dragEnd)
      : "";

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-teal-600 text-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold">Science word hunt</h2>
          <p className="text-xs sm:text-sm text-indigo-100 mt-1">
            Find all 15 words. Look right (→), down (↓), diagonally down-left (↙) or diagonally down-right (↘). No words go backwards or up.
          </p>
        </div>
        <div className="rounded-2xl bg-white/15 border border-white/25 px-4 py-2.5 text-center shrink-0">
          <div className="text-2xl font-extrabold">
            {foundWords.length}/{WORD_HUNT_WORDS.length}
          </div>
          <div className="text-[11px] font-bold text-indigo-100">Từ đã tìm thấy</div>
        </div>
      </div>

      {/* Controls & status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleHint}
            disabled={foundWords.length >= WORD_HUNT_WORDS.length}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 disabled:opacity-50 border border-amber-300 text-amber-900 px-3.5 py-2 text-xs sm:text-sm font-extrabold cursor-pointer"
          >
            <Lightbulb className="w-4 h-4" />
            Gợi ý vị trí 1 từ
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 text-xs sm:text-sm font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Chơi lại từ đầu
          </button>
        </div>

        <div className="text-xs font-semibold text-slate-500">
          💡 Mẹo: Kéo chuột từ chữ đầu → chữ cuối, hoặc bấm chữ đầu rồi bấm chữ cuối!
        </div>
      </div>

      {statusMsg && (
        <div
          className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold border ${
            statusMsg.tone === "ok"
              ? "bg-emerald-50 border-emerald-300 text-emerald-900"
              : statusMsg.tone === "warn"
                ? "bg-amber-50 border-amber-300 text-amber-900"
                : "bg-sky-50 border-sky-200 text-sky-900"
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Main Grid + Word Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
        {/* 15x15 Grid */}
        <div className="rounded-3xl bg-white border-2 border-slate-300 p-3 sm:p-4 shadow-sm">
          {activeWordPreview && (
            <div className="mb-2 text-center">
              <span className="inline-flex items-center rounded-full bg-indigo-600 text-white px-3 py-0.5 text-xs font-extrabold tracking-widest">
                {activeWordPreview}
              </span>
            </div>
          )}

          <div
            ref={gridRef}
            onPointerMove={handleGridPointerMove}
            onPointerUp={handleGridPointerUp}
            onPointerCancel={() => {
              setDragStart(null);
              setDragEnd(null);
            }}
            className="relative w-full max-w-[540px] mx-auto aspect-square select-none touch-none"
          >
            {/* SVG Overlay Capsules for Found Words + Active Drag */}
            <svg
              viewBox="0 0 100 100"
              className="pointer-events-none absolute inset-0 w-full h-full z-10"
              aria-hidden="true"
            >
              {WORD_HUNT_WORDS.map((entry, idx) => {
                if (!foundSet.has(entry.word)) return null;
                const endRow = entry.row + entry.dr * (entry.word.length - 1);
                const endCol = entry.col + entry.dc * (entry.word.length - 1);
                const color = HIGHLIGHT_COLORS[idx % HIGHLIGHT_COLORS.length];
                return (
                  <line
                    key={entry.word}
                    x1={cellCenterPct(entry.col)}
                    y1={cellCenterPct(entry.row)}
                    x2={cellCenterPct(endCol)}
                    y2={cellCenterPct(endRow)}
                    stroke={color}
                    strokeWidth="5.2"
                    strokeLinecap="round"
                    opacity="0.42"
                  />
                );
              })}

              {dragStart && dragEnd && (
                <line
                  x1={cellCenterPct(dragStart.col)}
                  y1={cellCenterPct(dragStart.row)}
                  x2={cellCenterPct(dragEnd.col)}
                  y2={cellCenterPct(dragEnd.row)}
                  stroke="#4f46e5"
                  strokeWidth="5.4"
                  strokeLinecap="round"
                  opacity="0.35"
                />
              )}
            </svg>

            {/* 15x15 Letters */}
            <div className="relative z-20 grid grid-cols-15 grid-rows-15 w-full h-full">
              {WORD_HUNT_GRID.map((rowStr, rIdx) =>
                rowStr.split("").map((ch, cIdx) => {
                  const isAnchor =
                    clickAnchor?.row === rIdx && clickAnchor?.col === cIdx;
                  const isHint = hintCell?.row === rIdx && hintCell?.col === cIdx;
                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      onPointerDown={(e) => handlePointerDown(e, rIdx, cIdx)}
                      className={`flex items-center justify-center font-extrabold text-xs sm:text-sm md:text-base rounded-md cursor-crosshair transition-colors ${
                        isHint
                          ? "bg-amber-300 text-slate-950 ring-2 ring-amber-500 animate-pulse"
                          : isAnchor
                            ? "bg-indigo-200 text-indigo-950 ring-2 ring-indigo-500"
                            : "text-slate-900 hover:bg-slate-100/70"
                      }`}
                    >
                      {ch}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* 3-Column Word Checklist */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-slate-900">
              Danh sách 15 từ cần tìm
            </h3>
            {foundWords.length === WORD_HUNT_WORDS.length && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-xs font-extrabold">
                <Sparkles className="w-3.5 h-3.5" />
                Đủ 15/15!
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3">
            {groupedColumns.map((colNum) => {
              const items = WORD_HUNT_WORDS.filter((w) => w.columnGroup === colNum);
              return (
                <div key={colNum} className="space-y-1.5 border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0">
                  {items.map((item) => {
                    const isFound = foundSet.has(item.word);
                    return (
                      <div
                        key={item.word}
                        className={`flex items-center justify-between gap-2 rounded-xl px-3 py-1.5 transition ${
                          isFound
                            ? "bg-emerald-50 text-emerald-900"
                            : "bg-slate-50 text-slate-800"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                              isFound
                                ? "bg-emerald-600 border-emerald-600 text-white"
                                : "bg-white border-slate-300"
                            }`}
                          >
                            {isFound && <CheckCircle2 className="w-3.5 h-3.5" />}
                          </span>
                          <div className="min-w-0">
                            <span
                              className={`font-extrabold text-xs sm:text-sm tracking-wide ${
                                isFound ? "line-through opacity-80" : ""
                              }`}
                            >
                              {item.word}
                            </span>
                            {(showVi || isFound) && (
                              <span className="ml-1.5 text-[11px] font-semibold text-slate-500">
                                ({item.meaningVi})
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakEnglish(item.word)}
                          title="Nghe phát âm"
                          className="text-slate-400 hover:text-teal-600 shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bonus Activity */}
      <section className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 text-slate-900 px-2.5 py-0.5 text-xs font-extrabold">
              <Sparkles className="w-3 h-3" />
              Bonus
            </span>
            <h3 className="font-extrabold text-lg text-slate-900 mt-1">
              Pick one word. Give a clue so a partner can guess it.
            </h3>
            {showVi && (
              <p className="text-xs font-semibold text-amber-900">
                Chọn 1 từ và đưa ra gợi ý để bạn cùng chơi đoán!
              </p>
            )}
          </div>

          <div className="inline-flex rounded-xl bg-white border border-amber-200 p-1">
            <button
              type="button"
              onClick={() => setBonusMode("app-quiz")}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                bonusMode === "app-quiz"
                  ? "bg-amber-500 text-white"
                  : "text-slate-700 hover:bg-amber-50"
              }`}
            >
              App đố bé
            </button>
            <button
              type="button"
              onClick={() => setBonusMode("partner")}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                bonusMode === "partner"
                  ? "bg-amber-500 text-white"
                  : "text-slate-700 hover:bg-amber-50"
              }`}
            >
              Bé đố bố mẹ / bạn
            </button>
          </div>
        </div>

        {bonusMode === "app-quiz" ? (
          <div className="rounded-2xl bg-white border border-amber-200 p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-amber-700 uppercase">
                  Đoán từ qua gợi ý:
                </div>
                <p className="text-base font-extrabold text-slate-900 mt-1">
                  “{quizState.target.clueEn}”
                </p>
                {showVi && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    {quizState.target.clueVi}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => speakEnglish(quizState.target.clueEn)}
                className="text-slate-400 hover:text-amber-600 cursor-pointer shrink-0"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {quizState.choices.map((word) => {
                const isRight = word === quizState.target.word;
                const selected = quizPicked === word;
                let cls =
                  "bg-slate-50 border-slate-200 text-slate-800 hover:border-amber-400";
                if (quizPicked) {
                  if (isRight) cls = "bg-emerald-600 border-emerald-700 text-white";
                  else if (selected) cls = "bg-rose-600 border-rose-700 text-white";
                }
                return (
                  <button
                    key={word}
                    type="button"
                    disabled={quizPicked !== null}
                    onClick={() => {
                      setQuizPicked(word);
                      speakEnglish(word);
                    }}
                    className={`rounded-xl border-2 px-3 py-2 text-sm font-extrabold transition cursor-pointer ${cls}`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="text-xs font-bold text-slate-600">
                {quizPicked
                  ? quizPicked === quizState.target.word
                    ? `🎉 Chính xác! ${quizState.target.word} = ${quizState.target.meaningVi}.`
                    : `Chưa đúng rồi! Đáp án là ${quizState.target.word} (${quizState.target.meaningVi}).`
                  : "Chọn 1 trong 4 đáp án trên."}
              </div>
              <button
                type="button"
                onClick={handleNextQuiz}
                className="inline-flex items-center gap-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 text-xs font-extrabold cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Câu đố khác
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-amber-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-600">
                Chọn 1 từ bí mật để bé miêu tả cho bố mẹ/bạn đoán:
              </span>
              <button
                type="button"
                onClick={() =>
                  setPartnerWord(
                    WORD_HUNT_WORDS[Math.floor(Math.random() * WORD_HUNT_WORDS.length)]
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 px-2.5 py-1 text-xs font-extrabold cursor-pointer"
              >
                <Shuffle className="w-3 h-3" />
                Bốc ngẫu nhiên
              </button>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
              <div className="text-xs font-bold text-amber-800 uppercase">
                Từ bí mật của bé:
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-2xl font-extrabold text-slate-900">
                  {partnerWord.word}
                </span>
                <span className="text-sm font-bold text-amber-900">
                  ({partnerWord.meaningVi})
                </span>
                <button
                  type="button"
                  onClick={() => speakEnglish(partnerWord.word)}
                  className="text-amber-700 hover:text-amber-900 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-700 mt-2">
                <strong>Gợi ý mẫu bé có thể đọc:</strong> “{partnerWord.clueEn}” ({partnerWord.clueVi})
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
