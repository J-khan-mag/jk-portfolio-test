import { useEffect, useRef } from 'react';
import '../wisp.css';

/**
 * The pointer, as a wisp: a small bright core, two motes circling it, and a
 * wide soft light that falls on whatever is underneath.
 *
 * The core keeps close to the hand; the light trails a little behind it, so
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
    const c = { x: -100, y: -100 };
    const h = { x: -100, y: -100 };
    let raf = 0;
    let seen = false;

    const frame = () => {
      raf = 0;
      const ck = calm ? 1 : 0.34;
      const hk = calm ? 1 : 0.11;
      c.x += (target.x - c.x) * ck;
      c.y += (target.y - c.y) * ck;
      h.x += (target.x - h.x) * hk;
      h.y += (target.y - h.y) * hk;
      core.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0)`;
      halo.style.transform = `translate3d(${h.x.toFixed(1)}px, ${h.y.toFixed(1)}px, 0)`;
      const moving =
        Math.abs(target.x - h.x) > 0.2 || Math.abs(target.y - h.y) > 0.2 ||
        Math.abs(target.x - c.x) > 0.2 || Math.abs(target.y - c.y) > 0.2;
      if (moving) raf = requestAnimationFrame(frame);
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
        c.x = h.x = e.clientX;
        c.y = h.y = e.clientY;
        root.classList.add('on');
      }
      // it swells over anything that can be pressed
      const el = e.target as Element | null;
      root.classList.toggle('near', !!el?.closest?.('a, button, [role="button"], input, select, textarea, label'));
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
