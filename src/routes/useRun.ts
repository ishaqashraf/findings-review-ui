import { useQuery } from '@tanstack/react-query';
import { fetchRun, type DemoState } from '../data/run';

export const useRun = (state: DemoState = 'ready') =>
  useQuery({ queryKey: ['run', 'aurora-grove-festival', 2, 1, state], queryFn: () => fetchRun(state) });
