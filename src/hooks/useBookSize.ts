import { useEffect, useState } from 'react';
import { computeBookSize, type BookSize } from './bookSize';

function measure(aspectRatio: number): BookSize {
  // clientWidth, not innerWidth: on mobile innerWidth grows to fit overflowing content, which would feed back here.
  return computeBookSize(document.documentElement.clientWidth, window.innerHeight, aspectRatio);
}

/** Page size in px for the current viewport. Apply it as `--page-w` / `--page-h`. */
export function useBookSize(aspectRatio: number): BookSize {
  const [size, setSize] = useState(() => measure(aspectRatio));

  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = measure(aspectRatio);
        setSize((prev) => (prev.pageW === next.pageW && prev.pageH === next.pageH ? prev : next));
      });
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
    };
  }, [aspectRatio]);

  return size;
}
