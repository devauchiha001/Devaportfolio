export type Motion = 'idle' | 'forward' | 'reverse' | 'paused' | 'skipped';
export interface TwinState {
  chapter: string;
  progress: number;
  motion: Motion;
  paused: boolean;
  skipped: boolean;
  reduced: boolean;
  narration: boolean;
  muted: boolean;
}
export type TwinAction =
  | { type: 'scroll'; chapter: string; progress: number; direction: -1 | 0 | 1 }
  | { type: 'settle' }
  | { type: 'pause' }
  | { type: 'skip' }
  | { type: 'reduced'; value: boolean }
  | { type: 'narration' }
  | { type: 'mute' };

export const initialState = (chapter = 'intro', reduced = false): TwinState => ({
  chapter, progress: 0, motion: 'idle', paused: false, skipped: false,
  reduced, narration: false, muted: false,
});

export function transition(state: TwinState, action: TwinAction): TwinState {
  switch (action.type) {
    case 'scroll':
      return {
        ...state,
        chapter: action.chapter,
        progress: Math.max(0, Math.min(1, Number.isFinite(action.progress) ? action.progress : 0)),
        motion: state.skipped ? 'skipped' : state.paused ? 'paused' :
          state.reduced || !action.direction ? 'idle' : action.direction > 0 ? 'forward' : 'reverse',
      };
    case 'settle': return { ...state, motion: state.skipped ? 'skipped' : state.paused ? 'paused' : 'idle' };
    case 'pause':
      return { ...state, paused: !state.paused, motion: state.skipped ? 'skipped' : state.paused ? 'idle' : 'paused' };
    case 'skip':
      return { ...state, skipped: !state.skipped, motion: state.skipped ? state.paused ? 'paused' : 'idle' : 'skipped' };
    case 'reduced':
      return { ...state, reduced: action.value, motion: state.skipped ? 'skipped' : state.paused ? 'paused' : 'idle' };
    case 'narration':
      return { ...state, narration: !state.narration, muted: false };
    case 'mute':
      return { ...state, muted: !state.muted };
  }
}

export interface ChapterBounds { name: string; top: number; bottom: number; }
export function pickChapter(bounds: ChapterBounds[], viewport: number) {
  const marker = Math.max(0, viewport * 0.43);
  const distance = ({ top, bottom }: ChapterBounds) => Math.max(top - marker, marker - bottom, 0);
  const item = bounds.reduce<ChapterBounds | undefined>(
    (best, candidate) => !best || distance(candidate) < distance(best) ? candidate : best,
    undefined,
  );
  if (!item) return { name: 'intro', progress: 0 };
  const progress = (marker - item.top) / Math.max(1, item.bottom - item.top);
  return { name: item.name, progress: Math.max(0, Math.min(1, progress)) };
}
