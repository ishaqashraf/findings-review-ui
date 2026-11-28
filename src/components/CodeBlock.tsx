import { useEffect, useRef } from 'react';
import type { CodeLine } from '../data/run';

export interface Marker { line: number; label: string; href?: string }

interface Props {
  file: string;
  lines: CodeLine[];
  markers?: Marker[];
  highlight?: [number, number];
  scrollToLine?: number;
  caption?: string;
}

const pill = 'flex h-5 min-w-5 items-center justify-center rounded-full bg-high px-1.5 font-sans text-[11px] font-semibold leading-none text-panel';

/** One copy of the code, with numbered markers pinned to the exact faulty lines. */
export function CodeBlock({ file, lines, markers = [], highlight, scrollToLine, caption }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Scroll only the code box, never the page, so the finding title stays in view.
    const b = box.current, t = target.current;
    if (b && t) b.scrollTop = t.offsetTop - b.clientHeight / 2;
  }, [scrollToLine]);

  return (
    <figure className="min-w-0 overflow-hidden rounded-lg border border-line bg-panel">
      <figcaption className="flex items-center justify-between border-b border-line px-4 py-2 font-mono text-xs text-muted">
        <span>{file}</span>
        {caption && <span className="font-sans">{caption}</span>}
      </figcaption>
      <div ref={box} className="relative max-h-[420px] overflow-auto py-2 font-mono text-[13px] leading-6" role="region" aria-label={`Code from ${file}`} tabIndex={0}>
        {lines.map((l) => {
          const here = markers.filter((m) => m.line === l.n);
          const inRange = highlight && l.n >= highlight[0] && l.n <= highlight[1];
          const isFault = here.length > 0;
          return (
            <div
              key={l.n}
              ref={l.n === scrollToLine ? target : undefined}
              data-line={l.n}
              data-fault={isFault || undefined}
              className={[
                'grid w-max min-w-full grid-cols-[2rem_3rem_1.25rem_1fr] pr-4',
                isFault ? 'bg-cited shadow-[inset_3px_0_0_rgb(var(--high))]' : inRange ? 'bg-cited/40' : l.added ? 'bg-added' : '',
              ].join(' ')}
            >
              <span className="flex items-center justify-center">
                {here.map((m) =>
                  m.href ? (
                    <a key={m.label} href={m.href} className={pill} aria-label={`Finding ${m.label} on line ${l.n}`}>{m.label}</a>
                  ) : (
                    <span key={m.label} className={pill} aria-label={`Finding ${m.label}`}>{m.label}</span>
                  ),
                )}
              </span>
              <span className="select-none pr-3 text-right text-muted">{l.n}</span>
              <span className="select-none text-muted" aria-hidden="true">{l.added ? '+' : ''}</span>
              <span className="whitespace-pre">{l.text}</span>
            </div>
          );
        })}
      </div>
    </figure>
  );
}
