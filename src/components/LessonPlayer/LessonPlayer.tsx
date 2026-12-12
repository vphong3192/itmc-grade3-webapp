import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Captions,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  X,
} from "lucide-react";
import type { Question } from "../../data/examSchema";
import type { LessonSpeed } from "../../utils/storage";
import { loadAudioManifest, type AudioManifest } from "./audioManifest";
import { StepStage } from "./StepStage";

interface LessonPlayerProps {
  examId: string;
  question: Question;
  initialSpeed?: LessonSpeed;
  initialShowSubtitles?: boolean;
  onSpeedChange?: (speed: LessonSpeed) => void;
  onSubtitlesChange?: (show: boolean) => void;
  onComplete?: () => void;
  onClose?: () => void;
}

const SPEED_OPTIONS: LessonSpeed[] = [0.85, 1, 1.15];

function formatClockSec(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function LessonPlayer({
  examId,
  question,
  initialSpeed = 1,
  initialShowSubtitles = true,
  onSpeedChange,
  onSubtitlesChange,
  onComplete,
  onClose,
}: LessonPlayerProps) {
  const steps = question.lessonSteps;
  const [stepIndex, setStepIndex] = useState(0);
  const [stepElapsed, setStepElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [speed, setSpeed] = useState<LessonSpeed>(initialSpeed);
  const [showSubtitles, setShowSubtitles] = useState(initialShowSubtitles);
  const [manifest, setManifest] = useState<AudioManifest | null>(null);
  const [audioDuration, setAudioDuration] = useState<number | null>(null);
  const [audioErrorStepId, setAudioErrorStepId] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeAudioStepIdRef = useRef<string | null>(null);
  const speedRef = useRef<LessonSpeed>(speed);
  const advanceToNextStepRef = useRef<() => void>(() => {});
  const onCompleteCalledRef = useRef(false);

  useEffect(() => {
    speedRef.current = speed;
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  // Reset player when switching question or exam
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    activeAudioStepIdRef.current = null;
    setStepIndex(0);
    setStepElapsed(0);
    setAudioDuration(null);
    setAudioErrorStepId(null);
    setIsPlaying(false);
    setIsFinished(false);
    onCompleteCalledRef.current = false;
  }, [examId, question.id]);

  // Load audio manifest if present (silent fallback to timer mode when absent)
  useEffect(() => {
    let active = true;
    loadAudioManifest(examId).then((loaded) => {
      if (active) setManifest(loaded);
    });
    return () => {
      active = false;
    };
  }, [examId]);

  const currentStep = steps[stepIndex] ?? steps[0];
  const currentAudioMeta = currentStep ? manifest?.steps[currentStep.id] : undefined;
  const currentAudioUrl =
    currentStep && audioErrorStepId !== currentStep.id
      ? currentAudioMeta?.url
      : undefined;
  const currentDuration = Math.max(
    1,
    audioDuration ?? currentAudioMeta?.durationSec ?? currentStep?.durationSec ?? 8
  );

  const totalDuration = useMemo(
    () =>
      steps.reduce((acc, s) => {
        const meta = manifest?.steps[s.id];
        return acc + Math.max(1, meta?.durationSec ?? s.durationSec ?? 8);
      }, 0),
    [steps, manifest]
  );

  const elapsedBeforeCurrent = useMemo(() => {
    let sum = 0;
    for (let i = 0; i < stepIndex; i++) {
      const s = steps[i];
      if (!s) continue;
      const meta = manifest?.steps[s.id];
      sum += Math.max(1, meta?.durationSec ?? s.durationSec ?? 8);
    }
    return sum;
  }, [steps, stepIndex, manifest]);

  const totalElapsed = Math.min(
    totalDuration,
    elapsedBeforeCurrent + Math.min(stepElapsed, currentDuration)
  );

  const advanceToNextStep = useCallback(() => {
    if (stepIndex < steps.length - 1) {
      setStepIndex((prev) => prev + 1);
      setStepElapsed(0);
      setAudioDuration(null);
    } else {
      setIsPlaying(false);
      setIsFinished(true);
      setStepElapsed(currentDuration);
      if (!onCompleteCalledRef.current) {
        onCompleteCalledRef.current = true;
        onComplete?.();
      }
    }
  }, [stepIndex, steps.length, currentDuration, onComplete]);

  useEffect(() => {
    advanceToNextStepRef.current = advanceToNextStep;
  }, [advanceToNextStep]);

  // Preload next step's MP3 for seamless step transitions
  useEffect(() => {
    const nextStep = steps[stepIndex + 1];
    if (!nextStep) return;
    const nextUrl = manifest?.steps[nextStep.id]?.url;
    if (!nextUrl) return;
    const preloadAudio = new Audio(nextUrl);
    preloadAudio.preload = "auto";
    return () => {
      preloadAudio.src = "";
    };
  }, [steps, stepIndex, manifest]);

  // Cleanup audio element on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Playback engine: reuse single HTMLAudioElement per step so Pause/Resume & Speed stay smooth
  useEffect(() => {
    if (!currentStep) return;

    if (!currentAudioUrl) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
        activeAudioStepIdRef.current = null;
      }

      if (!isPlaying) return;

      const tickMs = 50;
      const timer = window.setInterval(() => {
        setStepElapsed((prev) =>
          Math.min(currentDuration, prev + (tickMs / 1000) * speedRef.current)
        );
      }, tickMs);

      return () => {
        window.clearInterval(timer);
      };
    }

    // Real MP3 playback path
    let audio = audioRef.current;
    if (!audio || activeAudioStepIdRef.current !== currentStep.id) {
      if (audio) {
        audio.pause();
      }
      audio = new Audio(currentAudioUrl);
      audio.preload = "auto";
      audio.playbackRate = speedRef.current;
      audioRef.current = audio;
      activeAudioStepIdRef.current = currentStep.id;
      setAudioDuration(null);
    }

    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setAudioDuration(audio.duration);
      }
    };
    const onTimeUpdate = () => {
      setStepElapsed(audio.currentTime);
    };
    const onEnded = () => {
      advanceToNextStepRef.current();
    };
    const onError = () => {
      audio.pause();
      audioRef.current = null;
      activeAudioStepIdRef.current = null;
      setAudioErrorStepId(currentStep.id);
    };

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    if (isPlaying) {
      audio.playbackRate = speedRef.current;
      if (audio.ended || audio.currentTime >= (audio.duration || currentDuration)) {
        audio.currentTime = 0;
      }
      audio.play().catch(() => {
        // Fallback if browser blocks playback or decode fails
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }

    return () => {
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, [isPlaying, currentStep, currentAudioUrl, currentDuration]);

  // Advance step cleanly outside setState updater when timer fallback reaches step duration
  useEffect(() => {
    if (!isPlaying || currentAudioUrl) return;
    if (stepElapsed >= currentDuration) {
      advanceToNextStep();
    }
  }, [
    isPlaying,
    currentAudioUrl,
    stepElapsed,
    currentDuration,
    advanceToNextStep,
  ]);

  if (!currentStep) {
    return null;
  }

  const stepProgress = Math.min(1, Math.max(0, stepElapsed / currentDuration));
  const hasRealAudio = Boolean(currentAudioUrl);

  const handleTogglePlay = () => {
    if (isFinished) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setStepIndex(0);
      setStepElapsed(0);
      setAudioDuration(null);
      setIsFinished(false);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleSelectStep = (idx: number, autoPlay = true) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setStepIndex(idx);
    setStepElapsed(0);
    setAudioDuration(null);
    setIsFinished(false);
    if (autoPlay) {
      setIsPlaying(true);
    }
  };

  const handleReplayStep = () => {
    setStepElapsed(0);
    setIsFinished(false);
    if (audioRef.current && activeAudioStepIdRef.current === currentStep.id) {
      audioRef.current.currentTime = 0;
      audioRef.current.playbackRate = speedRef.current;
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      }
    }
    setIsPlaying(true);
  };

  const handleSpeedSelect = (nextSpeed: LessonSpeed) => {
    setSpeed(nextSpeed);
    onSpeedChange?.(nextSpeed);
  };

  const handleToggleSubtitles = () => {
    const next = !showSubtitles;
    setShowSubtitles(next);
    onSubtitlesChange?.(next);
  };

  return (
    <div className="rounded-2xl border-2 border-indigo-200 bg-white shadow-md overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-sky-600 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Volume2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base sm:text-lg">
                Bài giảng động — Câu {question.number}
              </h3>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold">
                {hasRealAudio
                  ? manifest?.voiceName
                    ? `Giọng cô giáo • ${manifest.voiceName.split("-")[0].trim()}`
                    : "Giọng cô giáo .mp3"
                  : "Chế độ trình chiếu nhịp chuẩn"}
              </span>
            </div>
            <p className="text-xs text-indigo-100">
              {steps.length} bước giảng trực quan • Tổng thời lượng {formatClockSec(totalDuration)}
            </p>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold transition cursor-pointer"
          >
            <X className="w-4 h-4" />
            Đóng bài giảng
          </button>
        )}
      </div>

      <div className="p-5 space-y-5">
        {/* Step selector pills */}
        <div className="flex flex-wrap gap-2">
          {steps.map((s, idx) => {
            const isActive = idx === stepIndex;
            const isDone = idx < stepIndex || isFinished;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectStep(idx)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                    : isDone
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                    isActive
                      ? "bg-white text-indigo-700"
                      : isDone
                      ? "bg-emerald-200 text-emerald-900"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="text-left">{s.titleVi}</span>
              </button>
            );
          })}
        </div>

        {/* Visual stage */}
        <StepStage
          step={currentStep}
          stepIndex={stepIndex}
          stepProgress={isFinished ? 1 : stepProgress}
        />

        {/* Teacher avatar + Vietnamese subtitle box */}
        {showSubtitles && (
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 flex items-start gap-4">
            {/* Inline Teacher SVG with animated sound waves when playing */}
            <div className="shrink-0 flex flex-col items-center gap-1">
              <svg
                width="52"
                height="52"
                viewBox="0 0 64 64"
                className="rounded-full bg-white border border-indigo-200 shadow-xs"
                role="img"
                aria-label="Cô giáo giảng bài"
              >
                <circle cx="32" cy="32" r="30" fill="#eef2ff" />
                <path d="M16 58 C16 44, 48 44, 48 58" fill="#4f46e5" />
                <circle cx="32" cy="27" r="11" fill="#fde68a" />
                <path
                  d="M20 26 C20 14, 44 14, 44 26 C41 20, 23 20, 20 26 Z"
                  fill="#312e81"
                />
                <circle cx="28" cy="27" r="1.5" fill="#1e293b" />
                <circle cx="36" cy="27" r="1.5" fill="#1e293b" />
                <path
                  d="M28 32 Q32 35 36 32"
                  fill="none"
                  stroke="#b45309"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <div className="flex items-center gap-0.5 h-3" aria-hidden="true">
                {[0, 1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    className={`w-1 rounded-full bg-indigo-500 ${
                      isPlaying ? "animate-teacher-wave h-3" : "h-1 opacity-40"
                    }`}
                    style={
                      isPlaying ? { animationDelay: `${bar * 0.12}s` } : undefined
                    }
                  />
                ))}
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                  Lời cô giáo giảng
                </span>
                {currentStep.subtitleVi && (
                  <span className="text-xs font-medium text-indigo-900 bg-white border border-indigo-200 rounded-md px-2 py-0.5">
                    {currentStep.subtitleVi}
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-medium">
                {currentStep.narrationVi}
              </p>
            </div>
          </div>
        )}

        {/* Segmented Step Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            {steps.map((s, idx) => {
              const fillPercent =
                isFinished || idx < stepIndex
                  ? 100
                  : idx === stepIndex
                  ? Math.round(stepProgress * 100)
                  : 0;
              return (
                <button
                  key={`prog-${s.id}`}
                  type="button"
                  title={`Chuyển tới Bước ${idx + 1}: ${s.titleVi}`}
                  onClick={() => handleSelectStep(idx)}
                  className="flex-1 h-2.5 rounded-full bg-slate-200 overflow-hidden cursor-pointer hover:ring-2 hover:ring-indigo-300 transition"
                >
                  <div
                    className="h-full bg-indigo-600 transition-all duration-100"
                    style={{ width: `${fillPercent}%` }}
                  />
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>
              Bước {stepIndex + 1}/{steps.length}: {currentStep.titleVi}
            </span>
            <span>
              {formatClockSec(totalElapsed)} / {formatClockSec(totalDuration)}
            </span>
          </div>
        </div>

        {/* Control Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 text-sm font-bold shadow-xs transition cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4" />
                  Tạm dừng
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  {isFinished ? "Phát lại từ đầu" : "Phát bài giảng"}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReplayStep}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-3.5 py-2.5 text-sm font-semibold transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Nghe lại bước này
            </button>

            {stepIndex < steps.length - 1 && (
              <button
                type="button"
                onClick={() => handleSelectStep(stepIndex + 1)}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2.5 text-sm font-semibold transition cursor-pointer"
              >
                Bước tiếp
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-xl bg-slate-100 p-1">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSpeedSelect(opt)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    speed === opt
                      ? "bg-white text-indigo-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {opt}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleToggleSubtitles}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold border transition cursor-pointer ${
                showSubtitles
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Captions className="w-4 h-4" />
              {showSubtitles ? "Phụ đề: Bật" : "Phụ đề: Tắt"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
