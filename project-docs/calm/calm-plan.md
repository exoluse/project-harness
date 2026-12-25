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
6. Contexts come from the final figures of each request, after rules 3 and 4. The
   peak context is the largest and needs the input figures of every request. The
   last context is the one of the request that began last, or unavailable. A
   request begins with its first entry; a later entry of it begins no new one. A
   compaction clears the last context until a new request begins. Without any
   request both are unavailable.
7. When none of the four token figures is known, `tokens` is null, as it already
   is for Codex.
8. A subagent record without any response gives no figure. Its requests and
   tokens are unavailable.
9. For Codex, an event with `info` is that of a request, unless its last input
   count is 0. Codex writes that 0 after a compaction and after a request that
   exceeded the context window. A request without the last input count makes the
   peak context unavailable, and the last context too when no later request has
   one.

   The token figures are the cached, cache write and output count of the totals,
   and the input count less the cached count. The first of these that fits says
   what an event does to them:

   1. It holds no count. A request then makes all four figures unavailable until
      new totals replace them. Any other event changes nothing.
   2. Its input, cached and output counts are 0, its cache write count is 0 or
      missing, and an earlier event was a request or had counts above 0. Codex has
      set its totals back, so all four counts start again at 0. The figures so far
      are kept and added to the new ones. One that is unavailable stays so.
   3. It repeats the last totals, or it is no request and holds only some of their
      counts. It changes nothing.
   4. One of its counts is below the last known value of that count. All four
      figures are unavailable to the end.
   5. Its totals replace the figures, except those kept under 2. A count they lack
      makes the figures that need it unavailable.
10. The JSON shows null exactly where the text shows `unavailable`. The last
    context is only in the JSON. Options, JSON keys and exit codes stay as they
    are.

Rule 4 rests on what Claude Code writes. A local stub server answered versions
2.1.267, 2.1.357 and 2.1.358 without usage. All wrote four zeros into the main
record, the same as for a reported zero. Only 2.1.267 left `usage` out, in a
subagent record. A real request always has input: all 498 model entries of 23 disposable
sessions with the real API recorded some.

Codex needs no such rule. A zero in its totals was reported as zero, or Codex set
the totals back itself after a request exceeded the context window. Without
usage, Codex CLI 0.177.1 writes `info: null`, or repeats its previous event once
an earlier response had usage.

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

## Read contexts and totals per request

- State: DONE.
- Approval: given by the user on 2026-12-25 after reviewing this section and the
  results on either side of each boundary, for starting commit `04d2352`. It
  covers this whole section, including rules 6, 9 and 10 of the
  [usage rules](#usage-rules). It does not cover the
  [open questions](#open-questions), a commit or a push.

The usage report must take every figure from whole requests. At `04d2352` it did
so for Claude Code's token sums, but not for its contexts and not for Codex's
totals.
The user set the expected results for the reported records (P1, L1, T1) and the
aims for missing and returning Codex totals, and confirmed the boundaries between
them. Rules 6 and 9 of the [usage rules](#usage-rules) put these into words. No
requirement is added, so compact planning applies.

### Causes

All of it is in [calm-usage.mjs](../../tools/calm/calm-usage.mjs) at `04d2352`.

- **Peak context.** `summarizeClaude()` works out a context after every entry,
  although one request can have several. The peak keeps a context that a later
  entry corrects. Entries that each hold part of the figures can even add up to
  a context no request had (P1).
- **Last context.** For the same reason it is that of the last entry, not of the
  last request. A repeated entry of an older message replaces it, even after a
  compaction (L1).
- **Codex totals.** `summarizeCodex()` takes the last totals it finds as those of
  the session. A request whose event has none goes unnoticed (T1). An empty
  object counts as totals and removes known ones (T4). Totals that start again
  at 0 drop all earlier usage (T9).

Of these, only T9 occurs in records of the checked versions. When a request
exceeds the context window, Codex 0.177.1 sets its totals back to 0 and counts on
from there. For a stub session with three responses that version of the report
shows 140/60/0/40, although they used 210/90/0/60.

The checked versions do not write the records behind the other faults:

- Claude Code 2.1.267 and 2.1.358 put the same usage into every entry of one
  message. They neither mix the entries of two messages nor repeat a message
  after a compaction.
- Codex 0.177.1 writes `info: null`, or all totals together with the last counts.
  In its [source](https://github.com/openai/codex/blob/main/codex-rs/protocol/src/protocol.rs),
  read on 2026-12-25, neither of the two is optional.

Both formats are internal to their tool and change between versions. The report
must keep its rules without relying on these habits. The two Claude Code faults
are older than `04d2352`, but that commit made more records show them: those with
entries that hold no usage or only part of it.

### Approach

`summarizeClaude()` only merges entries into requests while it reads, and notes
how many requests had begun at the last compaction. The sums, the peak and the
last context then all come from the finished requests. This removes the state
that is updated entry by entry, which causes both faults. All model entries of
the checked versions have a message id and a `uuid`, so entries without any id
need no rule.

`summarizeCodex()` reads the counts that each event holds and applies the five
readings of rule 9 in their order. The figures always come from the totals of one
event, so counts of different events never mix. `addTokens()` adds the figures
from before and after Codex sets its totals back. A restart that Codex does not
write as 0 shows only if the totals fall. In the resumed stub session they went
on.

`readUsage()`, `mergeUsage()`, the group figures and the text report stay.

These alternatives are not used:

- Reading contexts as `2e7567e` did leaves P2, P3, P5, L5, L6 and parts of L2 and
  L3 wrong. It also gives the context of an older request when the last one has
  no usage.
- Ignoring only entries without usage fits the reported records. A repeated entry
  that holds its usage stays wrong (L2, L3).
- Clearing the Codex totals at every event without them also clears them at a
  compaction event (T5).
- Showing the totals as unavailable once Codex sets them back hides usage that
  the record holds (T9).
- Adding up every rise of the totals needs no special case for 0. After any other
  fall it would show a guess as known (T13).
- Codex 0.177.1 also writes a `token_usage_record` for each response with usage.
  Adding those up needs no reading of the totals, but records without them do.

### Cases per request

A context is input, cache read and cache write together. `a 100/1000/0/20` is an
entry of message a with input/cache read/cache write/output, `-` is a missing
field, and `a` alone is an entry without `usage`. C is a compaction. Requests and
tokens of the Claude Code cases stay as at `04d2352`. The last context appears
only in the JSON.

| Case | Entries | Result at `04d2352` | Required result |
|---|---|---|---|
| P1 | a 1000/-/0/-, a -/1000/-/-, a 10/1000/0/20 | Peak 2,000, last 1,010 | Both 1,010 |
| P2 | a 5000/0/0/1, a 100/1000/0/20 | Peak 5,000, last 1,100 | Both 1,100 |
| P3 | a 9000/0/0/1, a 100/0/0/20, b 3000/0/0/5 | Peak 9,000, last 3,000 | Both 3,000 |
| P4 | One message three times with the same usage; with an input that grows from 100 to 5,000; with a missing field that a later entry fills | Both 1,150; 5,000; 1,150 | The same |
| P5 | 10,000 messages of two entries, first 90000/0/0/1, then a final input that falls from 10,000 to 1 | Peak 90,000, last 1 | Peak 10,000, last 1 |
| L1 | a 100/0/0/20, C, a | Peak 100, last 100 | Peak 100, last null |
| L2 | As L1, but a is repeated with its usage, or with four zeros | Last 100 | Last null |
| L3 | a 900/0/0/20, C, b 300/0/0/5, then a without usage or with its usage | Peak 900, last 900 | Peak 900, last 300 |
| L4 | a 900/0/0/20, C, b 300/0/0/5, C, b, a | Peak 900, last 900 | Peak 900, last null |
| L5 | a, C, a 100/0/0/20 | Peak 100, last 100 | Peak 100, last null |
| L6 | a 5000/0/0/1 or a without usage, then b 2000/0/0/5, a 300/0/0/20 | Peak 5,000 or 2,000, last 300 | Both 2,000 |
| L7 | a 900/0/0/20, b 300/0/0/5, a | Peak 900, last 900 | Peak 900, last 300 |
| L8 | a 900/0/0/20, C, then b 300/0/0/5; or b 300/0/0/5, C, a, c 200/0/0/3 | Last 300; 200 | The same |
| L9 | a 900/0/0/20, C, then nothing, a message Claude Code wrote itself, or b | Last null; with b, 2 requests, tokens and peak null too | The same |

In the Codex cases, `20: 30/-/-/5` is an event with a last input of 20 and totals
of input/cached/cache write/output, and `20: none` is one without totals. S is
the event `10: 10/4/0/2`, which the report shows as 6/4/0/2 with contexts of 10.
Contexts that are not named stay as at `04d2352`.

| Case | Events | Result at `04d2352` | Required result |
|---|---|---|---|
| T1 | S, then 20: none, or 20: null | 6/4/0/2, contexts 20 | Tokens null, contexts 20 |
| T2 | S, then 20: `{}`, 20: 30/-/-/5, or 20: -/4/0/- | Tokens null, -/-/-/5, or -/4/0/-; contexts 20 | The same |
| T3 | S, `info: null` | 6/4/0/2, contexts 10 | The same |
| T4 | S, C, then 0: `{}`, 0: four nulls, or 0: 10/-/-/- | Tokens null, peak 10, last null | 6/4/0/2, peak 10, last null |
| T5 | S, C, then 0: 10/4/0/2, 0: none, or 0: 60/24/0/9 | 6/4/0/2, for the last one 36/24/0/9; peak 10, last null | The same |
| T6 | S, then neither totals nor a last input | 6/4/0/2, contexts null | Tokens and contexts null |
| T7 | S, 20: none, then 30: 60/24/0/9, or C and 0: 60/24/0/9; the first also without S; and S, 20: 30/-/-/5, 0: 30/4/0/5 | 36/24/0/9; for the last one 26/4/0/5 | The same |
| T8 | S, 20: none, then C and 0: none; or S again; or C, 0: 10/-/-/- and 0: 10/4/0/2 | 6/4/0/2 | Tokens null |
| T9 | S, or 0: 10/4/0/2, then 0: 0/0/0/0 twice; S and the same, then 60: 60/24/0/9; S, or 60: 60/24/0/9, then 0: 0/0/0/0 and S; and 10: 10/4/-/2, 0: 0/0/-/0 | 0/0/0/0; 36/24/0/9; 6/4/0/2; 0/0/-/0 | 6/4/0/2; 42/28/0/11; 12/8/0/4, or 42/28/0/11; 6/4/-/2 |
| T10 | S, 20: none, 0: 0/0/0/0, 60: 60/24/0/9; also without S | 36/24/0/9 | Tokens null |
| T11 | S, 20: 30/-/0/5, 0: 0/0/0/0, 60: 60/24/0/9 | 36/24/0/9 | -/-/0/14 |
| T12 | S, 0: 0/0/0/0, 20: none, 60: 60/24/0/9 | 36/24/0/9 | 42/28/0/11 |
| T13 | 60: 60/24/0/9, 10: 30/12/0/5, 10: 40/14/0/6, also with 20: none after the first; the first two, then 50: 80/26/0/10; S, 20: 30/-/-/5, 10: 40/2/0/6; and S, 0: 0/0/5/0 | 26/14/0/6; 54/26/0/10; 38/2/0/6; 0/0/5/0 | Tokens null |

| Case | Level | Result at `04d2352` | Required result |
|---|---|---|---|
| A1 | A complete main record, subagent P1 and subagent L1 | P1 with peak 2,000, L1 with last 100, all tokens 210/2000/50/60 | P1 with peak 1,010, L1 with last null, the same tokens |
| A2 | Group: P1 and a session with a context of 3,000 | Maximum 3,000, mean 2,500 | Maximum 3,000, mean 2,005 |
| A3 | Group: T1 and a complete session of 3000/0/0/7 | Tokens 3006/4/0/9 | Tokens null, maximum 3,000, mean 1,510 |
| A4 | Group: T9 with 60/24/0/9 at its end and the same complete session | Tokens 3036/24/0/16 | Tokens 3042/28/0/18 |
| A5 | The text of P1, T1, T2, T4, T9 and A1 to A4 | The figures above | The figures of the JSON, `unavailable` where it holds null |

### Scope and conditions

May write:

- `tools/calm/calm-usage.mjs`
- `tools/calm/calm.test.mjs`
- this plan

"You may also change another path the approved result needs, unless another task
owns it or this plan rules it out. Add it here first."

This plan rules out the [open questions](#open-questions), the hooks,
`calm-core.mjs`, new files, dependencies and settings, and any change to an
existing assertion. It also rules out policy and other documents. The
[usage report paragraph](../../docs/CONTEXT_EFFICIENCY.md#context-lifecycle-tools)
stays true as it stands.

| Requirement | How this change could break or miss it | Code that prevents it, with its path | Check |
|---|---|---|---|
| Rule 3 | A request with several entries counts twice, or a repeated entry erases a known figure. | `summarizeClaude()` in `tools/calm/calm-usage.mjs` keeps one request per id, and `mergeUsage()` stays. | P4, L3, and [cases](#cases) 1, 6a, 6b |
| Rule 5 | A request of unknown size is left out of a total or a peak. | `addTokens()` stays the only sum of requests, agents and sessions, and one unknown context makes the peak null. | L9, T1, T8, A3, and [cases](#cases) 2, 5a, 5d, 7 to 9b |
| Rule 6, peak | Only entries with missing fields are handled, or a context is fixed as soon as the next request begins. | `summarizeClaude()` reads contexts only after the last entry. | P1 to P5, L6, A1, A2 |
| Rule 6, last context | The order of the entries still decides, or a new request after a compaction gives no last context. | The number of requests begun at the last compaction, in `summarizeClaude()`. | L1 to L9, A1, and [cases](#cases) 5a, 5d, 11h |
| Rule 9 | An event that is no request removes known usage. Totals set back to 0 lose usage or count it twice. A guess is shown as known after an unknown request or another fall. | The five readings and their order in `summarizeCodex()`. | T1 to T13, A3, A4, and [cases](#cases) 11a to 11h |
| Rule 10 | The text and the JSON disagree, or a key or an exit code changes. | `formatSession()`, `formatGroups()`, the returned keys and `main()` stay. | A5, [case](#cases) 12, and `assert.equal(result.status, 1);` in the test "a missing path or an unrecognized file fails the report" |
| Rules 1, 2, 4, 7 and 8 | A normal record gets another figure. | `readUsage()` and the test of the model name stay. | [Case](#cases) 1 with `assert.deepEqual(session.tokens, { input: 10, cacheRead: 4500, cacheWrite: 300, output: 65 });`, cases 3a to 3c, 5c, 8b, 10a, 11a and 11e, and the comparisons below |

### Order of work

1. Add the cases to `calm.test.mjs` with its helpers, so that each variant in a
   row can fail by itself. `codexRecord()` needs a way to add a compaction. Say in
   a comment that, of the records that fail at `04d2352`, the checked versions
   write only T9. Run the tests against `calm-usage.mjs` at `04d2352`. Every
   variant whose two result columns differ must fail there, and the others must
   pass.
2. Change `calm-usage.mjs`:
   - In the loop of `summarizeClaude()`, only merge entries into requests. The map
     keeps them in the order they begin. At a compaction, note how many there are.
   - After the loop, take the context of each request once. The peak is the
     largest, or null without a request or with an unknown context. The last
     context is that of the last request, or null when no request began after the
     noted number.
   - In `summarizeCodex()`, take the counts that each event with `info` holds
     through the five readings of rule 9. This needs four things: the figures from
     before the totals were last set back, the figures since then, the last totals
     with the last known value of each count, and whether an earlier event was a
     request or had counts above 0. At the end, `addTokens()` adds the two sets of
     figures.
   - Bring the comments in line, and copy no record entries.
3. Run the checks. Then set both sections to DONE, remove the failure that stands
   and update the [current position](#current-position).

### Checks per request

- The first four commands and the copy of the shipped files under
  [Checks](#checks), with the results named there.
- The new tests with `calm-usage.mjs` from `04d2352`, as step 1 says.
- 20,000 random records of each kind with each of two seeds. Code of its own works
  out every figure from the rules, and all must agree. Entries of one message
  must differ in their figures and repeat after newer messages and compactions.
  Codex events must lack counts, set the totals back and let them fall otherwise.
  Without that, the check cannot find these faults. A normal record has equal
  figures in all entries of a message, and complete Codex totals that never fall.
  Such records must give the same as at `04d2352`.
- Records that the installed tools write: Claude Code 2.1.267, the 2.1.358 of the
  VS Code extension, and Codex 0.177.1. A local stub server answers them with
  fixed usage. They use a dummy key and disposable home and project folders, so
  no paid request and no personal record is needed. Each tool runs a session with
  a tool call and a compaction: `/compact` in Claude Code, and a low
  `model_auto_compact_token_limit` in Codex. The one of Claude Code also has a
  subagent. The output, with and without `--json`, equals that of `04d2352`.
- One more Codex session of this kind gets the error `context_length_exceeded` for
  its second request and is then resumed. Its tokens equal the sum of its
  `token_usage_record` entries, which `04d2352` does not give. The other Codex
  sessions pass the same comparison.
- Each of these deliberate breaks fails a test: contexts read per entry; a context
  fixed when the next request begins; the last context taken from the last entry;
  the compaction ignored; each of the first four readings of rule 9 left out.

### When to stop and what to report

"If the changes are made but a check cannot run yet, change this task's State
line to IMPLEMENTED and name what the check waits for. If a check cannot pass
within these paths, do this without asking, before you report: change this
task's State line to BLOCKED, and write under it what is missing and what would
let the task continue. Then tell the user the cause."

"Add any other path you changed to May write. End with one message to the user,
in their language: what changed and the result of each check. Stage or commit
only if they asked for it."

## Open questions

These faults of the usage report have other causes, so the sections above leave
them alone and do not wait for them. The user decides for each whether it
becomes its own correction. Each answer is a planned section here, or a removed
entry.

- **Responses without their final usage.** Claude Code 2.1.267 writes all entries
  of a subagent with the usage its response began with. Versions 2.1.267 and
  2.1.358 both do so for a response the user interrupts. The output is then 1 in
  stub runs, where complete responses had 40, and the report shows it as
  measured. Such entries have `stop_reason: null`.
- **Codex responses without usage.** When a response has no usage but an earlier
  one had, Codex 0.177.1 repeats its previous event. No later total includes that
  response. The report shows the totals without a sign that a part is missing.
  Only the response's own entries show that it took place.
- **Codex requests over the context window.** Codex writes no input for a request
  that exceeded the window, and rule 9 takes its event for no request. The peak
  context is then the largest of the other requests. A stub session shows 100
  tokens of 258,400, without a sign that one request went over 258,400.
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
  to all tokens twice. A session made with `codex exec fork` goes on from the
  totals of its parent (0.177.1), so its own figures include the parent's usage.
  In both tools a group with both sessions adds their shared part twice.
- **Damaged lines.** `parseJsonLines()` in `calm-core.mjs` skips a line it cannot
  read, such as one cut off by a crash. A request held only by that line is
  missing from the totals without a sign.
- **Codex cache writes.** The report subtracts only cached tokens from Codex's
  input count. That count also includes cache writes, as the
  [OpenAI guide](https://developers.openai.com/api/docs/guides/prompt-caching)
  shows. Tokens written to the cache then appear in both input and cache write.
  Older Codex versions wrote no such count. By its source, a newer version that
  resumes their session goes on with 0, which the report shows as measured. That
  was not observed.
- **Unreadable group members.** For a group with a missing or unrecognized file,
  the report exits with 1 and names the file. It still prints the total of the
  other sessions as the group's total.
