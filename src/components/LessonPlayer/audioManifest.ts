import { resolveAssetUrl } from "../../utils/assets";

export interface AudioManifestStep {
  url: string;
  durationSec?: number;
  hash?: string;
  fileSizeKb?: number;
}

export interface AudioManifest {
  examId: string;
  voiceId?: string;
  voiceName?: string;
  modelId?: string;
  languageCode?: string;
  generatedAt?: string;
  steps: Record<string, AudioManifestStep>;
}

const manifestCache = new Map<string, AudioManifest>();

export async function loadAudioManifest(
  examId: string
): Promise<AudioManifest | null> {
  const cached = manifestCache.get(examId);
  if (cached) {
    return cached;
  }

  try {
    const res = await fetch(
      resolveAssetUrl(`/audio/${encodeURIComponent(examId)}/manifest.json`),
      { cache: "no-store" }
    );
    const contentType = res.headers.get("content-type") ?? "";
    if (!res.ok || !contentType.includes("application/json")) {
      return null;
    }

    const data = (await res.json()) as AudioManifest;
    if (!data || typeof data.steps !== "object") {
      return null;
    }

    const normalizedSteps: Record<string, AudioManifestStep> = {};
    for (const [stepId, step] of Object.entries(data.steps)) {
      normalizedSteps[stepId] = {
        ...step,
        url: resolveAssetUrl(step.url),
      };
    }

    const normalizedData: AudioManifest = {
      ...data,
      steps: normalizedSteps,
    };

    manifestCache.set(examId, normalizedData);
    return normalizedData;
  } catch {
    return null;
  }
}
