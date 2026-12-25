import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useIntersect } from '@/hooks/useIntersect';
import { flattenPages } from '../model';
import { pokemonListQuery } from '../queries';

export function usePokemonList() {
  const { data, fetchNextPage, hasNextPage, isFetching, isFetchNextPageError } =
    useSuspenseInfiniteQuery(pokemonListQuery);
  const [endOfListRef, isAtEnd] = useIntersect({ rootMargin: '400px' });

  // External system: the scroll position. pageCount is listed so that each new
  // page asks "is the end still in view?", even if it arrived instantly. After a
  // failure this waits for the button, or it would call the API in a loop.
  const pageCount = data.pages.length;
  useEffect(() => {
    if (isAtEnd && hasNextPage && !isFetching && !isFetchNextPageError) void fetchNextPage();
  }, [isAtEnd, hasNextPage, isFetching, isFetchNextPageError, pageCount, fetchNextPage]);

  return {
    pokemon: flattenPages(data.pages),
    total: data.pages[0]?.count ?? 0,
    hasMore: hasNextPage,
    isLoadingMore: isFetching,
    loadFailed: isFetchNextPageError,
    loadMore: () => void fetchNextPage(),
    endOfListRef,
  };
}
