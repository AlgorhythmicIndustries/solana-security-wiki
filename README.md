# Solana Security Wiki

Run `npm run dev` for local editing. Use **`npm run build`** for Cloudflare Pages, with `dist` as the publish directory. The build compiles the client, renders the public routes to HTML, generates the files below and checks the publication. The server build in `dist-ssr` runs only during generation. Use `npm run check:publication` to check an existing build.

## Public data and citations

- The [skills index](https://solanasecuritywiki.xyz/.well-known/agent-skills/index.json) is generated from `public/.well-known/agent-skills/<name>/SKILL.md`. Keep the frontmatter fields `name` and `description` in that order as single lines of plain text. Builds hash the exact file bytes. The discovery check verifies the downloaded files against those hashes.
- The Cloudflare Pages Function in `functions/index.js` adds discovery links to homepage responses. `public/_routes.json` limits Worker invocations to `/` and `/a2a`. After building, run `npx wrangler pages dev dist` and check the headers with `node scripts/check-discovery.mjs http://127.0.0.1:8788`. Use the production URL to check a deployment.
- The [A2A Agent Card](https://solanasecuritywiki.xyz/.well-known/agent-card.json) advertises stateless, read-only incident lookup via JSON-RPC. Run `node scripts/check-a2a.mjs http://127.0.0.1:8788` against Wrangler to exercise the published example and error handling. Vite alone serves the card without running Pages Functions.
- `/robots.txt` points to `/sitemap.xml`. The production origin is set in `src/data/navigation.ts`.
- [The API catalog](https://solanasecuritywiki.xyz/.well-known/api-catalog) lists the four JSON exports, Cloudflare search and the A2A service. [OpenAPI](https://solanasecuritywiki.xyz/openapi.json) and [usage examples](https://solanasecuritywiki.xyz/api.md) come from the same definitions in `scripts/apiCatalog.ts`. Search runs on the custom domain. Local builds serve the catalog and static data.
- `/llms.txt` lists the datasets and Markdown pages. `/llms-full.txt` combines the page text.
- Each public page links to Markdown at its extensionless path plus `.md`. The timeline uses `/index.md`. The page footer copies the canonical page, independent of interactive filters.
- `/data/incidents.json`, `/data/simds.json` and `/data/investigations.json` contain arrays with stable links. Investigations are AI-generated drafts. The investigation index links to available evidence CSVs.

Use `url` for the original page. In incident records, `date` and `endDate` describe the event. Set `publishedAt`, `updatedAt` and `verifiedAt` only when those dates are documented. Do not infer a verification date from the build. An unknown amount is null. Keep estimates, confirmed amounts and recoveries separate. Use `lossDescription` to explain how reported amounts relate. Explicit source classifications take precedence over the explorer and news host lists in `scripts/publish.mjs`. Unclassified links retain their original labels.

## Shared views

Copy the browser URL to share a search, range, selection or comparison. The timeline accepts `q`, `category`, `year`, `from`, `to`, `incident`, `compare` and `view=detail`. Security proposals use `q`, `category`, `startPhase`, `endPhase`, `compare` and a proposal ID fragment. Filtered views require JavaScript. Canonical HTML includes the unfiltered archive.

## Development template

### React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
