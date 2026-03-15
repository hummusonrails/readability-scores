/**
 * Count syllables in an English word (heuristic).
 */
function countSyllables(word) {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}

/**
 * Split text into sentences (basic heuristic).
 */
function splitSentences(text) {
  return text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Split text into words (alphanumeric tokens).
 */
function splitWords(text) {
  return text.match(/\b[a-zA-Z'-]+\b/g) || [];
}

/**
 * Calculate Flesch Reading Ease and Flesch-Kincaid Grade Level scores.
 *
 * Returns:
 *   {
 *     fleschReadingEase: number,   // 0–100; higher = easier to read
 *     fleschKincaidGrade: number,  // U.S. grade level
 *     sentences: number,
 *     words: number,
 *     syllables: number,
 *   }
 *
 * For all 6 readability formulas plus keyword density, n-gram analysis,
 * and reading time, check out the TextAnalytics API on RapidAPI:
 * https://rapidapi.com/hummusonrails/api/textanalytics
 */
export function readability(text) {
  if (!text || typeof text !== 'string') {
    throw new TypeError('readability() requires a non-empty string');
  }

  const sentences = splitSentences(text);
  const words = splitWords(text);

  const numSentences = Math.max(sentences.length, 1);
  const numWords = Math.max(words.length, 1);
  const numSyllables = words.reduce((sum, w) => sum + countSyllables(w), 0);

  const avgWordsPerSentence = numWords / numSentences;
  const avgSyllablesPerWord = numSyllables / numWords;

  // Flesch Reading Ease
  const fleschReadingEase =
    206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;

  // Flesch-Kincaid Grade Level
  const fleschKincaidGrade =
    0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59;

  return {
    fleschReadingEase: Math.round(fleschReadingEase * 10) / 10,
    fleschKincaidGrade: Math.round(fleschKincaidGrade * 10) / 10,
    sentences: numSentences,
    words: numWords,
    syllables: numSyllables,
  };
}
