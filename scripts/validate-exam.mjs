import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const EXAMS_DIR = path.join(ROOT, "src", "data", "exams");
const GLOSSARY_PATH = path.join(ROOT, "src", "data", "glossary.ts");
const PUBLIC_DIR = path.join(ROOT, "public");

const VALID_SOURCE_TYPES = new Set(["official", "worksheet", "ai-generated", "topic-drill"]);
const VALID_DIFFICULTIES = new Set(["easy", "standard", "challenge"]);
const VALID_SECTIONS = new Set(["part1", "part2", "part3", "bonus"]);
const VALID_KINDS = new Set(["multiple-choice", "short-answer"]);
const VALID_PROBLEM_TYPES = new Set([
  "fast-calc",
  "number-sense",
  "cryptarithm",
  "word-problems",
  "geometry",
  "time-calendar",
  "measurement",
  "patterns",
  "charts-probability",
  "combinatorics-logic",
]);
const VALID_OPTION_KEYS = new Set(["A", "B", "C", "D", "E"]);
const VALID_VISUAL_KINDS = new Set([
  "highlight-text",
  "equation",
  "diagram",
  "callout",
  "answer-reveal",
]);
const VALID_SHAPES = new Set([
  "square",
  "rectangle",
  "trapezoid",
  "parallelogram",
  "rhombus",
  "triangle",
  "circle",
  "pentagon",
  "hexagon",
]);

function loadGlossaryIds() {
  const src = fs.readFileSync(GLOSSARY_PATH, "utf8");
  const ids = new Set();
  const regex = /^\s*id:\s*"([a-z0-9-]+)"\s*,/gm;
  let match;
  while ((match = regex.exec(src)) !== null) {
    // Only take term IDs (GLOSSARY_GROUPS uses group IDs too, both are harmless or filter out group IDs)
    ids.add(match[1]);
  }
  for (const groupId of [
    "numbers-ops",
    "geometry",
    "time-measurement",
    "charts-data",
    "logic-games",
  ]) {
    ids.delete(groupId);
  }
  return ids;
}

function validateDiagram(diag, ctx, errors) {
  if (!diag || typeof diag !== "object") {
    errors.push(`${ctx}: diagram must be an object`);
    return;
  }
  switch (diag.type) {
    case "clock":
      if (typeof diag.hour !== "number" || typeof diag.minute !== "number") {
        errors.push(`${ctx}: clock diagram requires numeric hour and minute`);
      }
      break;
    case "table":
      if (!Array.isArray(diag.headers) || !Array.isArray(diag.rows)) {
        errors.push(`${ctx}: table diagram requires headers and rows arrays`);
      }
      break;
    case "picture-chart":
      if (
        !Array.isArray(diag.headers) ||
        diag.headers.length !== 2 ||
        typeof diag.iconValue !== "number" ||
        !Array.isArray(diag.rows)
      ) {
        errors.push(`${ctx}: picture-chart diagram invalid`);
      }
      break;
    case "grid":
      if (
        !["squares", "dots", "marble-row"].includes(diag.variant) ||
        typeof diag.rows !== "number" ||
        typeof diag.cols !== "number"
      ) {
        errors.push(`${ctx}: grid diagram requires valid variant, rows, cols`);
      }
      break;
    case "shape-sequence":
      if (!Array.isArray(diag.items) || diag.items.length === 0) {
        errors.push(`${ctx}: shape-sequence requires non-empty items`);
      } else {
        for (const sh of diag.items) {
          if (!VALID_SHAPES.has(sh)) {
            errors.push(`${ctx}: invalid shape "${sh}" in shape-sequence`);
          }
        }
      }
      break;
    case "number-line":
      if (
        typeof diag.min !== "number" ||
        typeof diag.max !== "number" ||
        typeof diag.step !== "number" ||
        diag.max <= diag.min ||
        diag.step <= 0
      ) {
        errors.push(`${ctx}: number-line requires valid min < max and step > 0`);
      }
      break;
    case "bar-model":
      if (!Array.isArray(diag.bars) || diag.bars.length === 0) {
        errors.push(`${ctx}: bar-model requires non-empty bars array`);
      }
      break;
    case "svg": {
      if (typeof diag.src !== "string" || !diag.src.startsWith("/")) {
        errors.push(`${ctx}: svg diagram requires root-relative src path`);
      } else {
        const filePath = path.join(PUBLIC_DIR, diag.src.slice(1));
        if (!fs.existsSync(filePath)) {
          errors.push(`${ctx}: missing SVG asset at public${diag.src}`);
        }
      }
      break;
    }
    default:
      errors.push(`${ctx}: unknown diagram type "${diag.type}"`);
  }
}

function validateExamFile(filePath, glossaryIds) {
  const fileName = path.basename(filePath);
  const errors = [];
  let exam;

  try {
    const raw = fs.readFileSync(filePath, "utf8");
    exam = JSON.parse(raw);
  } catch (err) {
    return [`${fileName}: Failed to parse JSON — ${err.message}`];
  }

  // Top-level metadata
  if (!exam.id || typeof exam.id !== "string") errors.push(`${fileName}: missing string id`);
  if (!exam.titleEn || !exam.titleVi) errors.push(`${fileName}: missing titleEn or titleVi`);
  if (typeof exam.grade !== "number" || exam.grade < 1) errors.push(`${fileName}: invalid grade`);
  if (typeof exam.year !== "number" || exam.year < 2000) errors.push(`${fileName}: invalid year`);
  if (!VALID_SOURCE_TYPES.has(exam.sourceType)) {
    errors.push(`${fileName}: invalid sourceType "${exam.sourceType}"`);
  }
  if (!VALID_DIFFICULTIES.has(exam.difficulty)) {
    errors.push(`${fileName}: invalid difficulty "${exam.difficulty}"`);
  }
  if (typeof exam.verified !== "boolean") {
    errors.push(`${fileName}: verified must be boolean`);
  }
  if (typeof exam.durationMinutes !== "number" || exam.durationMinutes <= 0) {
    errors.push(`${fileName}: durationMinutes must be > 0`);
  }

  // Sections & maxScore consistency
  if (!Array.isArray(exam.sections) || exam.sections.length === 0) {
    errors.push(`${fileName}: sections must be a non-empty array`);
  }
  const sectionMap = new Map();
  let computedMaxScore = 0;
  for (const sec of exam.sections ?? []) {
    if (!VALID_SECTIONS.has(sec.id)) {
      errors.push(`${fileName}: invalid section id "${sec.id}"`);
    }
    sectionMap.set(sec.id, sec);
    if (
      !Array.isArray(sec.questionRange) ||
      sec.questionRange.length !== 2 ||
      sec.questionRange[1] < sec.questionRange[0]
    ) {
      errors.push(`${fileName} section ${sec.id}: invalid questionRange`);
    } else if (sec.scoring && typeof sec.scoring.correct === "number") {
      const count = sec.questionRange[1] - sec.questionRange[0] + 1;
      computedMaxScore += count * sec.scoring.correct;
    }
  }
  if (exam.maxScore !== computedMaxScore) {
    errors.push(
      `${fileName}: maxScore (${exam.maxScore}) does not match computed sum (${computedMaxScore})`
    );
  }

  // Shared contexts
  const contextIds = new Set((exam.sharedContexts ?? []).map((c) => c.id));

  // Questions
  if (!Array.isArray(exam.questions) || exam.questions.length === 0) {
    errors.push(`${fileName}: questions must be a non-empty array`);
    return errors;
  }

  const seenIds = new Set();
  const seenNumbers = new Set();

  exam.questions.forEach((q, idx) => {
    const qCtx = `${fileName} [Q${q?.number ?? idx + 1}]`;
    if (!q.id || seenIds.has(q.id)) {
      errors.push(`${qCtx}: missing or duplicate question id "${q.id}"`);
    }
    seenIds.add(q.id);

    if (typeof q.number !== "number" || seenNumbers.has(q.number)) {
      errors.push(`${qCtx}: missing or duplicate question number ${q.number}`);
    }
    seenNumbers.add(q.number);

    if (q.number !== idx + 1) {
      errors.push(`${qCtx}: expected sequential question number ${idx + 1}, got ${q.number}`);
    }

    if (!VALID_SECTIONS.has(q.section) || !sectionMap.has(q.section)) {
      errors.push(`${qCtx}: invalid section "${q.section}"`);
    } else {
      const [start, end] = sectionMap.get(q.section).questionRange;
      if (q.number < start || q.number > end) {
        errors.push(`${qCtx}: number ${q.number} outside section ${q.section} range [${start},${end}]`);
      }
    }

    if (!VALID_KINDS.has(q.kind)) errors.push(`${qCtx}: invalid kind "${q.kind}"`);
    if (!VALID_PROBLEM_TYPES.has(q.problemType)) {
      errors.push(`${qCtx}: invalid problemType "${q.problemType}"`);
    }
    if (q.sharedContextId && !contextIds.has(q.sharedContextId)) {
      errors.push(`${qCtx}: unknown sharedContextId "${q.sharedContextId}"`);
    }
    if (!q.promptEn || !q.promptVi || !q.hintVi || !q.paperTipVi) {
      errors.push(`${qCtx}: promptEn, promptVi, hintVi, and paperTipVi are all required`);
    }

    if (q.kind === "multiple-choice") {
      if (!Array.isArray(q.options) || q.options.length < 4 || q.options.length > 5) {
        errors.push(`${qCtx}: multiple-choice must have 4 or 5 options (A–D or A–E)`);
      } else {
        const keys = q.options.map((o) => o.key);
        const expected = ["A", "B", "C", "D", "E"].slice(0, q.options.length);
        if (JSON.stringify(keys) !== JSON.stringify(expected)) {
          errors.push(`${qCtx}: option keys must be ${expected.join(", ")} (got ${keys.join(",")})`);
        }
        for (const opt of q.options) {
          if (!VALID_OPTION_KEYS.has(opt.key) || !opt.textEn) {
            errors.push(`${qCtx}: invalid option ${opt.key}`);
          }
          if (opt.shape && !VALID_SHAPES.has(opt.shape)) {
            errors.push(`${qCtx}: invalid option shape "${opt.shape}"`);
          }
        }
        if (!keys.includes(q.correctAnswer)) {
          errors.push(`${qCtx}: correctAnswer "${q.correctAnswer}" not in options ${expected.join("–")}`);
        }
      }
    } else if (q.kind === "short-answer") {
      if (q.inputType === "text") {
        if (typeof q.correctAnswer !== "string" || q.correctAnswer.trim().length === 0) {
          errors.push(`${qCtx}: text short-answer correctAnswer must be a non-empty string`);
        }
      } else if (!/^-?\d+$/.test(String(q.correctAnswer))) {
        errors.push(`${qCtx}: short-answer correctAnswer "${q.correctAnswer}" must be integer string`);
      }
      if (
        !Array.isArray(q.acceptedAnswers) ||
        !q.acceptedAnswers.includes(String(q.correctAnswer))
      ) {
        errors.push(`${qCtx}: acceptedAnswers must include correctAnswer`);
      }
    }

    if (q.diagram) {
      validateDiagram(q.diagram, `${qCtx} diagram`, errors);
    }

    if (!Array.isArray(q.glossaryTerms) || q.glossaryTerms.length === 0) {
      errors.push(`${qCtx}: glossaryTerms must be a non-empty array`);
    } else {
      for (const termId of q.glossaryTerms) {
        if (!glossaryIds.has(termId)) {
          errors.push(`${qCtx}: glossaryTerm "${termId}" not found in src/data/glossary.ts`);
        }
      }
    }

    if (!Array.isArray(q.lessonSteps) || q.lessonSteps.length === 0) {
      errors.push(`${qCtx}: lessonSteps must be a non-empty array`);
    } else {
      q.lessonSteps.forEach((step, sIdx) => {
        const sCtx = `${qCtx} step ${sIdx + 1}`;
        if (!step.id || !step.titleVi || !step.narrationVi) {
          errors.push(`${sCtx}: missing id, titleVi, or narrationVi`);
        }
        if (typeof step.durationSec !== "number" || step.durationSec <= 0) {
          errors.push(`${sCtx}: durationSec must be > 0`);
        }
        if (!step.visual || !VALID_VISUAL_KINDS.has(step.visual.kind)) {
          errors.push(`${sCtx}: invalid visual kind`);
        }
        if (step.visual?.diagram) {
          validateDiagram(step.visual.diagram, `${sCtx} visual diagram`, errors);
        }
      });
    }
  });

  return errors;
}

function main() {
  const glossaryIds = loadGlossaryIds();
  if (glossaryIds.size < 50) {
    console.error(`Expected at least 50 glossary terms, found ${glossaryIds.size}`);
    process.exit(1);
  }

  const examFiles = fs
    .readdirSync(EXAMS_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => path.join(EXAMS_DIR, f));

  if (examFiles.length === 0) {
    console.error("No exam JSON files found in src/data/exams/");
    process.exit(1);
  }

  let totalErrors = 0;
  for (const filePath of examFiles) {
    const errors = validateExamFile(filePath, glossaryIds);
    const base = path.basename(filePath);
    if (errors.length > 0) {
      totalErrors += errors.length;
      console.error(`\n[FAIL] ${base} (${errors.length} errors):`);
      for (const err of errors) console.error(`  - ${err}`);
    } else {
      const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
      console.log(
        `[PASS] ${base} | ${data.questions.length} questions | verified=${data.verified} | sourceType=${data.sourceType}`
      );
    }
  }

  console.log(`\nGlossary terms indexed: ${glossaryIds.size}`);
  if (totalErrors > 0) {
    process.exit(1);
  }
}

main();
