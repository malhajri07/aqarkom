# real-estate-CRM Project Study Notes

## Source Repository Access

The upstream CRM implementation lives at `https://github.com/malhajri07/real-estate-CRM-project`. Accessing it from this build environment currently fails because outbound HTTPS tunnels to GitHub are blocked. Attempting a direct clone surfaces the following error:

```
fatal: unable to access 'https://github.com/malhajri07/real-estate-CRM-project/': CONNECT tunnel failed, response 403
```

To review the upstream codebase locally, download the repository as a ZIP archive from GitHub and drop the extracted folder into the `/workspace` tree before running any comparison scripts.

## Review Checklist Once the Source Is Available

Follow this checklist after placing the CRM source inside the workspace (for example at `/workspace/real-estate-CRM-project`):

1. **Install dependencies** – run `npm install` or the repo-specific bootstrap command to hydrate node modules. Mirrors the setup required for our combined Aqarkom workspace.
2. **Run formatters and linters** – capture linting conventions, naming patterns, and comment tone from the CRM project so we can replicate them in this repository. Document any rules that differ from our current ESLint or Prettier configuration.
3. **Catalogue domain modules** – map controllers, services, Prisma models, and UI components in the CRM tree to their Aqarkom counterparts. Identify one-to-one matches and areas where Aqarkom diverges so we can reconcile logic.
4. **Extract shared utilities** – list reusable helpers (authentication guards, error normalisers, analytics formatters) that should be ported into `src/` or `client/src/`.
5. **Capture comment style** – note how senior engineers in the CRM project annotate code. Use that style to review and update our comments so the merged application feels cohesive.
6. **Run automated tests** – execute the CRM test suite to spot behavioural guarantees that need to be honoured inside Aqarkom during the merge.

## Suggested Diff Strategy

Once both repositories are present locally:

- Create a dedicated branch (for example `merge/crm-sync`).
- Use `git remote add crm ../real-estate-CRM-project` to reference the extracted CRM repo and fetch its history if available.
- Employ `git diff --stat --color` between critical directories (e.g., `src/`, `client/`, `prisma/`) to scope divergences.
- Incrementally port modules, preferring copy-and-adapt to ensure function signatures and logic remain faithful to the CRM implementation.
- After each port, run unit tests or API smoke checks to confirm parity.

## Deliverables After Study

Document the findings in `docs/crm-style-guide.md` (create if missing) detailing:

- Core architectural patterns (folder layout, dependency injection choices, state management approach).
- Comment and documentation tone observed in the CRM repo.
- Any bespoke utilities or middleware that must be brought over verbatim.
- Test coverage expectations so QA can plan regression passes post-merge.

These notes ensure every contributor follows the CRM baseline faithfully when continuing the merge work inside Aqarkom.
