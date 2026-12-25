import { z } from 'zod';

export const pokemonPageSchema = z.object({
  count: z.number().int(),
  next: z.url().nullable(),
  results: z.array(z.object({ name: z.string(), url: z.url() })),
});
export type PokemonPage = z.infer<typeof pokemonPageSchema>;

export interface Pokemon {
  id: string;
  name: string;
  image: string;
}

/** The API sends the next page as a full URL. Undefined means there is no next page. */
export function getNextOffset(page: PokemonPage): number | undefined {
  if (!page.next) return undefined;
  const offset = new URL(page.next).searchParams.get('offset');
  return offset === null ? undefined : Number(offset);
}

/** "https://pokeapi.co/api/v2/pokemon/25/" becomes "25". */
export function getIdFromUrl(url: string): string {
  return new URL(url).pathname.split('/').filter(Boolean).at(-1) ?? '';
}

export function toPokemon({ name, url }: PokemonPage['results'][number]): Pokemon {
  const id = getIdFromUrl(url);
  return {
    id,
    name,
    image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
  };
}

export function flattenPages(pages: PokemonPage[]): Pokemon[] {
  return pages.flatMap((page) => page.results.map(toPokemon));
}
