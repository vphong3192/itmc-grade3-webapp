export function isSpeechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

export function speakEnglish(text: string, rate = 0.88): void {
  if (!isSpeechSupported()) return;
  const cleaned = text.trim();
  if (!cleaned) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = "en-US";
    utterance.rate = rate;
    utterance.pitch = 1.05;

    const voices = window.speechSynthesis.getVoices();
    const enVoice =
      voices.find((v) => v.lang.toLowerCase() === "en-us") ??
      voices.find((v) => v.lang.toLowerCase().startsWith("en-")) ??
      voices[0];
    if (enVoice) {
      utterance.voice = enVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore browser speech errors gracefully
  }
}

export function speakGlossaryTerm(termEn: string): void {
  const cleaned = termEn
    .replace(/\.\.\./g, " to ")
    .replace(/\//g, ", ")
    .replace(/[()]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return;
  speakEnglish(cleaned);
}
