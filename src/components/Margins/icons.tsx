import type { NoteKey } from '../../content/types';
import { NOTE_ICON_PATHS } from './iconPaths';

export function NoteIcon({ note }: { note: NoteKey }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={14}
      height={14}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {NOTE_ICON_PATHS[note].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
