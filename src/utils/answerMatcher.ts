import { Question } from '../types/quiz';

/**
 * Normalizes a string for flexible comparison:
 * - Trims and lowercases
 * - Normalizes Unicode NFC
 * - Collapses multiple spaces and removes common punctuation
 */
function normalizeText(input: string): string {
  return input
    .normalize('NFC')
    .toLowerCase()
    .replace(/[.,;!?""''“”‘’`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strips Vietnamese diacritics for lenient matching when users type unaccented answers,
 * while preserving Japanese characters.
 */
function stripViAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFC');
}

/**
 * Extracts variants from an answer string like "Sapporo (札幌)" -> ["Sapporo (札幌)", "Sapporo", "札幌"]
 * or "Nikkei 225 (日経平均株価)" -> ["Nikkei 225 (日経平均株価)", "Nikkei 225", "日経平均株価"]
 */
export function getAcceptedVariants(question: Question): string[] {
  const rawCandidates = [question.answer, ...(question.acceptedAnswers || [])].filter(Boolean);
  const variants = new Set<string>();

  for (const raw of rawCandidates) {
    const cleaned = raw.trim();
    if (!cleaned) continue;
    variants.add(cleaned);

    // Split by "/" if embedded
    if (cleaned.includes('/')) {
      cleaned.split('/').forEach((p) => {
        if (p.trim()) variants.add(p.trim());
      });
    }

    // If answer contains parentheses like "Shibusawa Eiichi (渋沢栄一)" or "Động đất lớn Kanto (1923)"
    const parenMatch = cleaned.match(/^(.+?)\s*[（(](.+?)[）)]$/);
    if (parenMatch) {
      const outside = parenMatch[1].trim();
      const inside = parenMatch[2].trim();
      if (outside.length >= 2) variants.add(outside);
      // Only add inside if it's not just a year like (1923) unless outside is also present
      if (inside.length >= 1 && !/^\d{4}$/.test(inside)) {
        variants.add(inside);
      }
    }
  }

  return Array.from(variants);
}

/**
 * Checks if a user's answer matches a Question (True/False, Multiple Choice, or Short Answer).
 */
export function checkUserAnswer(question: Question, userAnswer: string): boolean {
  const trimmed = userAnswer.trim();
  if (!trimmed) return false;

  if (question.type === 'true-false' || question.type === 'multiple-choice') {
    return normalizeText(trimmed) === normalizeText(question.answer);
  }

  // Short-answer matching
  const requiresJapanese = question.note?.includes('【JP】');
  const normUser = normalizeText(trimmed);
  const candidates = getAcceptedVariants(question);

  for (const candidate of candidates) {
    const normCand = normalizeText(candidate);
    if (normUser === normCand) {
      return true;
    }
    // If not strictly requiring Japanese-only script, allow unaccented Vietnamese match
    if (!requiresJapanese && normCand.length >= 3) {
      if (stripViAccents(normUser) === stripViAccents(normCand)) {
        return true;
      }
    }
  }

  return false;
}
