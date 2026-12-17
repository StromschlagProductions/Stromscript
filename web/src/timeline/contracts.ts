import type { AnalysisResult } from "../../../shared/runtime-analysis/index.js";

export type Immutable<T> = T extends (...args: any[]) => any ? T : T extends object
  ? { readonly [K in keyof T]: Immutable<T[K]> } : T;
export type RuntimeSnapshot =
  | Readonly<{ status: "empty"; documentId: string | null; contentRevision: number | null }>
  | Readonly<{ status: "analyzing" | "error"; documentId: string; contentRevision: number }>
  | Readonly<{ status: "ready"; documentId: string; contentRevision: number;
      analysis: Immutable<AnalysisResult>; sceneNames: Readonly<Record<string, string>>;
      roleNames?: Readonly<Record<string, string>>; cursorSceneId?: string }>;

export interface SceneRequest { documentId: string; contentRevision: number; sceneId: string }
export interface TimelineNavigation { openScene(request: SceneRequest): boolean }

/** A owns one worker/cache for all consumers. Listening alone does not request analysis. */
export interface RuntimeSource {
  getSnapshot(): RuntimeSnapshot;
  subscribe(listener: (snapshot: RuntimeSnapshot) => void): () => void;
  acquire(): () => void;
}
export type TimeBasis = Readonly<{ kind: "none" } | { kind: "estimate" } | { kind: "target"; seconds: number }>;
export interface TimelineAxis {
  readonly startSeconds: 0;
  /** null means no positive time range; not a fabricated one-second document. */
  readonly endSeconds: number | null;
  readonly ticks: readonly Readonly<{ seconds: number; percent: number; label: string }>[];
  /** Shared origin and mapping for scenes and B's overlays. Never clamps at target. */
  percentFor(seconds: number): number | null;
}
export interface TimelineContext {
  readonly runtime: RuntimeSnapshot;
  readonly axis: TimelineAxis;
  readonly timeBasis: Readonly<{ kind: TimeBasis["kind"]; seconds: number | null }>;
}
/** Injection boundary for Codex B: no editor, worker or global event access needed. */
export interface TimelineView {
  readonly overlayHost: HTMLElement;
  readonly overlayControlsHost: HTMLElement;
  getContext(): TimelineContext;
  subscribe(listener: (context: TimelineContext) => void): () => void;
  setTimeBasis(basis: TimeBasis): void;
  onDispose(listener: () => void): () => void;
  dispose(): void;
}
