import { Link } from '@tanstack/react-router';
import { runRoute } from '../router';
import { SEVERITY, type ReviewRun } from '../data/run';
import { useRun } from './useRun';
import { Breadcrumb, RunMeta } from './Header';
import { SeverityBadge } from '../components/SeverityBadge';
import { CodeBlock } from '../components/CodeBlock';
import { Patch } from '../components/Patch';
import { Inline } from '../components/Inline';

export function RunPage() {
  const { state } = runRoute.useSearch();
  const q = useRun(state);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumb items={[{ label: 'Reviews' }, { label: 'aurora-grove-festival' }, { label: 'PR #2' }, { label: 'Run 1' }]} />
      {q.isPending && <Loading />}
      {q.isError && <ErrorState message={q.error.message} onRetry={() => q.refetch()} retrying={q.isFetching} />}
      {q.isSuccess && <Ready run={q.data} />}
    </main>
  );
}

function Ready({ run }: { run: ReviewRun }) {
  const ordered = [...run.findings].sort((a, b) => SEVERITY[b.severity].rank - SEVERITY[a.severity].rank);
  const blocking = ordered.filter((f) => SEVERITY[f.severity].rank >= 3).length;

  return (
    <>
      <header className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{run.prTitle}</h1>
          <RunMeta run={run} />
        </div>
        <div className="flex gap-2">
          <a href={`https://github.com/ishaqashraf/${run.repo}/pull/${run.pr}`} className="rounded-md bg-ink px-3 py-1.5 text-sm font-medium text-panel">View PR on GitHub</a>
          <button type="button" className="rounded-md border border-line bg-panel px-3 py-1.5 text-sm">Rerun</button>
        </div>
      </header>

      {run.findings.length === 0 ? <CleanRun run={run} /> : (
        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-8">
            <section aria-labelledby="summary-h" className="rounded-lg border border-line bg-panel">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-4 py-3">
                <h2 id="summary-h" className="font-semibold">{run.findings.length} findings</h2>
                <p className="text-sm">
                  {blocking > 0 ? <span className="font-medium text-high">{blocking} to fix before merge</span> : <span className="text-muted">None block merge</span>}
                </p>
              </div>
              <ol className="divide-y divide-line">
                {ordered.map((f, i) => (
                  <li key={f.id}>
                    <Link to="/findings/$id" params={{ id: f.id }} className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] sm:grid-cols-[1.75rem_7.5rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 hover:bg-canvas">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-high text-xs font-semibold text-panel">{i + 1}</span>
                      <SeverityBadge severity={f.severity} />
                      <span className="col-span-2 col-start-2 row-start-2 text-sm sm:col-span-1 sm:col-start-auto sm:row-start-auto sm:truncate"><Inline text={f.title} /></span>
                      <span className="font-mono text-xs text-muted">:{f.fault}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="evidence-h" className="space-y-4">
              <h2 id="evidence-h" className="font-semibold">
                Evidence <span className="font-normal text-muted">· all {run.findings.length} findings are in <code className="font-mono text-sm">{run.code.symbol}</code></span>
              </h2>
              <CodeBlock
                file={run.code.file}
                lines={run.code.lines}
                markers={ordered.map((f, i) => ({ line: f.fault, label: String(i + 1), href: `#/findings/${f.id}` }))}
                caption={`${run.code.lines[0]?.n}–${run.code.lines.at(-1)?.n}`}
              />
              <ol className="space-y-3">
                {ordered.map((f, i) => (
                  <li key={f.id} id={`f-${f.id}`} className="rounded-lg border border-line bg-panel p-4">
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-high text-xs font-semibold text-panel">{i + 1}</span>
                      <SeverityBadge severity={f.severity} showMerge />
                      <span className="text-muted">· {f.category} · line {f.fault}</span>
                    </div>
                    <h3 className="mt-2 font-medium"><Inline text={f.title} /></h3>
                    {f.context && <p className="mt-1 text-sm text-muted">{f.context}</p>}
                    <p className="mt-2 text-sm"><span className="font-medium">Impact: </span><Inline text={f.impact} /></p>
                    <div className="mt-3"><Patch {...f.patch} /></div>
                    <Link to="/findings/$id" params={{ id: f.id }} className="mt-3 inline-block text-sm font-medium text-accent">Triage finding →</Link>
                  </li>
                ))}
              </ol>
            </section>
          </div>
          <Aside run={run} />
        </div>
      )}
    </>
  );
}

function Aside({ run }: { run: ReviewRun }) {
  return (
    <aside className="space-y-4 text-sm">
      <EnvironmentCard checked={run.environmentChecked} />
      <section className="rounded-lg border border-line bg-panel p-4">
        <h2 className="font-semibold">Scope of this run</h2>
        <ul className="mt-2 space-y-1">
          {run.files.map((f) => (
            <li key={f.path} className="flex justify-between font-mono text-xs"><span>{f.path}</span><span><span className="text-[rgb(22_163_74)]">+{f.added}</span> <span className="text-critical">−{f.removed}</span></span></li>
          ))}
        </ul>
      </section>
    </aside>
  );
}

function EnvironmentCard({ checked }: { checked: boolean }) {
  if (checked) return null;
  return (
    <section className="rounded-lg border border-line bg-panel p-4">
      <h2 className="font-semibold">Environment not checked</h2>
      <p className="mt-1 text-muted">This run read code only. Connect where it runs to also check the change against a live environment.</p>
      <button type="button" className="mt-3 rounded-md border border-line px-3 py-1.5 font-medium">Connect Vercel or AWS</button>
    </section>
  );
}

function CleanRun({ run }: { run: ReviewRun }) {
  const lines = run.files.reduce((n, f) => n + f.added + f.removed, 0);
  return (
    <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <section aria-labelledby="clean-h" className="rounded-lg border border-line bg-panel p-6">
        <h2 id="clean-h" className="text-lg font-semibold">No findings</h2>
        <p className="mt-1 text-muted">Reviewed {run.files.length} file and {lines} changed lines at <span className="font-mono">{run.commit}</span>. Here is what that covers, so a clean result means something.</p>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-md border border-line p-3"><dt className="text-muted">Code</dt><dd className="mt-0.5 font-medium">Read and checked</dd></div>
          <div className="rounded-md border border-line p-3"><dt className="text-muted">Environment</dt><dd className="mt-0.5 font-medium">Not checked</dd></div>
        </dl>
      </section>
      <Aside run={run} />
    </div>
  );
}

function Loading() {
  return (
    <div aria-busy="true" aria-live="polite" className="mt-6 space-y-4">
      <span className="sr-only">Loading review run…</span>
      <div className="h-7 w-2/3 animate-pulse rounded bg-line" />
      <div className="h-4 w-1/3 animate-pulse rounded bg-line" />
      <div className="mt-6 h-40 animate-pulse rounded-lg bg-line/60" />
      <div className="h-64 animate-pulse rounded-lg bg-line/60" />
    </div>
  );
}

function ErrorState({ message, onRetry, retrying }: { message: string; onRetry: () => void; retrying: boolean }) {
  return (
    <section role="alert" className="mt-8 rounded-lg border border-critical/40 bg-panel p-6">
      <h2 className="font-semibold">Couldn't load this review run</h2>
      <p className="mt-1 text-sm text-muted">{message} The review itself is safe; only this page failed to load.</p>
      <button type="button" onClick={onRetry} disabled={retrying} className="mt-4 rounded-md bg-ink px-3 py-1.5 text-sm font-medium text-panel disabled:opacity-60">
        {retrying ? 'Retrying…' : 'Try again'}
      </button>
    </section>
  );
}

