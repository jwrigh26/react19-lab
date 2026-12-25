import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { routeTree } from '@/routeTree.gen';

const TOTAL = 50;
let failNextPages = false;
let calls: number[] = [];
let scrollToEnd: (visible: boolean) => void;

function answer(input: RequestInfo | URL) {
  const offset = Number(new URL(String(input)).searchParams.get('offset'));
  calls.push(offset);
  if (failNextPages && offset > 0) return Promise.resolve(new Response('', { status: 500 }));
  const size = Math.min(20, TOTAL - offset);
  const next = offset + 20 < TOTAL ? `https://pokeapi.co/api/v2/pokemon?offset=${offset + 20}&limit=20` : null;
  const results = Array.from({ length: size }, (_, i) => ({
    name: `mon-${offset + i + 1}`,
    url: `https://pokeapi.co/api/v2/pokemon/${offset + i + 1}/`,
  }));
  return Promise.resolve(Response.json({ count: TOTAL, next, results }));
}

beforeEach(() => {
  failNextPages = false;
  calls = [];
  const observers = new Set<IntersectionObserverCallback>();
  scrollToEnd = (visible) =>
    act(() => {
      for (const tell of observers) {
        tell([{ isIntersecting: visible } as IntersectionObserverEntry], {} as IntersectionObserver);
      }
    });
  vi.stubGlobal('fetch', vi.fn(answer));
  vi.stubGlobal('scrollTo', vi.fn());
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      tell: IntersectionObserverCallback;
      constructor(tell: IntersectionObserverCallback) {
        this.tell = tell;
      }
      observe() {
        observers.add(this.tell);
      }
      disconnect() {
        observers.delete(this.tell);
      }
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function openPokedex() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createRouter({
    routeTree,
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: ['/'] }),
  });
  render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  );
  await screen.findByText('Showing 20 of 50');
}

it('loads one page until the reader scrolls', async () => {
  await openPokedex();
  expect(calls).toEqual([0]);
});

it('keeps loading while the end is in view, then stops at the end', async () => {
  await openPokedex();
  scrollToEnd(true);
  await screen.findByText('Showing 50 of 50');
  await screen.findByText('That is all of them.');
  expect(calls).toEqual([0, 20, 40]);
});

it('stops after a failure and recovers with the button', async () => {
  await openPokedex();
  failNextPages = true;
  scrollToEnd(true);
  await screen.findByRole('alert');
  await new Promise((done) => setTimeout(done, 100));
  expect(calls).toEqual([0, 20]);

  scrollToEnd(false);
  failNextPages = false;
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByText('Showing 40 of 50');
});
