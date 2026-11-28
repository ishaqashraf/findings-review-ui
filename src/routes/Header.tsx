import { Link } from '@tanstack/react-router';
import type { ReviewRun } from '../data/run';

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {it.to ? <Link to={it.to} search={{ state: 'ready' }} className="hover:text-ink">{it.label}</Link> : <span aria-current="page" className="text-ink">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function RunMeta({ run }: { run: ReviewRun }) {
  return (
    <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
      <div className="flex gap-1"><dt className="sr-only">Author</dt><dd>@{run.author}</dd></div>
      <div className="flex gap-1"><dt className="sr-only">Pull request</dt><dd>{run.repo} #{run.pr}</dd></div>
      <div className="flex gap-1"><dt>Commit</dt><dd className="font-mono">{run.commit}</dd></div>
      <div className="flex gap-1"><dt>Took</dt><dd>{run.duration}</dd></div>
      <div className="flex gap-1"><dt className="sr-only">Status</dt><dd>Completed {run.completedAgo}</dd></div>
    </dl>
  );
}
