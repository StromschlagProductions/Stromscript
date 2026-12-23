import type { TimelineContext, TimeBasis } from "../timeline/contracts";
export interface Phase { readonly id: string; readonly name: string; readonly start: number; readonly end: number; readonly explanation: string }
export interface Landmark { readonly id: string; readonly name: string; readonly at: number; readonly explanation: string }
export interface NarrativeModel {
  readonly id: string; readonly name: string; readonly variant: string;
  readonly description: string; readonly timingNote: string; readonly source: string;
  readonly phases: readonly Phase[]; readonly landmarks: readonly Landmark[];
}
export interface NarrativePreferences {
  readonly modelId: string; readonly visible: boolean; readonly basis: TimeBasis;
  readonly custom: NarrativeModel;
}
/** Host owns identity, safe settings persistence, runtime demand and the axis. */
export interface NarrativeOptions {
  readonly controlsHost: HTMLElement; readonly bandsHost: HTMLElement;
  readonly preferences?: unknown;
  readonly setTimeBasis: (basis: TimeBasis) => void;
  readonly savePreferences: (preferences: NarrativePreferences) => void;
  /** Story Forge: told which model is shown (for an optional model function of a thought). */
  readonly onModel?: (model: NarrativeModel | undefined) => void;
  readonly editingChanged?: (editing:boolean)=>void;
}
export interface NarrativeComponent { update(context: TimelineContext): void;setPreferences(value:unknown):void; dispose(): void }
