import { useEffect, useRef, useState } from 'react';
import { CLOUD, LEVELS, PROJECTS, type LevelKey } from '../data/projects';

type Props = {
  active: LevelKey;
  /** the project the reader is pointing at, so its window can light up */
  hot?: string | null;
  /** 0 → 1 through each group, used to light the windows */
  progress: Record<string, number>;
  onPick: (k: LevelKey) => void;
  /** the cloud has been visited at least once, so the arrow can rest */
  cloudSeen: boolean;
};

/**
 * The register drawn as a building, and the only navigation there is.
 * One storey per group, one window per project, a hatched ground line, and a
 * lift car on the left face that rides to whichever storey is being read.
 * Windows light one by one as you move through a floor.
 *
 * Above the roof hangs a revision cloud — the mark a drawing carries where
 * something has been added since the last issue. It is not a storey, and the
 * lift does not go there.
 */
/** the storey code as it would be written on an elevation: B1, G, L1, L2 … */
function datum(key: string) {
  if (key === 'B1') return 'B1';
  if (key === 'G') return 'G';
  if (key === 'M') return 'M';
  return 'L' + key.replace('+', '');
}

/** A revision cloud: scalloped arcs run clockwise round a rectangle, each
 *  bulging outward, the way one is drawn by hand on a marked-up sheet. */
function revisionCloud(w: number, h: number, inset = 6, step = 15) {
  const x0 = inset, y0 = inset, x1 = w - inset, y1 = h - inset;
  if (x1 - x0 < 20 || y1 - y0 < 20) return '';
  const corners: [number, number][] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
  let d = `M${x0} ${y0}`;
  for (let e = 0; e < 4; e++) {
    const [ax, ay] = corners[e];
    const [bx, by] = corners[e + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(3, Math.round(len / step));
    const r = ((len / n) * 0.58).toFixed(2);
    for (let i = 1; i <= n; i++) {
      const x = (ax + ((bx - ax) * i) / n).toFixed(1);
      const y = (ay + ((by - ay) * i) / n).toFixed(1);
      d += ` A${r} ${r} 0 0 1 ${x} ${y}`;
    }
  }
  return d + 'Z';
}

export default function BuildingDiagram({ active, hot, progress, onPick, cloudSeen }: Props) {
  const carRef = useRef<HTMLSpanElement>(null);
  const floorRefs = useRef(new Map<LevelKey, HTMLButtonElement>());
  const cloudRef = useRef<HTMLButtonElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  const inCloud = active === 'AI';

  useEffect(() => {
    const el = floorRefs.current.get(active);
    const car = carRef.current;
    if (!el || !car) return;
    car.style.transform = `translateY(${el.offsetTop}px)`;
    car.style.height = `${el.offsetHeight}px`;
  }, [active]);

  // the cloud is drawn to the size of its own box
  useEffect(() => {
    const el = cloudRef.current;
    if (!el) return;
    const read = () => setBox({ w: el.offsetWidth, h: el.offsetHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const aiItems = PROJECTS.filter((p) => p.level === 'AI');
  const aiLit = Math.round((progress['AI'] ?? 0) * aiItems.length);

  return (
    <div className={`bld${inCloud ? ' in-cloud' : ''}`}>
      <span className="bld-car" ref={carRef} aria-hidden />

      {/* ── the cloud level, above the roof ── */}
      <button
        ref={cloudRef}
        className={`bld-cloud${inCloud ? ' on' : ''}`}
        onClick={() => onPick('AI')}
        aria-current={inCloud ? 'true' : undefined}
        title="Go up to the AI level"
      >
        <svg className="bld-cloud-line" width={box.w} height={box.h} aria-hidden>
          <path d={revisionCloud(box.w, box.h)} />
        </svg>

        <span className="bld-datum" aria-hidden>
          <span className="bld-datum-tick" />
        </span>

        <span className="bld-head">
          <span className="bld-tag num">AI</span>
          <span className="bld-name">{CLOUD.short}</span>
          <span className="bld-count num">{String(aiItems.length).padStart(2, '0')}</span>
        </span>

        <span className="bld-sub">{CLOUD.subtitle}</span>

        <span className="bld-bay">
          {aiItems.map((p, i) => (
            <span key={p.id} className={`win${i < aiLit ? ' lit' : ''}${hot === p.id ? ' hot' : ''}`} />
          ))}
        </span>
      </button>

      {/* the leader down to the roof, and the arrow that says: look up */}
      <span className={`bld-leader${cloudSeen ? ' seen' : ''}`} aria-hidden>
        <svg className="bld-hint" width="14" height="22" viewBox="0 0 14 22" fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M7 21V2M1.5 7.5L7 2l5.5 5.5" />
        </svg>
      </span>

      <div className="bld-stack">
        {LEVELS.map((lv) => {
          const items = PROJECTS.filter((p) => p.level === lv.key);
          const below = lv.key === 'B1';
          const on = active === lv.key;
          const lit = Math.round((progress[lv.key] ?? 0) * items.length);
          return (
            <button
              key={lv.key}
              className={`bld-floor${on ? ' on' : ''}${below ? ' below' : ''}`}
              ref={(el) => {
                if (el) floorRefs.current.set(lv.key, el);
                else floorRefs.current.delete(lv.key);
              }}
              onClick={() => onPick(lv.key)}
              aria-current={on ? 'true' : undefined}
            >
              {/* level datum marker, on the left face */}
              <span className="bld-datum" aria-hidden>
                <span className="bld-datum-tick" />
              </span>

              <span className="bld-head">
                <span className="bld-tag num">{datum(lv.key)}</span>
                <span className="bld-name">{lv.name}</span>
                <span className="bld-count num">
                  {items.length ? String(items.length).padStart(2, '0') : '—'}
                </span>
              </span>

              <span className="bld-sub">{lv.subtitle}</span>

              {/* narrow screens get a plain fill instead of a wall of windows */}
              <span className="bld-track" aria-hidden>
                <i style={{ transform: `scaleX(${progress[lv.key] ?? 0})` }} />
              </span>

              <span className="bld-bay">
                {lv.key === 'G' ? (
                  /* the ground floor holds one occupant */
                  <span className={`win${(progress[lv.key] ?? 0) > 0.05 ? ' lit' : ''}`} />
                ) : items.length === 0 ? (
                  <span className="bld-empty" />
                ) : (
                  items.map((p, i) => (
                    <span
                      key={p.id}
                      className={`win${i < lit ? ' lit' : ''}${hot === p.id ? ' hot' : ''}`}
                    />
                  ))
                )}
              </span>
            </button>
          );
        })}
      </div>

      <span className="bld-ground" aria-hidden />

      <div className="bld-title">
        <span className="bld-title-name">Elevation A&ndash;A</span>
        <span className="bld-title-rule" aria-hidden />
        <span className="bld-title-scale num">Scale 1:50</span>
      </div>
    </div>
  );
}
