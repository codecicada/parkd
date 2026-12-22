# add-group-names

## Why

Groups are labelled by date only. With many groups, the user cannot tell "trip
planning" from "bug triage" without opening them. A name makes a long list scannable.

## What

- Optional `name?: string` on `Group` in `src/core/types.ts`, validated in
  `src/core/state.ts`. Stored data stays `version: 1`.
- The group header in `src/list/render.ts` shows the name, or the date when there is
  none. Click or `Enter` on the name edits it inline; empty clears it.
- New `renameGroup` action in `src/chrome/actions.ts`, with a length cap.
- Export: a named group starts with a `# name` line. Import: a `# ` line at the start of
  a block names that group. Other importers skip the line as not a URL.
- Specs: MODIFY `Show parked groups` in `tab-parking`; MODIFY `Text format`,
  `Export all parked tabs` and `Lenient line parsing` in `tab-transfer`.
- Permissions: none.

## Open questions

- Is `# name` the right marker? It must not collide with a URL and should read well.
- A `# ` line in the middle of a block: new group, or ignored and counted as skipped?
- Show the date next to the name, or only on hover?
