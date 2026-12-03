import type { WordEntry } from '../games/game-hangman/words';

const WORDS_KEY = 'jeux-enfant:dictation:words:v1';
const ENABLED_KEY = 'jeux-enfant:dictation:enabled:v1';

export interface DictationConfig {
  words: string[];
  enabled: boolean;
}

export function loadDictationConfig(): DictationConfig {
  try {
    const rawWords = localStorage.getItem(WORDS_KEY);
    const words: string[] = rawWords ? JSON.parse(rawWords) : [];
    const enabled = localStorage.getItem(ENABLED_KEY) === 'true';
    return {
      words: Array.isArray(words) ? words.filter((w) => typeof w === 'string' && w.trim().length >= 2) : [],
      enabled: enabled && Array.isArray(words) && words.length > 0,
    };
  } catch {
    return { words: [], enabled: false };
  }
}

export function saveDictationConfig(words: string[], enabled: boolean): DictationConfig {
  const cleaned = Array.from(
    new Set(
      words
        .map((w) => w.trim().toUpperCase())
        .filter((w) => w.length >= 2 && w.length <= 14)
    )
  );
  const finalEnabled = enabled && cleaned.length > 0;
  try {
    localStorage.setItem(WORDS_KEY, JSON.stringify(cleaned));
    localStorage.setItem(ENABLED_KEY, String(finalEnabled));
  } catch {
    // Ignore storage errors
  }
  return { words: cleaned, enabled: finalEnabled };
}

export function parseDictationInput(raw: string): string[] {
  return raw
    .split(/[\n,;]+/)
    .map((s) => s.trim().toUpperCase())
    .filter((s) => s.length >= 2 && s.length <= 14);
}

export function getActiveDictationEntries(): WordEntry[] | null {
  const cfg = loadDictationConfig();
  if (!cfg.enabled || cfg.words.length === 0) return null;
  return cfg.words.map((word) => ({
    word,
    emoji: '📚',
    theme: 'Ma dictée',
  }));
}

/** Génère 2 pièges d'orthographe plausibles pour un mot personnalisé dans Écoute & Trouve */
export function makeSmartDistractors(word: string): [string, string] {
  const upper = word.toUpperCase();
  const swaps: Array<[RegExp, string]> = [
    [/PH/, 'F'],
    [/EAU/, 'O'],
    [/AU/, 'O'],
    [/OU/, 'O'],
    [/CH/, 'S'],
    [/C(?=[EIY])/, 'S'],
    [/S(?=[AEIOU])/, 'Z'],
    [/É/, 'È'],
    [/È/, 'É'],
    [/LL/, 'L'],
    [/TT/, 'T'],
    [/SS/, 'S'],
    [/MM/, 'M'],
    [/NN/, 'N'],
  ];

  const results: string[] = [];
  for (const [pattern, replacement] of swaps) {
    if (results.length >= 2) break;
    if (pattern.test(upper)) {
      const candidate = upper.replace(pattern, replacement);
      if (candidate !== upper && !results.includes(candidate)) {
        results.push(candidate);
      }
    }
  }

  // Complète si besoin en modifiant une lettre ou en doublant/retirant la fin
  if (results.length < 2) {
    const v1 = upper.length > 3 ? `${upper.slice(0, -1)}${upper.endsWith('E') ? 'A' : 'E'}` : `${upper}S`;
    if (v1 !== upper && !results.includes(v1)) results.push(v1);
  }
  if (results.length < 2) {
    const v2 = upper.length > 3 ? upper.slice(0, -1) : `${upper}T`;
    if (v2 !== upper && !results.includes(v2)) results.push(v2);
  }
  while (results.length < 2) {
    results.push(`${upper}S`);
  }

  return [results[0], results[1]];
}
