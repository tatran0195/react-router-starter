# Tech Stack and Versions — Bun-First Revision

Target date: 2026-06-05.

Policy: use the latest stable versions available when implementation starts. Versions below were checked from npm before coding and should be pinned exactly in `package.json`/`bun.lock` for reproducible production builds.

## Important decisions from latest clarification

We will make this a **Bun-first React Router v7 Framework Mode SSR app**.

### Removed from the stack

| Removed | Reason |
|---|---|
| `express` | No separate Express server. Use native `Bun.serve()` for production SSR. |
| `@types/express` | Not needed. |
| `compression` / `@types/compression` | Not needed as Express middleware. Bun/native response handling instead. |
| `sirv` | Not needed. Bun can serve static files directly. |
| `better-sqlite3` | Not needed. Use Bun’s native SQLite. |
| `tsx` | Not needed. Run TypeScript scripts directly with `bun`. |
| `vite-tsconfig-paths` | Not needed. Vite 8 supports `resolve.tsconfigPaths`. |
| `npm` as primary package manager | Use Bun package manager. npm only for version lookup/fallback. |

### Bun-specific replacements

| Previous Node-oriented choice | Bun-first replacement |
|---|---|
| Node.js runtime | Bun runtime |
| npm/pnpm package execution | `bun`, `bun run`, `bunx` |
| `tsx` | `bun run scripts/file.ts` directly |
| Express server | `Bun.serve()` |
| Express static middleware | `Bun.file()` + native routing/static handler |
| `better-sqlite3` | `bun:sqlite` |
| Drizzle SQLite driver | `drizzle-orm/bun-sqlite` |
| Node-oriented file/server APIs where avoidable | Bun-native APIs where stable and beneficial |

> Note: React Router v7 may still require React Router’s own server/runtime packages for framework mode SSR. That is different from running an Express server. We will avoid Express, but keep the minimal React Router packages required by the framework.

---

## Runtime / Package Manager

| Purpose | Package / Tool | Version |
|---|---:|---:|
| JavaScript/TypeScript runtime | Bun | 1.3.14 |
| Bun types | `@types/bun` | 1.3.14 |
| Package manager | Bun | 1.3.14 |

Required local runtime:

```bash
bun --version
# expected latest stable: 1.3.14 or newer
```

---

## Core Application

| Purpose | Package | Version |
|---|---:|---:|
| React | `react` | 19.2.7 |
| React DOM | `react-dom` | 19.2.7 |
| Routing/SSR framework | `react-router` | 7.17.0 |
| React Router dev/build | `@react-router/dev` | 7.17.0 |
| React Router Node/Web server adapter, only if required by RR framework mode | `@react-router/node` | 7.17.0 |
| React Router serve adapter | not used in production | — |
| Vite | `vite` | 8.0.16 |
| TypeScript | `typescript` | 6.0.3 |

### Vite config decision

Use Vite 8 native tsconfig path support:

```ts
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
})
```

So we do **not** install `vite-tsconfig-paths`.

---

## Production Server

| Purpose | Technology | Version |
|---|---:|---:|
| SSR HTTP server | `Bun.serve()` | Bun 1.3.14 |
| Static asset serving | `Bun.file()` | Bun 1.3.14 |
| Request/Response model | Web Fetch API | Bun 1.3.14 |

No separate Express server.

Expected production shape:

```ts
// server.ts
import * as build from './build/server/index.js'
// import the React Router request handler required by framework mode

Bun.serve({
  port: Number(process.env.PORT || 3000),
  async fetch(request) {
    // 1. serve immutable client assets from build/client
    // 2. otherwise pass to React Router SSR handler
  },
})
```

Expected scripts:

```json
{
  "scripts": {
    "dev": "bun --bun react-router dev",
    "build": "bun --bun react-router build",
    "start": "bun server.ts",
    "typecheck": "bun --bun tsc --noEmit",
    "index": "bun scripts/index-content.ts"
  }
}
```

`bun --bun react-router dev` is required because plain `react-router dev` can execute under Node depending on the shell/package-manager invocation. If the dev server runs under Node, imports such as `bun:sqlite` fail. The `--bun` flag forces Bun to run the React Router CLI and all dev-time server code in Bun.

---

## Database / Search

| Purpose | Package / API | Version |
|---|---:|---:|
| SQLite runtime | `bun:sqlite` | Bun 1.3.14 |
| ORM/query helpers | `drizzle-orm` | 0.45.2 |
| Bun SQLite Drizzle driver | `drizzle-orm/bun-sqlite` | included in `drizzle-orm` |
| Migration tooling | `drizzle-kit` | 0.31.10 |

### Decision

Use **Bun native SQLite** as the default production database layer:

```ts
import { Database } from 'bun:sqlite'
import { drizzle } from 'drizzle-orm/bun-sqlite'

const sqlite = new Database('.data/content.sqlite')
export const db = drizzle(sqlite)
```

Use SQLite FTS5 for server-side search.

### About `node:sqlite`

Because the runtime is Bun, the preferred SQLite API is **`bun:sqlite`**, not `node:sqlite`.

If we later want a Node-compatible adapter, we can add a database driver abstraction:

```ts
type RuntimeSqliteDriver = 'bun:sqlite' | 'node:sqlite' | 'libsql'
```

But V1 should be Bun-first and use `bun:sqlite`.

---

## Styling / UI

| Purpose | Package | Version |
|---|---:|---:|
| CSS framework | `tailwindcss` | 4.3.0 |
| Tailwind Vite plugin | `@tailwindcss/vite` | 4.3.0 |
| Icons | `lucide-react` | 1.17.0 |
| Class names | `clsx` | 2.1.1 |
| Tailwind class merge | `tailwind-merge` | 3.6.0 |
| Variant utilities | `class-variance-authority` | 0.7.1 |
| Command menu/search UI | `cmdk` | 1.1.1 |
| Toasts | `sonner` | 2.0.7 |
| Animation | `motion` | 12.40.0 |
| Theme switching | `next-themes` | 0.4.6 |

## Radix UI Primitives

| Purpose | Package | Version |
|---|---:|---:|
| Dialog | `@radix-ui/react-dialog` | 1.1.15 |
| Dropdown menu | `@radix-ui/react-dropdown-menu` | 2.1.16 |
| Popover | `@radix-ui/react-popover` | 1.1.15 |
| Tabs | `@radix-ui/react-tabs` | 1.1.13 |
| Tooltip | `@radix-ui/react-tooltip` | 1.2.8 |
| Scroll area | `@radix-ui/react-scroll-area` | 1.2.10 |

---

## Content Engine

| Purpose | Package | Version |
|---|---:|---:|
| Schema validation | `zod` | 4.4.3 |
| Unified parser core | `unified` | 11.0.5 |
| Markdown parser | `remark-parse` | 11.0.0 |
| Frontmatter support | `remark-frontmatter` | 5.0.0 |
| GitHub-flavored Markdown | `remark-gfm` | 4.0.1 |
| MDX remark support | `remark-mdx` | 3.1.1 |
| Markdown to HTML AST | `remark-rehype` | 11.1.2 |
| Raw HTML handling | `rehype-raw` | 7.0.0 |
| HTML sanitization | `rehype-sanitize` | 6.0.0 |
| HTML stringifier | `rehype-stringify` | 10.0.1 |
| Heading slugs | `rehype-slug` | 6.0.0 |
| Heading anchor links | `rehype-autolink-headings` | 7.1.0 |
| Frontmatter parser | `gray-matter` | 4.0.3 |
| MDX compiler | `@mdx-js/mdx` | 3.1.1 |
| MDX React runtime | `@mdx-js/react` | 3.1.1 |
| Syntax highlighting | `shiki` | 4.2.0 |
| YAML parser | `yaml` | 2.9.0 |
| CSV parser | `csv-parse` | 6.2.1 |
| TOC generation | `mdast-util-toc` | 7.1.0 |
| Reading time | `reading-time` | 1.5.0 |
| Slug generation | `github-slugger` | 2.0.0 |
| File watching | `chokidar` | 5.0.0 |
| File globbing | `fast-glob` | 3.3.3 |
| Glob utility | `glob` | 13.0.6 |
| Pattern matching | `minimatch` | 10.2.5 |

---

## Studio Editor

| Purpose | Package | Version |
|---|---:|---:|
| Rich block editor | `@tiptap/react` | 3.25.0 |
| Tiptap starter extensions | `@tiptap/starter-kit` | 3.25.0 |
| Code editor / technical mode | `monaco-editor` | 0.55.1 |
| React Monaco wrapper | `@monaco-editor/react` | 4.7.0 |
| Forms | `react-hook-form` | 7.77.0 |
| Zod form resolver | `@hookform/resolvers` | 5.4.0 |

---

## Git / Publishing

| Purpose | Package | Version |
|---|---:|---:|
| GitHub API | `octokit` | 5.0.5 |
| Local Git provider | `simple-git` | 3.36.0 |
| JS Git implementation, optional/future | `isomorphic-git` | 1.38.4 |

For local Git, we can use Bun’s shell support where appropriate:

```ts
const result = await Bun.$`git status --porcelain`.text()
```

But `simple-git` remains useful for a typed high-level local provider.

---

## Auth / Security

| Purpose | Package | Version |
|---|---:|---:|
| Password hashing | `argon2` | 0.44.0 |
| JWT/JWE/session crypto | `jose` | 6.2.3 |
| Cookie parsing/serialization | `cookie` | 1.1.1 |
| CSRF helper | `csrf-csrf` | 4.0.3 |
| IDs | `nanoid` | 5.1.11 |
| CUID alternative | `@paralleldrive/cuid2` | 3.3.0 |

Bun has Web Crypto support, but `jose` gives a stable, higher-level session/JWE implementation.

---

## Media / Uploads

| Purpose | Package / API | Version |
|---|---:|---:|
| Multipart/form data | Bun native `Request.formData()` | Bun 1.3.14 |
| File/blob handling | Bun native `File`, `Blob`, `ArrayBuffer` | Bun 1.3.14 |
| Image processing, optional | `sharp` | 0.34.5 |
| Image dimensions | `image-size` | 2.0.2 |
| MIME detection | `mime` | 4.1.0 |
| MIME types | `mime-types` | 3.0.2 |
| File type detection | `file-type` | 22.0.1 |

No `busboy` unless we hit a native `formData()` limitation with very large uploads.

---

## Testing / Quality

| Purpose | Package / Tool | Version |
|---|---:|---:|
| Test runner | `bun test` | Bun 1.3.14 |
| Optional unit/integration tests | `vitest` | 4.1.8 |
| Coverage, if using Vitest | `@vitest/coverage-v8` | 4.1.8 |
| E2E tests | `playwright` | 1.60.0 |
| React testing | `@testing-library/react` | 16.3.2 |
| DOM matchers | `@testing-library/jest-dom` | 6.9.1 |
| User events | `@testing-library/user-event` | 14.6.1 |
| DOM test environment | `jsdom` | 29.1.1 |
| API mocking | `msw` | 2.14.6 |
| Linting | `eslint` | 10.4.1 |
| TypeScript ESLint | `typescript-eslint` | 8.60.1 |
| Formatting | `prettier` | 3.8.3 |
| Tailwind formatting | `prettier-plugin-tailwindcss` | 0.8.0 |
| React types | `@types/react` | 19.2.16 |
| React DOM types | `@types/react-dom` | 19.2.3 |

---

## Initial install set for Phase 1/2

Install only what we need for the first coding milestone:

```bash
bun add react@19.2.7 react-dom@19.2.7 react-router@7.17.0 \
  @react-router/dev@7.17.0 @react-router/node@7.17.0 \
  vite@8.0.16 typescript@6.0.3 \
  tailwindcss@4.3.0 @tailwindcss/vite@4.3.0 \
  zod@4.4.3 drizzle-orm@0.45.2 \
  unified@11.0.5 remark-parse@11.0.0 remark-frontmatter@5.0.0 \
  remark-gfm@4.0.1 remark-mdx@3.1.1 remark-rehype@11.1.2 \
  rehype-raw@7.0.0 rehype-sanitize@6.0.0 rehype-stringify@10.0.1 \
  rehype-slug@6.0.0 rehype-autolink-headings@7.1.0 \
  gray-matter@4.0.3 @mdx-js/mdx@3.1.1 @mdx-js/react@3.1.1 \
  shiki@4.2.0 yaml@2.9.0 csv-parse@6.2.1 \
  fast-glob@3.3.3 chokidar@5.0.0 github-slugger@2.0.0 \
  lucide-react@1.17.0 clsx@2.1.1 tailwind-merge@3.6.0 \
  class-variance-authority@0.7.1 cmdk@1.1.1 sonner@2.0.7 \
  jose@6.2.3 cookie@1.1.1 nanoid@5.1.11 argon2@0.44.0

bun add -d @types/bun@1.3.14 @types/react@19.2.16 @types/react-dom@19.2.3 \
  drizzle-kit@0.31.10 eslint@10.4.1 typescript-eslint@8.60.1 \
  prettier@3.8.3 prettier-plugin-tailwindcss@0.8.0
```

Optional packages should be installed only when their feature starts:

- Monaco editor technical mode
- Octokit/Git providers
- Playwright
- Sharp/media processing

Tiptap is no longer optional/future-only: the main document editor must be an advanced GitBook/Notion-like rich editor from the beginning, with Monaco kept as a technical/code mode.

---

## Versioning Rule

- Use exact pinned versions.
- Use `bun.lock`.
- Before final delivery, run package version checks again and update to newer stable releases if available.
- Prefer Bun-native APIs where they are stable and improve performance.
- Keep Node compatibility only behind adapters, not as the primary runtime path.
