---
name: harness-review
description: Review a Project Harness project against its goals, requirements, design, plan and verification evidence. Use to find coverage gaps, inconsistencies or unsupported completion claims in a specified area or change.
---

# Review a project against its commitments

Keep the review read-only. Follow the project's entry to the governing
`AGENTS.md`, tool adapter and overview. Identify the requested outcome,
version and boundaries. Respect the overview's source designations.

Before inspecting the subject, open these sections in the harness copy
identified by the project entry. Use the headings to read just those sections.

- For existing behavior, read **Comparing project documents and code** in
  `docs/DEVELOPMENT_METHOD.md`.
- For a plan review, read **Planning completion checks** in the same file.
- For evidence, read **Claim-based verification** and **Actual subject and
  stand-ins** in `docs/WORKFLOW.md`.

Trace the outcome through requirements, design, plan and checks for the
stages reached. Trace existing behavior, failures and side effects back to
their governing decisions. Identify the defect each material check could
miss. Compare its version, environment and observation with the claim.

Lead with findings in order of impact. Give each affected outcome, source
locations, evidence, uncertainty and the smallest useful correction or check.
If no findings remain, state the scope and the limits of the review. Leave
fixes and acceptance decisions to separately authorized work.
