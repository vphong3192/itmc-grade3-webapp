import { useState } from "react";
import {
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Volume2,
  XCircle,
} from "lucide-react";
import {
  BODY_RIDDLES_DATA,
  PLANT_FOOD_DATA,
  POLLUTION_PATROL_DATA,
  WHO_EATS_WHAT_DATA,
  type DietLetter,
} from "../../data/science/grade3ScienceRevision";
import { speakEnglish } from "../../utils/speech";
import type { ScienceActivityId, ScienceActivityRecord } from "../../utils/storage";
import { AnimalDietSvg } from "./ScienceIllustrations";

interface LivingEnvironmentViewProps {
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

export function LivingEnvironmentView({
  activities,
  showVi,
  onActivityChecked,
}: LivingEnvironmentViewProps) {
  // === Activity 4: Solve the body riddles ===
  const [riddleAnswers, setRiddleAnswers] = useState<Record<string, string>>({});
  const [showRiddleBank, setShowRiddleBank] = useState(false);
  const [act4Checked, setAct4Checked] = useState(false);

  const checkActivity4 = () => {
    setAct4Checked(true);
    let correct = 0;
    for (const item of BODY_RIDDLES_DATA.items) {
      if (item.acceptedAnswers.includes(normalizeAnswer(riddleAnswers[item.id] ?? ""))) {
        correct += 1;
      }
    }
    onActivityChecked("act-4-body-riddles", correct, 3);
  };

  // === Activity 5: How does a plant make food? ===
  const [plantAnswers, setPlantAnswers] = useState<Record<string, string>>({});
  const [activePlantId, setActivePlantId] = useState<string | null>("plant-1");
  const [act5Checked, setAct5Checked] = useState(false);

  const pickPlantWord = (word: string) => {
    const target =
      activePlantId ??
      PLANT_FOOD_DATA.items.find((it) => !(plantAnswers[it.id] ?? "").trim())?.id ??
      "plant-1";
    setPlantAnswers((prev) => ({ ...prev, [target]: word }));
    setAct5Checked(false);
    const nextEmpty = PLANT_FOOD_DATA.items.find(
      (it) => it.id !== target && !(plantAnswers[it.id] ?? "").trim()
    );
    setActivePlantId(nextEmpty?.id ?? null);
  };

  const checkActivity5 = () => {
    setAct5Checked(true);
    let correct = 0;
    for (const item of PLANT_FOOD_DATA.items) {
      if (normalizeAnswer(plantAnswers[item.id] ?? "") === item.correctAnswer) {
        correct += 1;
      }
    }
    onActivityChecked("act-5-plant-food", correct, 4);
  };

  // === Activity 6: Who eats what? ===
  const [dietChoices, setDietChoices] = useState<Record<string, DietLetter | "">>({});
  const [act6Checked, setAct6Checked] = useState(false);

  const checkActivity6 = () => {
    setAct6Checked(true);
    let correct = 0;
    for (const a of WHO_EATS_WHAT_DATA.animals) {
      if (dietChoices[a.id] === a.correct) correct += 1;
    }
    onActivityChecked("act-6-who-eats-what", correct, 3);
  };

  // === Activity 7: Pollution patrol ===
  const [pollutionChoices, setPollutionChoices] = useState<Record<string, string>>({});
  const [act7Checked, setAct7Checked] = useState(false);

  const checkActivity7 = () => {
    setAct7Checked(true);
    let correct = 0;
    for (const row of POLLUTION_PATROL_DATA.rows) {
      if (pollutionChoices[row.id] === row.correct) correct += 1;
    }
    onActivityChecked("act-7-pollution", correct, 5);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-lime-50 border border-lime-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Living things and our environment
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Trang 3/4 • Hoàn thành cả 4 bài luyện tập để nhận +5 sao mỗi bài!
          </p>
        </div>
        <button
          type="button"
          onClick={() => speakEnglish("Living things and our environment")}
          className="inline-flex items-center gap-1 rounded-xl bg-white border border-lime-300 px-3 py-1.5 text-xs font-bold text-lime-800 cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" />
          Nghe tiêu đề
        </button>
      </div>

      {/* ACTIVITY 4: Solve the body riddles */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-xl bg-slate-900 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
              4
            </span>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900">
                {BODY_RIDDLES_DATA.titleEn}
              </h3>
              <p className="text-sm text-slate-600">{BODY_RIDDLES_DATA.instructionEn}</p>
              {showVi && (
                <p className="text-xs text-teal-700 font-semibold mt-0.5">
                  {BODY_RIDDLES_DATA.titleVi} — {BODY_RIDDLES_DATA.instructionVi}
                </p>
              )}
            </div>
          </div>
          <ActivityBadge record={activities["act-4-body-riddles"]} />
        </div>

        {showRiddleBank && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3">
            <span className="text-xs font-bold text-amber-800">Gợi ý từ vựng:</span>
            {BODY_RIDDLES_DATA.helperBank.map((w) => (
              <span
                key={w}
                className="rounded-lg bg-white border border-amber-300 px-2.5 py-1 text-xs font-extrabold text-amber-900"
              >
                {w}
              </span>
            ))}
          </div>
        )}

        <div className="space-y-3">
          {BODY_RIDDLES_DATA.items.map((item) => {
            const val = riddleAnswers[item.id] ?? "";
            const isCorrect = item.acceptedAnswers.includes(normalizeAnswer(val));
            return (
              <div
                key={item.id}
                className={`rounded-2xl border-2 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  act4Checked
                    ? isCorrect
                      ? "bg-emerald-50 border-emerald-400"
                      : "bg-rose-50 border-rose-400"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm sm:text-base text-slate-900">
                      {item.riddleEn}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakEnglish(item.riddleEn)}
                      className="text-slate-400 hover:text-teal-600 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  {showVi && (
                    <div className="text-xs text-slate-500">{item.riddleVi}</div>
                  )}
                  {act4Checked && (
                    <div
                      className={`text-xs font-bold pt-1 ${
                        isCorrect ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {isCorrect ? `✓ ${item.explainVi}` : `✗ Đáp án: ${item.correctAnswer} — ${item.explainVi}`}
                    </div>
                  )}
                </div>
                <input
                  type="text"
                  value={val}
                  onChange={(e) => {
                    setRiddleAnswers((prev) => ({ ...prev, [item.id]: e.target.value }));
                    setAct4Checked(false);
                  }}
                  placeholder="Viết tên cơ quan..."
                  className="rounded-xl border-2 border-slate-300 focus:border-teal-500 bg-white px-3.5 py-2 text-sm font-extrabold text-slate-900 outline-none sm:w-52 shrink-0"
                />
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={checkActivity4}
            className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 text-sm font-extrabold shadow-xs cursor-pointer"
          >
            Kiểm tra đáp án
          </button>
          <button
            type="button"
            onClick={() => setShowRiddleBank((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            {showRiddleBank ? "Ẩn ngân hàng từ gợi ý" : "Hiện ngân hàng từ gợi ý"}
          </button>
          <button
            type="button"
            onClick={() => {
              setRiddleAnswers({});
              setAct4Checked(false);
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm lại
          </button>
        </div>
      </section>

      {/* ACTIVITY 5: How does a plant make food? */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-xl bg-slate-900 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
              5
            </span>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900">
                {PLANT_FOOD_DATA.titleEn}
              </h3>
              <p className="text-sm text-slate-600">{PLANT_FOOD_DATA.instructionEn}</p>
              {showVi && (
                <p className="text-xs text-teal-700 font-semibold mt-0.5">
                  {PLANT_FOOD_DATA.titleVi} — {PLANT_FOOD_DATA.instructionVi}
                </p>
              )}
            </div>
          </div>
          <ActivityBadge record={activities["act-5-plant-food"]} />
        </div>

        {/* 5-word bank (1 extra) */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-lime-50 border border-lime-200 p-3">
          <span className="text-xs font-bold text-lime-900 mr-1">
            Ngân hàng từ (dư 1 từ):
          </span>
          {PLANT_FOOD_DATA.wordBank.map((word) => {
            const used = Object.values(plantAnswers).some(
              (v) => normalizeAnswer(v) === word.toLowerCase()
            );
            return (
              <button
                key={word}
                type="button"
                onClick={() => pickPlantWord(word)}
                className={`rounded-xl px-3 py-1.5 text-sm font-extrabold border transition cursor-pointer ${
                  used
                    ? "bg-white/60 text-slate-400 border-slate-200 line-through"
                    : "bg-white text-lime-900 border-lime-400 hover:bg-lime-600 hover:text-white"
                }`}
              >
                {word}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {PLANT_FOOD_DATA.items.map((item) => {
            const val = plantAnswers[item.id] ?? "";
            const isCorrect = normalizeAnswer(val) === item.correctAnswer;
            const isActive = activePlantId === item.id;
            return (
              <div
                key={item.id}
                onClick={() => setActivePlantId(item.id)}
                className={`rounded-xl border-2 px-4 py-3 space-y-1 transition cursor-pointer ${
                  act5Checked
                    ? isCorrect
                      ? "bg-emerald-50 border-emerald-400"
                      : "bg-rose-50 border-rose-400"
                    : isActive
                      ? "bg-sky-50 border-sky-400"
                      : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="text-sm sm:text-base font-medium text-slate-900 leading-relaxed flex flex-wrap items-center gap-1.5">
                  <span>{item.beforeEn}</span>
                  <input
                    type="text"
                    value={val}
                    onFocus={() => setActivePlantId(item.id)}
                    onChange={(e) => {
                      setPlantAnswers((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }));
                      setAct5Checked(false);
                    }}
                    placeholder="________"
                    className="rounded-lg border-b-2 border-slate-400 focus:border-teal-600 bg-white px-2.5 py-0.5 text-sm font-extrabold text-teal-900 outline-none w-40 text-center"
                  />
                  <span>{item.afterEn}</span>
                  {act5Checked &&
                    (isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600" />
                    ))}
                </div>
                {showVi && (
                  <div className="text-xs text-slate-500">{item.vi}</div>
                )}
                {act5Checked && !isCorrect && (
                  <div className="text-xs font-bold text-rose-700">
                    Đáp án đúng: {item.correctAnswer} — {item.explainVi}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {act5Checked && (
          <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-2.5 text-xs font-semibold text-sky-900">
            🌿 {PLANT_FOOD_DATA.extraWordNoteVi}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={checkActivity5}
            className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 text-sm font-extrabold shadow-xs cursor-pointer"
          >
            Kiểm tra đáp án
          </button>
          <button
            type="button"
            onClick={() => {
              setPlantAnswers({});
              setActivePlantId("plant-1");
              setAct5Checked(false);
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm lại
          </button>
        </div>
      </section>

      {/* ACTIVITY 6: Who eats what? */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-xl bg-slate-900 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
              6
            </span>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900">
                {WHO_EATS_WHAT_DATA.titleEn}
              </h3>
              <p className="text-sm text-slate-600">{WHO_EATS_WHAT_DATA.instructionEn}</p>
              {showVi && (
                <p className="text-xs text-teal-700 font-semibold mt-0.5">
                  {WHO_EATS_WHAT_DATA.titleVi} — {WHO_EATS_WHAT_DATA.instructionVi}
                </p>
              )}
            </div>
          </div>
          <ActivityBadge record={activities["act-6-who-eats-what"]} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {WHO_EATS_WHAT_DATA.animals.map((animal) => {
            const chosen = dietChoices[animal.id] || "";
            const isCorrect = chosen === animal.correct;
            return (
              <div
                key={animal.id}
                className={`rounded-2xl border-2 p-3.5 space-y-3 transition ${
                  act6Checked
                    ? isCorrect
                      ? "bg-emerald-50 border-emerald-400"
                      : "bg-rose-50 border-rose-400"
                    : "bg-white border-slate-200"
                }`}
              >
                <AnimalDietSvg animal={animal.svgType} />
                <div className="text-center">
                  <div className="font-extrabold text-sm text-slate-900">
                    {animal.labelEn}
                  </div>
                  {showVi && (
                    <div className="text-xs text-slate-500">{animal.labelVi}</div>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {WHO_EATS_WHAT_DATA.options.map((opt) => (
                    <button
                      key={opt.letter}
                      type="button"
                      onClick={() => {
                        setDietChoices((prev) => ({ ...prev, [animal.id]: opt.letter }));
                        setAct6Checked(false);
                      }}
                      title={`${opt.labelEn} (${opt.labelVi})`}
                      className={`rounded-xl py-2 text-center border transition cursor-pointer ${
                        chosen === opt.letter
                          ? "bg-teal-600 text-white border-teal-700"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:border-teal-400"
                      }`}
                    >
                      <div className="font-extrabold text-base leading-none">
                        {opt.letter}
                      </div>
                      <div
                        className={`text-[10px] font-semibold mt-0.5 ${
                          chosen === opt.letter ? "text-teal-100" : "text-slate-500"
                        }`}
                      >
                        {showVi ? opt.labelVi : opt.labelEn.slice(0, 6)}
                      </div>
                    </button>
                  ))}
                </div>
                {act6Checked && (
                  <div
                    className={`text-xs font-bold text-center ${
                      isCorrect ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {isCorrect ? `✓ ${animal.explainVi}` : `✗ ${animal.explainVi}`}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={checkActivity6}
            className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 text-sm font-extrabold shadow-xs cursor-pointer"
          >
            Kiểm tra đáp án
          </button>
          <button
            type="button"
            onClick={() => {
              setDietChoices({});
              setAct6Checked(false);
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm lại
          </button>
        </div>
      </section>

      {/* ACTIVITY 7: Pollution patrol */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-xl bg-slate-900 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
              7
            </span>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900">
                {POLLUTION_PATROL_DATA.titleEn}
              </h3>
              <p className="text-sm text-slate-600">
                {POLLUTION_PATROL_DATA.instructionEn}
              </p>
              {showVi && (
                <p className="text-xs text-teal-700 font-semibold mt-0.5">
                  {POLLUTION_PATROL_DATA.titleVi} — {POLLUTION_PATROL_DATA.instructionVi}
                </p>
              )}
            </div>
          </div>
          <ActivityBadge record={activities["act-7-pollution"]} />
        </div>

        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden">
          {POLLUTION_PATROL_DATA.rows.map((row) => {
            const chosen = pollutionChoices[row.id];
            const isCorrect = chosen === row.correct;
            return (
              <div
                key={row.id}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  act7Checked
                    ? isCorrect
                      ? "bg-emerald-50/70"
                      : "bg-rose-50/70"
                    : "bg-white"
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm sm:text-base text-slate-900">
                      {row.promptEn}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakEnglish(row.promptEn)}
                      className="text-slate-400 hover:text-teal-600 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {showVi && (
                    <div className="text-xs text-slate-500">{row.promptVi}</div>
                  )}
                  {act7Checked && (
                    <div
                      className={`text-xs font-bold ${
                        isCorrect ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {isCorrect ? `✓ ${row.explainVi}` : `✗ ${row.explainVi}`}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {row.options.map((opt) => {
                    const selected = chosen === opt;
                    const optIsRight = opt === row.correct;
                    let cls =
                      "bg-slate-50 text-slate-700 border-slate-300 hover:border-teal-500";
                    if (act7Checked && selected) {
                      cls = optIsRight
                        ? "bg-emerald-600 text-white border-emerald-700 ring-2 ring-emerald-300"
                        : "bg-rose-600 text-white border-rose-700 ring-2 ring-rose-300";
                    } else if (selected) {
                      cls = "bg-teal-600 text-white border-teal-700 ring-2 ring-teal-300";
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setPollutionChoices((prev) => ({ ...prev, [row.id]: opt }));
                          setAct7Checked(false);
                        }}
                        className={`rounded-full border-2 px-4 py-1.5 text-sm font-extrabold transition cursor-pointer ${cls}`}
                      >
                        {opt}
                        {showVi && (
                          <span className="ml-1 text-[11px] font-semibold opacity-85">
                            ({POLLUTION_PATROL_DATA.optionLabelsVi[opt]})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={checkActivity7}
            className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 text-sm font-extrabold shadow-xs cursor-pointer"
          >
            Kiểm tra đáp án
          </button>
          <button
            type="button"
            onClick={() => {
              setPollutionChoices({});
              setAct7Checked(false);
            }}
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
