export interface SearchEntry {
  path: string;
  title: string;
  section: string;
  tags: string;
  description: string;
  text: string;
}
export interface SearchHit {
  entry: SearchEntry;
  excerpt: string;
}

const EXCERPT = 190;
const SKIP = new Set(['a', 'an', 'and', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with']);

const count = (text: string, word: string) => text.split(word).length - 1;

/** A stretch of text around the first word found, cut at spaces. */
function excerptOf(entry: SearchEntry, words: string[]): string {
  const lower = entry.text.toLowerCase();
  const inDescription = words.some((word) => entry.description.toLowerCase().includes(word));
  const first = Math.min(...words.map((word) => lower.indexOf(word)).filter((at) => at >= 0));
  if (inDescription || !Number.isFinite(first)) return entry.description;
  const start = first < 60 ? 0 : entry.text.indexOf(' ', first - 60) + 1;
  const end = entry.text.indexOf(' ', start + EXCERPT);
  return `${start > 0 ? '… ' : ''}${entry.text.slice(start, end < 0 ? undefined : end)}${end < 0 ? '' : ' …'}`;
}

/** Every word must appear. Title and tags weigh more than the running text. */
export function search(index: SearchEntry[], query: string): { words: string[]; hits: SearchHit[] } {
  const typed = query.toLowerCase().split(/\s+/).filter(Boolean);
  const useful = typed.filter((word) => !SKIP.has(word));
  const words = useful.length > 0 ? useful : typed;
  if (words.length === 0) return { words, hits: [] };

  const hits = index
    .map((entry) => {
      const scores = words.map(
        (word) =>
          count(entry.title.toLowerCase(), word) * 12 +
          count(entry.tags.toLowerCase(), word) * 8 +
          count(entry.description.toLowerCase(), word) * 4 +
          Math.min(count(entry.text.toLowerCase(), word), 6)
      );
      return { entry, score: scores.includes(0) ? 0 : scores.reduce((sum, score) => sum + score, 0) };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ entry }) => ({ entry, excerpt: excerptOf(entry, words) }));
  return { words, hits };
}
