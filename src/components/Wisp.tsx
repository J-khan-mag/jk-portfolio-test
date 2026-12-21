import { useEffect, useRef } from 'react';
import '../wisp.css';

/**
 * The pointer, as a wisp: a small bright core, two motes circling it, and a
 * wide soft light that falls on whatever is underneath.
 *
 * The core sits exactly on the hand; the light trails a little behind it, so
 * moving across the page reads as carrying a lamp rather than dragging a dot.
 * Positions are written straight to the nodes on a frame loop that only runs
 * while something is still moving.
 */
export default function Wisp() {
  const rootRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // a wisp needs a pointer that hovers; touch screens keep their own ways
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const root = rootRef.current;
    const core = coreRef.current;
    const halo = haloRef.current;
    if (!root || !core || !halo) return;

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.add('wisp');

    const target = { x: -100, y: -100 };
    const h = { x: -100, y: -100 };
    let raf = 0;
    let seen = false;
    let under: Element | null = null;

    /* The core sits exactly on the pointer: any easing there reads as lag.
       Only the wide light trails, and it does so by elapsed time rather than
       per frame, so it moves the same on a 60Hz screen as on a 144Hz one and
       does not lurch when a frame is late. */
    const TRAIL_MS = 120;
    let last = 0;
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(now - last, 64) : 16;
      last = now;
      const k = calm ? 1 : 1 - Math.exp(-dt / TRAIL_MS);
      h.x += (target.x - h.x) * k;
      h.y += (target.y - h.y) * k;
      core.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
      halo.style.transform = `translate3d(${h.x.toFixed(2)}px, ${h.y.toFixed(2)}px, 0)`;
      if (Math.abs(target.x - h.x) > 0.1 || Math.abs(target.y - h.y) > 0.1) {
        raf = requestAnimationFrame(frame);
      } else {
        last = 0;
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!seen) {
        // arrive where the hand is, rather than flying in from a corner
        seen = true;
        h.x = e.clientX;
        h.y = e.clientY;
        root.classList.add('on');
      }
      // it swells over anything that can be pressed; looked up only when the
      // element under the pointer changes, not on every move
      const el = e.target as Element | null;
      if (el !== under) {
        under = el;
        root.classList.toggle('near', !!el?.closest?.('a, button, [role="button"], input, select, textarea, label'));
      }
      kick();
    };
    const onDown = () => root.classList.add('down');
    const onUp = () => root.classList.remove('down');
    const onLeave = () => root.classList.remove('on');
    const onEnter = () => {
      if (seen) root.classList.add('on');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    document.documentElement.addEventListener('mouseenter', onEnter);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.documentElement.removeEventListener('mouseenter', onEnter);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('wisp');
    };
  }, []);

  return (
    <div className="wisp-root" ref={rootRef} aria-hidden>
      <div className="wisp-halo" ref={haloRef}>
        <span />
      </div>
      <div className="wisp-core" ref={coreRef}>
        <span className="wisp-glow" />
        <span className="wisp-orb" />
        <span className="wisp-mote m1" />
        <span className="wisp-mote m2" />
      </div>
    </div>
  );
}
