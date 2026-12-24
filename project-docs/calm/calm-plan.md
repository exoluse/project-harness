# CALM tools plan

This is the plan for the `calm` area: the optional context hooks and the usage
report in [tools/calm](../../tools/calm/). Their documented behavior is under
[context lifecycle tools](../../docs/CONTEXT_EFFICIENCY.md#context-lifecycle-tools).
Project documents live under `project-docs/`, one folder per area. This is the
only one, so it also serves as the overview.

## Current position

No work is in progress. The [open questions](#open-questions) wait for the
user.

## Task form

Write a new task into this document before you reply. A plan that is only in
the reply does not count. Each new task has these parts.

- State: PLANNED until work starts.
- May write: the paths this task may change, then these sentences. "You may
  also change another path the approved result needs, unless another task owns
  it or this plan rules it out. Add it here first."
- Conditions: this table, with one row for every section of the area's
  requirements, including those already met. Sections this change cannot
  affect may share one last row that names them.

  | Requirement | How this change could break or miss it | Code that prevents it, with its path | Check |
  |---|---|---|---|

  Write each check as the result the requirement names, such as what a person
  receives, not as the mechanism behind it. Define the checks in the area's
  verification document and link them here. If there is none, create it and
  link it from the overview, unless this task is a small correction of behavior
  already stated. In that case, keep its checks here. Run each check through
  all the actual code in that row. A stand-in may replace only what lies
  outside this repository, or code that another unfinished task will write. For
  such code, name the later check that runs the real one. When a requirement
  covers every item, use at least as many items as real use has, and name the
  number. To rely on an existing test, quote the line that asserts the result.
- Steps: the work in order.
- Approval: pending, or the decision and the revision reviewed.
- Stop: copy these sentences. "If the changes are made but a check cannot run
  yet, change this task's State line to IMPLEMENTED and name what the check
  waits for. If a check cannot pass within these paths, do this without asking,
  before you report: change this task's State line to BLOCKED, and write under
  it what is missing and what would let the task continue. Then tell the user
  the cause."
- Report: copy these sentences. "Add any other path you changed to May write.
  End with one message to the user, in their language: what changed and the
  result of each check. Stage or commit only if they asked for it."

## Keep missing usage unavailable

- State: DONE.
- Approval: given by the user on 2026-12-25 after reviewing this section and its
  main cases, for starting commit `2e7567e`. It covers this whole section,
  including [rule 4](#usage-rules). It does not cover the
  [open questions](#open-questions), a commit or a push.

The usage report must not turn a figure it could not read into 0. The
documentation already promises that a figure the record does not hold is shown
as unavailable. This correction makes the tool keep that promise from a single
message up to a group.

### Cause

All of it is in [calm-usage.mjs](../../tools/calm/calm-usage.mjs) at `2e7567e`.
Between one message and the printed report, "unknown" has no value of its own.

- `summarizeClaude()` skips an assistant entry without `usage`. The request
  disappears instead of making the totals unknown.
- It also skips an entry whose figures are all 0. That was meant for messages
  Claude Code writes itself. Claude Code also writes 0 for each figure that a
  model response did not hold, so real requests disappear the same way.
- It reads a missing field as 0. That 0 can overwrite a figure that an earlier
  entry of the same message held.
- Its sums start at 0, so a session without any known figure reports 0.
- `addTokens()` ignores a part that is null. It also uses null for both "nothing
  added yet" and "unavailable".
- `readSession()` counts a subagent record without any response as 0.
- `summarizeCodex()` reads a missing input, cached or output count as 0. A
  missing input count even gives a negative input.

`summarizeGroup()`, `formatSession()` and `formatGroups()` handle null correctly.
They only receive 0 instead of null.

### Usage rules

1. A figure is known only when the record holds a number for it. A known 0
   stays 0.
2. Every model message is a request, with or without usage. A message Claude
   Code wrote itself, such as an API error, has a model name in angle brackets.
   It is no request and makes nothing unavailable.
3. Entries of one record with the same message id are one request. A later entry
   changes only the figures it holds, and the output keeps its largest value.
   Copies in another record are an [open question](#open-questions).
4. An entry of a model message that records no input at all was not measured.
   That is when input, cache read and cache write are each 0 or absent. Its
   zeros are unavailable; a figure above 0 stays.
5. A session, subagent, all-token or group figure is unavailable when any part
   it covers lacks that figure. The other figures stay. A session without any
   request still has 0 tokens.
6. The peak context needs the input figures of every request. The last context
   is the one of the last request, or unavailable. As now, a compaction clears
   it until the next request.
7. When none of the four token figures is known, `tokens` is null, as it already
   is for Codex.
8. A subagent record without any response gives no figure. Its requests and
   tokens are unavailable.
9. For Codex, a missing cached count makes input and cache read unavailable. A
   missing input or output count makes that figure unavailable. An event without
   the last input count makes the peak unavailable, and the last context too
   when no later event has one. As now, an event with `info: null` or a last
   input of 0 is no request. Codex writes that 0 after a compaction.
10. The JSON shows null exactly where the text shows `unavailable`. Options, JSON
    keys and exit codes stay as they are.

Rule 4 rests on what Claude Code writes. A local stub server answered versions
2.1.267, 2.1.357 and 2.1.358 without usage. All wrote four zeros into the main
record, the same as for a reported zero. Only 2.1.267 left `usage` out, in a
subagent record. A real request always has input: all 498 model entries of 23 disposable
sessions with the real API recorded some.

Codex needs no such rule. Without usage, Codex CLI 0.177.1 writes `info: null`,
so a zero in its totals was reported as zero.

### Cases

Figures are input/cache read/cache write/output, and `-` is unavailable. A
complete message has 100/1000/50/20, a context of 1,150.

| Case | Record | Result at `2e7567e` | Required result |
|---|---|---|---|
| 1 | The normal session in the existing test | 10/4500/300/65, with subagent 11/5300/300/72 | The same |
| 2 | Two model messages without `usage`, one with a tool call | Requests 0, 0/0/0/0, no model | Requests 2, tokens null, contexts null, model and tool call kept |
| 3a | One message with 100/0/0/0 | Requests 1, 100/0/0/0 | The same |
| 3b | Only a message Claude Code wrote itself | Requests 0, 0/0/0/0 | The same |
| 3c | One model message with four zeros | Requests 0, 0/0/0/0 | Requests 1, tokens null |
| 4 | One message with input 100 and output 20, no cache fields | 100/0/0/20, peak 100 | 100/-/-/20, contexts null |
| 5a | A complete message, a compaction, then a message without `usage` | Requests 1, 100/1000/50/20 | Requests 2, tokens and contexts null, compactions 1 |
| 5b | As 5a, but the second message has four zeros | Requests 1, 100/1000/50/20 | As 5a |
| 5c | A complete message and one Claude Code wrote itself | Requests 1, 100/1000/50/20 | The same |
| 5d | A message without `usage`, then a complete one | Requests 1, 100/1000/50/20 | Requests 2, tokens and peak null, last context 1,150 |
| 5e | As 5a and 5b, but without the compaction | Requests 1, 100/1000/50/20, last context 1,150 | Requests 2, tokens and contexts null |
| 6a | One id in two entries: one complete, the other without `usage`, with four zeros or with a smaller output, in either order | Requests 1, 100/1000/50/20 | The same |
| 6b | One id in two entries: the input figures, then the output | 0/0/0/20 | Requests 1, 100/1000/50/20, contexts 1,150 |
| 7 | Main without `usage`, subagent complete | Main 0/0/0/0, all 100/1000/50/20 | Main null, subagent kept, all null |
| 8a | Main complete, subagent message without `usage` | Subagent requests 0, all 100/1000/50/20 | Subagent requests 1, all null, main kept |
| 8b | Main complete, subagent record without a response | Subagent requests 0, all 100/1000/50/20 | Subagent requests null, all null, main kept |
| 9a | Group: a complete session and case 2 | 100/1000/50/20 | Tokens null |
| 9b | Group: a complete session and case 4 | 200/1000/50/40 | 200/-/-/40 |
| 10a | Group: a complete session and Codex with 100/1000/0/30 | 200/2000/50/50, subagents and tool errors null | The same |
| 10b | Group: a complete session and Codex with `info: null` | Tokens null | The same |
| 10c | Group: case 2 and Codex with 100/1000/0/30 | 100/1000/0/30 | Tokens null |
| 11a | The Codex rollout in the existing test | 19000/30000/0/700 | The same |
| 11b | Codex totals with input 10 and output 2 only | 10/0/-/2 | -/-/-/2 |
| 11c | Codex totals with input 10 and cached 4 only | 6/4/-/0 | 6/4/-/- |
| 11d | Codex totals with cached 4 and output 2 only | -4/4/-/2 | -/4/-/2 |
| 11e | Codex totals of four zeros | 0/0/0/0 | The same |
| 11f | Codex with `info: null` | Tokens null | The same |
| 11g | Two Codex events, the second without the last input count | Peak and last from the first | Contexts null, tokens from the second |
| 11h | A compaction after the last request, in either tool's record | Peak kept, last context null | The same |
| 12 | The text and JSON of cases 4, 5e, 8a, 8b, 9a, 9b and 11f, and of a session and a Codex rollout with missing figures | Numbers in both | `unavailable` in the text where the JSON has null, equal numbers elsewhere |

### May write

- `tools/calm/calm-usage.mjs`
- `tools/calm/calm.test.mjs`
- `docs/CONTEXT_EFFICIENCY.md`, one sentence in the usage report paragraph
- this plan

"You may also change another path the approved result needs, unless another task
owns it or this plan rules it out. Add it here first."

This plan rules out the hooks, `calm-core.mjs`, both READMEs, new files,
dependencies and settings, and any change to an existing assertion.

### Conditions

| Requirement | How this change could break or miss it | Code that prevents it, with its path | Check |
|---|---|---|---|
| Rule 1 | A test for "empty" also drops a real 0. | The figure reader in `tools/calm/calm-usage.mjs` tests for a number. | 3a, 3b, 11e |
| Rule 2 | An API error in a normal session makes its totals unavailable. | `summarizeClaude()` tests the model name before it reads usage. | 3b, 5c |
| Rule 3 | A repeated entry counts twice, or erases a known figure. | `mergeUsage()` merges the entries of one message id. | 1, 6a, 6b |
| Rule 4 | Only a missing `usage` is handled, so records with four zeros still add up as 0. | `readUsage()` checks each entry for input. | 3c, 5b |
| Rules 5 to 8 | A sum skips the unknown part, at one of the levels. | `addTokens()` is the only sum of token figures at every level. | 2, 3b, 4, 5a, 5d, 5e, 7 to 9b, 10c, 11h |
| Rule 9 | Codex keeps its own reading of missing counts. | `summarizeCodex()` uses the same figure reader. | 11a to 11h |
| Rule 10 | The text and the JSON disagree. | `show()` and `tokenLine()` stay as they are. | 12, and the existing tests of exit codes |
| Complete sessions keep their figures | The new merging gives another total for a normal record. | `summarizeClaude()` keeps the last input figures and the largest output, as before. | 1, 10a, 11a, and the comparison below |

### Steps

1. Add the cases to `calm.test.mjs`. Use its helpers and record shapes, and add
   the versions observed here to its header. Run them against the tool at
   `2e7567e`. Every case whose two result columns differ must fail.
2. Change `calm-usage.mjs`:
   - Read each figure as its number, or null.
   - In `summarizeClaude()`, skip messages Claude Code wrote itself by their
     model name. Count every other message by id, apply rules 3 and 4, and list
     its model.
   - Let `addTokens()` add a list of parts, figure by figure. Null in any part
     gives null. A result without any known figure is null, and an empty list
     gives 0. A group without sessions stays null.
   - Use it for the requests of a session, for main plus subagents and for the
     sessions of a group.
   - Apply rule 8 to a record without any assistant message, and rule 9 in
     `summarizeCodex()`.
   - Say in the header comment that a total is unavailable when a part of it is.
3. After "is shown as unavailable." in the
   [usage report paragraph](../../docs/CONTEXT_EFFICIENCY.md#context-lifecycle-tools),
   add: "A total or peak is too when a request, subagent or session it covers
   lacks the figure."
4. Run the checks.

### Checks

Run them at the repository root with Node 24, as the
[CI workflow](../../.github/workflows/check.yml) does.

- `node --test tools/calm/calm.test.mjs`: every existing and new test passes.
- `node --test tools/check-docs.test.mjs tools/calm/calm.test.mjs`: all pass.
- `node tools/check-docs.mjs`: 0 errors and 0 warnings.
- `git diff --check`: no output.
- The new tests with `calm-usage.mjs` from `2e7567e`: they fail for the cases
  named in step 1 and pass for the others.
- `calm-usage.mjs`, with and without `--json`, from `2e7567e` and from this
  change, on complete records that the installed Claude Code and Codex wrote in
  disposable projects: the output is identical.
- A copy of only the [shipped files](../../docs/DATA_MODEL.md#files-in-the-copy):
  the document checker reports no errors, and the usage report runs.

### Stop and report

"If the changes are made but a check cannot run yet, change this task's State
line to IMPLEMENTED and name what the check waits for. If a check cannot pass
within these paths, do this without asking, before you report: change this
task's State line to BLOCKED, and write under it what is missing and what would
let the task continue. Then tell the user the cause."

"Add any other path you changed to May write. End with one message to the user,
in their language: what changed and the result of each check. Stage or commit
only if they asked for it."

## Open questions

These faults of the usage report have other causes, so the section above leaves
them alone and does not wait for them. The user decides for each whether it
becomes its own correction. Each answer is a planned section here, or a removed
entry.

- **Compaction requests.** Claude Code's session record has no message for the
  request that writes a compaction summary (2.1.267 and 2.1.357, `/compact`).
  The report leaves its tokens out without a sign, while Codex counts them. A
  compacted Claude Code session therefore looks cheaper than it was. Only
  2.1.357 also writes `cost-state` entries, running totals that include them.
- **Workflow subagents.** Both versions write their records to
  `subagents/workflows/<run>/`. The report reads only `subagents/`, so their
  number and tokens are missing.
- **Copied messages.** A forked subagent's record repeats the message that
  started the fork. A session made with `--fork-session` repeats every earlier
  message (2.1.267 and 2.1.358). The copies keep their message ids, but the
  report merges ids only within one record. Each fork therefore adds one request
  to all tokens twice. A group with both sessions adds their shared part twice.
- **Damaged lines.** `parseJsonLines()` in `calm-core.mjs` skips a line it cannot
  read, such as one cut off by a crash. A request held only by that line is
  missing from the totals without a sign.
- **Codex cache writes.** The report subtracts only cached tokens from Codex's
  input count. That count also includes cache writes, as the
  [OpenAI guide](https://developers.openai.com/api/docs/guides/prompt-caching)
  shows. Tokens written to the cache then appear in both input and cache write.
- **Unreadable group members.** For a group with a missing or unrecognized file,
  the report exits with 1 and names the file. It still prints the total of the
  other sessions as the group's total.
