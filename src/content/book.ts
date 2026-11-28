import vol01 from '../../content/vol-01';
import imagesJson from '../generated/images.json';
import type { Book } from './types';

export interface ImageMeta {
  w: number;
  h: number;
  dominant: string;
  thumb: string;
  srcset: { src: string; width: number }[];
}

export const book: Book = vol01;

/** Written by scripts/process-images.mjs. Paths are relative to the site base. */
export const images: Record<string, ImageMeta> = imagesJson;
