import { infiniteQueryOptions } from '@tanstack/react-query';
import { getJson } from '@/lib/api';
import { PAGE_SIZE, POKEMON_URL } from './constants';
import { getNextOffset, pokemonPageSchema } from './model';

export const pokemonListQuery = infiniteQueryOptions({
  queryKey: ['pokemon'],
  queryFn: async ({ pageParam, signal }) =>
    pokemonPageSchema.parse(
      await getJson(`${POKEMON_URL}?offset=${pageParam}&limit=${PAGE_SIZE}`, signal),
    ),
  initialPageParam: 0,
  getNextPageParam: getNextOffset,
  staleTime: Infinity, // The list does not change while the page is open.
});
