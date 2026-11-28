import { createHashHistory, createRootRoute, createRoute, createRouter, Link, Outlet } from '@tanstack/react-router';
import type { DemoState } from './data/run';
import { RunPage } from './routes/RunPage';
import { FindingPage } from './routes/FindingPage';

const STATES: DemoState[] = ['ready', 'loading', 'empty', 'error'];
export type RunSearch = { state: DemoState };
const validateSearch = (s: Record<string, unknown>): RunSearch => ({
  state: STATES.includes(s.state as DemoState) ? (s.state as DemoState) : 'ready',
});

const rootRoute = createRootRoute({
  component: () => (
    <div className="min-h-screen">
      <div className="border-b border-line bg-panel px-4 py-2 text-center text-xs text-muted">
        Concept redesign by Ishaq Ashraf · data from a real review of PR #2, rearranged · not affiliated with any product
      </div>
      <Outlet />
      <footer className="mx-auto max-w-6xl px-4 pb-10 pt-6 text-xs text-muted">
        <span className="mr-2">Preview states:</span>
        {STATES.map((s) => (
          <Link key={s} to="/" search={{ state: s }} className="mr-3 underline-offset-2 hover:underline" activeOptions={{ includeSearch: true }} activeProps={{ className: 'font-semibold text-ink' }}>
            {s}
          </Link>
        ))}
      </footer>
    </div>
  ),
});

export const runRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', validateSearch, component: RunPage });
export const findingRoute = createRoute({ getParentRoute: () => rootRoute, path: '/findings/$id', component: FindingPage });

export const router = createRouter({
  routeTree: rootRoute.addChildren([runRoute, findingRoute]),
  history: createHashHistory(),
  defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
  interface Register { router: typeof router }
}
