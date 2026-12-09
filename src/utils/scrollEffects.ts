import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface MotionSetupOptions {
  reducedMotion: boolean;
  finePointer: boolean;
}

export function initAllEffects({ reducedMotion, finePointer }: MotionSetupOptions): () => void {
  // Prevent mobile browser address-bar show/hide from recalculating ScrollTrigger mid-scroll
  ScrollTrigger.config({
    ignoreMobileResize: true,
    autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load',
  });

  if (reducedMotion) {
    document.querySelectorAll('.focus-block').forEach((el) => el.classList.add('on'));
    return () => {};
  }

  const cleanups: (() => void)[] = [];
  const isTouchDevice = !finePointer;

  const ctx = gsap.context(() => {
    // Force GPU-accelerated 3D transforms across all GSAP tweens on iOS/Android/Windows
    gsap.defaults({ force3D: true });

    /* =========================================================
       TEXT EFFECT 1: Hero Headline Intro
       Split into display:block spans; animate Y only (never opacity)
       ========================================================= */
    const heroLines = gsap.utils.toArray<HTMLElement>('[data-hero-line]');
    if (heroLines.length) {
      gsap.from(heroLines, {
        y: 46,
        duration: 1.4,
        ease: 'power4.out',
        stagger: 0.12,
        clearProps: 'transform',
      });
    }

    /* =========================================================
       TEXT EFFECT 2: Scroll Reveal ([data-reveal])
       Transform only (y: 56 -> 0), starts at 90% viewport, once only
       ========================================================= */
    const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]');
    reveals.forEach((el) => {
      gsap.from(el, {
        y: 56,
        duration: 1.2,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
      });
    });

    /* =========================================================
       TEXT EFFECT 3: Outline Marquee Text (xPercent -38, scrub 0.6)
       ========================================================= */
    const marqueeTrack = document.querySelector<HTMLElement>('[data-marquee-track]');
    if (marqueeTrack) {
      gsap.to(marqueeTrack, {
        xPercent: -38,
        ease: 'none',
        scrollTrigger: {
          trigger: marqueeTrack.parentElement || marqueeTrack,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      });
    }

    /* =========================================================
       TEXT EFFECT 4: Animated Counters
       Final number stays in HTML; counts 0 -> target over 1.8s once
       ========================================================= */
    const counters = gsap.utils.toArray<HTMLElement>('[data-counter]');
    counters.forEach((el) => {
      const target = parseFloat(el.dataset.counterTarget || '0');
      const prefix = el.dataset.counterPrefix || '';
      const suffix = el.dataset.counterSuffix || '';
      const decimals = parseInt(el.dataset.counterDecimals || '0', 10);
      const state = { val: 0 };

      gsap.to(state, {
        val: target,
        duration: 1.8,
        ease: 'power2.out',
        immediateRender: false,
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
        onUpdate: () => {
          const formatted =
            decimals > 0
              ? state.val.toFixed(decimals)
              : Math.round(state.val).toString();
          el.textContent = `${prefix}${formatted}${suffix}`;
        },
        onComplete: () => {
          const finalFormatted =
            decimals > 0 ? target.toFixed(decimals) : Math.round(target).toString();
          el.textContent = `${prefix}${finalFormatted}${suffix}`;
        },
      });
    });

    /* =========================================================
       TEXT EFFECT 5: Section Heading Parallax (drifts up ~80px)
       Smooth scrub interpolation on mobile touch to avoid frame jitter
       ========================================================= */
    const headings = gsap.utils.toArray<HTMLElement>('[data-heading-parallax]');
    headings.forEach((heading) => {
      const section = heading.closest('section') || heading;
      gsap.fromTo(
        heading,
        { y: isTouchDevice ? 24 : 40 },
        {
          y: isTouchDevice ? -24 : -40,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: isTouchDevice ? 0.35 : true,
          },
        }
      );
    });

    /* =========================================================
       TEXT EFFECT 6: Focus-on-Scroll Text (.focus-block -> .on)
       ========================================================= */
    const focusBlocks = gsap.utils.toArray<HTMLElement>('[data-focus-block]');
    focusBlocks.forEach((block) => {
      ScrollTrigger.create({
        trigger: block,
        start: 'top 58%',
        end: 'bottom 58%',
        toggleClass: { targets: block, className: 'on' },
      });
    });

    /* =========================================================
       ACTION EFFECT 5: Staggered Card Entrance (ScrollTrigger.batch)
       Transform only (y: 90, rotateX: -8, stagger 0.12, once)
       ========================================================= */
    const batchCards = gsap.utils.toArray<HTMLElement>('[data-batch-card]');
    if (batchCards.length) {
      ScrollTrigger.batch(batchCards, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.from(batch, {
            y: 90,
            rotateX: -8,
            duration: 0.9,
            ease: 'power3.out',
            stagger: 0.12,
            clearProps: 'transform',
          });
        },
      });
    }

    /* =========================================================
       ACTION EFFECT 6: Image Reveal on Scroll (clip-path + inner parallax)
       ========================================================= */
    const clipFrames = gsap.utils.toArray<HTMLElement>('[data-clip-reveal]');
    clipFrames.forEach((frame) => {
      gsap.fromTo(
        frame,
        { clipPath: 'inset(10% 8% 10% 8% round 28px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 24px)',
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top 90%',
            end: 'top 35%',
            scrub: isTouchDevice ? 0.3 : true,
          },
        }
      );

      const img = frame.querySelector<HTMLImageElement>('img');
      if (img) {
        gsap.fromTo(
          img,
          { yPercent: isTouchDevice ? -4 : -6, scale: 1.08 },
          {
            yPercent: isTouchDevice ? 4 : 6,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: isTouchDevice ? 0.35 : true,
            },
          }
        );
      }
    });
  });

  /* =========================================================
     ACTION EFFECT 2: Magnetic Buttons (pointer: fine only)
     ========================================================= */
  if (finePointer) {
    const magnets = Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic]'));
    magnets.forEach((btn) => {
      const onMove = (e: PointerEvent) => {
        const rect = btn.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        gsap.to(btn, {
          x: dx * 0.22,
          y: dy * 0.32,
          duration: 0.3,
          ease: 'power2.out',
        });
      };

      const onLeave = () => {
        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.75,
          ease: 'elastic.out(1, 0.5)',
        });
      };

      btn.addEventListener('pointermove', onMove);
      btn.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        btn.removeEventListener('pointermove', onMove);
        btn.removeEventListener('pointerleave', onLeave);
      });
    });
  }

  return () => {
    ctx.revert();
    cleanups.forEach((fn) => fn());
  };
}
