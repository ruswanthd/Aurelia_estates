import { useEffect, useState } from 'react';

export function useMotionPreferences() {
  const [prefs, setPrefs] = useState(() => {
    if (typeof window === 'undefined') {
      return { reducedMotion: false, finePointer: false };
    }
    return {
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      finePointer: window.matchMedia('(pointer: fine)').matches,
    };
  });

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(pointer: fine)');

    const update = () => {
      setPrefs({
        reducedMotion: motionQuery.matches,
        finePointer: pointerQuery.matches,
      });
    };

    motionQuery.addEventListener('change', update);
    pointerQuery.addEventListener('change', update);
    return () => {
      motionQuery.removeEventListener('change', update);
      pointerQuery.removeEventListener('change', update);
    };
  }, []);

  return prefs;
}
