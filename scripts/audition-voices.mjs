import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ENV_PATH = path.join(ROOT, ".env");
const OUT_DIR = path.join(ROOT, "public", "audio", "audition");
const MANIFEST_PATH = path.join(OUT_DIR, "manifest.json");

const SAMPLE_TEXT =
  "Chào con! Hôm nay cô trò mình cùng luyện Toán ITMC nhé. Câu số 1 hỏi rằng phép trừ nào có hiệu bằng 563. Con hãy lấy giấy bút đặt tính cẩn thận, rồi cùng cô tìm đáp án đúng nào!";

const TARGET_COUNT = 5;
const MAX_SHARED_SLOTS = 4;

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

const API_KEY = (process.env.ELEVENLABS_API_KEY || "").trim();
const CLI_MODEL_ARG = process.argv.find((arg) => arg.startsWith("--model="));
const CLI_MODEL = CLI_MODEL_ARG ? CLI_MODEL_ARG.slice("--model=".length).trim() : "";
const RAW_MODEL_ID = (
  CLI_MODEL ||
  process.env.ELEVENLABS_MODEL_ID ||
  "eleven_v3"
).trim();

function normalizeVietnameseModel(raw) {
  if (!raw || raw === "eleven_multilingual_v3" || raw === "eleven_multilingual_v2") {
    return "eleven_v3";
  }
  return raw;
}

let MODEL_ID = normalizeVietnameseModel(RAW_MODEL_ID);

if (!API_KEY) {
  console.error(
    "Loi: Chua tim thay ELEVENLABS_API_KEY trong file .env. Vui long kiem tra lai .env roi chay lai."
  );
  process.exit(1);
}

const HEADERS = {
  "xi-api-key": API_KEY,
};

function slugify(str) {
  return String(str || "voice")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32) || "voice";
}

function detectRegionAndScore(v) {
  const haystack = [
    v.name,
    v.description,
    v.accent,
    v.descriptive,
    v.use_case,
    v.locale,
    v.category,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  let score = 0;
  let regionLabel = "Tiếng Việt (chưa ghi rõ vùng)";
  let regionPriority = 1; // 2 = Mien Bac, 1 = Neutral, 0 = Mien Trung/Nam

  const northKeywords = [
    "north",
    "northern",
    "hanoi",
    "hà nội",
    "ha noi",
    "miền bắc",
    "mien bac",
    "giọng bắc",
    "bac",
  ];
  const southKeywords = [
    "south",
    "southern",
    "saigon",
    "sài gòn",
    "sai gon",
    "miền nam",
    "mien nam",
    "ho chi minh",
    "hcm",
  ];
  const centralKeywords = [
    "central",
    "huế",
    "hue",
    "miền trung",
    "mien trung",
    "đà nẵng",
    "da nang",
  ];

  const isNorth = northKeywords.some((kw) => haystack.includes(kw));
  const isSouth = southKeywords.some((kw) => haystack.includes(kw));
  const isCentral = centralKeywords.some((kw) => haystack.includes(kw));

  if (isNorth && !isSouth) {
    score += 60;
    regionLabel = "Miền Bắc";
    regionPriority = 2;
  } else if (isSouth && !isNorth) {
    score -= 45;
    regionLabel = "Miền Nam";
    regionPriority = 0;
  } else if (isCentral && !isNorth) {
    score -= 35;
    regionLabel = "Miền Trung";
    regionPriority = 0;
  }

  if (v.age === "young") {
    score += 20;
  } else if (v.age === "middle_aged") {
    score += 5;
  }

  const goodUseCases = new Set([
    "informative_educational",
    "narrative_story",
    "conversational",
    "characters_animation",
  ]);
  if (v.use_case && goodUseCases.has(String(v.use_case).toLowerCase())) {
    score += 15;
  }

  const positiveKeywords = [
    "warm",
    "friendly",
    "gentle",
    "clear",
    "calm",
    "pleasant",
    "soft",
    "sweet",
    "teacher",
    "education",
    "children",
    "story",
    "ấm",
    "dịu",
    "trẻ",
    "giáo viên",
    "rõ ràng",
    "truyền cảm",
    "dễ thương",
    "tự nhiên",
    "nhẹ nhàng",
  ];
  let posHits = 0;
  for (const kw of positiveKeywords) {
    if (haystack.includes(kw)) {
      posHits += 8;
    }
  }
  score += Math.min(posHits, 24);

  const negativeKeywords = [
    "whisper",
    "scary",
    "aggressive",
    "raspy",
    "deep",
    "hoarse",
    "shout",
    "scream",
    "sad",
    "angry",
    "robotic",
  ];
  for (const kw of negativeKeywords) {
    if (haystack.includes(kw)) {
      score -= 25;
    }
  }

  if (haystack.includes("news anchor")) {
    score -= 10;
  }

  if (v.free_users_allowed === true) score += 10;
  if (v.featured === true) score += 8;

  const clonedCount = Number(v.cloned_by_count || 0);
  const usage1y = Number(v.usage_character_count_1y || 0);
  const popularity =
    Math.min(10, Math.log10(clonedCount + 1) * 3) +
    Math.min(8, Math.log10(usage1y + 1));
  score += popularity;

  return { score, regionLabel, regionPriority };
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} from ${url}: ${errText.slice(0, 220)}`);
  }
  return res.json();
}

async function addSharedVoiceToLibrary(publicOwnerId, voiceId, name) {
  const url = `https://api.elevenlabs.io/v1/voices/add/${encodeURIComponent(
    publicOwnerId
  )}/${encodeURIComponent(voiceId)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      ...HEADERS,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      new_name: `ITMC Audition - ${name}`.slice(0, 60),
    }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    return { ok: false, status: res.status, detail: errText.slice(0, 200) };
  }
  return { ok: true };
}

async function synthesizeSpeech(voiceId, text, modelId = MODEL_ID) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
    voiceId
  )}?output_format=mp3_44100_128`;

  const voiceSettings =
    modelId === "eleven_v3"
      ? { stability: 0.5 }
      : {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.2,
          use_speaker_boost: true,
        };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      ...HEADERS,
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

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    if (
      (res.status === 400 || res.status === 403) &&
      modelId === "eleven_v3" &&
      (errText.includes("model_not_found") ||
        errText.includes("not_allowed") ||
        errText.includes("subscription") ||
        errText.includes("paid_plan"))
    ) {
      console.warn(
        `Model "eleven_v3" khong kha dung cho tai khoan nay, tu dong chuyen sang "eleven_flash_v2_5" (language_code="vi").`
      );
      return synthesizeSpeech(voiceId, text, "eleven_flash_v2_5");
    }
    return { ok: false, status: res.status, detail: errText.slice(0, 240), modelId };
  }

  const arrayBuf = await res.arrayBuffer();
  return { ok: true, buffer: Buffer.from(arrayBuf), modelId };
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

function clearOldMp3Files(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const file of fs.readdirSync(dir)) {
    if (file.toLowerCase().endsWith(".mp3")) {
      fs.unlinkSync(path.join(dir, file));
    }
  }
}

async function main() {
  if (RAW_MODEL_ID === "eleven_multilingual_v2") {
    console.warn(
      `Canh bao: Model "eleven_multilingual_v2" KHONG ho tro tieng Viet (vi) nen se doc lo lo. Tu dong chuyen sang "${MODEL_ID}" + language_code="vi".`
    );
  } else if (RAW_MODEL_ID !== MODEL_ID) {
    console.warn(
      `Canh bao: Model "${RAW_MODEL_ID}" trong .env khong hop le tren ElevenLabs; tu dong dung "${MODEL_ID}" + language_code="vi".`
    );
  }

  console.log(
    `Dang tim giong co giao tieng Viet chuan (uu tien Mien Bac) voi model ${MODEL_ID} + language_code="vi"...`
  );

  // 1. Fetch existing / premade voices in account
  const myVoicesData = await fetchJson("https://api.elevenlabs.io/v1/voices");
  const myVoices = Array.isArray(myVoicesData.voices) ? myVoicesData.voices : [];
  const ownedVoiceIds = new Set(myVoices.map((v) => v.voice_id));

  // Preferred warm female premade voices (benchmark + fallback)
  const premadeOrder = ["Sarah", "Alice", "Matilda", "Jessica", "Lily", "Laura"];
  const premadeCandidates = [];
  for (const targetName of premadeOrder) {
    const match = myVoices.find(
      (v) =>
        String(v.name || "").toLowerCase().startsWith(targetName.toLowerCase()) ||
        String(v.name || "").toLowerCase() === targetName.toLowerCase()
    );
    if (match) {
      premadeCandidates.push({
        voiceId: match.voice_id,
        name: match.name,
        source: "premade",
        regionLabel: "Đa ngôn ngữ (Premade)",
        accentRaw: match.labels?.accent || "multilingual",
        age: match.labels?.age || "young",
        useCase: match.labels?.use_case || "informative_educational",
        description:
          match.description ||
          match.labels?.description ||
          `Giọng premade ${match.name} đọc tiếng Việt qua ${MODEL_ID}.`,
      });
    }
  }

  // 2. Fetch shared Vietnamese young female voices
  const sharedMap = new Map();
  try {
    const youngRes = await fetchJson(
      "https://api.elevenlabs.io/v1/shared-voices?language=vi&gender=female&age=young&page_size=50"
    );
    for (const v of youngRes.voices || []) {
      if (v.voice_id) sharedMap.set(v.voice_id, v);
    }
  } catch (err) {
    console.warn(`Khong lay duoc shared-voices (age=young): ${err.message}`);
  }

  if (sharedMap.size < 8) {
    try {
      const broaderRes = await fetchJson(
        "https://api.elevenlabs.io/v1/shared-voices?language=vi&gender=female&page_size=50"
      );
      for (const v of broaderRes.voices || []) {
        if (v.voice_id && v.age !== "old" && !sharedMap.has(v.voice_id)) {
          sharedMap.set(v.voice_id, v);
        }
      }
    } catch (err) {
      console.warn(`Khong lay duoc shared-voices mo rong: ${err.message}`);
    }
  }

  const rankedShared = Array.from(sharedMap.values())
    .map((v) => {
      const { score, regionLabel, regionPriority } = detectRegionAndScore(v);
      return {
        raw: v,
        score,
        regionPriority,
        candidate: {
          voiceId: v.voice_id,
          publicOwnerId: v.public_owner_id,
          name: v.name || "Vietnamese Voice",
          source: "shared",
          regionLabel,
          accentRaw: v.accent || v.locale || "vi",
          age: v.age || "young",
          useCase: v.use_case || "informative_educational",
          description:
            v.description ||
            `${v.descriptive || "Ấm áp, rõ ràng"} • ${v.use_case || "Giáo dục"}`,
        },
      };
    })
    .sort((a, b) => b.score - a.score);

  console.log(`Tim thay ${rankedShared.length} giong nu tieng Viet tren Shared Library.`);

  clearOldMp3Files(OUT_DIR);

  const generated = [];
  const usedPairs = new Set();

  // Separate shared voices: Northern & neutral first, Southern last
  const preferredShared = rankedShared.filter((x) => x.regionPriority >= 1);
  const fallbackShared = rankedShared.filter((x) => x.regionPriority === 0);
  const sharedQueue = [...preferredShared, ...fallbackShared];

  async function tryGenerateVoice(cand, targetModelId = MODEL_ID) {
    const pairKey = `${cand.voiceId}::${targetModelId}`;
    if (usedPairs.has(pairKey)) return false;

    let tts = await synthesizeSpeech(cand.voiceId, SAMPLE_TEXT, targetModelId);

    if (
      !tts.ok &&
      [400, 403, 404].includes(tts.status) &&
      cand.source === "shared" &&
      !ownedVoiceIds.has(cand.voiceId) &&
      cand.publicOwnerId
    ) {
      const addRes = await addSharedVoiceToLibrary(
        cand.publicOwnerId,
        cand.voiceId,
        cand.name
      );
      if (addRes.ok) {
        ownedVoiceIds.add(cand.voiceId);
        tts = await synthesizeSpeech(cand.voiceId, SAMPLE_TEXT, targetModelId);
      } else {
        console.warn(
          `Bo qua ${cand.name} (${cand.voiceId}): khong the add shared voice (${addRes.status}).`
        );
        return false;
      }
    }

    if (!tts.ok) {
      console.warn(
        `Bo qua ${cand.name} (${cand.voiceId}) [${targetModelId}]: TTS loi ${tts.status} - ${tts.detail}`
      );
      return false;
    }

    const actualModelId = tts.modelId || targetModelId;
    const actualPairKey = `${cand.voiceId}::${actualModelId}`;
    if (usedPairs.has(actualPairKey)) return false;

    const index = generated.length + 1;
    const indexStr = String(index).padStart(2, "0");
    const modelSlug = slugify(actualModelId);
    const fileName = `${indexStr}-${slugify(cand.name)}-${modelSlug}.mp3`;
    const filePath = path.join(OUT_DIR, fileName);
    fs.writeFileSync(filePath, tts.buffer);

    const durationSec = probeDurationSec(filePath);
    const fileSizeKb = Math.round(tts.buffer.length / 1024);

    usedPairs.add(actualPairKey);
    generated.push({
      index,
      voiceId: cand.voiceId,
      name: cand.name,
      source: cand.source,
      modelId: actualModelId,
      languageCode: "vi",
      regionLabel: cand.regionLabel,
      accentRaw: cand.accentRaw,
      age: cand.age,
      useCase: cand.useCase,
      description: cand.description,
      audioUrl: `/audio/audition/${fileName}`,
      durationSec,
      fileSizeKb,
    });
    console.log(
      `[OK #${index}] ${cand.name} | ${actualModelId} | ${cand.regionLabel} | ${
        durationSec ?? "?"
      }s | ${fileName}`
    );
    return true;
  }

  // 1. Try top 4 native Vietnamese shared voices with primary model (eleven_v3)
  const succeededShared = [];
  for (const item of sharedQueue) {
    if (generated.length >= MAX_SHARED_SLOTS) break;
    const ok = await tryGenerateVoice(item.candidate, MODEL_ID);
    if (ok) {
      succeededShared.push(item.candidate);
    }
  }

  // 2. Slot #5: A/B comparison of the #1 warmest Northern Vietnamese voice on eleven_flash_v2_5
  if (generated.length < TARGET_COUNT && succeededShared.length > 0) {
    const abModel =
      MODEL_ID === "eleven_flash_v2_5" ? "eleven_v3" : "eleven_flash_v2_5";
    await tryGenerateVoice(succeededShared[0], abModel);
  }

  // 3. If still under TARGET_COUNT, try additional native Vietnamese shared voices
  if (generated.length < TARGET_COUNT) {
    for (const item of sharedQueue) {
      if (generated.length >= TARGET_COUNT) break;
      await tryGenerateVoice(item.candidate, MODEL_ID);
    }
  }

  // 4. Emergency fallback to premade voices only if shared voices yielded < 4 samples
  if (generated.length < 4) {
    for (const premade of premadeCandidates) {
      if (generated.length >= TARGET_COUNT) break;
      await tryGenerateVoice(premade, MODEL_ID);
    }
  }

  if (generated.length === 0) {
    console.error("Khong sinh duoc file mau nao. Vui long kiem tra quota hoac API key.");
    process.exit(1);
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    preferredRegion: "Miền Bắc",
    modelId: generated[0]?.modelId || MODEL_ID,
    sampleText: SAMPLE_TEXT,
    voices: generated,
  };

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  console.log("\n=== TONG KET MAU NGHE THU (GIAI DOAN 3A) ===");
  for (const v of generated) {
    console.log(
      `${v.index}. ${v.name} (${v.voiceId}) | ${v.modelId} | ${v.regionLabel} | ${
        v.durationSec ?? "?"
      }s | ${v.audioUrl}`
    );
  }
  console.log(`Manifest da luu tai: ${path.relative(ROOT, MANIFEST_PATH)}`);
}

main().catch((err) => {
  console.error("Loi khi chay audition-voices:", err.message || err);
  process.exit(1);
});
