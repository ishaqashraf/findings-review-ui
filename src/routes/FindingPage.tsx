import { useEffect, useId, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { findingRoute } from '../router';
import { SEVERITY } from '../data/run';
import { useRun } from './useRun';
import { Breadcrumb } from './Header';
import { SeverityBadge } from '../components/SeverityBadge';
import { CodeBlock } from '../components/CodeBlock';
import { Patch } from '../components/Patch';
import { Inline } from '../components/Inline';

const TRIAGE = [
  { id: 'open', label: 'Open', hint: 'Not triaged yet.' },
  { id: 'confirmed', label: 'Confirm', hint: 'It is real. Keep it open until a fix lands.' },
  { id: 'fixed', label: 'Mark fixed', hint: 'Fixed in a later commit. The next run re-checks it.' },
  { id: 'accepted', label: 'Accept risk', hint: 'Real, but we will not fix it. A reason is required.' },
  { id: 'dismissed', label: 'Dismiss', hint: 'Not a real problem. Teaches future reviews.' },
] as const;

export function FindingPage() {
  const { id } = findingRoute.useParams();
  const navigate = useNavigate();
  const q = useRun();
  const [status, setStatus] = useState<string>('open');
  const [reason, setReason] = useState('');
  const replyId = useId();

  const ordered = q.data ? [...q.data.findings].sort((a, b) => SEVERITY[b.severity].rank - SEVERITY[a.severity].rank) : [];
  const index = ordered.findIndex((f) => f.id === id);
  const f = ordered[index];
  const prev = ordered[index - 1];
  const next = ordered[index + 1];

  useEffect(() => setStatus('open'), [id]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea')) return;
      if (e.key === 'j' && next) navigate({ to: '/findings/$id', params: { id: next.id } });
      if (e.key === 'k' && prev) navigate({ to: '/findings/$id', params: { id: prev.id } });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, navigate]);

  if (q.isPending) return <main className="mx-auto max-w-5xl px-4 py-8" aria-busy="true">Loading finding…</main>;
  if (!q.data || !f) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-xl font-semibold">Finding not found</h1>
        <p className="mt-1 text-muted">It may belong to an older run.</p>
        <Link to="/" search={{ state: 'ready' }} className="mt-3 inline-block text-accent">Back to Run 1</Link>
      </main>
    );
  }

  const chosen = TRIAGE.find((t) => t.id === status)!;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumb items={[{ label: 'PR #2' }, { label: 'Run 1', to: '/' }, { label: `Finding ${index + 1} of ${ordered.length}` }]} />
        <nav aria-label="Findings" className="flex items-center gap-2 text-sm">
          <span className="hidden text-muted sm:inline">k / j</span>
          {prev ? <Link to="/findings/$id" params={{ id: prev.id }} className="rounded-md border border-line bg-panel px-2.5 py-1">← Previous</Link> : <span className="rounded-md border border-line px-2.5 py-1 text-muted opacity-50">← Previous</span>}
          {next ? <Link to="/findings/$id" params={{ id: next.id }} className="rounded-md border border-line bg-panel px-2.5 py-1">Next →</Link> : <span className="rounded-md border border-line px-2.5 py-1 text-muted opacity-50">Next →</span>}
        </nav>
      </div>

      <header className="mt-4">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <SeverityBadge severity={f.severity} showMerge />
          <span className="text-muted">· {f.category} · {f.file}:{f.fault}</span>
          <span className="rounded-full border border-line px-2 py-0.5 text-xs" data-testid="status">Status: {chosen.id === 'open' ? 'Open' : chosen.label}</span>
        </div>
        <h1 className="mt-2 text-2xl font-semibold leading-snug tracking-tight"><Inline text={f.title} /></h1>
        {f.context && <p className="mt-1 text-muted">{f.context}</p>}
      </header>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-5">
          <CodeBlock file={f.file} lines={q.data.code.lines} markers={[{ line: f.fault, label: String(index + 1) }]} highlight={f.cited} scrollToLine={f.fault} caption={`cited ${f.cited[0]}–${f.cited[1]} · fault on ${f.fault}`} />
          <section>
            <h2 className="text-sm font-semibold">Impact</h2>
            <p className="mt-1"><Inline text={f.impact} /></p>
          </section>
          <section className="space-y-2">
            <h2 className="text-sm font-semibold">Recommended fix</h2>
            <p><Inline text={f.action} /></p>
            <Patch {...f.patch} />
          </section>
        </div>

        <aside className="space-y-4">
          <fieldset className="rounded-lg border border-line bg-panel p-4">
            <legend className="px-1 text-sm font-semibold">Triage</legend>
            <div className="space-y-1.5">
              {TRIAGE.filter((t) => t.id !== 'open').map((t) => (
                <label key={t.id} className={`flex cursor-pointer gap-2 rounded-md p-2 text-sm ${status === t.id ? 'bg-accent/10' : 'hover:bg-canvas'}`}>
                  <input type="radio" name="triage" value={t.id} checked={status === t.id} onChange={() => setStatus(t.id)} className="mt-1" />
                  <span><span className="font-medium">{t.label}</span><span className="block text-muted">{t.hint}</span></span>
                </label>
              ))}
            </div>
            {status === 'accepted' && (
              <label className="mt-3 block text-sm">
                <span className="font-medium">Why accept this risk?</span>
                <input value={reason} onChange={(e) => setReason(e.target.value)} className="mt-1 w-full rounded-md border border-line bg-canvas px-2 py-1.5" placeholder="e.g. names are admin-only" />
              </label>
            )}
          </fieldset>

          <section className="rounded-lg border border-line bg-panel p-4 text-sm">
            <label htmlFor={replyId} className="font-semibold">Reply on PR #2</label>
            <p className="text-muted">Posts publicly on GitHub as @{q.data.author}.</p>
            <textarea id={replyId} rows={3} className="mt-2 w-full rounded-md border border-line bg-canvas px-2 py-1.5" placeholder="Write a reply…" />
          </section>
        </aside>
      </div>
    </main>
  );
}
