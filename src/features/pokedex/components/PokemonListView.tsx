import { Button } from '@/components/ui/button';
import type { usePokemonList } from '../hooks/usePokemonList';
import type { Pokemon } from '../model';

type PokemonListViewProps = ReturnType<typeof usePokemonList>;

export function PokemonListView({
  pokemon,
  total,
  hasMore,
  isLoadingMore,
  loadFailed,
  loadMore,
  endOfListRef,
}: PokemonListViewProps) {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Pokédex</h1>
      <p className="mb-6 text-muted-foreground">
        Showing {pokemon.length} of {total}
      </p>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {pokemon.map((p) => (
          <PokemonCard key={p.id} pokemon={p} />
        ))}
      </ul>

      <div ref={endOfListRef} className="flex flex-col items-center gap-2 py-8">
        {loadFailed && (
          <p role="alert" className="text-destructive">
            The next page did not load.
          </p>
        )}
        {hasMore ? (
          <Button variant="outline" onClick={loadMore} disabled={isLoadingMore}>
            {isLoadingMore ? 'Loading…' : loadFailed ? 'Try again' : 'Load more'}
          </Button>
        ) : (
          <p className="text-muted-foreground">That is all of them.</p>
        )}
      </div>
    </main>
  );
}

function PokemonCard({ pokemon }: { pokemon: Pokemon }) {
  return (
    <li className="rounded-lg border bg-card p-4">
      <div className="flex items-baseline justify-between">
        <h2 className="font-medium capitalize">{pokemon.name}</h2>
        <span className="text-sm text-muted-foreground">#{pokemon.id}</span>
      </div>
      <img src={pokemon.image} alt="" loading="lazy" className="mx-auto size-40 object-contain" />
    </li>
  );
}
