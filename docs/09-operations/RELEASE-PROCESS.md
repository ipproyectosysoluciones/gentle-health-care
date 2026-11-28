# Release and Tag Process (Release Process)

**Version:** 0.1
**Status:** Draft for review
**Source document:** PRD v0.2 / SAD v0.2 / TDD v0.2 / Development Guidelines v0.2

## Scope

This document defines the release and tagging process (`tag release`) of Gentle Health Care, and the branch integration flow (`dev` -> `main`).

## Branch integration flow

- The `feature/<scope>-<short-desc>` branch opens a PR into the `dev` branch.
- The `dev` branch is integrated into `main` via a release PR when appropriate.

## Release and tag process

- Semantic versioning: `MAJOR.MINOR.PATCH` (for example, `v0.3.0`).
- The tag process is prepared taking the release contracts of the `gentle-ai` repository as an example.

## Release checklist

- [ ] Release PR `dev` -> `main` with the GREEN checklist (build, lint, tests, coverage, security, docs).
- [ ] Version updated.
- [ ] Tag `vX.Y.Z` created from the release commit.
- [ ] CHANGELOG generated.
