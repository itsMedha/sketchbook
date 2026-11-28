import type { NoteKey } from '../../content/types';

const common = {
  viewBox: '0 0 24 24',
  width: 14,
  height: 14,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

function Pencil() {
  return (
    <svg {...common}>
      <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19l-4 1z" />
      <path d="M14.5 6.5l3 3" />
    </svg>
  );
}

function Bulb() {
  return (
    <svg {...common}>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z" />
    </svg>
  );
}

function Eraser() {
  return (
    <svg {...common}>
      <path d="M7 20h13" />
      <path d="M4.5 15.5l9-9a2 2 0 012.8 0l2.2 2.2a2 2 0 010 2.8L11 19H8z" />
      <path d="M9 11l5 5" />
    </svg>
  );
}

const ICONS: Record<NoteKey, () => React.JSX.Element> = {
  drawing: Pencil,
  learned: Bulb,
  redo: Eraser,
};

export function NoteIcon({ note }: { note: NoteKey }) {
  const Icon = ICONS[note];
  return <Icon />;
}
