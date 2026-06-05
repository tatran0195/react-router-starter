# React Router v7 Docs Studio — Updated Product & Technical Specification

Updated after reviewing the provided Nuxt Content brief and Nuxt Studio source reference PDFs.

## 1. Goal

Build a production-grade documentation platform on **React Router v7 Framework Mode SSR** that combines:

- a polished public documentation site,
- a Nuxt Content-like content engine,
- a Nuxt Studio-like visual CMS/editor,
- Git-backed publishing,
- live preview,
- data collections,
- server-side search,
- repo-backed media management.

The product should be an **original React/React Router implementation** with similar concepts and workflows, not a copy of Nuxt/Docus branding, names, or protected assets.

---

## 2. Confirmed Requirements

### 2.1 Framework/runtime

- React Router v7 Framework Mode.
- SSR enabled.
- TypeScript.
- Vite.
- Node.js production server target.
- Docker/VPS/Fly/Render/Railway compatible.
- No Nuxt/Next/Remix dependency beyond React Router v7.

### 2.2 Product scope

V1 is a complete platform:

1. Public docs/product site.
2. Content collections engine.
3. Markdown/MDX/YAML/JSON/CSV support.
4. Schema validation.
5. Query API.
6. Navigation generation.
7. Server-side full-text search.
8. Studio dashboard.
9. Visual editor.
10. Code editor.
11. Structured form editor.
12. Media manager.
13. Review/publish workflow.
14. Git-backed persistence.
15. Live preview.
16. Custom session auth.
17. Provider-adapter design.

---

## 3. Findings From Nuxt Studio Reference

The Nuxt Studio reference is not only a CMS UI. It defines a host/runtime bridge between the editable site and the Studio app.

Important architectural ideas to carry into the React Router implementation:

### 3.1 Studio app sections

The Studio source has these primary UI surfaces:

- `content` page: document tree + content editor.
- `media` page: media tree + media editor/upload.
- `review` page: grouped draft review by status.
- `success` page: publish success state.
- `ai` page: optional AI context/style-guide management.
- shared layout/header/footer/banner/error surfaces.

Our product should implement equivalent sections as React Router admin routes.

### 3.2 Draft model

The Studio reference uses a draft system with statuses:

```ts
export enum DraftStatus {
  Deleted = 'deleted',
  Created = 'created',
  Updated = 'updated',
  Pristine = 'pristine',
}
```

A draft item contains:

```ts
interface DraftItem<T> {
  fsPath: string
  status: DraftStatus
  remoteFile?: GitFile
  original?: T
  modified?: T
  raw?: string | Buffer
  version?: number
  conflict?: ContentConflict
  formattingApplied?: boolean
}
```

We should preserve this concept directly in React:

- `original`: content from current published/source branch.
- `modified`: local draft content.
- `remoteFile`: Git metadata used for conflict detection.
- `conflict`: local/remote divergence.
- `formattingApplied`: explicit canonical formatting change.

### 3.3 Tree model

Nuxt Studio builds separate trees for:

- content documents,
- media files,
- AI context files.

Tree selection is synchronized with the current route when enabled. Selecting a document can navigate the preview site to that document’s route.

React implementation should include:

```ts
type StudioFeature = 'content' | 'media' | 'ai'

type TreeItem = {
  name: string
  fsPath: string
  type: 'root' | 'directory' | 'file'
  routePath?: string
  status?: 'created' | 'updated' | 'deleted' | null
  children?: TreeItem[]
}
```

### 3.4 Actions model

The reference centralizes Studio actions:

- create document folder,
- create media folder,
- create document,
- upload media,
- revert item,
- rename item,
- delete item,
- duplicate item,
- revert all items,
- publish branch.

React implementation should model these as typed server actions/API mutations plus client-side command handlers.

### 3.5 Editors

Nuxt Studio includes:

- rich Tiptap editor,
- code editor using Monaco,
- diff editor,
- conflict editor,
- schema-based form editor,
- media-specific editors for image/audio/video,
- component-aware editing for MDC components.

For our React version:

- V1 must include an advanced GitBook/Notion-like rich block editor based on Tiptap.
- The default editing experience should be direct document editing, not a separate side-panel editor.
- Users should be able to switch the same document surface between `Edit` and `Preview` modes directly.
- Monaco should exist as an optional/lazy-loaded technical/code mode for Markdown/MDX/YAML/JSON/CSV.
- Schema form editing should remain available for frontmatter and structured data collections.
- Diff/conflict editor should be part of V1 because Git-backed editing requires it.

### 3.6 Host bridge

Nuxt Studio exposes a `StudioHost` object that abstracts the live site:

- route changes,
- mounted lifecycle,
- before-unload handling,
- color mode changes,
- manifest updates,
- document updates,
- media updates,
- request document edit from page double-click,
- UI activation/collapse/resize,
- document database operations,
- media operations,
- collection listing,
- rerender requests,
- navigation.

React implementation should include an equivalent `StudioHost` but adapted to React Router:

```ts
interface StudioHost {
  meta: StudioMeta
  repository: RepositoryConfig
  user: { get(): StudioUser }
  document: DocumentHostAPI
  media: MediaHostAPI
  collection: CollectionHostAPI
  app: AppHostAPI
  on: StudioEvents
  ui: StudioUIBridge
}
```

### 3.7 Git provider model

Nuxt Studio ships GitHub/GitLab providers with common operations:

- `fetchFile(path)`
- `commitFiles(files, message)`
- repository URL helpers
- branch URL helpers
- commit URL helpers
- file URL helpers
- repository info

Our earlier provider abstraction should be expanded to support both simple direct commits and branch/PR workflows.

### 3.8 Media model

The reference treats media as a first-class tree separate from content:

- content files live under `content/`,
- media files live under `public/`,
- uploads are converted to base64 draft payloads,
- media drafts can be created/deleted/renamed/reverted,
- `.gitkeep` is used to preserve empty folders.

React implementation should follow the same folder concept but allow configuration:

```ts
contentDir: 'content'
publicDir: 'public'
mediaDir: 'public'
```

### 3.9 Review workflow

Review page groups drafts into:

- created,
- updated,
- deleted.

Each draft can be inspected. Publishing combines document raw files and media raw files into a commit or branch/PR operation.

### 3.10 Optional AI

The reference has AI features:

- continue/fix/improve/simplify/translate modes,
- collection context/style-guide generation,
- collection context files stored under a configured content folder,
- AI routes for analyze/generate.

AI is not required by the user’s initial confirmed V1, but the architecture should reserve an optional feature flag and route group.

---

## 4. Findings From Nuxt Content Reference

Important concepts to carry across:

### 4.1 Collection-centric content layer

Nuxt Content centers around collections, not just files. Each collection has:

- name,
- type,
- source patterns,
- resolved schema,
- table/index representation,
- parser/transformer chain,
- query API.

React implementation should use `content.config.ts`:

```ts
import { defineContentConfig, defineCollection, z } from '@rr-docs/content'

export default defineContentConfig({
  collections: {
    docs: defineCollection({
      type: 'page',
      source: 'docs/**/*.mdx',
      schema: z.object({
        title: z.string(),
        description: z.string().optional(),
        navigation: z.union([z.boolean(), z.object({
          title: z.string().optional(),
          icon: z.string().optional(),
          order: z.number().optional(),
        })]).optional(),
      }),
    }),
    authors: defineCollection({
      type: 'data',
      source: 'authors/**/*.{yml,yaml,json,csv}',
      schema: z.object({
        name: z.string(),
        avatar: z.string().optional(),
      }),
    }),
  },
})
```

### 4.2 Query API

Nuxt Content exposes a chainable query API with:

- `where`
- `andWhere`
- `orWhere`
- `order`
- `skip`
- `limit`
- `select`
- `all`
- `first`
- `count`
- `path`

React implementation should expose equivalent server utilities:

```ts
const page = await queryCollection('docs')
  .where('path', '=', params['*'])
  .first()

const nav = await queryCollectionNavigation('docs')
const sections = await queryCollectionSearchSections('docs')
const surround = await queryCollectionItemSurroundings('docs', page.path)
```

### 4.3 Database-backed index

Nuxt Content compiles content into database tables and uses SQL-like queries. The reference includes SQLite/database adapters and generated SQL dumps.

React implementation should use:

- SQLite for Node production,
- generated local content index at build/dev time,
- FTS5 search table,
- in-memory index option for tests.

### 4.4 Navigation generation

Navigation is generated from page collections and supports `.navigation.yml`-style folder metadata, `navigation: false`, ordering, titles, icons, and duplicate-link handling.

React implementation should support:

- file/folder based navigation,
- `.navigation.yml` / `.navigation.yaml` / `.navigation.json`,
- frontmatter `navigation: false`,
- custom nav fields,
- generated breadcrumb/surrounding docs.

### 4.5 Preview concepts

Nuxt Content preview supports:

- draft additions/deletions,
- iframe communication,
- file-changed/media-changed messages,
- preview UI overlay,
- rerendering/navigating when selected files change.

React implementation should use the same conceptual flow:

- Studio editor sends draft changes to preview runtime.
- Preview runtime overlays draft data on top of indexed content.
- Public routes render draft content when preview session/branch is active.
- Selected file can navigate the preview iframe to the matching route.

---

## 5. Final Product Architecture

```txt
app/
  public docs SSR routes
  studio admin routes
  preview routes

packages/content/
  config loader
  collection resolver
  parsers/transformers
  schema validation
  database/index builder
  query builder
  navigation/search/surround APIs

packages/studio/
  React Studio UI
  draft model
  tree model
  editor components
  media manager
  review/publish workflow
  preview bridge

packages/git/
  provider interface
  GitHub provider
  local provider
  future GitLab/Bitbucket providers

packages/auth/
  custom session auth
  password/magic-link providers
  role guards

server/
  React Router SSR handler
  content API
  studio API
  auth API
  preview API
  git API
```

---

## 6. Route Map

### 6.1 Public routes

```txt
/                         Landing/home
/docs                     Docs index
/docs/*                   Docs page route
/blog                     Optional blog index
/blog/:slug               Optional blog article
/api/search               Server search API
/api/content/query        Internal content query endpoint
```

### 6.2 Studio routes

```txt
/studio/login             Login
/studio                   Studio shell redirect
/studio/content           Document browser/editor
/studio/media             Media browser/editor
/studio/review            Draft review
/studio/success           Publish result
/studio/settings          Project/settings
/studio/ai                Optional AI/context page
```

### 6.3 Preview/API routes

```txt
/studio/api/session       Session info/logout
/studio/api/meta          Editor metadata/component metadata
/studio/api/tree          Content/media tree
/studio/api/drafts        Draft CRUD
/studio/api/preview       Preview session data
/studio/api/publish       Publish direct commit or PR
/studio/api/git/*         Provider operations
/studio/api/media/*       Media upload/read/delete
/studio/api/search/reindex
/preview/*                Preview-rendered public route variant
```

---

## 7. Core Domain Types

```ts
export type CollectionType = 'page' | 'data'

export type DraftStatus = 'deleted' | 'created' | 'updated' | 'pristine'

export type StudioFeature = 'content' | 'media' | 'ai'

export interface RepositoryConfig {
  provider: 'github' | 'gitlab' | 'local' | 'bitbucket' | null
  owner?: string
  repo?: string
  branch: string
  rootDir: string
  instanceUrl?: string
}

export interface RawFile {
  path: string
  content: string | null
  status: DraftStatus
  encoding?: 'utf-8' | 'base64'
}

export interface CommitResult {
  success: boolean
  commitSha?: string
  branch?: string
  pullRequestUrl?: string
  url?: string
}
```

---

## 8. Git Provider Interface

```ts
export interface GitProvider {
  getRepositoryInfo(): RepositoryInfo
  getRepositoryUrl(): string
  getBranchUrl(branch?: string): string
  getCommitUrl(sha: string): string
  getFileUrl(path: string, branch?: string): string

  fetchFile(path: string, options?: { branch?: string; cached?: boolean }): Promise<GitFile | null>
  listFiles(path: string, options?: { branch?: string }): Promise<GitTreeItem[]>

  commitFiles(input: {
    branch: string
    files: RawFile[]
    message: string
    author: GitAuthor
  }): Promise<CommitResult>

  createBranch?(input: { from: string; name: string }): Promise<{ name: string; url?: string }>
  openPullRequest?(input: {
    sourceBranch: string
    targetBranch: string
    title: string
    body?: string
  }): Promise<{ url: string; number?: number }>

  getDiff?(input: { base: string; head: string }): Promise<GitDiff>
}
```

V1 providers:

1. `local` provider for local/dev and self-hosted Node.
2. `github` provider for production.

Future:

- GitLab,
- Bitbucket,
- Azure DevOps.

---

## 9. Publishing Workflows

Support configurable workflows:

```ts
publishing: {
  mode: 'direct' | 'branch-pr'
  targetBranch: 'main'
  draftBranchPrefix: 'studio/'
  commitMessagePrefix: 'docs:'
}
```

### 9.1 Direct commit

1. User edits content/media.
2. Drafts are reviewed.
3. Raw files are generated.
4. Provider commits directly to target branch.
5. Content index is refreshed.

### 9.2 Branch + PR

1. User edits content/media.
2. Draft branch is created or reused.
3. Draft files are committed to branch.
4. PR is opened or updated.
5. Publish occurs when PR is merged externally or via provider API.

---

## 10. Draft/Preview Design

### 10.1 Draft persistence

Use server-side persisted drafts instead of browser-only storage:

```txt
.data/studio/drafts.sqlite
```

Tables:

- `draft_sessions`
- `draft_items`
- `draft_media`
- `preview_sessions`
- `publish_history`

This makes the system production-safe and resumable.

### 10.2 Instant preview

- Editor updates draft state through `/studio/api/drafts`.
- Preview iframe receives invalidation event.
- SSR loader reads preview session ID.
- Content query layer overlays draft documents/media over indexed source content.

### 10.3 Route sync

- Selecting content in Studio can navigate preview iframe to the document route.
- Navigating preview route can select the corresponding Studio tree item when `syncEditorAndRoute` is enabled.
- Double-clicking editable content in preview can request Studio to open the corresponding source file.

---

## 11. Content Engine Specification

### 11.1 Supported inputs

- `.md`
- `.mdx`
- `.yaml`
- `.yml`
- `.json`
- `.json5` optional
- `.csv`

### 11.2 Parsed document fields

```ts
interface ContentItemBase {
  id: string
  stem: string
  path?: string
  fsPath: string
  extension: string
  collection: string
  title?: string
  description?: string
  navigation?: boolean | NavigationConfig
  body?: ContentAst
  excerpt?: ContentAst
  rawbody?: string
  [key: string]: unknown
}
```

### 11.3 Markdown/MDX pipeline

- Frontmatter extraction.
- Markdown AST parsing.
- MDX component support.
- Table of contents generation.
- Heading title/description extraction.
- Shiki syntax highlighting.
- Remark/Rehype plugin hooks.
- Optional compressed AST representation for storage.
- Safe rendering in React.

### 11.4 Schema/editor metadata

Schema fields should support Studio editor hints:

```ts
z.string().editor({
  input: 'textarea',
  label: 'Description',
  description: 'Shown in search results',
  hidden: false,
})
```

Equivalent JSON schema metadata should include:

- input override: `media`, `icon`, `textarea`, `date`, etc.
- hidden fields,
- labels,
- descriptions,
- tooltips,
- enum options,
- default values.

---

## 12. Studio UI Specification

### 12.1 Shell layout

```txt
┌────────────────────────────────────────────┐
│ Top bar: project, branch, user, publish    │
├─────────────┬──────────────────────────────┤
│ Sidebar     │ Editor/Preview/Review area   │
│ - Content   │                              │
│ - Media     │                              │
│ - Review    │                              │
│ - Settings  │                              │
└─────────────┴──────────────────────────────┘
```

### 12.2 Content page

- Breadcrumb.
- Action toolbar.
- Folder group.
- File group.
- Tree item statuses.
- Create/rename inline forms.
- Delete/revert/duplicate actions.
- Editor for selected file.

### 12.3 Editor modes

V1 default editor:

- Advanced GitBook/Notion-like rich block editor built with Tiptap.
- In-place document editing inside the main content surface.
- No separate mandatory side-panel preview/editor layout.
- Direct mode switch on the same surface: `Edit` ⇄ `Preview` ⇄ `Code`.
- Preview mode renders the same document as the public docs route would render it.
- Code mode uses Monaco for Markdown/MDX/YAML/JSON/CSV technical editing.
- Schema form panel/drawer is available for frontmatter and data fields, but it should not replace the main editor experience.
- Diff viewer.
- Conflict resolver.

Rich editor capabilities required for V1:

- Slash command menu.
- Markdown shortcuts.
- Floating formatting toolbar.
- Bubble link editor.
- Headings, paragraphs, lists, quotes, code blocks, tables, horizontal rules.
- Callouts/admonitions.
- Images and media picker insertion.
- MDX/component block insertion.
- Component props editing from schema metadata.
- Drag/reorder blocks where feasible.
- Paste Markdown and preserve structure.
- Serialize back to canonical Markdown/MDX for Git commits.
- Parse existing Markdown/MDX into the editor document model.

V1.1+ enhancements:

- Advanced drag handles and multi-block selection.
- Collaborative comments/presence.
- AI writing assists.
- More custom component controls.

### 12.4 Media page

- Folder/file tree.
- Drag-and-drop upload.
- Image preview.
- Audio/video preview.
- Rename/delete/revert.
- Copy public URL.
- Repo-backed storage under `public/` by default.

### 12.5 Review page

Group draft cards by:

- created,
- updated,
- deleted.

Each card shows:

- file path,
- status,
- collection/media type,
- diff/open actions,
- revert action,
- source link.

Publish modal asks for:

- commit message,
- direct commit or branch/PR mode,
- target branch,
- optional PR title/body.

---

## 13. Authentication

Use custom session auth.

V1 should support:

- admin login page,
- password login using env-configured bootstrap admin,
- encrypted/httpOnly cookie session,
- CSRF protection for mutations,
- role guard: `admin`, `editor`, `viewer`,
- session expiration.

Possible env:

```txt
STUDIO_ADMIN_EMAIL=
STUDIO_ADMIN_PASSWORD_HASH=
SESSION_SECRET=
```

OAuth/GitHub login can be V1.1 if needed.

---

## 14. Search

Use SQLite FTS5 server-side search.

Index:

- title,
- description,
- headings,
- body text,
- path,
- collection.

API:

```ts
searchContent({
  query: 'routing',
  collections: ['docs'],
  limit: 20,
})
```

Public route:

```txt
/api/search?q=...
```

Studio can trigger reindex after publish.

---

## 15. File/Folder Structure

```txt
.
├── app/
│   ├── root.tsx
│   ├── routes.ts
│   ├── routes/
│   │   ├── _index.tsx
│   │   ├── docs.$.tsx
│   │   ├── api.search.ts
│   │   ├── studio.login.tsx
│   │   ├── studio._layout.tsx
│   │   ├── studio.content.tsx
│   │   ├── studio.media.tsx
│   │   ├── studio.review.tsx
│   │   ├── studio.success.tsx
│   │   └── studio.api.*.ts
│   ├── components/
│   │   ├── docs/
│   │   └── studio/
│   ├── lib/
│   │   ├── auth.server.ts
│   │   ├── content.server.ts
│   │   ├── preview.server.ts
│   │   └── studio.server.ts
│   └── styles/
├── content/
│   ├── docs/
│   └── data/
├── public/
│   └── media/
├── packages/
│   ├── content/
│   ├── studio/
│   ├── git/
│   └── auth/
├── content.config.ts
├── studio.config.ts
├── server.ts
├── Dockerfile
└── package.json
```

---

## 16. Implementation Phases

### Phase 1 — Production skeleton

- React Router v7 SSR app.
- Node server.
- TypeScript/Vite config.
- Public docs shell.
- Studio auth shell.
- Docker-ready setup.

### Phase 2 — Content engine

- `content.config.ts` loader.
- Collection resolver.
- Markdown/MDX/YAML/JSON/CSV parsers.
- SQLite index.
- Query builder.
- Navigation generation.
- Search index.

### Phase 3 — Public docs UI

- Docus-like original theme.
- Sidebar navigation.
- Table of contents.
- Breadcrumbs.
- Surrounding docs.
- Search modal.
- Responsive layout.

### Phase 4 — Studio foundation

- Studio shell.
- Content/media trees.
- Draft storage.
- Action handlers.
- Review page.
- Settings.

### Phase 5 — Editors

- Markdown/MDX code editor.
- Data form editor from schema.
- Frontmatter form.
- Diff viewer.
- Conflict resolver.
- Split live preview.

### Phase 6 — Git publishing

- Local Git provider.
- GitHub provider.
- Direct commit workflow.
- Branch/PR workflow.
- Publish history.

### Phase 7 — Media manager

- Repo-backed upload.
- Preview by media type.
- Rename/delete/revert.
- Draft media publish.

### Phase 8 — Hardening

- Tests.
- CSRF/session hardening.
- Error boundaries.
- Logging.
- Config validation.
- Deployment docs.

### Phase 9 — Optional advanced features

- Rich text editor.
- AI context/generation.
- OAuth login.
- GitLab provider.
- Object storage media adapter.
- Collaboration/comments.

---

## 17. Key Decisions After Nuxt Studio Review

1. **Drafts must be first-class**, not temporary editor state.
2. **Content and media trees must be separate**, with unified review/publish.
3. **Host bridge is required** for live preview, route sync, document selection, rerendering, and in-page edit requests.
4. **Git provider abstraction must include URL helpers and remote file metadata**, not only commit operations.
5. **Review page is essential** to production workflow.
6. **Conflict detection is required** for Git-backed production use.
7. **Schema metadata should drive forms**, mirroring the Studio form system.
8. **Preview should overlay draft data onto the content index**, not mutate published content until publish.
9. **Server-side draft persistence is better than client-only storage** for a Node production target.
10. **AI should be optional but architecturally reserved** because the reference has deep AI integration.

---

## 18. First Coding Target

If approved, the first coding milestone should be:

1. Create React Router v7 Framework Mode SSR project.
2. Implement content config/schema primitives.
3. Implement local content scanner/indexer for Markdown/MDX/YAML/JSON/CSV.
4. Implement SQLite content database + query builder.
5. Implement public docs route rendering content from collection query.
6. Implement original Docus-like docs UI skeleton.
7. Implement studio login and empty Studio shell.

This gives a working foundation before adding full editing/publishing complexity.
