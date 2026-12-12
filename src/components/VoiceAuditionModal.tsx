import { useEffect, useRef, useState } from "react";
import { resolveAssetUrl } from "../utils/assets";
import {
  Check,
  Copy,
  Headphones,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  X,
} from "lucide-react";

export interface AuditionVoiceEntry {
  index: number;
  voiceId: string;
  name: string;
  source: "shared" | "premade";
  modelId?: string;
  languageCode?: string;
  regionLabel: string;
  accentRaw?: string;
  age?: string;
  useCase?: string;
  description?: string;
  audioUrl: string;
  durationSec?: number;
  fileSizeKb?: number;
}

export interface AuditionManifest {
  generatedAt: string;
  preferredRegion: string;
  modelId: string;
  sampleText: string;
  voices: AuditionVoiceEntry[];
}

interface VoiceAuditionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FAVORITE_VOICE_STORAGE_KEY = "itmc_audition_favorite_voice_v1";
const SPEEDS = [0.9, 1, 1.1] as const;
type AuditionSpeed = (typeof SPEEDS)[number];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function getRegionBadgeClass(regionLabel: string): string {
  const lower = regionLabel.toLowerCase();
  if (lower.includes("bắc")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (lower.includes("premade")) {
    return "bg-amber-50 text-amber-800 border-amber-200";
  }
  return "bg-sky-50 text-sky-700 border-sky-200";
}

function getModelBadgeClass(modelId: string): string {
  if (modelId === "eleven_v3") {
    return "bg-violet-50 text-violet-700 border-violet-200";
  }
  if (modelId === "eleven_flash_v2_5") {
    return "bg-teal-50 text-teal-700 border-teal-200";
  }
  return "bg-slate-100 text-slate-700 border-slate-200";
}

function getVoiceEntryKey(
  voice: AuditionVoiceEntry,
  fallbackModelId?: string
): string {
  return `${voice.voiceId}::${voice.modelId || fallbackModelId || "eleven_v3"}`;
}

export function VoiceAuditionModal({
  isOpen,
  onClose,
}: VoiceAuditionModalProps) {
  const [manifest, setManifest] = useState<AuditionManifest | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState<AuditionSpeed>(1);
  const [playError, setPlayError] = useState<string | null>(null);

  const [selectedKey, setSelectedKey] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(FAVORITE_VOICE_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Fetch audition manifest when modal opens or refreshes
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    fetch(resolveAssetUrl(`/audio/audition/manifest.json?t=${Date.now()}`), { cache: "no-store" })
      .then(async (res) => {
        const contentType = res.headers.get("content-type") ?? "";
        if (!res.ok || !contentType.includes("application/json")) {
          throw new Error("Chưa tìm thấy danh sách file nghe thử giọng đọc.");
        }
        return (await res.json()) as AuditionManifest;
      })
      .then((data) => {
        if (cancelled) return;
        if (!data || !Array.isArray(data.voices) || data.voices.length === 0) {
          setLoadError("Danh sách giọng nghe thử hiện đang trống.");
          setManifest(null);
        } else {
          setManifest(data);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : "Không tải được danh sách giọng nghe thử."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, reloadNonce]);

  // Stop audio on close / unmount
  useEffect(() => {
    if (!isOpen) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setIsPlaying(false);
      setPlayingKey(null);
      setCurrentTime(0);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // Escape key closes modal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Apply playbackRate immediately
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const handleTogglePlay = async (voice: AuditionVoiceEntry) => {
    const entryKey = getVoiceEntryKey(voice, manifest?.modelId);
    setPlayError(null);
    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audioRef.current = audio;
    }

    audio.ontimeupdate = () => {
      setCurrentTime(audio?.currentTime ?? 0);
    };
    audio.onloadedmetadata = () => {
      setDuration(
        Number.isFinite(audio?.duration) && (audio?.duration ?? 0) > 0
          ? (audio?.duration ?? 0)
          : voice.durationSec ?? 0
      );
    };
    audio.onended = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    audio.onerror = () => {
      setIsPlaying(false);
      setPlayError(`Không phát được file âm thanh của giọng ${voice.name}.`);
    };

    // Toggle pause/resume on same voice
    if (playingKey === entryKey) {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        audio.playbackRate = speed;
        try {
          await audio.play();
          setIsPlaying(true);
        } catch {
          setPlayError("Trình duyệt tạm chặn phát tự động, vui lòng bấm lại.");
        }
      }
      return;
    }

    // Switch to another voice
    audio.pause();
    audio.src = resolveAssetUrl(voice.audioUrl);
    audio.currentTime = 0;
    audio.playbackRate = speed;
    setPlayingKey(entryKey);
    setCurrentTime(0);
    setDuration(voice.durationSec ?? 0);

    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
      setPlayError("Không thể phát âm thanh. Vui lòng thử bấm lại.");
    }
  };

  const handleReplay = async (voice: AuditionVoiceEntry) => {
    const entryKey = getVoiceEntryKey(voice, manifest?.modelId);
    if (playingKey !== entryKey) {
      await handleTogglePlay(voice);
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio.playbackRate = speed;
    setCurrentTime(0);
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setPlayError("Không thể phát lại. Vui lòng thử lại.");
    }
  };

  const handleSeek = (nextTime: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleSelectFavorite = (entryKey: string) => {
    setSelectedKey(entryKey);
    try {
      window.localStorage.setItem(FAVORITE_VOICE_STORAGE_KEY, entryKey);
    } catch {
      // ignore storage quota errors
    }
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  if (!isOpen) return null;

  const selectedVoice =
    manifest?.voices.find(
      (v) =>
        getVoiceEntryKey(v, manifest.modelId) === selectedKey ||
        v.voiceId === selectedKey
    ) ?? null;
  const selectedModelId = selectedVoice
    ? selectedVoice.modelId || manifest?.modelId || "eleven_v3"
    : "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-audition-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-indigo-600 via-sky-600 to-teal-600 text-white flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Giai đoạn 3A • Ưu tiên giọng Miền Bắc
            </div>
            <h2
              id="voice-audition-title"
              className="text-lg sm:text-xl font-extrabold leading-tight flex items-center gap-2"
            >
              <Headphones className="w-5 h-5 shrink-0" />
              Nghe thử giọng cô giáo ElevenLabs
            </h2>
            <p className="text-xs sm:text-sm text-sky-100">
              Ba mẹ và bé hãy bấm nghe từng giọng mẫu dưới đây rồi chọn 1 giọng cô giáo ưng ý nhất để sinh bài giảng cho đủ 30 câu.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ nghe thử giọng"
            className="rounded-xl p-2 bg-white/15 hover:bg-white/25 text-white transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-slate-50">
          {/* Speed control & Sample Script */}
          {manifest && (
            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
                  <Volume2 className="w-4 h-4 text-sky-600" />
                  <span>
                    Tiếng Việt chuẩn (<code>language_code=&quot;vi&quot;</code>) • Mặc định:{" "}
                    <code className="text-slate-800">{manifest.modelId}</code>
                  </span>
                  <button
                    type="button"
                    onClick={() => setReloadNonce((n) => n + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Tải lại mẫu
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-500 mr-1">
                    Tốc độ nghe:
                  </span>
                  {SPEEDS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setSpeed(sp)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition cursor-pointer ${
                        speed === sp
                          ? "bg-sky-600 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {sp}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-sky-50/70 border border-sky-100 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <span className="font-bold text-sky-800">Lời thoại mẫu (Chào bé + Câu 1): </span>
                “{manifest.sampleText}”
              </div>
            </div>
          )}

          {playError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700">
              {playError}
            </div>
          )}

          {loading && (
            <div className="py-12 flex flex-col items-center justify-center text-slate-500 gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-sky-600" />
              <span className="text-sm font-semibold">
                Đang tải danh sách giọng mẫu...
              </span>
            </div>
          )}

          {!loading && loadError && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-sm text-amber-900 space-y-2">
              <div className="font-bold">{loadError}</div>
              <p className="text-xs text-amber-800">
                Hãy chạy lệnh <code>npm run audition:voices</code> trong thư mục dự án để tạo các file mẫu nghe thử vào{" "}
                <code>public/audio/audition/</code>.
              </p>
            </div>
          )}

          {/* Voice Cards */}
          {!loading && manifest && (
            <div className="space-y-3">
              {manifest.voices.map((voice) => {
                const entryKey = getVoiceEntryKey(voice, manifest.modelId);
                const voiceModelId = voice.modelId || manifest.modelId;
                const isCurrent = playingKey === entryKey;
                const isCurrentPlaying = isCurrent && isPlaying;
                const isSelected =
                  selectedKey === entryKey ||
                  (selectedKey === voice.voiceId && voice.index === 1);
                const totalDur = isCurrent && duration > 0 ? duration : voice.durationSec ?? 0;
                const elapsed = isCurrent ? currentTime : 0;

                return (
                  <div
                    key={entryKey}
                    className={`rounded-2xl border p-4 transition bg-white ${
                      isSelected
                        ? "border-emerald-400 ring-2 ring-emerald-200 shadow-sm"
                        : isCurrent
                        ? "border-sky-300 shadow-sm"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center justify-center rounded-lg bg-indigo-600 text-white text-xs font-extrabold px-2 py-0.5">
                            Giọng #{voice.index}
                          </span>
                          <h3 className="text-base font-extrabold text-slate-900 truncate">
                            {voice.name}
                          </h3>
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getRegionBadgeClass(
                              voice.regionLabel
                            )}`}
                          >
                            {voice.regionLabel}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold font-mono ${getModelBadgeClass(
                              voiceModelId
                            )}`}
                          >
                            {voiceModelId}
                          </span>
                        </div>

                        {voice.description && (
                          <p className="text-xs text-slate-600 line-clamp-2">
                            {voice.description}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                          <span>
                            ID:{" "}
                            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700 font-mono">
                              {voice.voiceId}
                            </code>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(`id-${entryKey}`, voice.voiceId)
                            }
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            {copiedKey === `id-${entryKey}` ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span className="text-emerald-700">Đã chép ID</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Chép ID</span>
                              </>
                            )}
                          </button>
                          {voice.durationSec !== undefined && (
                            <span>• Thời lượng: {voice.durationSec}s</span>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleTogglePlay(voice)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                            isCurrentPlaying
                              ? "bg-amber-500 hover:bg-amber-600 text-white"
                              : "bg-sky-600 hover:bg-sky-700 text-white"
                          }`}
                        >
                          {isCurrentPlaying ? (
                            <>
                              <Pause className="w-4 h-4" />
                              Tạm dừng
                            </>
                          ) : (
                            <>
                              <Play className="w-4 h-4" />
                              Nghe thử
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleReplay(voice)}
                          title="Nghe lại từ đầu"
                          className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-100 p-2 text-slate-600 transition cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSelectFavorite(entryKey)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition cursor-pointer border ${
                            isSelected
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : "bg-white border-slate-300 text-slate-700 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-800"
                          }`}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              isSelected ? "fill-amber-300 text-amber-300" : ""
                            }`}
                          />
                          {isSelected ? "Đã chọn" : "Chọn giọng này"}
                        </button>
                      </div>
                    </div>

                    {/* Progress bar for active/playing voice */}
                    {isCurrent && (
                      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-3">
                        <span className="text-[11px] font-mono font-bold text-slate-500 w-10 text-right">
                          {formatTime(elapsed)}
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={totalDur > 0 ? totalDur : 1}
                          step={0.1}
                          value={Math.min(elapsed, totalDur || elapsed)}
                          onChange={(e) => handleSeek(Number(e.target.value))}
                          aria-label={`Tiến độ phát giọng ${voice.name}`}
                          className="flex-1 accent-sky-600 cursor-pointer h-1.5"
                        />
                        <span className="text-[11px] font-mono font-bold text-slate-500 w-10">
                          {formatTime(totalDur)}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer / Chosen voice summary */}
        <div className="px-5 sm:px-6 py-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {selectedVoice ? (
            <>
              <div className="text-xs sm:text-sm text-slate-700">
                <span className="font-bold text-emerald-700">Giọng đang chọn: </span>
                <strong className="text-slate-900">{selectedVoice.name}</strong>{" "}
                <span className="text-slate-500">
                  (<code>{selectedVoice.voiceId}</code> • Model:{" "}
                  <code>{selectedModelId}</code> • {selectedVoice.regionLabel} • tốc độ{" "}
                  {speed}x)
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      "summary",
                      `Tên giọng: ${selectedVoice.name}\nVoice ID: ${selectedVoice.voiceId}\nModel: ${selectedModelId}\nVùng giọng: ${selectedVoice.regionLabel}\nTốc độ mong muốn: ${speed}`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-extrabold transition cursor-pointer"
                >
                  {copiedKey === "summary" ? (
                    <>
                      <Check className="w-4 h-4" />
                      Đã chép thông tin chốt giọng!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Sao chép thông tin chốt giọng
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-xs text-slate-500">
                Bấm <strong>Nghe thử</strong> từng giọng, rồi bấm <strong>Chọn giọng này</strong> và gửi tên giọng / Voice ID vào khung chat để sinh đủ 30 câu.
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer self-end sm:self-auto"
              >
                Đóng
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
