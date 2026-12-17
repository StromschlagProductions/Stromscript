/** Read only the author-approved UI text, regardless of checkout line endings. */
export function timelineHelpContent(markdown: string): string {
  const normalized = markdown.replace(/\r\n?/g, "\n");
  const heading = "## Hilfetext für die Oberfläche\n";
  const start = normalized.indexOf(heading);
  const end = normalized.indexOf("\n## Fertigstellung", start + heading.length);
  return start < 0 || end < 0 ? "" : normalized.slice(start + heading.length, end).trim();
}
