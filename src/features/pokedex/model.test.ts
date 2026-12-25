import { describe, expect, it } from 'vitest';
import { flattenPages, getIdFromUrl, getNextOffset, toPokemon, type PokemonPage } from './model';

const page = (ids: number[], next: string | null): PokemonPage => ({
  count: 4,
  next,
  results: ids.map((id) => ({ name: `mon-${id}`, url: `https://pokeapi.co/api/v2/pokemon/${id}/` })),
});

describe('getNextOffset', () => {
  it('reads the offset from the next URL', () => {
    expect(getNextOffset(page([1], 'https://pokeapi.co/api/v2/pokemon?offset=20&limit=20'))).toBe(20);
  });
  it('is undefined on the last page, so the list stops instead of restarting', () => {
    expect(getNextOffset(page([1], null))).toBeUndefined();
  });
  it('is undefined when the URL has no offset', () => {
    expect(getNextOffset(page([1], 'https://pokeapi.co/api/v2/pokemon'))).toBeUndefined();
  });
});

describe('getIdFromUrl', () => {
  it('works with and without the trailing slash', () => {
    expect(getIdFromUrl('https://pokeapi.co/api/v2/pokemon/25/')).toBe('25');
    expect(getIdFromUrl('https://pokeapi.co/api/v2/pokemon/25')).toBe('25');
  });
  it('is empty when the URL has no path', () => {
    expect(getIdFromUrl('https://pokeapi.co')).toBe('');
  });
});

it('toPokemon builds the image address from the id', () => {
  const pikachu = toPokemon({ name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon/25/' });
  expect(pikachu).toMatchObject({ id: '25', name: 'pikachu' });
  expect(pikachu.image).toMatch(/\/25\.png$/);
});

describe('flattenPages', () => {
  it('joins pages in order', () => {
    expect(flattenPages([page([1, 2], null), page([3], null)]).map((p) => p.id)).toEqual(['1', '2', '3']);
  });
  it('handles no pages', () => {
    expect(flattenPages([])).toEqual([]);
  });
});
