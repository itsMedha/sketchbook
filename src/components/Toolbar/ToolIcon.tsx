const common = {
  viewBox: '0 0 24 24',
  width: 18,
  height: 18,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

export type ToolIconName =
  'grid' | 'share' | 'zoom' | 'sound-on' | 'sound-off' | 'close' | 'plus' | 'minus' | 'band';

const PATHS: Record<ToolIconName, string[]> = {
  grid: ['M4 4h6v6H4z', 'M14 4h6v6h-6z', 'M4 14h6v6H4z', 'M14 14h6v6h-6z'],
  share: ['M12 15V4', 'M8 8l4-4 4 4', 'M5 12v7a1 1 0 001 1h12a1 1 0 001-1v-7'],
  zoom: ['M11 18a7 7 0 100-14 7 7 0 000 14z', 'M20 20l-4-4', 'M11 8v6', 'M8 11h6'],
  'sound-on': ['M4 10v4h4l5 4V6L8 10z', 'M16.5 9a4 4 0 010 6', 'M19 6.5a8 8 0 010 11'],
  'sound-off': ['M4 10v4h4l5 4V6L8 10z', 'M17 10l4 4', 'M21 10l-4 4'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  // a closed book with the band round it
  band: ['M6 3.5h11a1.5 1.5 0 011.5 1.5v14a1.5 1.5 0 01-1.5 1.5H6z', 'M14.5 2v20'],
};

export function ToolIcon({ name }: { name: ToolIconName }) {
  return (
    <svg {...common}>
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
