import { SEVERITY, type Severity } from '../data/run';

const tone: Record<Severity, string> = {
  critical: 'text-critical bg-critical',
  high: 'text-high bg-high',
  medium: 'text-medium bg-medium',
  low: 'text-low bg-low',
};

/** Ordered 4-step meter plus a word, so severity never relies on colour alone. */
export function SeverityBadge({ severity, showMerge = false }: { severity: Severity; showMerge?: boolean }) {
  const s = SEVERITY[severity];
  const [text, bg] = tone[severity].split(' ');
  return (
    <span className="inline-flex items-center gap-2 text-sm" aria-label={`Severity ${s.label}, ${s.rank} of 4: ${s.merge}`}>
      <span className="flex items-end gap-[2px]" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <span key={step} className={`w-[4px] rounded-sm ${step <= s.rank ? bg : 'bg-line'}`} style={{ height: 4 + step * 3 }} />
        ))}
      </span>
      <span className={`font-semibold ${text}`}>{s.label}</span>
      {showMerge && <span className="text-muted">· {s.merge}</span>}
    </span>
  );
}
