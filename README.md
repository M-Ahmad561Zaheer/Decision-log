# Decision Log

A lightweight record of what a team decided, why, when, and whether it still holds.

**Live demo:** https://m-ahmad561zaheer.github.io/Decision-log/

The project has two parts that share one design language:

- **Landing page** (`/`): explains why decisions get lost and what a good decision record looks like.
- **Demo app** (`/#/app`): a working decision log with sample data, saved to `localStorage`.

## Running locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

Node 20+ is required (CI uses Node 22).

## What the demo does

- **Overview:** totals, active vs superseded, decisions from the last 30 days, recent decisions, a per-category breakdown and recently superseded decisions with their replacements.
- **Decisions list:** grouped by month, newest first. Search covers titles, what was decided, the reasoning and references like `DL-012`. You can filter by status and by category. The query and filters live in the URL, so a filtered view survives a refresh and can be shared.
- **Create / edit** with inline validation. Every field is required except "Replaced by". The decision date can't be in the future.
- **Detail view:** what was decided, why, metadata (reference, decided, logged, last updated, stable ID), and links in both directions between superseded decisions and their replacements.
- **Status changes:** mark a decision superseded, optionally linking the decision that replaced it, or mark it active again.
- **Delete** with a confirmation that warns when other decisions point to this one as their replacement.
- **Empty states** for an empty log and for searches with no results, plus a "Reset demo data" action to restore the samples or start empty.

### Data model

```ts
interface Decision {
  id: string                // crypto.randomUUID(); stable, never reused
  ref: number               // human reference shown as DL-007; never reused
  title: string
  category: 'product' | 'engineering' | 'design' | 'go-to-market' | 'operations' | 'people'
  summary: string           // what was decided
  rationale: string         // why
  decidedOn: string         // YYYY-MM-DD, local calendar day
  status: 'active' | 'superseded'
  supersededBy: string | null
  createdAt: string         // ISO timestamp
  updatedAt: string         // ISO timestamp
}
```

**Superseded-by integrity** (`src/lib/relations.ts`). These rules are applied after every change and again whenever data is loaded:

- only a superseded decision can link to a replacement, and making it active again clears the link;
- a decision can't replace itself, and the form only offers replacements that wouldn't create a cycle;
- deleting a decision clears every link that pointed to it, and those decisions stay superseded;
- stored data is validated on load: corrupt JSON falls back to the samples, and dangling links are removed.

## Design decisions

- **An editorial "ledger" direction.** The product is a written record, so the visual language borrows from paper and print: a warm off-white background, near-black ink and a single moss-green accent. Headlines use a serif (Newsreader) and the UI a neutral sans (Geist). References and dates are set in monospace (Geist Mono) to make the log feel like a register.
- **One accent, used for meaning.** Green marks primary actions and the "Active" state. "Superseded" is deliberately neutral grey: a replaced decision isn't an error, it's history. Categories get no colours, to avoid a rainbow of tags.
- **The landing page shows the real product.** The hero preview is rendered from the same React components and sample data as the demo, so it can't drift from the app. The "How it works" section takes one entry apart and shows the four questions it answers.
- **Narrative over feature cards.** The problem section is a timeline of an unrecorded decision (week 1 to month 9) rather than a grid of pain points. There are no testimonials, customer logos, user counts or invented metrics.
- **Hairlines and restraint.** Elements are separated by 1px borders, corners are kept to 4–8px, and shadows appear only on floating things (dialogs, the preview window). Motion is limited to short fades and the toast, and it respects `prefers-reduced-motion`.

## Technical decisions

- **React 19, Vite, TypeScript (strict), Tailwind CSS v4, lucide-react and React Router.** Fonts are self-hosted with `@fontsource`, so the page makes no third-party requests. There are no other runtime dependencies.
- **GitHub Pages compatibility:**
  - `HashRouter` makes deep links and refreshes work without server rewrites (Pages has none).
  - `base: './'` in `vite.config.ts` makes every asset path relative, so the build works whatever the repository is called.
  - In-page landing links scroll programmatically, so `#features` isn't read as a route.
  - `.github/workflows/deploy.yml` builds on every push to `main` and publishes `dist/` to Pages.
- **State:** a single React context with a reducer (`src/store/DecisionsProvider.tsx`) persists every change to `localStorage` and syncs across open tabs through the `storage` event.
- **Search input:** it keeps local state and mirrors it to the URL. Router navigations are applied in a transition, and binding the input straight to the URL dropped keystrokes during fast typing.
- **Accessibility:**
  - semantic landmarks and a skip link;
  - visible `:focus-visible` rings, with focus moved to the main region on route change;
  - native `<dialog>` modals (focus trap, Escape, focus restore), with the safe action focused first in destructive dialogs;
  - labelled form controls with `aria-invalid` and `aria-describedby` errors, and focus sent to the first invalid field;
  - radio-group status filters, and `aria-live` announcements for result counts and toasts;
  - text colours checked for WCAG AA contrast.
- **Keyboard shortcuts:** <kbd>N</kbd> starts a new decision, <kbd>/</kbd> focuses search, and <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>Enter</kbd> saves the form. Shortcuts are ignored while typing or when a dialog is open.

## Deliberately not built

- **Accounts, a backend, multi-user collaboration and comments.** These are out of scope for a demo, and they would hide whether the core loop (write, find, supersede) works.
- **Rich-text or Markdown editing.** Plain text with line breaks keeps entries quick to write, and the format is the point.
- **Tags, owners, attachments, voting or approval workflows.** Each adds a field that people skip. The brief asks for six fields, and the only addition is the "superseded by" link, which answers the brief's question of whether a decision is still active.
- **Import/export, integrations and notifications.** Nothing on the page claims integrations that don't exist.
- **Dark mode.** One carefully tuned theme beats two rushed ones.
- **Undo after delete.** Deleting needs explicit confirmation, and the dialog points out that superseding keeps the history.

## Project structure

```
src/
  App.tsx, main.tsx          routes (HashRouter) and providers
  index.css                  design tokens (@theme) and base styles
  lib/                       types, categories, dates, relations (superseded-by rules), ids, hooks
  data/seed.ts               sample log for a fictional team, dated relative to today
  store/                     DecisionsProvider (reducer + context) and localStorage persistence
  components/                shared UI: Button, Dialog, Field, Toast, StatusBadge, DecisionRow…
  landing/                   landing page sections
  app/                       demo: layout, Overview, DecisionsList, DecisionDetail, DecisionFormPage
```

`original-prompts.txt` holds the original prompts used during the assignment. It is written and maintained by the author, not generated.
