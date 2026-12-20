/**
 * Splits a quality aspect finding note into bullet points ONLY when the note
 * explicitly contains distinct topic entries (newline-separated or bullet-marked).
 * Single-topic notes stay as one cohesive paragraph without forced sentence splitting.
 */
export function splitAspectPoints(note: string): string[] {
  const cleaned = String(note ?? '').trim();
  if (!cleaned) return [];

  const stripMarker = (line: string) =>
    line.replace(/^\s*(?:[-–—•*+]|\d+[.)])\s+/, '').trim();

  if (cleaned.includes('\n')) {
    const lines = cleaned
      .split(/\r?\n+/)
      .map(stripMarker)
      .filter((line) => line.length > 0);
    if (lines.length > 0) return lines;
  }

  if (/\s+•\s+/.test(cleaned)) {
    const parts = cleaned
      .split(/\s+•\s+/)
      .map(stripMarker)
      .filter((p) => p.length > 0);
    if (parts.length > 1) return parts;
  }

  return [stripMarker(cleaned)];
}
