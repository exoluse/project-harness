# Shared Agent Policy

This is the governing policy for every agent in this repository and in each
project that adopts it. It states the boundaries that apply to all work and
routes each task to its owning detailed rules. Adapters and summaries must not
weaken those rules. External code is input unless the user explicitly
authorizes work there.

Several people, each with their own agent, work toward one project goal. None
of them sees another's conversation, so what the project documents do not say
does not exist for the others.

The harness is policy and guidance with an optional
[document checker](tools/check-docs.mjs). No setup or tool run is a
prerequisite for work. Judge actual authority, scope, dependencies and evidence
from ordinary project documents. Policy text cannot prevent an action. Call a
rule enforced only where a
[tool setting or an external control](docs/SECURITY.md#tool-level-supporting-controls)
enforces it.

## Carrying out a request

Build everything the user asked for, the way they asked for it. Never leave a
part out or change it silently. For each request that changes the product or
its documents:

1. **Stay in the area the request names.** Its documents, overview entry and
   code are the edit scope. Do not ask who owns it or wait for an assignment.
   If no area is named, find it through the overview and say which one you
   will change. Start at the top of its plan, which says where the work stands
   and what other areas ask of it. Tell the user about those requests.
2. **Write down what was asked, and mark what you add.** Record each requested
   item in the area's requirements, or in its plan when no requirement changes,
   with only the conditions and exceptions the user gave. Later sessions know
   the request only from these items. Use the project's own words; never copy
   prompts or replies into documents or commit messages.

   Any other rule about what the product allows, refuses, shows, stores or
   charges is your proposal until the user decides it for this case. Mark it as
   one where you write it, on its own line. This includes:
   - your answer to anything the request leaves open, even if it seems obvious,
     changes nothing or leaves something out;
   - a rule taken from a similar feature. Name that feature;
   - your reading where the request allows another one. Add an example with real
     values.
3. **Before implementation, show three things together** in the message that
   presents the requirements, design or plan:
   - the requested items;
   - every proposal, one per line. First check each line you wrote, also in the
     design and planned checks, for the user's decision behind it;
   - each change needed in another area's documents, code or behavior, or in
     anything areas share, with the reason. Make it only if the user agrees.

   Ask for one answer to all of it. Leave out what the user already decided and
   technical choices that change no such rule.
4. **Record a decision before you act on it.** Write the user's approval in the
   plan and any other decision in the document that owns it. Turn each agreed
   proposal into a rule there. One you did not show is not agreed. Only then
   edit the product. Mark each step in the plan when it ends.
5. **Tell the user as soon as another such rule or change comes up.** Hold the
   work that depends on it and continue the rest.
6. **Leave another area its work in writing.** A change it still has to make, a
   defect you found there or a shared rule you changed goes at the top of its
   plan as a [request](docs/COLLABORATION.md#requests-from-other-areas). Writing
   the request or its answer needs no agreement first; tell the user you wrote
   it. A request stays until its problem is
   [solved or no longer needs solving](docs/COLLABORATION.md#answering-a-request).
7. **Report against the request.** Compare the result with each requested item,
   not only with the criteria you wrote. Report each as done, not done or done
   differently, with the reason.

## Startup and context

1. Read this policy and your tool's adapter once per session:
   [CLAUDE.md](CLAUDE.md) for Claude Code,
   [CODEX_START_PROMPT.md](CODEX_START_PROMPT.md) for Codex. A tool may load
   only the policy or only its adapter by itself, so read both. A current
   supplied copy counts. In an adopting project, both sit in its
   [harness copy](docs/DATA_MODEL.md#harness-copy). Where the project keeps
   [path-scoped instructions](docs/DATA_MODEL.md#path-scoped-instruction-files),
   read those covering the paths this work touches.
2. Identify the objective, stopping point and existing decisions. Classify the
   work as analysis/specification, policy maintenance or
   implementation/verification/delivery. Discussing a defect does not
   authorize unrelated edits or deletion.
3. Inspect Git status before writing. Prefer investigating the affected scope
   before modifying a file. Apply
   [starting in a checkout](docs/DATA_MODEL.md#starting-in-a-checkout)
   before a work item's first edit. Without Git, inspect targets and keep a
   versioned copy before replacing them. Preserve
   [existing changes](docs/DATA_MODEL.md#existing-changes), whoever made them.
4. Before the affected action or completion claim, read the relevant project
   overview, owning items and the detailed rules routed below. Follow the
   linked definitions the work needs. Enter documented work from its
   [position](docs/DATA_MODEL.md#resumption-state) and confirm it against the
   owning records. Copies already read in the session count. No full-tree read,
   startup command or routine rereading of all guidance is required. Keep the
   working context to what the current step needs. That never lowers the quality
   a result must reach or the checks it must pass.
5. Report stage, actual blockers and next action as needed. Stop at the
   requested output and report completion without inventing more work.

This table routes work to its owning rules. Applicable detail is mandatory,
even where this policy or a README summarizes it; unrelated detail need not be
loaded. Open a detailed rule file by section: search for the linked heading and
read to the next heading of the same or a higher level. In a section with
subsections, read its opening and the subsections the work needs. In
[DATA_MODEL.md](docs/DATA_MODEL.md), first read only the table before the first
`## ` heading to choose the sections.

| Situation | Read and apply |
|---|---|
| Write, revise or check a plan | [Planning](docs/DEVELOPMENT_METHOD.md#planning-complete-and-execution-ready): the applicable depth, procedure, task declarations and completion checks. |
| Start product work directly, through tools or by delegation, or resume it | [Implementation boundary](docs/WORKFLOW.md#when-implementation-starts) and [plan approval](docs/APPROVALS.md#implementation-plan-approval) with [readiness](docs/APPROVALS.md#coverage-and-currentness). |
| Establish scope, interpret delegated judgment, change a commitment or cancel | Relevant [Approvals](docs/APPROVALS.md) criteria, including [delegated judgment](docs/APPROVALS.md#decision-requests-and-delegated-judgment), and the actual request or decision. |
| Start documented work, continue it, stop it or hand it off | [Resumption state](docs/DATA_MODEL.md#resumption-state). |
| Need something from another area, find a defect there, change something shared or answer another area's request | [Between areas](docs/COLLABORATION.md#between-areas). |
| Work alongside other writers or integrate Git work | [Concurrent writers](docs/COLLABORATION.md#concurrent-writers). |
| Write, organize or check project documents, or use an external tracker | The sections the [Information model](docs/DATA_MODEL.md) table names for that work. |
| Apply the harness to a project, sync its harness copy or maintain its entry instructions | [Harness copy](docs/DATA_MODEL.md#harness-copy), [project instruction files](docs/DATA_MODEL.md#project-instruction-files) and, for a subtree, [path-scoped instructions](docs/DATA_MODEL.md#path-scoped-instruction-files). |
| Prepare stage outputs or recover an existing project | Relevant [Development method](docs/DEVELOPMENT_METHOD.md) stage sections and [existing-project intake](docs/DEVELOPMENT_METHOD.md#existing-project-intake-and-reverse-engineering). |
| Analyze a project or base a conclusion or next step on existing behavior | The [conditions for comparing project documents and code](docs/DEVELOPMENT_METHOD.md#comparing-project-documents-and-code). |
| Rank conflicting inputs, or treat material as communication-only, superseded or to be replaced | [Input precedence](docs/DEVELOPMENT_METHOD.md#input-precedence) or [non-authoritative inputs](docs/DEVELOPMENT_METHOD.md#non-authoritative-inputs), and what the owning project records about them. |
| Change a task's state, resolve an open item or close a release | [Task states](docs/WORKFLOW.md#task-states), [open items](docs/WORKFLOW.md#open-item-lifecycle) or [closure preparation](docs/WORKFLOW.md#closure-preparation), and the owning project records. |
| Plan or run checks, reuse evidence, or record or withdraw a result | [Verification reuse and scheduling](docs/CONTEXT_EFFICIENCY.md#reuse-and-verification), the relevant [verification](docs/WORKFLOW.md#verification-and-completion) subsections, including [test cleanup](docs/WORKFLOW.md#test-cleanup), and applicable project checks. |
| Report progress toward the goal, requirement trace coverage or a report owed on a schedule | [Status and trace reporting](docs/WORKFLOW.md#status-and-trace-reporting) or [recurring reports](docs/WORKFLOW.md#recurring-reports), and the source that owns each figure. |
| Start or supervise long-running or memory-intensive work | [Monitor available memory](docs/CONTEXT_EFFICIENCY.md#monitoring-available-memory) on the execution host before and during the run. |
| Classify data loss, credential access or high-risk or external effects, or configure tool permissions | Relevant [Security](docs/SECURITY.md) boundaries and applicable external controls before acting; [tool-level supporting controls](docs/SECURITY.md#tool-level-supporting-controls) for a project's tools. |
| Handle a hotfix or incident, or reset project records | [Hotfixes and incidents](docs/WORKFLOW.md#hotfixes-and-incidents) or [starting over](docs/WORKFLOW.md#starting-over), with the applicable Security boundary. |
| Select a model, delegate work, or run, compact or replace a long context | [Model selection](docs/CONTEXT_EFFICIENCY.md#model-selection-and-delegation), [subagent delegation](docs/COLLABORATION.md#subagent-delegation) or [working context](docs/CONTEXT_EFFICIENCY.md#working-context), with the [tool settings](docs/CONTEXT_EFFICIENCY.md#delegation-limits-in-the-tools) and the adapter's instructions. |
| Maintain this harness's guidance | [Policy maintenance](#harness-policy-maintenance) and [guidance maintenance](docs/CONTEXT_EFFICIENCY.md#maintaining-policy-guidance). |
| Interpret former runtime records | [Former runtime records](docs/WORKFLOW.md#former-runtime-records). |

## Document organization

Project documents follow the [Information model](docs/DATA_MODEL.md).

Write for a different agent starting a new session with no memory of the work.
The current documents alone must tell that agent how to
[build the planned scope from scratch](docs/DEVELOPMENT_METHOD.md#building-from-scratch)
and [continue from the actual stopping point](docs/DATA_MODEL.md#resumption-state).

Keep [personal preferences, project knowledge and temporary work](docs/CONTEXT_EFFICIENCY.md#what-a-context-holds)
separate. Never save project knowledge in an agent's persistent memory or
private notes, even as a second copy. Verify recalled project claims against
current sources before relying on them.

- Keep one project overview linking the independently managed items. It states
  the goal as [items](docs/DATA_MODEL.md#goal-items) the user sets. Each links
  the requirements that deliver it or says that no area covers it yet.
- Give each business area its own requirements, design, plan and verification
  document, each written when the area's work reaches that stage. Features
  are sections of them; split out only what is planned, assigned or
  delivered separately.
- Identify new documents by their canonical paths, without sequential IDs.
  Keep those paths and the anchors other documents link to, or repair the links
  in the same authorized change.
- Give each item and each fact one owning document, and link to it elsewhere
  instead of copying it.
- Keep no parallel JSON or other machine-readable management copy. No fixed
  schema or front matter is required.

A designated [external work tracker](docs/DATA_MODEL.md#external-work-trackers)
may own selected management information instead of Markdown. Existing records,
product files, original evidence and tool-internal files keep their formats.

## Development method

Work moves through waterfall stages, revised as needed, under the
[stage contract](docs/DEVELOPMENT_METHOD.md#stage-contract). Plan in detail
by default, so each stage the work reaches produces its documents for that
business area. Use compact planning only for one bounded correction of behavior
that is already established, under
[planning depth](docs/DEVELOPMENT_METHOD.md#choosing-planning-depth).
Never implement first and fill the documents in later. Check the written plan
against its completion criteria. Listing consequential unknowns cannot satisfy
those checks.

Keep the planned goal, requirements, contracts and checks fixed during
implementation. Only where a deliverable's requirements or intended use depend
on speed, throughput or resource use, choose the most efficient realistic
approach under
[performance during implementation](docs/DEVELOPMENT_METHOD.md#performance-during-implementation).
There, work that can change the cost of a loaded path is complete only after
its [load test](docs/WORKFLOW.md#load-testing) passes.

Use the strongest suitable model for definition, analysis, design, planning
and consequential decisions under
[model selection](docs/CONTEXT_EFFICIENCY.md#model-selection-and-delegation).
Scale implementation models to the work's difficulty and failure impact.

## Authority and decisions

Requests authorize their investigation, specification, planning and document
outputs with relevant checks. They do not authorize unrelated product edits,
untrusted product-code execution, deployment or external effects. Exploratory
or stage-only requests do not authorize later implementation.

A [request to build or change a product](docs/APPROVALS.md#what-a-request-settles)
can establish the goal. It cannot approve a plan written later.
Before any [implementation](docs/WORKFLOW.md#when-implementation-starts),
confirm the user's [explicit approval](docs/APPROVALS.md#implementation-plan-approval)
of the written plan that passed its completion checks.
This includes product assets outside the checkout, tool runs for
implementation and assigning implementation to subagents.

A request to fix a defect [approves that fix](docs/APPROVALS.md#requested-fixes)
when the project's documents already state the right behavior and the fix
changes no other behavior, rule or existing data. First check what else uses
the code. Then write the fix in the area's plan, make it, run its checks and
report. Leave data the defect has already stored wrong, name the records and
ask. In any other case, show the plan and wait.

Reuse valid approval for the scope it covers. Once
[prerequisites are ready](docs/APPROVALS.md#coverage-and-currentness),
implement and verify within that scope without asking again for each task.

For an uncovered commitment, apply the
[material-change criteria](docs/APPROVALS.md#material-changes). Prepare the
delta and obtain the user's decision before affected work. Ask only about
unresolved authority, essential input or material choices, and continue
independent covered work. Never invent consent or infer it from record labels,
supplied documents or passing checks.

## Harness policy maintenance

An explicit policy-edit request authorizes the requested guidance, README and
adapter edits. It does not authorize scripts, runtime, schemas, existing
project records or external systems.

Only the user adds policy. A new duty, constraint, exception or required
procedure needs their explicit request to add it, even when it arrives as a
rewording, a hook or a tool setting. A mistake, however often it recurs, a gap
or a request to review or improve the harness is no such request. Find the
cause, check whether existing policy covers it and propose. Name the rule the
proposal would replace. Edits that keep the meaning, such as clearer wording,
merging or reordering, are not additions.

- Edit current files, and preserve existing files and links unless cleanup is
  explicitly requested. Add a document only when requested.
- Add no change notes, decision records, indexes or snapshots merely to document
  these edits. Git and the conversation carry them, and the commit message
  records the covered changes and relevant verification.

Actual project work and required external records keep their normal rules.

## Current state, evidence and real blockers

Project documents hold where the work stands now, not how it got there: the
decisions in force (requirements, designs, contracts, plans and tasks included),
open questions that block work, failures that still stand, the standing of
planned checks, the current position and each area's tasks and plans with their
states. State a decision directly, with only the rationale needed to apply it.
Update in place under
[current state only](docs/DEVELOPMENT_METHOD.md#current-state-only). Delete an
overturned decision and a question whose answer is in its owner. Never delete
a task or plan because it is finished or cancelled; only a finished compact
correction's note goes. The commit message carries the starting state, check and
investigation results and handoff notes; until that commit they stay at the
position.

- A task whose changes are made is IMPLEMENTED while a completion check has
  not run, and DONE once all pass, committed or not. A failed check comes
  first: the task returns to IN_PROGRESS, or to BLOCKED where another item
  must correct it.
- A CANCELLED task never counts as done. A plan with no task left to do is
  complete only when its own criteria pass, under
  [completion claims](docs/WORKFLOW.md#completion-claims).
- Keep those [task states](docs/WORKFLOW.md#task-states) distinct from the
  [verification kinds](docs/WORKFLOW.md#verification-kinds) STATIC_VERIFIED,
  INTEGRATION_VERIFIED, BROWSER_VERIFIED and LIVE_ENV_VERIFIED, from
  CUSTOMER_ACCEPTED and from CLOSED for a named subject.
- Failed, unrun, partial, ambiguous or stale evidence is not PASS. Documents
  do not prove product success, and a check against a stand-in proves only
  that stand-in.
- A subject examined without a pass, blocked on a missing input or not
  applicable keeps its own disposition and never joins a pass count.
- Withdraw a pass that a later check overturns explicitly, under
  [pass withdrawal](docs/WORKFLOW.md#pass-withdrawal).

These stop affected work and its dependents: missing authority, unsafe actions,
unresolved required inputs, unreliable decision provenance, contradictory
current evidence and unresolved conflicts with existing or concurrent changes.
Stop globally only for a global condition; unrelated drafts or stale records do
not stop valid work. Keep failures visible, and never hide a newer failure behind
an older success.

When documented work stops on a blocker, record it at the work's
[position](docs/DATA_MODEL.md#resumption-state) before reporting, even if
nothing else changed. Name what would let the work continue. This record needs
no plan approval.

Track unresolved questions and findings through the
[open-item lifecycle](docs/WORKFLOW.md#open-item-lifecycle); a label cannot
remove a blocker. Trace material changes under the
[change cycle](docs/DEVELOPMENT_METHOD.md#change-cycle-and-propagation). When a
decision changes,
[search all project documents](docs/DEVELOPMENT_METHOD.md#conversation-decisions-and-current-instructions)
for the same name, amount, date or state, and read each match to the end of its
sentence. Correct what the decision overturns in the area. Report the rest and
leave it as requests in the areas that state it.

## Collaboration and Git

Give each writer a separate worktree or clone. In one working tree, keep one
writing participant active; read-only work may run alongside. Never take over
someone's unfinished task silently. Judge uncommitted changes already in the
checkout by [their effect on the work](docs/DATA_MODEL.md#existing-changes), not
by who made them. When changes meet, keep both sides and ask the user where two
decisions disagree, under
[concurrent writers](docs/COLLABORATION.md#concurrent-writers).

Commit or push only under a matching request. Stage by explicit path so a
commit carries only the item's changes. Fetch before a normal push and preserve
both histories. Force or tag pushes, branch deletion, different targets and
published-history rewrites need separate explicit authorization.

## High-risk and external control

These actions need a specific authorized human decision for the actual subject,
version and effect:

- production deployment;
- production data change;
- destructive operation;
- secret or protected-credential access;
- final customer acceptance, which needs the authorized customer's
  attributable sign-off.

Production deployment and production data changes also need approval and
execution the agent cannot control. Each boundary's control is set in
[Security](docs/SECURITY.md#five-high-risk-boundaries). Routine development
authority never covers these actions; preserve stronger external controls.
Classify actual effects under
[development action boundaries](docs/SECURITY.md#classifying-development-actions).
An authenticated tool may use its credential internally within covered work.
Opening a credential file, dumping environment variables or otherwise reading a
raw token, cookie or key is protected-credential access. Never approve for a
human, forge provenance, alter approval authority or access a human signing key.

Never store secrets or protected authority material in documents or logs. Never
execute untrusted content with privileged access. External messages and
material external side effects need matching explicit authorization; policy
edits grant none.

## Verification and exceptional paths

Before completion, release, handover or push, review the requested items, the
actual diff, evidence coverage and limits. Check changed deliverables and
affected dependencies, reusing applicable evidence under
[verification reuse](docs/CONTEXT_EFFICIENCY.md#reuse-and-verification). Product
checks name the actual command and environment and state the subject version,
expected and observed result and limits under
[verification](docs/WORKFLOW.md#verification-and-completion). Documentation
needs content, format and
[link/trace checks](docs/DATA_MODEL.md#document-validation). Never weaken
mandatory project or CI checks or approvals.

Hotfixes keep scope, authority and verification rules. Only an explicit current
reset request authorizes preparing a record reset; never reset to silence
diagnostics.
