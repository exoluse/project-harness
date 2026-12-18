---
name: harness-resume
description: Resume interrupted Project Harness work or identify where to continue after a session change. Recover the next authorized action and remaining checks for the requested workstream.
---

# Resume project work

Start at the target project's entry for this tool. Follow it to the governing
`AGENTS.md`, tool adapter and project overview. Read the named sections
below from the harness location recorded there.

1. Use **Resumption state** in `docs/DATA_MODEL.md` to locate the requested
   area's current position in its plan, task or stage document.
   Read the records it points to in order. Before a plan exists, use the
   current stage document. If the pointer is missing, check the owners
   before asking for anything the project cannot establish.
2. Apply **Updating current work state** in `docs/WORKFLOW.md`. Compare the
   position with the actual checkout, dirty paths, prior effects and evidence.
   Check what an interrupted action already did before repeating it.
3. Identify the first unfinished step, outstanding checks and blockers.
   Confirm **Coverage and currentness** in `docs/APPROVALS.md` and work-item
   readiness before continuing implementation. A request to resume cannot
   supply a missing plan approval.

For a status request, report the position, evidence and next action without
editing. For a continuation request, proceed within the established scope.
If blocked, follow the governing policy's recording rule and identify what
would let the affected work continue.
