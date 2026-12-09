import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useMotionPreferences } from '../hooks/useMotionPreferences';

/* =========================================================
   ACTION EFFECT 7: Custom Cursor (mouse devices only)
   14px dot with mix-blend-mode: difference + gsap.quickTo,
   scales 3.4x and turns outline over links, buttons & cards
   ========================================================= */
export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const { finePointer, reducedMotion } = useMotionPreferences();

  useEffect(() => {
    if (!finePointer || reducedMotion) return;
    const el = cursorRef.current;
    if (!el) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.2, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.2, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);

      const target = e.target as HTMLElement | null;
      const interactive = Boolean(target?.closest('a, button'));
      el.classList.toggle('is-expanded', interactive);
      gsap.to(el, {
        scale: interactive ? 3.4 : 1,
        duration: 0.25,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const onLeaveWindow = () => {
      gsap.to(el, { opacity: 0, duration: 0.2 });
    };

    const onEnterWindow = () => {
      gsap.to(el, { opacity: 1, duration: 0.2 });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeaveWindow);
    document.addEventListener('mouseenter', onEnterWindow);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeaveWindow);
      document.removeEventListener('mouseenter', onEnterWindow);
    };
  }, [finePointer, reducedMotion]);

  if (!finePointer || reducedMotion) return null;

  return <div ref={cursorRef} className="custom-cursor" aria-hidden="true" />;
}
