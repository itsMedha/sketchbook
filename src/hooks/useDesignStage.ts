import { useEffect, useState } from 'react';
import { stageBox, type StageBox } from './designStage';

function measure(): StageBox {
  // clientWidth: on some browsers innerWidth includes a scrollbar or grows with overflow.
  return stageBox(document.documentElement.clientWidth, window.innerHeight);
}

/** The scaled 1440×810 design stage for the current viewport. Desktop only. */
export function useDesignStage(): StageBox {
  const [box, setBox] = useState(measure);
  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setBox(measure()));
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
    };
  }, []);
  return box;
}
