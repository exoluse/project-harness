---
name: harness-resume
description: Resume interrupted Project Harness work or check where it stopped. Use for read-only status and next-step questions after an interruption as well as requests to continue.
---

# Resume project work

Start at the target project's entry for this tool. Follow it to the governing
`AGENTS.md`, tool adapter and project overview.

## Read before reporting status or continuing

Even for a read-only question, open and read both sections in the
project's harness copy before assessing the work.

- `docs/DATA_MODEL.md` — **Resumption state**, with all its subsections
- `docs/APPROVALS.md` — **Coverage and currentness**

Current text already supplied or read in this session counts.
For each remaining section, find the line numbers of its heading and the
next heading of the same or higher level. Include that next heading in
the read so you can see where the section ends. For a line count, use
`next heading line - start line + 1`. If the result cuts off earlier,
keep reading until you reach that heading or the end of the file.

If a section remains unavailable, name it and leave the affected judgment
unverified. Do not proceed with work that depends on it.

## Establish the next authorized action

1. Open the requested area's plan. It starts with the current position and
   any requests from other areas. Report those requests.
   Read the records the position points to in order. Before a plan exists,
   use the current stage document. If the position is missing, check the
   owners before asking for anything the project cannot establish.
2. Follow **Taking over** and **Starting in a checkout**. Compare the
   position with the actual checkout, dirty paths, prior effects
   and evidence. Check what an interrupted action already did before
   repeating it.
3. Identify the first unfinished step, outstanding checks and blockers.
   Check the current decision against the proposed action and confirm
   work-item readiness. A request to resume cannot supply a missing plan approval.

For status only, inspect the records and checkout without editing files or
running product code. Report the position, evidence and next action.
For a continuation request, proceed within the established scope.
If blocked, follow the governing policy's recording rule and identify what
would let the affected work continue.
