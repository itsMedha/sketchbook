export type ArtSide = {
  kind: 'art';
  src: string;
  /** '' marks a page that is just paper (e.g. a real blank left page): decorative, not a drawing */
  alt: string;
  half?: 'left' | 'right';
  /** drawn sideways: rotate clockwise by this much to view upright. Only the Lightbox does; the book shows the page as it is. */
  uprightRotationDeg?: number;
};
export type BlankSide = { kind: 'blank' };
export type PageSide = ArtSide | BlankSide;

export type NoteKey = 'drawing' | 'learned' | 'redo';

export interface Spread {
  /** url-safe, e.g. "orange-season" */
  id: string;
  layout: 'single' | 'full-bleed';
  /** single: left defaults to blank, right is the art */
  left?: PageSide;
  right?: PageSide;
  /** full-bleed: one wide image split across both pages */
  image?: { src: string; alt: string };
  /** each ≤ ~8 words, lowercase */
  notes?: Partial<Record<NoteKey, string>>;
  label?: {
    title: string;
    medium?: string;
    time?: string;
    where?: string;
    soundtrack?: string;
    sip?: string;
  };
  /** x/y = % of that page */
  arrows?: { note: NoteKey; side: 'left' | 'right'; x: number; y: number }[];
}

export interface Book {
  /** "head in the clouds" */
  title: string;
  /** "vol. 01" */
  volume: string;
  /** "2025–26" */
  years: string;
  /** single page width / height, taken from the scans */
  aspectRatio: number;
  cover: { front: string; back: string; insideFront?: PageSide; insideBack?: PageSide; bandColor: string };
  /** paper-blank.png, used for every blank side */
  paper: string;
  /** shown in the margins while closed */
  intro: { left: string[]; right: string };
  outro: { message: string; links: { label: string; href: string }[] };
  spreads: Spread[];
}

/** A cover face is an image that isn't a page of the sketchbook itself. */
export type CoverSide = { kind: 'cover'; src: string; which: 'front' | 'back' };
/** Single-page mode: a full-bleed spread shown whole on one page, landscape inside the frame. */
export type WideSide = { kind: 'wide'; src: string; alt: string };
/** Single-page mode: a leaf's back, which nobody sees (the page turns away and is gone). */
export type NoneSide = { kind: 'none' };
export type LeafFace = PageSide | CoverSide | WideSide | NoneSide;

/** One physical sheet. `front` shows on the right while unturned, `back` on the left once turned. */
export interface Leaf {
  index: number;
  front: LeafFace;
  back: LeafFace;
}
