import { createFileRoute } from '@tanstack/react-router';
import { PokemonListView, pokemonListQuery, usePokemonList } from '@/features/pokedex';

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureInfiniteQueryData(pokemonListQuery),
  component: PokedexPage,
  pendingComponent: () => <p className="p-6 text-muted-foreground">Loading…</p>,
  errorComponent: ({ error }) => (
    <p role="alert" className="p-6 text-destructive">
      The Pokédex did not load. {error instanceof Error && error.message}
    </p>
  ),
});

function PokedexPage() {
  return <PokemonListView {...usePokemonList()} />;
}
