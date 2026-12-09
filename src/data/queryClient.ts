import { QueryClient } from '@tanstack/react-query';

/**
 * All data lives in the local SQLite database, so reads are cheap and fresh.
 * Mutations invalidate the queries they touch, and screens refresh on focus.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      gcTime: 1000 * 60 * 10,
      retry: 1,
    },
    mutations: {
      retry: 0,
    },
  },
});
