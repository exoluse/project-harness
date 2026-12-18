---
name: harness-adopt
description: Apply Project Harness to a new or existing project, check its setup, or sync a named harness copy. Use for adoption and entry instructions, including a review before adoption.
---

# Adopt Project Harness

Identify the target project, source revision and requested outcome. For an
assessment, report gaps without writing. Work only in authorized checkouts.
Read the named sections in the harness source before each applicable step.

1. Read the target's instructions and inspect its Git state. Locate any
   existing copy, recorded source commit and local differences. Read the
   governing `AGENTS.md` and your tool's adapter from the harness source.
   Resolve conflicts with project rules before affected edits.
2. Follow **Project instruction files** and **Harness copy** in the harness's
   `docs/DATA_MODEL.md`. Preserve the existing layout on sync. Keep project
   facts in the project's entry. Use the adapter's **In an adopting project**
   section for each tool the project uses.
3. For an existing product, follow **Existing project intake and reverse
   engineering** in `docs/DEVELOPMENT_METHOD.md` to the requested depth.
   Leave inferred intent and untested commands clearly identified.
4. Check each entry route, copy revision and recorded commands against the
   project instruction checks. Separate required gaps from optional setup.
   Check a model roster only where the project designates one. Missing
   optional hooks or skills alone do not block adoption. Report what loaded
   in a real session, what was checked only on disk and the next action.

Stop at setup or its review. Leave product work, personal settings and
optional tool installation outside that scope unless separately requested.
