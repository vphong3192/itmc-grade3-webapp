import { GLOSSARY_TERMS, type GlossaryTerm } from "../data/glossary";

export interface GlossaryToken {
  text: string;
  term?: GlossaryTerm;
}

interface PhraseEntry {
  phrase: string;
  term: GlossaryTerm;
  priority: number;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractSearchPhrases(term: GlossaryTerm): string[] {
  const rawList: string[] = [];
  const base = term.termEn.replace(/\s*\([^)]*\)/g, "").trim();
  if (base.includes("/")) {
    for (const part of base.split("/")) {
      const cleaned = part.trim();
      if (cleaned && !cleaned.includes("...")) {
        rawList.push(cleaned);
      }
    }
  } else if (base && !base.includes("...")) {
    rawList.push(base);
  }
  for (const alias of term.aliasesEn ?? []) {
    rawList.push(alias.trim());
  }
  return rawList.filter((p) => p.length >= 3);
}

export function tokenizeWithGlossary(
  text: string,
  priorityTermIds: string[] = []
): GlossaryToken[] {
  if (!text) return [];

  const prioritySet = new Set(priorityTermIds);
  const entries: PhraseEntry[] = [];

  for (const term of GLOSSARY_TERMS) {
    const priority = prioritySet.has(term.id) ? 1 : 0;
    for (const phrase of extractSearchPhrases(term)) {
      entries.push({ phrase, term, priority });
    }
  }

  // Longer phrases first; break ties by question's priority glossaryTerms
  entries.sort((a, b) => {
    if (b.phrase.length !== a.phrase.length) {
      return b.phrase.length - a.phrase.length;
    }
    return b.priority - a.priority;
  });

  const phraseToTerm = new Map<string, GlossaryTerm>();
  const uniquePatterns: string[] = [];

  for (const entry of entries) {
    const key = entry.phrase.toLowerCase();
    if (!phraseToTerm.has(key)) {
      phraseToTerm.set(key, entry.term);
      uniquePatterns.push(escapeRegExp(entry.phrase));
    }
  }

  if (uniquePatterns.length === 0) {
    return [{ text }];
  }

  const regex = new RegExp(`\\b(${uniquePatterns.join("|")})\\b`, "gi");
  const tokens: GlossaryToken[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(regex)) {
    const matchIndex = match.index ?? 0;
    const matchedText = match[0];

    if (matchIndex > lastIndex) {
      tokens.push({ text: text.slice(lastIndex, matchIndex) });
    }

    const matchedTerm = phraseToTerm.get(matchedText.toLowerCase());
    tokens.push({ text: matchedText, term: matchedTerm });
    lastIndex = matchIndex + matchedText.length;
  }

  if (lastIndex < text.length) {
    tokens.push({ text: text.slice(lastIndex) });
  }

  return tokens;
}
