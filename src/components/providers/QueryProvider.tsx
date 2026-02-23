/**
 * React Query Provider
 */

import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from '@/lib/queryClient';

interface QueryProviderProps {
  children: ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools
        initialIsOpen={false}
        position="bottom"
        {...({
          toggleButtonProps: {
            style: {
              bottom: '60px',
            },
          },
        } as unknown as Record<string, unknown>)}
      />
    </QueryClientProvider>
  );
}
