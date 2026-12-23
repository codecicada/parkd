# Proposal

- Release parkd 0.2.0 with the eleven features and one fix merged since 0.1.0.
- Bump `package.json`, `public/manifest.json` and `CHANGELOG.md` together; retake the store screenshots.
- No behavior changes; this change skips specs.

## Why

Users run 0.1.0 from the store. The changes merged since then reach them only through a new version.

## What Changes

- Version 0.2.0 in `package.json`, `package-lock.json` and `public/manifest.json`.
- A 0.2.0 changelog entry; the 0.1.0 entry dated 2026-10-29.
- New store screenshots, and a listing check.

## Non-goals

- Uploading to the store, tagging, or a GitHub release.
- Any change to the extension's behavior.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- None.

## Impact

Version files, changelog and store material. This change adds no permission; 0.2.0 ships `favicon` and `contextMenus`, and `tabGroups` as optional.
