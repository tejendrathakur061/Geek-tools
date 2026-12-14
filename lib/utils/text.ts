export const MAX_TEXT_SIZE = 1024 * 1024;
export const WARN_TEXT_SIZE = 100 * 1024;

function splitWords(text: string): string[] {
  return text.split(/[\s_-]+/).filter(Boolean);
}

function capitalize(word: string): string {
  if (word === "") return "";
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (trimmed === "") return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function countCharacters(text: string, includeSpaces: boolean): number {
  if (includeSpaces) return text.length;
  return text.replace(/\s/g, "").length;
}

export function countSentences(text: string): number {
  if (text.trim() === "") return 0;
  return text.split(/[.!?]+/).filter((part) => part.trim() !== "").length;
}

export function countParagraphs(text: string): number {
  if (text.trim() === "") return 0;
  return text.split(/\n\s*\n/).filter((part) => part.trim() !== "").length;
}

export function estimateReadingTime(wordCount: number): number {
  return Math.ceil(wordCount / 200);
}

export function estimateSpeakingTime(wordCount: number): number {
  return Math.ceil(wordCount / 150);
}

export function toTitleCase(text: string): string {
  const smallWords = new Set([
    "a",
    "an",
    "the",
    "of",
    "in",
    "on",
    "at",
    "to",
    "for",
    "and",
    "or",
    "but",
  ]);

  const words = text.match(/\w+/g) ?? [];
  let index = 0;

  return text.replace(/\w+/g, (word) => {
    const current = index;
    index += 1;
    const lower = word.toLowerCase();
    const isFirst = current === 0;
    const isLast = current === words.length - 1;

    if (!isFirst && !isLast && smallWords.has(lower)) {
      return lower;
    }

    return lower.charAt(0).toUpperCase() + lower.slice(1);
  });
}

export function toSentenceCase(text: string): string {
  const lower = text.toLowerCase();
  return lower.replace(/(^|[.!?]\s+)([a-z])/g, (_match, prefix, char) => {
    return prefix + char.toUpperCase();
  });
}

export function toCamelCase(text: string): string {
  const words = splitWords(text);
  if (words.length === 0) return "";
  return words
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index === 0) return lower;
      return capitalize(lower);
    })
    .join("");
}

export function toPascalCase(text: string): string {
  const words = splitWords(text);
  return words.map((word) => capitalize(word.toLowerCase())).join("");
}

export function toSnakeCase(text: string): string {
  const words = splitWords(text);
  return words.map((word) => word.toLowerCase()).join("_");
}

export function toKebabCase(text: string): string {
  const words = splitWords(text);
  return words.map((word) => word.toLowerCase()).join("-");
}

export function toConstantCase(text: string): string {
  const words = splitWords(text);
  return words.map((word) => word.toUpperCase()).join("_");
}

export function toAlternatingCase(text: string): string {
  let lower = true;
  return text
    .split("")
    .map((char) => {
      if (!/[a-zA-Z]/.test(char)) return char;
      const output = lower ? char.toLowerCase() : char.toUpperCase();
      lower = !lower;
      return output;
    })
    .join("");
}

export function toInverseCase(text: string): string {
  return text
    .split("")
    .map((char) => {
      if (char === char.toLowerCase() && char !== char.toUpperCase()) {
        return char.toUpperCase();
      }
      if (char === char.toUpperCase() && char !== char.toLowerCase()) {
        return char.toLowerCase();
      }
      return char;
    })
    .join("");
}
