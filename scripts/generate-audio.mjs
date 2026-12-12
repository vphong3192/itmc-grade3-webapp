import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ENV_PATH = path.join(ROOT, ".env");
const EXAMS_DIR = path.join(ROOT, "src", "data", "exams");
const PUBLIC_AUDIO_DIR = path.join(ROOT, "public", "audio");

const DEFAULT_PROVIDER = "edge";
const DEFAULT_EDGE_VOICE = "vi-VN-HoaiMyNeural";
const DEFAULT_EDGE_VOICE_NAME = "Cô Hoài My - Hà Nội";
const DEFAULT_EDGE_MODEL = "edge-tts";

const DEFAULT_ELEVENLABS_VOICE_ID = "2VozU7Otb8AvGqzNAtnE";
const DEFAULT_ELEVENLABS_VOICE_NAME = "Phuong Anh - Warm & Clear";
const DEFAULT_ELEVENLABS_MODEL_ID = "eleven_v3";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  let raw = fs.readFileSync(filePath, "utf8");
  if (raw.charCodeAt(0) === 0xfeff) {
    raw = raw.slice(1);
  }
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    value = value.replace(/\r/g, "");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(ENV_PATH);

function parseCliArgs(argv) {
  const args = {
    examId: null,
    all: false,
    force: false,
    dryRun: false,
    limit: Infinity,
    steps: null,
    provider: null,
  };
  for (const raw of argv) {
    if (raw.startsWith("--exam=")) {
      args.examId = raw.slice("--exam=".length).trim();
    } else if (raw === "--all") {
      args.all = true;
    } else if (raw === "--force") {
      args.force = true;
    } else if (raw === "--dry-run") {
      args.dryRun = true;
    } else if (raw.startsWith("--limit=")) {
      const n = Number.parseInt(raw.slice("--limit=".length).trim(), 10);
      if (Number.isFinite(n) && n > 0) args.limit = n;
    } else if (raw.startsWith("--steps=")) {
      const list = raw
        .slice("--steps=".length)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (list.length > 0) {
        args.steps = new Set(list);
      }
    } else if (raw.startsWith("--provider=")) {
      args.provider = raw.slice("--provider=".length).trim().toLowerCase();
    }
  }
  return args;
}

function normalizeVietnameseModel(raw) {
  if (
    !raw ||
    raw === "eleven_multilingual_v3" ||
    raw === "eleven_multilingual_v2"
  ) {
    return DEFAULT_ELEVENLABS_MODEL_ID;
  }
  return raw;
}

export function normalizeTextForVietnameseTts(text) {
  let out = String(text || "");
  // Join space-separated thousands (e.g. "42 400" -> "42400")
  out = out.replace(/(\d{1,3})\s(\d{3})\b/g, "$1$2");
  // Convert clock time formats into natural Vietnamese speech
  out = out.replace(/(\d{1,2}):00\b/g, "$1 giờ");
  out = out.replace(/(\d{1,2}):(\d{2})\b/g, "$1 giờ $2");
  // Convert units & percentages before general operators
  out = out.replace(/\b(\d+)\s*mL\b/g, "$1 mi-li-lít");
  out = out.replace(/\b(\d+)\s*kg\b/g, "$1 ki-lô-gam");
  out = out.replace(/\b(\d+)\s*g\b/g, "$1 gam");
  out = out.replace(/(\d+)\s*%/g, "$1 phần trăm");
  // Convert scoreline dash e.g. "0–0" -> "0 0"
  out = out.replace(/(\d+)\s*[–-]\s*(\d+)/g, (full, a, b) => {
    // Only treat as scoreline when both are single digits like 0–0, 0-1, 2-1
    if (a.length === 1 && b.length === 1) return `${a} ${b}`;
    return full;
  });
  // Convert math symbols into natural Vietnamese words
  out = out.replace(/×/g, " nhân ");
  out = out.replace(/−/g, " trừ ");
  out = out.replace(/=/g, " bằng ");
  out = out.replace(/\+/g, " cộng ");
  // Pause cleanly on em-dash
  out = out.replace(/\s*—\s*/g, ", ");
  // Collapse whitespace
  out = out.replace(/\s+/g, " ").trim();
  return out;
}

function computeStepHash({ voiceId, modelId, languageCode, text }) {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify({ voiceId, modelId, languageCode, text }))
    .digest("hex")
    .slice(0, 16);
}

function probeDurationSec(filePath) {
  try {
    const out = execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        filePath,
      ],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    );
    const num = Number.parseFloat(out.trim());
    if (Number.isFinite(num)) return Math.round(num * 10) / 10;
  } catch {
    // fallback to ffmpeg -i stderr parsing
  }
  try {
    execFileSync("ffmpeg", ["-i", filePath], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (err) {
    const stderr = String(err?.stderr || "");
    const match = stderr.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
    if (match) {
      const secs =
        Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
      if (Number.isFinite(secs)) return Math.round(secs * 10) / 10;
    }
  }
  return undefined;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function synthesizeEdgeTtsWithRetry({ voice, text, filePath }) {
  const backoffMs = [1000, 1500, 2000, 3000, 4000, 5000, 6000];
  let lastError = null;

  for (let attempt = 0; attempt <= backoffMs.length; attempt++) {
    try {
      execFileSync(
        "python",
        ["-m", "edge_tts", "--voice", voice, "--text", text, "--write-media", filePath],
        { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 90000 }
      );
      if (!fs.existsSync(filePath)) {
        throw new Error("edge-tts did not create output file");
      }
      const buf = fs.readFileSync(filePath);
      if (buf.length < 500) {
        throw new Error(`Received suspiciously small audio buffer (${buf.length} bytes)`);
      }
      await sleep(300);
      return buf;
    } catch (err) {
      lastError = err;
      if (attempt < backoffMs.length) {
        await sleep(backoffMs[attempt]);
        continue;
      }
    }
  }

  throw lastError || new Error("Edge TTS synthesis failed");
}

async function synthesizeStepWithRetry({
  apiKey,
  voiceId,
  modelId,
  text,
}) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
    voiceId
  )}?output_format=mp3_44100_128`;

  const voiceSettings =
    modelId === "eleven_v3"
      ? { stability: 1.0 }
      : {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.2,
          use_speaker_boost: true,
        };

  const backoffMs = [1500, 3000, 6000];
  let lastError = null;

  for (let attempt = 0; attempt <= backoffMs.length; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text,
          model_id: modelId,
          language_code: "vi",
          voice_settings: voiceSettings,
        }),
      });

      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 500) {
          throw new Error(`Received suspiciously small audio buffer (${buf.length} bytes)`);
        }
        return buf;
      }

      const detail = (await res.text().catch(() => "")).slice(0, 260);
      if (
        res.status === 401 ||
        res.status === 403 ||
        detail.includes("quota_exceeded") ||
        detail.includes("insufficient")
      ) {
        const fatalErr = new Error(`ElevenLabs fatal HTTP ${res.status}: ${detail}`);
        fatalErr.fatal = true;
        throw fatalErr;
      }

      lastError = new Error(`HTTP ${res.status}: ${detail}`);
      if (res.status === 429 || res.status >= 500) {
        if (attempt < backoffMs.length) {
          await sleep(backoffMs[attempt]);
          continue;
        }
      }
      break;
    } catch (err) {
      if (err?.fatal) throw err;
      lastError = err;
      if (attempt < backoffMs.length) {
        await sleep(backoffMs[attempt]);
        continue;
      }
    }
  }

  throw lastError || new Error("TTS synthesis failed");
}

function loadExistingManifest(manifestPath) {
  if (!fs.existsSync(manifestPath)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (parsed && typeof parsed.steps === "object" && parsed.steps !== null) {
      return parsed;
    }
  } catch {
    // ignore corrupt manifest and rebuild cleanly
  }
  return null;
}

function writeManifest(manifestPath, manifest) {
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
}

async function processExam({
  examPath,
  provider,
  apiKey,
  voiceId,
  voiceName,
  modelId,
  force,
  dryRun,
  limit,
  stepsFilter,
}) {
  const exam = JSON.parse(fs.readFileSync(examPath, "utf8"));
  const examId = exam.id || path.basename(examPath, ".json");
  const outDir = path.join(PUBLIC_AUDIO_DIR, examId);
  const manifestPath = path.join(outDir, "manifest.json");

  fs.mkdirSync(outDir, { recursive: true });

  const existingManifest = loadExistingManifest(manifestPath);
  const existingSteps = existingManifest?.steps ?? {};

  const steps = [];
  for (const q of exam.questions || []) {
    for (const s of q.lessonSteps || []) {
      steps.push({ questionNumber: q.number, step: s });
    }
  }

  const validStepIds = new Set(steps.map((item) => item.step.id));

  const manifest = {
    examId,
    voiceId,
    voiceName,
    modelId,
    languageCode: "vi",
    generatedAt: new Date().toISOString(),
    steps: { ...existingSteps },
  };

  // Prune orphan steps only on full non-limited, non-filtered runs
  if (!stepsFilter && !Number.isFinite(limit)) {
    for (const key of Object.keys(manifest.steps)) {
      if (!validStepIds.has(key)) {
        delete manifest.steps[key];
      }
    }
  }

  let cachedCount = 0;
  let generatedCount = 0;
  let totalCharsToGenerate = 0;
  let processed = 0;

  console.log(
    `\n=== De "${examId}" (${exam.questions?.length ?? 0} cau, ${steps.length} buoc${
      stepsFilter ? `, loc ${stepsFilter.size} buoc` : ""
    }) ===`
  );
  console.log(`Voice: ${voiceName} (${voiceId}) | Model: ${modelId} | lang: vi`);

  for (const { questionNumber, step } of steps) {
    if (stepsFilter && !stepsFilter.has(step.id)) continue;
    if (processed >= limit) break;
    processed += 1;

    const ttsText = normalizeTextForVietnameseTts(step.narrationVi);
    const hash = computeStepHash({
      voiceId,
      modelId,
      languageCode: "vi",
      text: ttsText,
    });

    const fileName = `${step.id}.mp3`;
    const filePath = path.join(outDir, fileName);
    const publicUrl = `/audio/${examId}/${fileName}`;
    const prev = existingSteps[step.id];

    const fileExistsAndValid =
      fs.existsSync(filePath) && fs.statSync(filePath).size > 1000;
    const bypassCache = force || Boolean(stepsFilter);
    const isCacheHit = !bypassCache && prev?.hash === hash && fileExistsAndValid;

    if (isCacheHit) {
      cachedCount += 1;
      const durationSec = prev.durationSec ?? probeDurationSec(filePath);
      const fileSizeKb =
        prev.fileSizeKb ?? Math.round(fs.statSync(filePath).size / 1024);
      manifest.steps[step.id] = {
        url: publicUrl,
        durationSec,
        hash,
        fileSizeKb,
      };
      continue;
    }

    totalCharsToGenerate += ttsText.length;

    if (dryRun) {
      console.log(
        `[DRY-RUN MISS] Cau ${questionNumber} • ${step.id} (${ttsText.length} ky tu): ${ttsText.slice(
          0,
          90
        )}...`
      );
      continue;
    }

    try {
      const buf =
        provider === "edge"
          ? await synthesizeEdgeTtsWithRetry({
              voice: voiceId,
              text: ttsText,
              filePath,
            })
          : await synthesizeStepWithRetry({
              apiKey,
              voiceId,
              modelId,
              text: ttsText,
            });
      if (provider !== "edge") {
        fs.writeFileSync(filePath, buf);
      }
      const durationSec = probeDurationSec(filePath);
      const fileSizeKb = Math.round(buf.length / 1024);

      manifest.steps[step.id] = {
        url: publicUrl,
        durationSec,
        hash,
        fileSizeKb,
      };
      manifest.generatedAt = new Date().toISOString();
      writeManifest(manifestPath, manifest);

      generatedCount += 1;
      console.log(
        `[OK ${generatedCount}] Cau ${String(questionNumber).padStart(2, "0")} • ${
          step.id
        } | ${durationSec ?? "?"}s | ${fileSizeKb} KB`
      );
    } catch (err) {
      // Flush manifest progress so far before aborting
      manifest.generatedAt = new Date().toISOString();
      writeManifest(manifestPath, manifest);
      console.error(
        `Loi tai Cau ${questionNumber} (${step.id}): ${err.message || err}`
      );
      throw err;
    }
  }

  if (!dryRun) {
    manifest.generatedAt = new Date().toISOString();
    writeManifest(manifestPath, manifest);
  }

  const totalDurationSec = Object.values(manifest.steps).reduce(
    (sum, s) => sum + (Number(s?.durationSec) || 0),
    0
  );

  console.log(
    `Ket qua "${examId}": Cache hit = ${cachedCount}, Sinh moi = ${generatedCount}, Ky tu can sinh = ${totalCharsToGenerate}, Tong thoi luong = ${
      Math.round(totalDurationSec * 10) / 10
    }s`
  );
  if (!dryRun) {
    console.log(`Manifest: ${path.relative(ROOT, manifestPath)}`);
  }
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (!args.examId && !args.all) {
    console.error(
      "Cach dung:\n  node scripts/generate-audio.mjs --exam=<exam-id> [--provider=edge|elevenlabs] [--steps=id1,id2] [--force] [--dry-run] [--limit=N]\n  node scripts/generate-audio.mjs --all [--provider=edge|elevenlabs] [--force] [--dry-run]"
    );
    process.exit(1);
  }

  const provider =
    args.provider ||
    (process.env.TTS_PROVIDER || DEFAULT_PROVIDER).trim().toLowerCase();
  if (provider !== "edge" && provider !== "elevenlabs") {
    console.error(`Provider khong hop le: "${provider}". Chi ho tro "edge" hoac "elevenlabs".`);
    process.exit(1);
  }

  const apiKey = (process.env.ELEVENLABS_API_KEY || "").trim();
  if (provider === "elevenlabs" && !args.dryRun && !apiKey) {
    console.error(
      "Loi: Chua co ELEVENLABS_API_KEY trong .env. Vui long kiem tra lai .env."
    );
    process.exit(1);
  }

  let voiceId = DEFAULT_EDGE_VOICE;
  let voiceName = DEFAULT_EDGE_VOICE_NAME;
  let modelId = DEFAULT_EDGE_MODEL;

  if (provider === "elevenlabs") {
    voiceId = (process.env.ELEVENLABS_VOICE_ID || DEFAULT_ELEVENLABS_VOICE_ID).trim();
    voiceName = DEFAULT_ELEVENLABS_VOICE_NAME;
    const rawModel = (process.env.ELEVENLABS_MODEL_ID || DEFAULT_ELEVENLABS_MODEL_ID).trim();
    modelId = normalizeVietnameseModel(rawModel);
    if (rawModel !== modelId) {
      console.warn(
        `Canh bao: Model "${rawModel}" khong hop le cho tieng Viet; dung "${modelId}".`
      );
    }
  }

  const examFiles = [];
  if (args.all) {
    for (const file of fs.readdirSync(EXAMS_DIR).sort()) {
      if (file.endsWith(".json")) {
        examFiles.push(path.join(EXAMS_DIR, file));
      }
    }
  } else {
    const target = path.join(EXAMS_DIR, `${args.examId}.json`);
    if (!fs.existsSync(target)) {
      console.error(`Khong tim thay file de thi: ${target}`);
      process.exit(1);
    }
    examFiles.push(target);
  }

  for (const examPath of examFiles) {
    await processExam({
      examPath,
      provider,
      apiKey,
      voiceId,
      voiceName,
      modelId,
      force: args.force,
      dryRun: args.dryRun,
      limit: args.limit,
      stepsFilter: args.steps,
    });
  }
}

main().catch((err) => {
  console.error("Dung generate-audio do loi:", err?.message || err);
  process.exit(1);
});
