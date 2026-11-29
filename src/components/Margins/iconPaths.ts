import type { NoteKey } from '../../content/types';

/** The note icons (pencil, bulb, eraser) as path data on a 24-unit grid, shared by HTML and SVG notes. */
export const NOTE_ICON_PATHS: Record<NoteKey, string[]> = {
  drawing: ['M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19l-4 1z', 'M14.5 6.5l3 3'],
  learned: [
    'M9 18h6M10 21h4',
    'M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z',
  ],
  redo: ['M7 20h13', 'M4.5 15.5l9-9a2 2 0 012.8 0l2.2 2.2a2 2 0 010 2.8L11 19H8z', 'M9 11l5 5'],
};
