import { useState, type DragEvent } from "react";
import {
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Volume2,
  XCircle,
} from "lucide-react";
import {
  BODY_SYSTEMS_DATA,
  DIGESTION_DATA,
  LUNCH_TRAY_DATA,
  type BodySystemLetter,
  type FoodGroupId,
} from "../../data/science/grade3ScienceRevision";
import { speakEnglish } from "../../utils/speech";
import type { ScienceActivityId, ScienceActivityRecord } from "../../utils/storage";
import { BodySystemSvg, DigestiveDiagramSvg } from "./ScienceIllustrations";

interface LunchToLungsViewProps {
  activities: Partial<Record<ScienceActivityId, ScienceActivityRecord>>;
  showVi: boolean;
  onActivityChecked: (
    activityId: ScienceActivityId,
    correctCount: number,
    totalItems: number
  ) => void;
}

function normalizeAnswer(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, " ");
}

function ActivityBadge({ record }: { record?: ScienceActivityRecord }) {
  if (!record) return null;
  if (record.completed) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-xs font-extrabold">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Hoàn thành ({record.bestCorrect}/{record.totalItems})
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-xs font-bold">
      Tốt nhất: {record.bestCorrect}/{record.totalItems}
    </span>
  );
}

export function LunchToLungsView({
  activities,
  showVi,
  onActivityChecked,
}: LunchToLungsViewProps) {
  // === Activity 1: Sort the lunch tray ===
  const [selectedFoodId, setSelectedFoodId] = useState<string | null>(null);
  const [foodPlacements, setFoodPlacements] = useState<Record<string, FoodGroupId>>({});
  const [missingFoodInput, setMissingFoodInput] = useState("");
  const [act1Checked, setAct1Checked] = useState(false);
  const [act1Hint, setAct1Hint] = useState(false);

  const unplacedFoods = LUNCH_TRAY_DATA.foods.filter((f) => !foodPlacements[f.id]);

  const placeFood = (foodId: string, groupId: FoodGroupId) => {
    setFoodPlacements((prev) => ({ ...prev, [foodId]: groupId }));
    setSelectedFoodId(null);
    setAct1Checked(false);
  };

  const removeFood = (foodId: string) => {
    setFoodPlacements((prev) => {
      const next = { ...prev };
      delete next[foodId];
      return next;
    });
    setAct1Checked(false);
  };

  const handleDropOnGroup = (e: DragEvent<HTMLDivElement>, groupId: FoodGroupId) => {
    e.preventDefault();
    const foodId = e.dataTransfer.getData("text/plain");
    if (foodId && LUNCH_TRAY_DATA.foods.some((f) => f.id === foodId)) {
      placeFood(foodId, groupId);
    }
  };

  const missingNorm = normalizeAnswer(missingFoodInput);
  const isMissingCorrect = LUNCH_TRAY_DATA.acceptedMissingFoods.includes(missingNorm);

  const checkActivity1 = () => {
    setAct1Checked(true);
    let correct = 0;
    for (const food of LUNCH_TRAY_DATA.foods) {
      if (foodPlacements[food.id] === food.groupId) correct += 1;
    }
    if (isMissingCorrect) correct += 1;
    onActivityChecked("act-1-lunch-tray", correct, 7);
  };

  const resetActivity1 = () => {
    setFoodPlacements({});
    setSelectedFoodId(null);
    setMissingFoodInput("");
    setAct1Checked(false);
  };

  // === Activity 2: Follow a bite of food ===
  const [activeSlot, setActiveSlot] = useState<7 | 8 | 9 | 10 | null>(7);
  const [slotValues, setSlotValues] = useState<Record<7 | 8 | 9 | 10, string>>({
    7: "",
    8: "",
    9: "",
    10: "",
  });
  const [circleChoice, setCircleChoice] = useState<8 | 9 | 10 | null>(null);
  const [act2Checked, setAct2Checked] = useState(false);
  const [act2Hint, setAct2Hint] = useState(false);

  const pickWordForSlot = (word: string) => {
    const target =
      activeSlot ??
      ([7, 8, 9, 10] as const).find((s) => !slotValues[s].trim()) ??
      7;
    setSlotValues((prev) => ({ ...prev, [target]: word }));
    setAct2Checked(false);
    // Advance to next empty slot
    const order: (7 | 8 | 9 | 10)[] = [7, 8, 9, 10];
    const nextEmpty = order.find((s) => s !== target && !slotValues[s].trim());
    setActiveSlot(nextEmpty ?? null);
  };

  const slotStatuses: Partial<Record<7 | 8 | 9 | 10, "correct" | "wrong">> = {};
  if (act2Checked) {
    for (const def of DIGESTION_DATA.slots) {
      const val = normalizeAnswer(slotValues[def.slot]);
      slotStatuses[def.slot] = def.acceptedAnswers.includes(val) ? "correct" : "wrong";
    }
  }

  const checkActivity2 = () => {
    setAct2Checked(true);
    let correct = 0;
    for (const def of DIGESTION_DATA.slots) {
      if (def.acceptedAnswers.includes(normalizeAnswer(slotValues[def.slot]))) {
        correct += 1;
      }
    }
    if (circleChoice === DIGESTION_DATA.circleCorrect) correct += 1;
    onActivityChecked("act-2-digestion", correct, 5);
  };

  const resetActivity2 = () => {
    setSlotValues({ 7: "", 8: "", 9: "", 10: "" });
    setCircleChoice(null);
    setActiveSlot(7);
    setAct2Checked(false);
  };

  // === Activity 3: Name the body systems ===
  const [systemChoices, setSystemChoices] = useState<Record<string, BodySystemLetter | "">>({});
  const [act3Checked, setAct3Checked] = useState(false);
  const [act3Hint, setAct3Hint] = useState(false);

  const checkActivity3 = () => {
    setAct3Checked(true);
    let correct = 0;
    for (const pic of BODY_SYSTEMS_DATA.pictures) {
      if (systemChoices[pic.id] === pic.correctLetter) correct += 1;
    }
    onActivityChecked("act-3-body-systems", correct, 4);
  };

  const resetActivity3 = () => {
    setSystemChoices({});
    setAct3Checked(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-sky-50 border border-sky-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            From lunch to your lungs
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Trang 2/4 • Hoàn thành cả 3 bài tập để nhận +5 sao mỗi bài!
          </p>
        </div>
        <button
          type="button"
          onClick={() => speakEnglish("From lunch to your lungs")}
          className="inline-flex items-center gap-1 rounded-xl bg-white border border-sky-200 px-3 py-1.5 text-xs font-bold text-sky-800 cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" />
          Nghe tiêu đề
        </button>
      </div>

      {/* ACTIVITY 1: Sort the lunch tray */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-xl bg-slate-900 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
              1
            </span>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900">
                {LUNCH_TRAY_DATA.titleEn}
              </h3>
              <p className="text-sm text-slate-600">{LUNCH_TRAY_DATA.instructionEn}</p>
              {showVi && (
                <p className="text-xs text-teal-700 font-semibold mt-0.5">
                  {LUNCH_TRAY_DATA.titleVi} — {LUNCH_TRAY_DATA.instructionVi}
                </p>
              )}
            </div>
          </div>
          <ActivityBadge record={activities["act-1-lunch-tray"]} />
        </div>

        {/* Unplaced food tray */}
        <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-300 p-3.5">
          <div className="text-xs font-bold text-slate-500 mb-2">
            {unplacedFoods.length > 0
              ? "Chọn (hoặc kéo thả) từng món ăn vào đúng nhóm bên dưới:"
              : "Bé đã xếp hết 6 món ăn! Bấm vào món đã xếp nếu muốn chuyển nhóm khác."}
          </div>
          <div className="flex flex-wrap gap-2">
            {unplacedFoods.map((food) => {
              const selected = selectedFoodId === food.id;
              return (
                <button
                  key={food.id}
                  type="button"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", food.id)}
                  onClick={() => setSelectedFoodId(selected ? null : food.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-extrabold border-2 transition cursor-pointer ${
                    selected
                      ? "bg-indigo-600 text-white border-indigo-700 scale-105 shadow-sm"
                      : "bg-white text-slate-800 border-slate-200 hover:border-indigo-400"
                  }`}
                >
                  <span>{food.emoji}</span>
                  <span>{food.label}</span>
                  {showVi && (
                    <span className={`text-xs font-semibold ${selected ? "text-indigo-100" : "text-slate-400"}`}>
                      ({food.vi})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Group Buckets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {LUNCH_TRAY_DATA.groups.map((group) => {
            const placed = LUNCH_TRAY_DATA.foods.filter(
              (f) => foodPlacements[f.id] === group.id
            );
            return (
              <div
                key={group.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDropOnGroup(e, group.id)}
                onClick={() => {
                  if (selectedFoodId) placeFood(selectedFoodId, group.id);
                }}
                className={`rounded-2xl border-2 p-3.5 min-h-32 transition ${group.colorClass} ${
                  selectedFoodId ? "cursor-pointer ring-2 ring-indigo-300 hover:scale-[1.01]" : ""
                }`}
              >
                <div className="font-extrabold text-sm text-center">{group.titleEn}</div>
                {showVi && (
                  <div className="text-[11px] font-semibold text-center opacity-80">
                    {group.titleVi}
                  </div>
                )}
                <div className="mt-3 space-y-2">
                  {placed.map((food) => {
                    const isCorrect = food.groupId === group.id;
                    return (
                      <button
                        key={food.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFood(food.id);
                        }}
                        title="Bấm để lấy món ra lại"
                        className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-sm font-bold border bg-white cursor-pointer ${
                          act1Checked
                            ? isCorrect
                              ? "border-emerald-500 text-emerald-800"
                              : "border-rose-500 text-rose-800"
                            : "border-slate-200 text-slate-800 hover:border-slate-400"
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <span>{food.emoji}</span>
                          {food.label}
                        </span>
                        {act1Checked &&
                          (isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-600" />
                          ))}
                      </button>
                    );
                  })}
                  {placed.length === 0 && (
                    <div className="text-center text-xs opacity-60 py-4">
                      {selectedFoodId ? "Bấm vào đây để thả món" : "Chưa có món ăn"}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Nam follow-up question */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
          <div>
            <div className="font-bold text-sm sm:text-base text-slate-900">
              {LUNCH_TRAY_DATA.followUpPromptEn}
            </div>
            {showVi && (
              <div className="text-xs text-teal-700 font-semibold mt-0.5">
                {LUNCH_TRAY_DATA.followUpPromptVi}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={missingFoodInput}
              onChange={(e) => {
                setMissingFoodInput(e.target.value);
                setAct1Checked(false);
              }}
              placeholder="Ví dụ: apples hoặc carrots..."
              className={`rounded-xl border-2 px-3.5 py-2 text-sm font-bold bg-white outline-none w-56 ${
                act1Checked
                  ? isMissingCorrect
                    ? "border-emerald-500 text-emerald-800"
                    : "border-rose-500 text-rose-800"
                  : "border-slate-300 focus:border-teal-500"
              }`}
            />
            {act1Checked &&
              (isMissingCorrect ? (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" /> Đúng rồi! Nhóm trái cây và rau củ.
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-700">
                  <XCircle className="w-4 h-4" /> Chưa đúng. Gợi ý: apples hoặc carrots!
                </span>
              ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500 mr-1">Chọn nhanh:</span>
            {LUNCH_TRAY_DATA.foods.map((food) => (
              <button
                key={food.id}
                type="button"
                onClick={() => {
                  setMissingFoodInput(food.label);
                  setAct1Checked(false);
                }}
                className="rounded-lg bg-white hover:bg-emerald-50 border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700 cursor-pointer"
              >
                {food.emoji} {food.label}
              </button>
            ))}
          </div>
        </div>

        {act1Hint && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-semibold text-amber-900">
            💡 {LUNCH_TRAY_DATA.followUpHintVi}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={checkActivity1}
            className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 text-sm font-extrabold shadow-xs cursor-pointer"
          >
            Kiểm tra đáp án
          </button>
          <button
            type="button"
            onClick={() => setAct1Hint((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            Gợi ý
          </button>
          <button
            type="button"
            onClick={resetActivity1}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm lại
          </button>
        </div>
      </section>

      {/* ACTIVITY 2: Follow a bite of food */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-xl bg-slate-900 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
              2
            </span>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900">
                {DIGESTION_DATA.titleEn}
              </h3>
              <p className="text-sm text-slate-600">{DIGESTION_DATA.instructionEn}</p>
              {showVi && (
                <p className="text-xs text-teal-700 font-semibold mt-0.5">
                  {DIGESTION_DATA.titleVi} — {DIGESTION_DATA.instructionVi}
                </p>
              )}
            </div>
          </div>
          <ActivityBadge record={activities["act-2-digestion"]} />
        </div>

        {/* Word bank */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-indigo-50/70 border border-indigo-200 p-3">
          <span className="text-xs font-bold text-indigo-800 mr-1">Ngân hàng từ:</span>
          {DIGESTION_DATA.wordBank.map((word) => {
            const used = Object.values(slotValues).some(
              (v) => normalizeAnswer(v) === word.toLowerCase()
            );
            return (
              <button
                key={word}
                type="button"
                onClick={() => pickWordForSlot(word)}
                className={`rounded-xl px-3 py-1.5 text-sm font-extrabold border transition cursor-pointer ${
                  used
                    ? "bg-white/60 text-slate-400 border-slate-200 line-through"
                    : "bg-white text-indigo-900 border-indigo-300 hover:bg-indigo-600 hover:text-white"
                }`}
              >
                {word}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-center">
          <DigestiveDiagramSvg
            values={slotValues}
            status={act2Checked ? slotStatuses : undefined}
            activeSlot={activeSlot}
            onSelectSlot={(s) => setActiveSlot(s)}
          />

          <div className="space-y-2.5">
            {DIGESTION_DATA.slots.map((def) => {
              const st = slotStatuses[def.slot];
              const isSelected = activeSlot === def.slot;
              return (
                <div
                  key={def.slot}
                  onClick={() => setActiveSlot(def.slot)}
                  className={`flex items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 transition cursor-pointer ${
                    st === "correct"
                      ? "bg-emerald-50 border-emerald-400"
                      : st === "wrong"
                        ? "bg-rose-50 border-rose-400"
                        : isSelected
                          ? "bg-sky-50 border-sky-400"
                          : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <span className="w-7 h-7 rounded-lg bg-slate-900 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                    {def.slot}
                  </span>
                  <input
                    type="text"
                    value={slotValues[def.slot]}
                    onFocus={() => setActiveSlot(def.slot)}
                    onChange={(e) => {
                      setSlotValues((prev) => ({
                        ...prev,
                        [def.slot]: e.target.value,
                      }));
                      setAct2Checked(false);
                    }}
                    placeholder="Bấm chọn từ hoặc tự gõ..."
                    className="flex-1 bg-transparent font-extrabold text-sm text-slate-900 outline-none"
                  />
                  {st === "correct" && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                  {st === "wrong" && (
                    <span className="text-[11px] font-bold text-rose-700 shrink-0">
                      Đáp án: {def.correctAnswer}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Circle sub-question */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold text-sm sm:text-base text-slate-900">
              {DIGESTION_DATA.circlePromptEn}
            </div>
            {showVi && (
              <div className="text-xs text-teal-700 font-semibold">
                {DIGESTION_DATA.circlePromptVi}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            {DIGESTION_DATA.circleOptions.map((num) => {
              const selected = circleChoice === num;
              const isCorrect = num === DIGESTION_DATA.circleCorrect;
              let cls = "bg-white border-slate-300 text-slate-800 hover:border-teal-500";
              if (act2Checked && selected) {
                cls = isCorrect
                  ? "bg-emerald-600 border-emerald-700 text-white"
                  : "bg-rose-600 border-rose-700 text-white";
              } else if (selected) {
                cls = "bg-teal-600 border-teal-700 text-white ring-2 ring-teal-300";
              }
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    setCircleChoice(num);
                    setAct2Checked(false);
                  }}
                  className={`w-11 h-11 rounded-full border-2 font-extrabold text-base transition cursor-pointer ${cls}`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </div>

        {act2Checked && circleChoice !== DIGESTION_DATA.circleCorrect && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-800">
            {DIGESTION_DATA.circleExplainVi}
          </div>
        )}

        {act2Hint && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-semibold text-amber-900 space-y-1">
            <div>💡 Đường đi của thức ăn từ trên xuống dưới: 7 mouth (miệng) → 8 esophagus (thực quản) → 9 stomach (dạ dày) → 10 small intestine (ruột non).</div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={checkActivity2}
            className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 text-sm font-extrabold shadow-xs cursor-pointer"
          >
            Kiểm tra đáp án
          </button>
          <button
            type="button"
            onClick={() => setAct2Hint((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            Gợi ý
          </button>
          <button
            type="button"
            onClick={resetActivity2}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm lại
          </button>
        </div>
      </section>

      {/* ACTIVITY 3: Name the body systems */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-xl bg-slate-900 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
              3
            </span>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900">
                {BODY_SYSTEMS_DATA.titleEn}
              </h3>
              <p className="text-sm text-slate-600">{BODY_SYSTEMS_DATA.instructionEn}</p>
              {showVi && (
                <p className="text-xs text-teal-700 font-semibold mt-0.5">
                  {BODY_SYSTEMS_DATA.titleVi} — {BODY_SYSTEMS_DATA.instructionVi}
                </p>
              )}
            </div>
          </div>
          <ActivityBadge record={activities["act-3-body-systems"]} />
        </div>

        {/* Legend A-D */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {BODY_SYSTEMS_DATA.legend.map((item) => (
            <button
              key={item.letter}
              type="button"
              onClick={() => speakEnglish(item.labelEn)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50 px-3 py-2 text-left cursor-pointer"
            >
              <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                {item.letter}
              </span>
              <div className="min-w-0">
                <div className="font-extrabold text-sm text-slate-900 truncate">
                  {item.labelEn}
                </div>
                {showVi && (
                  <div className="text-[11px] text-slate-500">{item.labelVi}</div>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* 4 System Picture Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BODY_SYSTEMS_DATA.pictures.map((pic) => {
            const chosen = systemChoices[pic.id] || "";
            const isCorrect = chosen === pic.correctLetter;
            return (
              <div
                key={pic.id}
                className={`rounded-2xl border-2 p-4 flex flex-col items-center gap-3 transition ${
                  act3Checked
                    ? isCorrect
                      ? "bg-emerald-50/70 border-emerald-400"
                      : "bg-rose-50/70 border-rose-400"
                    : "bg-white border-slate-200"
                }`}
              >
                <BodySystemSvg system={pic.svgType} className="w-28 h-32" />
                <div className="grid grid-cols-4 gap-1.5 w-full">
                  {(["A", "B", "C", "D"] as const).map((letter) => (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => {
                        setSystemChoices((prev) => ({ ...prev, [pic.id]: letter }));
                        setAct3Checked(false);
                      }}
                      className={`rounded-lg py-1.5 text-sm font-extrabold border transition cursor-pointer ${
                        chosen === letter
                          ? "bg-indigo-600 text-white border-indigo-700"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-400"
                      }`}
                    >
                      {letter}
                    </button>
                  ))}
                </div>
                {act3Checked && (
                  <div
                    className={`text-xs font-extrabold ${
                      isCorrect ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {isCorrect ? "✓ Chính xác!" : `✗ Đáp án đúng: ${pic.correctLetter}`}
                  </div>
                )}
                {act3Hint && (
                  <div className="text-[11px] text-amber-800 text-center bg-amber-50 rounded-lg px-2 py-1">
                    {pic.hintVi}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={checkActivity3}
            className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 text-sm font-extrabold shadow-xs cursor-pointer"
          >
            Kiểm tra đáp án
          </button>
          <button
            type="button"
            onClick={() => setAct3Hint((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            Gợi ý
          </button>
          <button
            type="button"
            onClick={resetActivity3}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm lại
          </button>
        </div>
      </section>
    </div>
  );
}
