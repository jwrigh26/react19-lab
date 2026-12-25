# React 19 lab

A practice app for learning React 19 with React Compiler, TanStack Router and Query, Tailwind v4, and shadcn/ui on Base UI. It uses public data from [PokéAPI](https://pokeapi.co).

```bash
nvm use        # Node 26 and its npm, from .nvmrc
npm ci         # exact versions from package-lock.json
npm run dev    # http://localhost:5190
npm run check  # build, types, lint, tests
```

Always run `nvm use` first. Older versions of npm ignore the seven-day rule in `.npmrc`, so installs stop with an error under it.
