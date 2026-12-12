/** Strengths are stored as `- text` lines; returns the bullet texts. */
export function strengthLines(strengths: string): string[] {
  return strengths
    .split("\n")
    .map((line) => line.replace(/^\s*-\s*/, "").trim())
    .filter(Boolean);
}
