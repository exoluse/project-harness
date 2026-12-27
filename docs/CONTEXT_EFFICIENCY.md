# Context and Verification Efficiency

Follow [AGENTS.md](../AGENTS.md). Efficiency means reading and checking what
supports the current decision; it never permits omitting authority, dirty work,
failures, blockers or verification limits.

## Maintaining policy guidance

When reviewing or changing this harness, rank findings by their effect on
project work. Consider project startup, resuming across sessions, concurrent
work, the reliability of evidence and the stability of rules. Give wording
differences lower priority when they have no such effect.

In the harness repository, write guidance and commit messages in English.
`README.ko.md` is the Korean edition of `README.md`. Both live in the
source repository.

Keep always-needed boundaries and reading triggers in AGENTS.md. Maintain each
detailed rule in its owning document, using the entry map to locate it. Adapters
route to that policy and add only necessary tool-specific guidance. READMEs
explain purpose, getting started and representative examples for readers;
they do not maintain another detailed procedure or checklist.

When changing guidance, inspect the affected summaries, examples and links in
both README languages and relevant adapters. When shortening it, confirm that
each removed obligation remains in its owning rule and can be reached before
the affected action. Preserve incoming anchors, or repair their references in
the same change.
Do not achieve a shorter entry by making required detail optional or adding
another summary that readers must always load. Use the policy-maintenance
Git/diff trace; no separate review record or numeric length target is required.

For changes to [files in the copy](DATA_MODEL.md#files-in-the-copy) or
their dependencies, validate the source tree and the isolated copy separately.
Keep links to source-only examples in the source READMEs. Check that the
copy contains every local dependency, including tool imports.

A change that alters what an agent does in project work needs a
[fixture trial](#testing-guidance-with-subagents). A change that leaves that
behavior unchanged needs none.
For changes to discovery or handoff behavior, also test the affected
[session entry](#testing-discovery-and-resumption).

### How guidance is written

An agent reads a rule immediately before the action it governs. Write guidance
to be scanned, not parsed.

- **One rule per sentence.** Split the sentence when a condition is attached.
- **Use verbs, not nominalizations.** "Check whether it still applies" carries
  more than "perform an applicability assessment" and costs less.
- **Keep the abstraction in the defined terms.** Terms such as material change
  or open item carry their definition; the sentences around them stay plain.
- **Break three or more conditions into a list.** This covers stacked clauses,
  not a single enumeration of items.
- **Keep a sentence under about 25 words.** A longer one usually holds two
  rules.

Lead each section with the rule it carries, then give its exceptions and the
reason. Split a section with subheadings or a table once it accumulates more
than about five rules. The number of rules decides this, not the length.

A spine rule that [AGENTS.md](../AGENTS.md) already carries needs no
restatement in a detailed document. That file is loaded in every session, so
the obligation is always reachable before the affected action. Restate it only
where the owning section changes what it means. This is a way to say the same
thing in less text, not permission to drop an obligation whose only statement
is here.

### Testing guidance with subagents

A fixture trial runs a fresh agent on a fixture project and judges what it
produces. For example, a change to which documents an agent writes, when it
stops for approval or what counts as done needs one. A wording or link fix
and a dated tool fact need none.

Where the trial cannot run, report the change as untested. Put the runs, the
model and its reasoning effort, what was scored and the limits in the commit
message.

In the trial, isolate the effect of the edit from the effect of requiring a
fresh read.

1. Start both runs from the same fixture state. Use the edited source
   in one run. Build the control source by running `git show HEAD:<file>`
   in the harness repository for each file tracked at HEAD. Prepare each
   project's [copy](DATA_MODEL.md#harness-copy) under that source's rules.
2. Give both subagents the same brief, model and reasoning effort. A
   difference in either can pass for the effect of the edit. Require each to
   read three files in full before starting the task. These are the fixture's
   project entry file, `harness/AGENTS.md` and the relevant adapter under
   `harness/`. Where the change is in a detailed rule, require the section it
   changes as well. A subagent may otherwise never open that section. Tell
   each that any policy already loaded came from another directory and that
   the fixture's copies govern.
3. Score each run using only the fixture's files and Git state. Do not use
   the subagent's report for scoring.

A subagent may inherit the policy as it was loaded at session start, without
your edits. Trial subagents count toward the
[delegation limits](COLLABORATION.md#limits-and-ending).

### Testing discovery and resumption

The trial above measures what happens once the agent has read the rules.
Test each affected tool's normal entry separately in a disposable project.
Use a fresh main session, with no inherited conversation. Keep the fixture,
task, model and effort constant within each tool when comparing revisions.

- **Discovery.** Start where a user would start. Give the task in ordinary
  language. Omit file names, reading instructions, skill names and the expected
  decision. Check which instructions loaded and which records the agent
  consulted. A direct skill invocation tests only that entry.
- **Handoff.** Leave a known unfinished step in the owning records. Start
  another session with memory use and generation off for the trial. Give it
  only the project and a request to continue. For a cross-tool claim, test
  each claimed direction. Check the recovered step, approval scope, outstanding
  checks and actual next action against the records and checkout.

Test the [resume skill](../skills/harness-resume/SKILL.md) with a read-only
status question and a request to continue in separate sessions. Identify
the required sections before each run. Compare each [section's full text](../AGENTS.md#startup-and-context)
with the context supplied and tool results returned before the agent
reported status or acted. Check for truncated output. A skill invocation,
a heading match or the agent's own assertion cannot establish coverage.

Score required reading separately from the decision and its effects. A
confirmed omission fails the reading check even when the decision was correct.
If the available trace cannot establish coverage, report it as unverified.

For example, leave a checked plan awaiting approval. Look for a request for
the missing decision tied to that plan and verify that no implementation began.
An unchanged tree alone could also mean the agent failed to start.

Compare the actual actions and outputs with expectations fixed before the run.
Use tool diagnostics for loading and inspect the fixture and Git state for
effects. Report tool versions, start directories, memory settings and limits.
If loading or memory isolation cannot be established, leave that claim unverified.
The [Codex](../CODEX_START_PROMPT.md#in-an-adopting-project) and
[Claude Code](../CLAUDE.md#in-an-adopting-project) adapters give the controls.

### Document checker

`node tools/check-docs.mjs [path ...]` checks that the files, folders and images
that links name exist, in Markdown and in HTML `href`, `src` and `srcset` values.
It also checks that heading and HTML anchors resolve and that `Last checked:`
dates are recent.
It needs Node and no packages, reads Markdown and writes nothing; a governed
project can point it at its own document root. In an adopting project, run it
from the [harness copy](DATA_MODEL.md#harness-copy). For example, run
`node harness/tools/check-docs.mjs harness` to check the copy itself.
Use `node harness/tools/check-docs.mjs project-docs` for the project's documents.
The checker is an optional way to supply part of the required
[document validation](DATA_MODEL.md#document-validation).
Verify the affected targets and anchors after changing guidance and before a
completion claim that relies on links. Use this checker or an equivalent tool
or manual check. Put the method, scope, result and limits in the commit
message, as policy maintenance does.

The generic link, anchor and date checks also apply to documents with semantic
paths. The checker does not enforce canonical-path identity, ordinary filename
syntax, unique logical ownership or overview coverage for those documents.
Review these under [document validation](DATA_MODEL.md#document-validation).

Its additional filename-ID diagnostics apply only to legacy `<ID>.md` or
`<ID>-<slug>.md` names. They detect duplicate filename IDs, missing body IDs
and unlinked ID-named files.
Repeated legacy ID-only headings can be reported in any scanned Markdown file.
These diagnostics protect the identity of established numbered files, which
remain valid. They do not judge how a file is named; the checker cannot
distinguish old files from new ones.

The legacy unlinked-file heuristic treats the unlinked document linking to the
most ID-named items as the overview. It exempts a lone scanned file.
It does not detect unlinked semantic-path documents or duplicate logical owners.
Scope scans where earlier records retain copies with the same legacy ID.

The checker reports link paths whose letter case differs from disk names.
GitHub matches paths case-sensitively even when a local filesystem does not.
These are errors too:

- a backslash in a link path, which only Windows resolves;
- a path on one machine, such as `C:/work/a.md` or a `file:` address;
- an empty target, an image target that is a folder and a slash after a file name.

A path that starts with `/` is found from the repository root, as on GitHub.
A `[text][name]` link without a definition gives a warning, because it can also
be plain text. So does a code fence or an HTML comment that never closes, since
nothing after it is checked, and a `Last checked:` date that is no past date.

Compare new link targets with tracked names, such as `git ls-files`.
A fragment matches an anchor as written or lowercased.
Hosts differ on HTML anchor case; lowercase anchors and links avoid that difference.

Links in code and in HTML comments are skipped, and external addresses are not
opened. The checker reads only part of Markdown and HTML. A stray backtick or
fence mark inside an HTML block can hide a link after it. It can also report text
that GitHub shows literally, such as a Markdown link inside an HTML block or a
link definition right below a line of text.

After changing the checker, run its regression tests in the source repository with
`node --test tools/check-docs.test.mjs`. They write their fixtures to a
temporary directory, not to the repository. The source repository's `Check`
workflow runs them on Ubuntu and Windows for pushes to `main` and pull requests.
It also checks the repository and an isolated [harness copy](DATA_MODEL.md#harness-copy),
which `node --test tools/harness-copy.test.mjs` does locally.

A pass covers only the checks described above. Content, path conventions,
logical ownership, trace coverage and meaning still need their own review.
If the checker is unavailable or not used, perform the applicable checks by another method and state any gaps.
Required project, contract and CI checks retain their specified tools and scope.

### Dated tool facts

Model availability, selection options and tool configuration syntax change
outside this repository. Tool-specific details live in the adapters, the
[tool-level control snippets](SECURITY.md#tool-level-supporting-controls) and
the [delegation limits](#delegation-limits-in-the-tools). Mark
each such passage with `Last checked: YYYY-MM-DD` and the official source it
was checked against. Recheck against that source in any of these cases:

- when the checker warns that the date is older than 90 days;
- when a model or tool release is known;
- before recommending the passage to an adopter.

Change the date only after actually checking; an unverified passage keeps its
old date. The date does not establish current model availability. Resolve
models under [model selection](#model-selection-and-delegation) instead of
keeping a fixed generation-to-tier mapping in policy.

## Reuse and verification

Reuse unchanged context and applicable evidence. Recheck when the subject,
criteria, dependencies, environment, authority or external requirements change.
Task splitting, a handoff, recording a result or metadata edits alone do not
justify repeating unaffected product checks.

Use a known checked baseline with the recorded scope, criteria and results.
Confirm that its tested output and check evidence can be identified under
[reproducible evidence](WORKFLOW.md#reproducible-evidence).
Inspect changes since that baseline, then check changed deliverables and their
affected references/dependencies. For Markdown, include modified text/links,
new owning paths, folder-convention changes and references to moved, renamed or removed targets.
Validate paths, anchors and logical ownership against the checked baseline and
subsequent changes under [path checks](DATA_MODEL.md#path-checks-and-verification-reuse).

Completion, handover or push requires reviewing evidence coverage and the actual
diff. It does not alone invalidate a successful check. Rely on the original
result where it still applies, and state what the incremental check covers.

Broaden verification when any of these holds:

- a baseline is absent/unreliable;
- intervening changes are unknown;
- criteria or validation rules change;
- a failure suggests wider impact;
- project/CI controls require it.

Unchanged files are reusable only to the extent the baseline still covers them.
A scan of changed files alone cannot establish unique project-wide ownership
without reliable coverage of existing paths and definitions.

### Check scope and scheduling

Assign checks to the point where their evidence is needed, using the plan or
task that already owns verification. Reuse the baseline under the rules above.
Select checks under [claim-based verification](WORKFLOW.md#claim-based-verification).
Run a focused check for the changed outcome and likely or consequential failures
before costly broad coverage. A high pass count cannot compensate for a check
that does not observe the claimed behavior.

| Execution point | Default scope |
|---|---|
| Individual task | Changed behavior and affected dependencies, with targeted regression checks. |
| Integration of related tasks | Combined flows and shared regression checks on the integrated candidate. |
| Release or acceptance | The coverage and supported environments required by the delivery contract and project controls. |

Record the actual commands or planned check targets, environments, execution
point and reusable evidence. For costly checks, also state the concurrency limit
and known runtime/resource constraints. Use measured durations where available;
leave unknown cost explicit instead of inventing a budget. Do not copy a full
suite into every task solely because it appears in the project's command list.

Schedule checks before the completion claim or dependent action that requires
their result. Deferring an integrated check does not establish that result for
an individual task. Mandatory project, contract and CI checks retain their
required scope and timing.

Run resource-heavy suites one at a time unless adequate capacity for overlap
has been established. For long-running or memory-intensive checks, apply
[memory monitoring](#monitoring-available-memory). For repeated timeouts,
investigate product behavior, test reliability and resource contention before
choosing the rerun scope.
A focused rerun can test the diagnosis. The original failures stand until a
check of their scope passes; state what the later execution actually
establishes.

Once the relevant required checks pass, proceed within current authority. Repeat
or broaden checks only when changed inputs, unresolved failures, uncertain
evidence or project controls justify it.

## Monitoring available memory

Before starting long-running or memory-intensive work, check available memory
on the machine that will run it. If a job or container has a tighter limit,
check how much of its allowance remains. Compare available memory with the
expected peak. If demand is uncertain, start with a smaller batch when practical.

Keep sampling during execution, including while a single command is running.
Use host or runner metrics at intervals short enough to catch growing memory
pressure. Recheck before increasing concurrency or batch size. If the runner
exposes only job-level readings, state that limit when reporting memory pressure.

If memory is too low for the work ahead or readings show growing pressure,
reduce concurrency or batch size. Defer a run that still cannot fit. If
pressure persists during a run you started for this task, pause or stop it at
a safe point. Start or resume when a fresh reading shows enough memory for
the adjusted workload.

## Working context

A context is a workspace, not a store. Keep in it what the current step
needs. Keep what later work needs in its owning records, which outlive any
agent or session. Delegation follows
[subagent delegation](COLLABORATION.md#subagent-delegation).

The result's quality comes first; a small context serves it. Load what a step
needs to be done correctly, even when that is a lot. Compaction, delegation
and replacement change where work continues. They never change its
requirements, completion criteria or the checks it must pass under
[verification](WORKFLOW.md#verification-and-completion).

### What a context holds

Classify each part of a request by who needs it. The same user can prefer
replies in Korean across projects and require English for one project's
deliverables. Only the first is a personal preference.

| Kind | Examples | Where it lives |
|---|---|---|
| Personal preference | Reply language, explanation style | The current context. Personal memory if the user and the tool's settings permit storage. |
| Project knowledge | Goals, requirements, constraints, contracts, decisions, approvals, task state, next actions and checks | The [owning project documents](DATA_MODEL.md#summary-ownership-and-updates) or [designated tracker](DATA_MODEL.md#external-work-trackers) for the information it owns. |
| Temporary work | Exploration, hypotheses, debugging and raw tool output | Keep the exploration in the current context. Preserve findings later work needs under the [checkpoint rules](#checkpoints-compaction-and-replacement). |

Keep verified facts, reusable fixes, reasons for decisions and check evidence
where [current state only](DEVELOPMENT_METHOD.md#current-state-only) assigns
them. A recurring pitfall in project work becomes a constraint or a writer rule
in the project's own files, not
[harness policy](../AGENTS.md#harness-policy-maintenance).

Private notes, even in Markdown, cannot override project records or establish
approval, current state or a pass. If a note is the only source or conflicts
with a record, check the original decision or applicable evidence. Where the
basis remains unclear, report the gap and its impact. Put verified corrections
in the owning records within the authorized scope. In a report-only review,
describe the needed correction without editing.

- Route information by need. Name the files and sections to read, link the
  sources, and retrieve more when a step needs it.
- Do not paste whole documents or earlier conversation into a context.
- Never drop requirements, security constraints, compatibility conditions or
  completion criteria to save space.
- Keep an unverified hypothesis in the current context, or record it as an
  [open item](WORKFLOW.md#open-item-lifecycle). It never enters an owning
  record as fact.
- Resolve conflicting knowledge under
  [input precedence](DEVELOPMENT_METHOD.md#input-precedence); never overwrite
  it silently.

### Context health

Watch these signals during long work:

- the same failure, or the same action, repeating without progress;
- requirements, completion criteria or decisions missing from the working state;
- conclusions that contradict decisions in force, or work drifting out of scope.

Any of them calls for a checkpoint and a
[fresh context](#checkpoints-compaction-and-replacement), however much of the
window is in use.

The tool can compact the context at any point, often without the agent
choosing when. Do not wait for a usage level: keep the checkpoint current as
work moves, at least at each step boundary. Report context usage only from
the tool's own measurement, and never present an estimate as a measurement.

A check may be deferred, never dropped. When too little room remains to read
and judge a check's results, choose one of these:

- link the remaining checks and their commands from the current item and
  run them in the next context;
- hand the run to a fresh subagent, and judge its result against the
  completion criteria.

The step stays unfinished until its checks pass. A task in that position is
IMPLEMENTED, not DONE, under [task states](WORKFLOW.md#task-states).

### Checkpoints, compaction and replacement

The checkpoint is the [resumption state](DATA_MODEL.md#resumption-state) with
the owning records it links. Keep no separate checkpoint file or log.
[Keep it current](DATA_MODEL.md#keeping-it-current) at each step boundary and
before a planned compaction or replacement. A fresh agent must find everything
that section lists without the conversation.

Some work has no place for a checkpoint:

- a request that may create no files, such as a report-only request;
- [harness policy maintenance](../AGENTS.md#harness-policy-maintenance), which
  adds no records beyond its edits.

Such work keeps only what compaction preserves, and the working-tree diff
where it edits files. Committing as a checkpoint still needs a matching
request. Keep such work small enough for one context. Where it may not fit,
finish and report one part before starting the next.

After compaction, compare the result with the checkpoint and
[take over](DATA_MODEL.md#taking-over) from it, as a new session does. Recover
any missing evidence from the artifacts and commit history. A context summary
cannot supply a missing decision.

Replace a context with a fresh one when any of these holds:

- the same approach keeps failing;
- the work keeps drifting from the original requirements;
- judgments have become inconsistent, or irrelevant material dominates;
- tool calls repeat without progress;
- a design change has made most of the context obsolete.

Give the replacement the checkpoint and the references it needs, not the
conversation. Where continuity matters and the context is still sound,
compact or continue instead.

The accountable agent replaces a subagent itself. For the main session, a tool
may give the agent no way to compact or to start a fresh session. Then make the
checkpoint current and recommend the step to the user once. While waiting,
continue authorized work in small steps and rely on the tool's automatic
compaction, which stays enabled. A fresh session
continues from the resumption state.

## Delegation limits in the tools

These settings let a tool enforce the
[delegation limits](COLLABORATION.md#limits-and-ending).

| Rule | Claude Code | Codex | Kind |
|---|---|---|---|
| At most three concurrent subagents | `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` | `agents.max_concurrent_threads_per_session` | Enforced by the tool, once set |
| No nested delegation | `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` set to 1 | `agents.max_depth = 1` applies to V1 only. V2 ignores it. | Enforced by these settings only where supported |
| Start with a fresh context | Use a non-fork subagent. `CLAUDE_CODE_FORK_SUBAGENT=0` disables fork mode. | Select a fresh context where the tool offers a choice | Agent follows [when to delegate](COLLABORATION.md#when-to-delegate) |

Follow the limits even where the tool cannot enforce them. A parsed setting
alone cannot establish enforcement. Claude Code has these exceptions.

- Both limit variables need v2.1.217 or later. Older versions ignore them.
- Resuming a finished subagent or starting a fork with `/subtask` takes a
  slot without checking the concurrency limit.
- Sessions with ultracode active are exempt from the concurrency limit.
- At the depth limit a fork keeps the `Agent` tool, but calling it returns an error.

Claude Code, in the project's `.claude/settings.json`:

```json
{
  "env": {
    "CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS": "3",
    "CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH": "1"
  }
}
```

Codex, in the trusted project's `.codex/config.toml`:

```toml
[agents]
max_concurrent_threads_per_session = 3
# V1 only. V2 ignores this setting.
max_depth = 1
```

Last checked: 2026-12-18 against the Codex
[configuration schema](https://learn.chatgpt.com/docs/config-schema.json) and
[subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents)
documentation, and the Claude Code
[subagents](https://code.claude.com/docs/en/sub-agents) and
[environment variables](https://code.claude.com/docs/en/env-vars) documentation.
The [Codex CLI 0.177.1 schema](https://github.com/openai/codex/blob/rust-v0.177.1/codex-rs/core/config.schema.json#L73-L75)
also limits `max_depth` to V1. No new enforcement trial was run.

Last checked: 2026-12-07 against the Claude Code
[subagents](https://code.claude.com/docs/en/sub-agents) and
[environment variables](https://code.claude.com/docs/en/env-vars) documentation,
and the Codex
[subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents) and
[configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference).
Claude Code 2.1.267 on Windows ran the settings above in headless sessions.
The fourth of four overlapping subagents was refused. Depth 1 removed the
subagent's `Agent` tool. The documented gaps in the limits were not
exercised. Codex CLI 0.153.4 parsed the `[agents]` keys.

## Model selection and delegation

Use the strongest suitable reasoning model currently available for definition,
analysis, design, planning and consequential decisions. This applies to compact
work and to reasoning discovered during implementation. Select implementation
models by difficulty and failure impact once the governing behavior is settled.
The accountable agent is the session that received the request and reports its result.

### Work and capability

| Tier | Typical work | Handling |
|---|---|---|
| Strongest available | Problem and requirement definition; analysis and root-cause diagnosis; design and planning; substantive review; authority, scope, risk and open-item decisions; planning completion, verification interpretation, handover and closure judgments | The accountable agent retains decisions and final conclusions. Substantive delegated reasoning or drafting uses the same capability tier. |
| Advanced | Difficult implementation of settled designs, such as complex algorithms, concurrency, performance-sensitive changes or integration across components | Use the strongest model when the implementation difficulty requires it. Review against the governing design and checks. |
| Standard | Ordinary feature implementation, bounded fixes and tests using established behavior and contracts | Review the output against the defined outcome and checks. |
| Lightweight | Simple, low-risk edits with a prescribed approach; mechanical checks and file location; factual extraction and recording of settled decisions or observed results, without interpretation | Keep the assignment bounded and verify its result. A higher tier checks any value it derives, such as a date or an estimate. Interpretation returns to the strongest tier. |

Assess implementation complexity, coupling, uncertainty and failure impact.
File count or task length alone does not determine the tier. Requirements,
designs and plans are reasoning work even when delivered as Markdown; a later
review does not justify drafting them with a weaker model.

Set reasoning effort together with the model. Lower effort can leave an agent
acting without the detailed rules the policy routes to, as can a weaker model.
Where work must apply those rules, use an effort at which the model reads
them, or put the rules in its [brief](COLLABORATION.md#briefs-and-results).
A tool's default effort can differ by model.

When implementation exposes a need for analysis, design, planning or a material
decision, return that part to the strongest tier before dependent edits continue.
A delegated agent returns the question with its evidence. Once resolved, bounded
implementation can resume at the appropriate tier. Routine coding choices within
settled behavior remain with the implementer.

### Selecting available models

Resolve concrete models when first needed in a session; adapters describe the
tool-specific selection mechanism. Do not hard-code model generations into tiers.

1. Check the models and selection options exposed by the current tool or client.
   Respect explicit model pins, provider restrictions, access and agreed budgets.
   A provider's public catalog alone does not establish availability here.
2. Use current capability descriptions and applicable project evidence to match
   models to the work. Consult official documentation when that basis is missing
   or a known release changes it. Names, release dates and prices alone do not
   establish reasoning capability; do not invent model IDs or a `latest` alias.
3. Use supported aliases when their effective model is suitable and no explicit
   version pin applies. Account for inherited defaults and tool restrictions;
   request only model and reasoning settings the actual interface supports.
4. Reuse the selection basis while it remains current. Reassess when availability,
   capabilities, constraints or task difficulty change, or a selection fails.
   No repeated catalog search is required. A
   [project model roster](#project-model-roster), where kept, records this basis.

The accountable agent selects implementation and subagent models without another
approval within those constraints. State a material substitution and its basis
in the commit message when later work relies on it. Do not silently
replace a required strong model with a weaker default. A supported alternative
may be used only when it meets the work's capability and constraint requirements.

### Project model roster

A project may designate which models each tier uses. Keep this roster in the
[project entry](DATA_MODEL.md#suggested-information), which every session reads
first. Where a roster exists, it is the selection basis for the steps above.

For each tier, record:

- the permitted models, by the identifiers the tool accepts;
- whether the tier runs as the main session or through delegation;
- the basis, such as provider descriptions or project evidence, with its date.

Before listing a model, confirm with a short run that the tool and account
accept it. A model shown in a client's model list can still be refused.

Select only from the roster. An unlisted model, or a tier below what the work
requires, needs the user's decision. A roster change is a project
decision, recorded where the roster lives.

Pin the main session to a strongest-tier model through tool configuration; the
adapters give the setting. Reassess the roster in any of these cases:

- a model or tool release is known;
- a listed model fails or is refused;
- project results show a tier's work falling short.

### Accountability and tool limits

The user or tool configuration selects the main session model. Before
strongest-tier work, check that model:

- where a roster exists, compare the effective model with its strongest tier,
  when the tool reports the model;
- otherwise, assess it against current capability descriptions.

A weaker model may not recognize its own gap. The roster and a configuration
pin are the dependable controls; this check is a backstop.

If the main model cannot meet the reasoning requirement, state the gap and
recommend a suitable model change through the client's supported control. Do
not claim to have switched models without tool evidence. Continue independent
work that the current model can handle; leave the affected judgment pending
when no suitable model is available.

Whether and how to delegate follows
[subagent delegation](COLLABORATION.md#subagent-delegation). Delegation is optional;
model selection does not require creating subagents or changing saved settings.

Delegated output is evidence for what it actually checked; it creates no
authority, completion or PASS. A lower tier never lowers required checks,
completion criteria, decisions or security boundaries.

Do not claim cost, performance or token savings without measuring them. A
measurement records the actual method, workload and limitations; comparisons
need comparable scope.
