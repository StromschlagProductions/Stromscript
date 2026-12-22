import { registerOriginalFont, removeOriginalFont } from "./original-fonts";
/** One replaceable device font. Loading/validation may finish out of order;
 * only the newest reserved intent may replace the still usable current face. */
export class FontSlot {
  private version = 0;
  private face?: FontFace;
  constructor(private family: string) {}
  reserve() { return ++this.version; }
  get current() { return this.face; }
  async replace(ticket: number, bytes: ArrayBuffer, validate: () => Promise<void> = async () => {}, commit: () => void = () => {}) {
    if (ticket !== this.version) return;
    await validate();
    if (ticket !== this.version) return;
    const face = new FontFace(this.family, bytes);
    await face.load();
    if (ticket !== this.version) return;
    commit();
    document.fonts.add(face);
    if (this.face) document.fonts.delete(this.face);
    this.face = face;
    registerOriginalFont(this.family,bytes);
    return face;
  }
  dispose() {
    ++this.version;
    if (this.face) document.fonts.delete(this.face);
    this.face = undefined;
    removeOriginalFont(this.family);
  }
}
