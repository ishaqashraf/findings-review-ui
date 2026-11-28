// Data mirrors a real review run on ishaqashraf/aurora-grove-festival#2.
// Finding titles and cited lines come from that run; severities are mapped
// onto an ordered scale (Serious -> High, Warning -> Medium) as part of the redesign.

export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type DemoState = 'ready' | 'loading' | 'empty' | 'error';

export interface CodeLine { n: number; text: string; added?: boolean }

export interface Finding {
  id: string;
  severity: Severity;
  category: string;
  title: string; // inline `code` spans use backticks
  file: string;
  cited: [number, number];
  fault: number;
  context?: string;
  impact: string;
  action: string;
  patch: { at: number; remove?: string[]; add: string[] };
}

export interface ReviewRun {
  repo: string;
  pr: number;
  prTitle: string;
  author: string;
  run: number;
  commit: string;
  duration: string;
  completedAgo: string;
  environmentChecked: boolean;
  files: { path: string; added: number; removed: number }[];
  code: { file: string; symbol: string; lines: CodeLine[] };
  findings: Finding[];
}

const lines: CodeLine[] = [
  { n: 684, text: 'initMap();' },
  { n: 685, text: 'setLang(lang);' },
  { n: 686, text: '/* ---------- Deep links: #artist=Name jumps to that act ---------- */', added: true },
  { n: 687, text: 'function openArtistFromHash() {', added: true },
  { n: 688, text: "  const m = location.hash.match(/^#artist=(.+)$/); if (!m) return;", added: true },
  { n: 689, text: '  const name = decodeURIComponent(m[1]);', added: true },
  { n: 690, text: '  const act = data.lineup.find((a) => a.artist.toLowerCase() === name.toLowerCase());', added: true },
  { n: 691, text: '  currentDay = act.day; renderLineup();', added: true },
  { n: 692, text: "  document.getElementById('acts').insertAdjacentHTML('afterbegin', `<p class=\"deeplink\">Showing <strong>${name}</strong></p>`);", added: true },
  { n: 693, text: "  document.getElementById('lineup').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });", added: true },
  { n: 694, text: '}', added: true },
  { n: 695, text: "window.addEventListener('hashchange', openArtistFromHash);", added: true },
  { n: 696, text: 'openArtistFromHash();', added: true },
  { n: 697, text: '</script>' },
];

export const RUN: ReviewRun = {
  repo: 'aurora-grove-festival',
  pr: 2,
  prTitle: 'Add shareable deep links to line-up acts',
  author: 'ishaqashraf',
  run: 1,
  commit: '9cd8499',
  duration: '1m 4s',
  completedAgo: '2 minutes ago',
  environmentChecked: false,
  files: [{ path: 'index.html', added: 13, removed: 0 }],
  code: { file: 'index.html', symbol: 'openArtistFromHash', lines },
  findings: [
    {
      id: 'missing-artist',
      severity: 'high',
      category: 'Edge case',
      title: '`openArtistFromHash` reads `act.day` even when the artist lookup returns no match.',
      file: 'index.html',
      cited: [687, 691],
      fault: 691,
      impact: 'A link to an unknown or renamed artist throws a `TypeError` instead of leaving the line-up unchanged.',
      action: 'Return early when the lookup finds no artist.',
      patch: { at: 691, add: ['  if (!act) return;'] },
    },
    {
      id: 'bad-encoding',
      severity: 'high',
      category: 'Error handling',
      title: '`openArtistFromHash` decodes the fragment without handling invalid percent encoding.',
      file: 'index.html',
      cited: [687, 689],
      fault: 689,
      impact: 'A malformed link such as `#artist=%E0` throws a `URIError` and the handler stops.',
      action: 'Catch the decode error and ignore malformed fragments.',
      patch: {
        at: 689,
        remove: ['  const name = decodeURIComponent(m[1]);'],
        add: ['  let name;', '  try { name = decodeURIComponent(m[1]); } catch { return; }'],
      },
    },
    {
      id: 'raw-html',
      severity: 'medium',
      category: 'Injection',
      title: '`openArtistFromHash` inserts a matching fragment name as raw HTML.',
      file: 'index.html',
      cited: [687, 692],
      fault: 692,
      context: 'The artist editor accepts names containing markup.',
      impact: 'An artist name that contains markup is rendered as HTML for everyone who opens the shared link.',
      action: 'Build the note with `textContent` instead of `insertAdjacentHTML`.',
      patch: {
        at: 692,
        remove: ["  document.getElementById('acts').insertAdjacentHTML('afterbegin', `<p class=\"deeplink\">Showing <strong>${name}</strong></p>`);"],
        add: [
          "  const note = Object.assign(document.createElement('p'), { className: 'deeplink' });",
          "  note.append('Showing ', Object.assign(document.createElement('strong'), { textContent: act.artist }));",
          "  document.getElementById('acts').prepend(note);",
        ],
      },
    },
  ],
};

export const SEVERITY: Record<Severity, { label: string; rank: number; merge: string }> = {
  critical: { label: 'Critical', rank: 4, merge: 'Blocks merge' },
  high: { label: 'High', rank: 3, merge: 'Fix before merge' },
  medium: { label: 'Medium', rank: 2, merge: 'Fix soon, does not block' },
  low: { label: 'Low', rank: 1, merge: 'Optional' },
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function fetchRun(state: DemoState): Promise<ReviewRun> {
  await wait(state === 'loading' ? 1e9 : 350);
  if (state === 'error') throw new Error('The review service did not respond (HTTP 503).');
  if (state === 'empty') return { ...RUN, findings: [] };
  return RUN;
}
