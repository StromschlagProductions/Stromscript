import { type Document } from "./model";
import { formattedText } from "./workflow";
import { markedRuns, textDocument } from "./textflow";
export function exportFountain(d: Document) {
  return (
    d.blocks
      .map((b) => {
        const t = markedRuns(b.runs).replaceAll("\u2028", "\n");
        switch (b.kind) {
          case 0:
            return "." + t;
          case 2:
            return "@" + t;
          case 3:
            return t;
          case 4:
            return formattedText(4, t);
          case 5:
          case 6:
          case 7:
            return "!" + formattedText(b.kind, t);
          case 10:
            return "!REGIE: " + t;
          case 8:
            return ">" + t;
          case 9:
            return "[[" + t + "]]";
          default:
            return "!" + t;
        }
      })
      .join("\n\n") + "\n"
  );
}
export function parseFountain(source: string): Document {
  return textDocument(source, 1, [], true).doc;
}
