import type { CSSProperties } from 'react';
import Figure from './Figure';
import Mosaic from './Mosaic';
import { CLOUD, type Project } from '../data/projects';

type Entry = { p: Project; n: number };

/**
 * The cloud level. Not a storey: it sits above the roof, and like the
 * basement it is not on the way to anywhere — you have to go up to it.
 * Everything here is a tool, built with AI, that can be opened and used.
 */
export default function Cloud({
  entries,
  openAt,
  onCardEnter,
  onCardLeave,
  onClose,
}: {
  entries: Entry[];
  openAt: (n: number) => void;
  onCardEnter: (id: string) => void;
  onCardLeave: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <section className="floor cloud-floor" aria-label="AI — the cloud level">
      <div className="floor-head">
        <div className="floor-key">AI</div>
        <div className="floor-meta">
          <h2>{CLOUD.name}</h2>
          <div className="label" style={{ color: 'var(--on-room-3)' }}>{CLOUD.subtitle}</div>
          <p>{CLOUD.blurb}</p>
        </div>
      </div>

      <div className="grid">
        {entries.map(({ p, n }, i) => (
          <button
            className="card2"
            key={p.id}
            style={{ '--col': i % 3 } as CSSProperties}
            onClick={() => openAt(n)}
            onMouseEnter={() => onCardEnter(p.id)}
            onMouseLeave={() => onCardLeave(p.id)}
          >
            <div className="card2-img">
              {p.images[0] && (
                <Figure
                  img={p.images[0]}
                  alt={p.title}
                  sizes="(max-width: 700px) 92vw, (max-width: 1200px) 44vw, 30vw"
                  className="fill"
                />
              )}
              <Mosaic />
              {p.link && (
                <span className="card2-moving label" aria-label="Opens live">
                  <span className="card2-moving-dot" />
                  Live
                </span>
              )}
              <span className="card2-wipe" />
            </div>
            <div className="card2-meta">
              <span className="label num">{String(n).padStart(2, '0')}</span>
              <span className="label">{p.typology}</span>
            </div>
            <h3>{p.title}</h3>
            <div className="loc">{p.location}</div>
          </button>
        ))}
      </div>

      <button className="cloud-down label" onClick={onClose}>
        Back down to the building
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
      </button>
    </section>
  );
}
