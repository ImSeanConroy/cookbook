import type { ReactElement, ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, type RenderOptions } from "@testing-library/react";

/** A QueryClient with retries off so failing requests settle immediately. */
export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  });

/** Wrapper for `renderHook` that provides the given QueryClient. */
export const createQueryWrapper = (queryClient = createTestQueryClient()) => {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return Wrapper;
};

/** Renders UI inside a fresh QueryClientProvider. */
export const renderWithQueryClient = (
  ui: ReactElement,
  { queryClient = createTestQueryClient(), ...options }: RenderOptions & { queryClient?: QueryClient } = {}
) => ({
  queryClient,
  ...render(ui, { wrapper: createQueryWrapper(queryClient), ...options }),
});
