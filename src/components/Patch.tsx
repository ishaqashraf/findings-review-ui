import { useState } from 'react';

/** Suggested fix as a tiny diff, with Copy: the shortest path from finding to fix. */
export function Patch({ remove = [], add, at }: { remove?: string[]; add: string[]; at: number }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(add.join('\n')); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* clipboard blocked */ }
  };
  return (
    <div className="overflow-hidden rounded-md border border-line">
      <div className="flex items-center justify-between border-b border-line bg-canvas px-3 py-1.5 text-xs text-muted">
        <span>Suggested change · line {at}</span>
        <button type="button" onClick={copy} className="rounded px-2 py-0.5 font-medium text-accent hover:bg-accent/10">
          {copied ? 'Copied' : 'Copy fix'}
        </button>
      </div>
      <pre className="overflow-x-auto py-1.5 font-mono text-[12.5px] leading-6">
        {remove.map((l, i) => <div key={`r${i}`} className="bg-critical/10 px-3"><span aria-hidden="true">- </span>{l}</div>)}
        {add.map((l, i) => <div key={`a${i}`} className="bg-added px-3"><span aria-hidden="true">+ </span>{l}</div>)}
      </pre>
    </div>
  );
}
