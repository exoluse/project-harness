# Workflow

Follow [AGENTS.md](../AGENTS.md) for the current workflow and authority.

## The path as it runs today

1. Identify the requested outcome, stage/stopping point, existing decisions and
   relevant project records. For existing work, resolve the request to its
   owning items through the overview and plans and state that resolution. Start
   from the selected item's [current basis](DATA_MODEL.md#starting-or-resuming-from-the-task)
   when its owning document is already known. Present candidates before
   editing when several items could match. Do not create a new item merely
   because no description matched.
2. Establish the current input versions and preserve existing progress.
   Apply [checkout preparation](#starting-execution-in-a-working-tree)
   before the first edit, including document edits.
3. Produce and check the requested [stage outputs](DEVELOPMENT_METHOD.md#stage-contract).
   Stop at the requested stage. For product work, finish the written plan
   and pass its [planning checks](DEVELOPMENT_METHOD.md#planning-complete-and-execution-ready).
4. Before [implementation](#when-implementation-starts), confirm
   [user approval](APPROVALS.md#implementation-plan-approval). Present the
   checked plan for any uncovered scope and wait for approval.
5. Apply [work-item readiness](#scope-decisions-and-work-item-readiness)
   to the approved scope, recording only real blockers.
6. Execute covered work, verify the changed deliverables against the agreed
   criteria and report results and limits.
7. Deliver the requested result. For releases or project closure, apply
   [closure preparation](#closure-preparation).

## When implementation starts

Classify the intended output and actual effects before acting. Implementation
starts with the first action to produce or change a product or its maintained
deliverables. This includes invoking a tool or assigning that work to a
subagent, even before any output exists. The boundary applies in chat,
temporary directories, other checkouts and external tools.

| Activity | Apply the boundary |
|---|---|
| Product work | Writing, modifying or refactoring code, building UI, generating product files or data, and setting up product databases or runtime environments all count. |
| Assets and drafts | Creating an image, audio track, video or animation for product use counts, including a candidate game character, boss or stage background. Calling it research, a mock-up or a draft changes nothing. |
| Preparation | Authorized research, source analysis, requirements, design comparisons, planning and document checks may proceed. Initial setup such as preparing an empty workspace or project instructions may proceed within authority. Generating the application scaffold counts as implementation. |
| Verification | Reviewing a test strategy or running authorized checks on existing work may proceed within scope. Adding or modifying project tests or fixtures counts as implementation. |

An authorized, limited experiment may answer a specific technical question
before implementation approval.
Define its question, limits and expected evidence first. Keep it isolated
and disposable, with no output intended for the product. Stop once the
question is answered. If the aim includes producing a usable product
component, confirm [plan approval](APPROVALS.md#implementation-plan-approval)
before starting. Later adoption of an experimental output also requires
coverage before reuse. All [security controls](SECURITY.md#classifying-development-actions)
still apply.

## Scope decisions and work-item readiness

[Approvals](APPROVALS.md#coverage-and-currentness) owns readiness criteria.
Check them when selecting, delegating or resuming work, even when no
checkout edit is expected. Review the
[open items](#open-item-lifecycle) affecting the selected scope, including
unresolved owner or provider responsibilities. Where the work records a
[resumption state](DATA_MODEL.md#resumption-state), enter from it. It names the
position, blockers and the first documents to read.
Confirm it against the owning records before relying on it, and correct it
where it has fallen behind. Record only the blockers the check finds; keep no
readiness checklist, and require no new approval solely because the work item
changes. Use [current-state updates](#updating-current-work-state) to
reconcile the selected item's instructions and navigation.

## Starting execution in a working tree

Before the first edit of a work item, establish the actual state of the
checkout you are about to write in.

1. Confirm the checkout contains the governing instructions this work must
   follow, including the policy, adapter and owning-document changes decided
   for it. Work started from an earlier revision follows superseded
   instructions; update the checkout or state the gap before editing.
2. Inspect uncommitted and staged changes and record what was already there,
   so your own diff stays separable from work you did not do.
3. Compare that existing work against the item's declared write scope under
   [what the task declares](DATA_MODEL.md#what-the-task-declares). Where they overlap, do not
   edit the overlapping paths: identify the owner and resolve the overlap, or
   hand the item back with it recorded. Existing work outside the declared
   scope does not block the item.

Prefer investigating a file's relevant scope before modifying it:

- owning definitions and applicable instructions;
- callers, consumers or incoming document references;
- dependencies and affected checks.

Scale the investigation to the expected impact and reuse findings that remain current.
Expand it when new dependencies or uncertainty appear.
The investigation does not authorize edits outside the covered scope.

State what the checkout inspection established, and carry it into the commit message:

- the revision the work starts from;
- the uncommitted paths that were already there;
- the outcome for any overlap with the declared write scope.

Without these facts, a later session cannot separate this item's diff from work
it inherited. While the work is uncommitted, keep them with its
[current position](DATA_MODEL.md#resumption-state) until the commit; this
needs no separate document.

This establishes the starting state and its limits. It grants no authority and
does not replace [work-item readiness](#scope-decisions-and-work-item-readiness)
or the [collaboration basis](COLLABORATION.md#collaboration-basis).

## Task states

Record a task's current state with these meanings. Equivalent project or
tracker labels are acceptable once the overview states their mapping. The state
describes the task's own progress. Its execution mode, blockers and evidence
stay with their owners and are linked.

| State | Meaning |
|---|---|
| PLANNED | Defined and not started. |
| IN_PROGRESS | Work is underway, including rework after a failed completion check. |
| BLOCKED | Work cannot start or continue until a named prerequisite, input or decision arrives, including a pause. Link where the blocker is recorded; a parent-specific question may stay in the task under [open items](DATA_MODEL.md#open-items). |
| IMPLEMENTED | The task's changes are made, but its completion checks have not all run. Link what keeps a check from running. |
| DONE | The task's declared completion checks passed on an identified version. Uncommitted work counts once it is [identified](#reproducible-evidence); DONE does not wait for a commit. |
| CANCELLED | An actual owner decision cancelled the task or excluded it from scope. That decision is recorded where the task is owned. |

DONE covers only the task's own completion checks. It does not establish a
plan's outcome, another verification kind, acceptance or closure. A failed
completion check returns the task to IN_PROGRESS, or to BLOCKED when the
correction belongs to [another item](#fixes-across-work-item-boundaries).

CANCELLED means the task will not be completed. It is kept and never counts
as done. Effects it already made stay under
[cancellation](APPROVALS.md#cancellation-withdrawal-and-resumption). A
requirement it served is unmet until another task delivers what remains,
unless an authorized decision also cancelled that requirement or removed it
from the approved scope. [Completion claims](#completion-claims) keeps task,
plan and requirement completion apart.

A task is owned by its section of the plan or by its own file, under
[plans and tasks](DATA_MODEL.md#plans-and-tasks). Record its state only there.
Where a designated [external tracker](DATA_MODEL.md#external-work-trackers)
owns task status, the state lives in the tracker instead and the Markdown
owner carries none.
Keep a DONE or CANCELLED task under
[current state only](DEVELOPMENT_METHOD.md#current-state-only), which also
says where its check results go. Never delete it for being finished. The one
exception that rule names is a finished compact correction's note. Once a
commit holds it, it leaves its plan the next time the plan is edited.
A later check that overturns DONE follows
[pass withdrawal](#pass-withdrawal). The task then returns, where it is
owned, to the state the evidence supports.

Where a designated tracker cannot express a state, such as IMPLEMENTED versus
DONE in a tracker with only open and closed, the mapping names the states it
merges. Where linked evidence separates them, reports derive the finer state
and mark it as derived. Otherwise they report the merged state as it is. A
closed item without linked passing checks is reported as closed, not DONE.

## Open-item lifecycle

Apply this procedure to unresolved items from discovery through maintenance.
Use the [open-item content and boundaries](DATA_MODEL.md#open-items) for where
to record them. The lifecycle is maintained in ordinary project documents or a
designated [external tracker](DATA_MODEL.md#external-work-trackers); it does
not require a tracker, background monitor or additional approval stage.

For a clarification answered, checked and incorporated in the same session
without remaining follow-up, put the answer in its owner under
[Open items](DATA_MODEL.md#open-items). The tracking steps below apply when
follow-up remains; do not manufacture a lifecycle for a completed clarification.

### Capture and classify

Record a concrete question or finding when it needs follow-up. Identify its
source/version, affected work, resolution criterion, accountable owner, next
action, needed-by point and next review trigger. Reuse unambiguous parent values
under the Information model instead of copying them. If ownership is not yet known,
state that it is unassigned and identify the assignment needed. In that case,
do not pretend that a named team or external provider has accepted
responsibility. Resolve accountability before starting dependent work that
requires it.

Distinguish an unresolved scope/design choice from an execution prerequisite
and a bounded local implementation choice under the
[planning disposition rules](DEVELOPMENT_METHOD.md#planning-completion-checks).
State whether it blocks planning completion, work start, verification, delivery
or closure, and which dependents are affected. Do not block unrelated work or
downgrade a consequential unknown merely to finish a plan.

Investigate questions that can be answered from authorized sources. When a
human decision is needed, present the question, relevant evidence, alternatives,
recommendation and affected scope to the actual decision owner. Reuse valid
decisions; a clarification does not require approving the whole plan again.
Waiting, silence or a target date passing never supplies an answer or permission.

### States and transitions

Use the following meanings; equivalent project or local-language labels are
acceptable if their mapping is clear. State describes progress on the item;
blocking impact and deferral are recorded separately.

Update the current state in place; version history carries the transitions
under [current state only](DEVELOPMENT_METHOD.md#current-state-only).

| State | Meaning and transition condition |
|---|---|
| OPEN | Follow-up is required and no resolution is established. Move to IN_PROGRESS when an identified action starts, or WAITING when a concrete outside input prevents progress. |
| IN_PROGRESS | Investigation or resolution work is actually underway with an owner and next action. Move to WAITING for a named dependency, or RESOLVED when evidence satisfies the recorded resolution criterion. |
| WAITING | A specific answer, dependency, assignment or permission is outstanding. Record who/what is awaited and when to revisit it. Return to IN_PROGRESS when useful resolution work resumes, or RESOLVED if the received evidence directly satisfies the criterion. |
| RESOLVED | The answer/result meets the item's resolution criterion with attributable evidence or a valid decision. Propagation and dependent-readiness checks may still remain; this state alone does not unblock work. |
| CLOSED | The resolution has been checked and the affected definitions and statuses updated, or a justified non-resolution closure below has been completed. Delete the item at this point; a tracker item is closed instead. This does not establish product acceptance or project closure. |

An immediately answered item may go from OPEN to RESOLVED without invented
intermediate activity. Resolution review and closure may happen in the same
session, with their actual checks in the commit message. No separate reviewer
or human approval is required solely for these labels; actual decision and
high-risk boundaries still apply. Failed resolution checks return the item to
OPEN, IN_PROGRESS or WAITING as appropriate; record the failed check in the
item as a failure that still stands.

When resolution checking, propagation and dependent-readiness review finish
together, put the answer in its owners and delete the item in one change. The
commit message carries the source and version of technical evidence.
Routine user answers need no request-origin note. If propagation or a closure check remains, keep RESOLVED with the remaining action; finishing them
together does not waive either condition.

### Resolution, closure and dependent work

Check the proposed answer or result against the recorded criterion and input
version. An answer must come from an authoritative source when the question
requires one. A question about intended behavior can be resolved by the actual
owner's decision; a claim that behavior works needs the applicable verification.
A proposed fix, scheduled test or supplied credential/environment alone does
not prove the dependent work's success. Do not store protected values as evidence.

Before CLOSED with a resolved disposition:

1. Put the checked answer or result in the affected owning requirements, design,
   plan, tasks and checks. Apply
   [material-change rules](APPROVALS.md#material-changes) before performing
   work beyond existing authority; resolving a question is not implementation.
2. Assess each affected dependency. Record what remains blocked by other items
   or permissions, with remaining actions and owners. Reuse applicable evidence;
   do not automatically resume canceled or paused work.
3. Repair the links that pointed to the item, including overview links under
   [summary ownership and updates](DATA_MODEL.md#summary-ownership-and-updates).
   Put technical evidence's method, source version and limits in the commit message.
   For routine user answers, record the decided content without a request-origin note.
   Required approval evidence follows [decision recording](APPROVALS.md#preparing-and-recording-one-decision).

Deferral leaves the item unresolved. Record the rationale, impact, authorized
scope/timing decision when needed, accountable owner, next action and review
trigger; retain its actual state and blocking effect. Moving an item to another
plan, accepting a risk or moving a deadline does not by itself satisfy a required
criterion. A required unresolved item still prevents the affected completion
claim unless the actual authorized scope has changed.

Close without resolution only for an evidenced duplicate, a demonstrated
non-applicable item or an actual authorized cancellation/exclusion of the
obligation. State that disposition in the commit message rather than saying
"resolved." Point dependents to the surviving item or decision, and check
effects on retained obligations. A duplicate's dependents follow the surviving
item; deleting the duplicate reference cannot remove their blocker. An agent
cannot exclude a requirement to produce a clean report.

### Review, escalation and reopening

Review affected items before completing planning, starting/resuming dependent
work, handing off, or claiming the relevant verification, delivery or closure.
Also review when their needed-by point/review trigger is reached, an answer or
dependency arrives, or relevant scope, input, environment, evidence or ownership
changes. Reuse unchanged assessments; no fixed polling loop or repeated full
project scan is required.

When a needed-by point is missed or an item has no feasible next action:

- surface the actual impact and needed decision/input to the user or
  authorized owner;
- update the action, responsibility and review trigger.

Report unassigned or unreachable owners explicitly. Do not invent a deadline
extension, silently defer the work, or contact external parties without
applicable authorization. Continue independent covered work while the affected
work remains blocked.

Reopen a RESOLVED or CLOSED item when any of these occurs:

- new evidence contradicts its answer;
- the same failure recurs;
- a relied-on decision is withdrawn;
- changed assumptions invalidate its resolution/disposition.

A CLOSED item returns from version history with its identity. Record the new
source/version and reason in the item's subject and source, and update the
current state (OPEN, IN_PROGRESS or WAITING), owner, action and affected
dependents in their owning fields. Reassess their readiness and stop affected
work as necessary. A genuinely different issue follows the normal item-boundary
rules and links the commit that closed the earlier item instead of restoring it.

## Updating current work state

Keep the [current position](DATA_MODEL.md#resumption-state) accurate at each
step boundary. Update it before a handoff or deliberate context reset.
When switching or resuming work, align the instructions before relying on them.

1. Read the selected work item's actual state, execution mode, prerequisites,
   next action and evidence. Resolve superseded instructions in their owner under
   [conversation decisions](DEVELOPMENT_METHOD.md#conversation-decisions-and-current-instructions).
   Keep unresolved discrepancies visible; a navigation pointer cannot settle them.
2. Record each change once:
   - Put a changed next action in its owner.
   - Put a changed result in the commit message, unless it is a failure that
     still stands. Until that commit it stays in the handoff notes at the
     [resumption position](DATA_MODEL.md#resumption-state).
   - Set the [standing](#check-status) of each planned check that ran.
   - When work moves, move that position and its reading links.
   - Mark a finished task DONE where it is owned, in its plan section or its
     own file, and keep it. A plan keeps its link to a task file without
     repeating the state.
     [Current state only](DEVELOPMENT_METHOD.md#current-state-only) names what
     stays.
   - Reference blockers instead of copying their current state.
3. Change parent or entry documents only when their own scope, dependencies or
   navigation change. Where one repeats a child's state, next action or result,
   replace that text with a link to its owner instead of updating it, under
   [summary ownership](DATA_MODEL.md#summary-ownership-and-updates). A task
   state change alone needs no separate report or note.
4. Before removing handoff notes at commit, keep any still-needed constraint,
   decision or unfinished action in its owner. Link evidence where the next
   action depends on it.

Check the route from the project entry when the position changes and before
handoff or completion of documented work. Using the linked project records
alone, locate the objective, decisions in force, stopping point and work
already done. Identify the next permitted action or blocker and remaining checks.
If an answer depends on the current conversation,
[personal memory or private notes](CONTEXT_EFFICIENCY.md#what-a-context-holds),
a diff or a session summary, correct the owning records first. Where evidence
or editing authority is missing, report the gap and who can resolve it.
Leave the affected handoff incomplete.

On resumption, compare the recorded position with the actual checkout, including
uncommitted changes, and any effects an interrupted step may have had.
Apply the [conditions for comparing documents and code](DEVELOPMENT_METHOD.md#comparing-project-documents-and-code)
to the next step.
Confirm [readiness](#scope-decisions-and-work-item-readiness) and check the
evidence supporting the next step. Resolve discrepancies before repeating
an action or continuing dependent work.

## Fixes across work-item boundaries

When changing a shared contract, data format or component, check its affected
consumers, tests and fixtures. Follow the [change cycle](DEVELOPMENT_METHOD.md#change-cycle-and-propagation)
and identify the owning work for each required correction.

Keep corrections in their owning tasks. A single writer responsible for the
affected tasks may revise their allocations within already authorized scope.
Declare changed write paths before editing; task boundaries alone require no
new owner approval. This does not override explicit exclusions or another
writer's assignment. Coordinate shared writes under the
[collaboration basis](COLLABORATION.md#collaboration-basis).

If a required correction is deferred, record the following in its owning item
or an existing [open item](#open-item-lifecycle):

- The defect, affected consumers and observed failure or missing evidence.
- The responsible task and writer, or the assignment that is still missing.
- The next action and the checkpoint before which the correction is needed.

"Outside this task" identifies a boundary but does not dispose of the defect.
Keep dependent work blocked where the correction is a prerequisite; independent
covered work can continue. Report missing assignments under the open-item
lifecycle. Add scope to finished work
[as new work](#adding-scope-to-finished-work).

## Verification and completion

Choose checks that establish the declared result. Report the subject version,
the method and environment, the expected and observed result, the relevant
artifacts and the limits. The commit message carries them; a failure that still
stands also stays in its owning document under
[current state only](DEVELOPMENT_METHOD.md#current-state-only). Apply
[check scheduling](CONTEXT_EFFICIENCY.md#check-scope-and-scheduling) to their
execution scope, timing and resource use.

The subsections through [verification kinds](#verification-kinds) apply to
every completion claim. Read each later one when the work meets its subject.

### Claim-based verification

**Start from the claim.** For each material outcome, identify the observable
result and a plausible failure the check must distinguish. Keep this reasoning
with the existing planned check; no separate matrix or verification document is required.

- Ground expected results in requirements, contracts or independently derived
  examples. Calling the implementation again to produce its own expected answer
  cannot establish that the answer is correct.
- Inspect what the check actually observes. An element's existence, a generated
  capture or a successful command supports only that property, not usability,
  visibility or a completed user flow.
- If the check could pass with the relevant defect still present, improve the
  observation or narrow the claim. Use assertions, known failures or representative
  cases to assess this; deliberately introducing defects is not a routine requirement.

Narrowing a check's claim does not remove required acceptance coverage.
Supply another suitable check or report the remaining outcome as unverified.

Reuse checks that already establish the result. Add a check when a missing
outcome or material regression risk needs coverage; do not add tests merely
to mirror an implementation or increase counts. Required project/CI checks remain.

### Naming the check

**Name the check concretely.** Give the actual command or check target and the
environment it runs in. Reference the
[project entry and conventions](DATA_MODEL.md#suggested-information) where
they exist.

Where none is recorded, report the command and environment actually used, and
state that the project has not decided them. Track that under the
[open-item lifecycle](#open-item-lifecycle) once a verification claim,
dependent work or handoff relies on it. Do not invent one.

### Check status

**Keep each planned check's standing readable where the check is owned.** That
owner is the area's verification document. Where the area has none, it is the
work note or single work document under
[compact documentation](DATA_MODEL.md#minimum-documentation-for-a-small-change).
A task's own completion checks need no mark: its [state](#task-states) shows
them, IMPLEMENTED while one has not run and DONE once all pass.

| Standing | Meaning | What the owner holds |
|---|---|---|
| Planned | Defined and not yet due. | The definition. |
| Not run | Due but not run. | What keeps it from running. |
| Failed | Run, and failing now. | The failure, while it still stands. |
| Passed | Run and passing on an identified version. | The mark only. |

The checked version and the result of a passed check go in the commit message,
or in the handoff notes at the [position](DATA_MODEL.md#resumption-state)
while the work is uncommitted. A check with no stated standing takes it from
the state of the task that declares it. Without one it is planned, never
passed. A mark alone is not evidence. When the subject of a passed
check changes, set its mark back to planned until the check runs again, under
[verification reuse](CONTEXT_EFFICIENCY.md#reuse-and-verification). The mark
is current state, not history: it carries no date, result or run log.
[Dispositions short of a pass](#dispositions-short-of-a-pass) keep their own
labels.

### Reproducible evidence

**Keep completion evidence reproducible.** Identify the actual tested output,
including uncommitted changes. Without Git, reference a kept copy of the tested
output or equivalent versioned artifact; a pre-edit backup identifies only the
earlier baseline.

For automated checks, retain or link the command, custom check code and relevant
inputs/configuration. Include random seeds when they determine the case sequence.
Use existing test files or retained evidence; no duplicate management copy is needed.
For human or exploratory observation, retain the method, conditions, sample and
results so another reviewer can assess the claim. Exact replay of human behavior
is not required.

An unavailable one-off script or unidentified tested output limits what later
work can establish. Report the observation with the missing evidence as its
limit, and obtain the required check before relying on it for completion or
reuse.

### Actual subject and stand-ins

**Check the actual subject of the claim.** A stand-in — a synthetic fixture, a
copied sample, a mock of the component under test, a hand-built approximation —
is evidence about that stand-in. It says nothing about the route, build, data
or environment the claim names.

Where the claim is about real behavior, run the check against the real artifact
and record which one. State what the check covered. Where a subject has
repeated or multiple instances, name the instances actually examined; a spot
check is not a whole-subject result.

### Verification kinds

**Record which kind each check establishes.** The kinds are distinct, not steps
on one scale. A browser check need not establish integration, and an
integration check need not exercise a user interface.

| Kind | Established by | Does not establish |
|---|---|---|
| STATIC_VERIFIED | Checks that do not run the product, such as compilation, static analysis and document or link checks. | Behavior, integration or live-environment success. |
| INTEGRATION_VERIFIED | Running the connected components together in a check environment. | Behavior in a real user interface, or in the live environment. |
| BROWSER_VERIFIED | Exercising the product through a real browser or user interface. | Live-environment data, configuration or load. |
| LIVE_ENV_VERIFIED | Checking in the live environment or one declared equivalent to it. | Customer acceptance. |

Each kind holds only for its subject, version and environment, and only for
what the check observed. Equivalent project labels are fine where their mapping
is stated. IMPLEMENTED is a [task state](#task-states). CUSTOMER_ACCEPTED is the
authorized customer's acceptance of an identified candidate. CLOSED is the
closure of a named subject, such as an open item, a release or a project. None
of these three is a verification kind. Name the subject whenever CLOSED is
reported.

### Visible and interactive results

**Check visible and interactive results early.** For product changes affecting
appearance or interaction, inspect the actual product rendering and exercise
the affected interaction against its requirements.

During implementation, check a representative result before extending a shared
UI pattern or repeated asset treatment to the remaining instances. Select
representative normal and edge states for the changed mechanism, such as
layering, small viewports or long labels. Check applicable visibility, clipping,
readability, content meaning and interaction criteria.

Inspect the rendered result; element existence or capture generation alone
does not establish its visual quality. Report the artifact version, states and
instances examined, findings and limits; a failing finding stays in the owning
verification record.
An agent's visual review remains distinct from required human review or customer
acceptance. Use the [dispositions](#dispositions-short-of-a-pass) when a
required check cannot run.

### Load testing

**Load-test work that can change the cost of a loaded path before completion.**
This rule applies only where [performance matters to the deliverable](DEVELOPMENT_METHOD.md#performance-during-implementation).
A loaded path serves concurrent use, request volume or growing data, such as
an API, a job or a data pipeline. The load test is a completion check when
the work changes any of the following on that path.

- data access, such as queries, indexes or transactions;
- algorithms or loops over input that can grow;
- remote or external calls;
- concurrency, locking or connection use;
- payload or result size;
- caching or batching.

| Aspect | Rule |
|---|---|
| Applicability | If an edit to a loaded path within this scope leaves its cost unchanged, skip the load test and state why. Work off loaded paths and deliverables outside the performance scope need no load test or note. |
| Criteria | Use the numeric criteria the decision owner set, such as latency percentiles, throughput, error rate and resource ceilings, each with its source. Project-wide criteria belong to the overview's [project conventions](DATA_MODEL.md#suggested-information). Path-specific criteria belong to the owning requirement, and the plan links both. Do not invent numbers. Without numeric criteria, the default criteria below apply; they need no owner decision. |
| Profile | The profile names the operation mix, concurrency or arrival rate, data volume and duration. Without an owner-set profile, choose one from observed or expected usage and record it. It is a test parameter, not a commitment. |
| Timing | Place the load test in the completion checks of the task or integration item where the loaded path first runs end to end. That item is not complete until the test passes. Schedule it under [check scheduling](CONTEXT_EFFICIENCY.md#check-scope-and-scheduling). Later work that changes the path's cost reruns it, in its own task or at the integration item where those changes meet. |
| Environment | Run against the actual build in an environment authorized for that load. Loading production, a shared environment or a third-party service is a material external effect that needs matching explicit authorization. Writes to production data also keep their [own boundary](SECURITY.md#five-high-risk-boundaries). Record how the environment differs from the target in data volume, configuration and capacity. A reduced environment or a stubbed dependency is a [stand-in](#actual-subject-and-stand-ins). The [verification kind](#verification-kinds) follows the environment. |
| Running | Warm up before measuring, then measure at steady state for the planned duration. Repeat a run whose result is near a limit or varies between runs. Unless the criteria state another rule, every valid run must pass. Give the evidence for excluding an invalid run. Apply [memory monitoring](CONTEXT_EFFICIENCY.md#monitoring-available-memory) and [test cleanup](#test-cleanup). |
| Results | Record the tool, script, profile, seed where applicable and subject version. Report the tested load range and observed values at each level against the applicable criteria. Every criterion must pass. A failed load test returns the work to [implementation](DEVELOPMENT_METHOD.md#performance-during-implementation). [Withdraw an earlier pass](#pass-withdrawal) when valid measurements on the same build under equivalent conditions fail its criteria. Rerun the failing case under the same profile and environment to diagnose the cause. |

Investigate unexpected growth or a material bottleneck with an execution
plan, a profiler or measurements of an alternative under the same load.
Apply the [change cycle](DEVELOPMENT_METHOD.md#change-cycle-and-propagation)
if the remedy goes beyond the approved plan. Fix any material waste the
measurements reveal and rerun the affected profile before passing the test.

**Default criteria.** Without owner-set numeric criteria, run the profile at
two or more levels of data volume or concurrency. Keep the other test
conditions comparable across levels.

- Check that the build produces correct, complete results at every level
  without errors or timeouts.
- Check that changes in latency and resource use are consistent with the work
  the result requires and the [comparison of approaches](DEVELOPMENT_METHOD.md#choosing-the-implementation-path).
  Use measures relevant to that work, such as rows examined per lookup, rows
  exported per second or peak memory.

For an existing path, compare against the version before the change. Reuse
its measurements taken with the same profile and environment, or run it under
those conditions. A metric that worsens beyond the variation between baseline
runs fails the test, except for the cost of work the approved change requires.
That exception holds only when the report shows all of these:

- the approved requirement or design that needs the added work, such as one
  more write per failed sign-in;
- the [expected change in cost](DEVELOPMENT_METHOD.md#choosing-the-implementation-path),
  stated before the run;
- an increase that matches that expectation at every level.

Any increase beyond the expected one fails the test.

Skip the comparison only when the prior version cannot run under those
conditions, for example because a dependency it needs has been withdrawn or
the check environment can no longer host it. Time, effort or the need to write
a measurement script is not such a reason. Report the comparison as not
checkable, with that reason, under [dispositions](#dispositions-short-of-a-pass),
and judge the build on the checks above. A regression comparison the project
or contract requires stays open until comparable evidence is available.

### Inspection and separate checks

**Inspection is not a pass.** Reading, rendering or capturing a subject
establishes a pass only against the stated criteria, and only with no
unresolved item left in its scope.

Where a whole-item or acceptance-level pass carries high consequence, confirm it
through a check separate from the writer who produced the work. The writer's
self-assessment is not that check. The separation required depends on the
pass:

- **Whole-item pass.** A context that did not produce the work can run it,
  such as a fresh subagent the writer starts.
- **Acceptance-level pass.** This is a pass that a release or acceptance
  relies on, at that point in
  [check scheduling](CONTEXT_EFFICIENCY.md#check-scope-and-scheduling). The
  writer neither starts nor briefs its check. It may name only the subject
  version and the owning records. Another session that the user or another
  participant starts, or a person, runs it. Until then, the subject is not
  checkable for want of that actor, under the
  [dispositions](#dispositions-short-of-a-pass). Independent work continues.

The checker reads the requirements and acceptance criteria from their owning
records, such as the task's completion checks, not from the writer's summary.
Neither check is given the writer's conclusion. For a whole-item check, the
writer gives the checker the subject and evidence. Run either check against
identified artifact versions, and keep the writer's own results as their own
evidence. Return a failed check to the
accountable agent with its cause and evidence. The separation and the
identified subject are what matter, not a particular record format; apply
[baselines](DEVELOPMENT_METHOD.md#baselines-and-review-boundaries).

### Dispositions short of a pass

**Give a subject that did not pass its own disposition.** An absent or
optimistic disposition hides it. Distinguish at least:

- examined, with evidence recorded, but not passed;
- failing the stated criteria and needing rework;
- not checkable because a required input is missing — name which one: an actor,
  permission state, data set, environment, policy state or source version;
- not applicable, with the reason it does not apply.

Equivalent project labels are fine where their mapping is stated. None of these
is a pass. Keep them out of pass counts and totals, and report each subject
under its own disposition. Raise a missing required input as an open item so it
is owned rather than carried as a silent gap. A disposition records the
subject's current standing. It neither grants nor withholds the authority to
continue.

### Pass withdrawal

**A later check can overturn an earlier pass.** Withdraw it explicitly once an
independent check, an audit or a discovered defect shows that a granted pass or
acceptance did not hold.

- Name the subjects whose pass is withdrawn.
- Record the finding that overturned it in the subject's owning document, as a
  failure that still stands.
- Correct every document that still claims the withdrawn result.
- Return work that was allowed to start or close on that basis to its state
  before it; a DONE task reopens where it is owned. A correction note already
  removed, or a task deleted under an earlier rule, returns from version
  history. Where a decision
  rested on it, do so under
  [cancellation and resumption](APPROVALS.md#cancellation-withdrawal-and-resumption).
- Record what would restore it: which check, at what scope, by whom.
- Where the fix is [new work](APPROVALS.md#implementation-plan-approval), the
  reopened task is BLOCKED on it. It returns to DONE once that check passes.

Dependent work waits behind that condition, and the condition is a real blocker
rather than a preference. Unaffected evidence keeps its standing under
[verification reuse](CONTEXT_EFFICIENCY.md#reuse-and-verification).

### Adding scope to finished work

**Add scope to finished work as new work.** A finished task stays as the
record of what was done, so additional scope becomes a new task that links the same requirement and
contracts. Update those owners where their criteria change. Changed subjects or
criteria need applicable new checks; an overturned result follows
[pass withdrawal](#pass-withdrawal).

Adding work to a finished plan removes the plan's finished mark until the
added work is done and the plan's completion criteria pass for it. The earlier
tasks keep their states, and their evidence covers what it checked and nothing
added later. Earlier [plan approval](APPROVALS.md#implementation-plan-approval)
does not cover the addition.

Updating a finished task's text for a later decision changes no evidence.
Where the change alters behavior, scope or checks that its DONE state rested
on, that change is new work, and the earlier pass covers only what it checked
under [verification reuse](CONTEXT_EFFICIENCY.md#reuse-and-verification).

### Test cleanup

Remove disposable resources created solely for a test run as soon as the last
test using them ends. Run teardown on success, failure, timeout and cancellation.

1. Identify disposable targets by their resolved paths or resource IDs as
   they are created. A dedicated temporary directory can cover its contents.
   Register cleanup during setup so teardown also handles partial setup.
2. Before teardown, retain the [evidence needed for verification](#reproducible-evidence)
   or failure diagnosis, including any one-off script needed to reproduce the
   result. Maintained regression tests and reusable fixtures are project assets.
3. Delete temporary directories, scratch code and caches dedicated to the run.
   Stop and remove its temporary containers. Remove images or volumes created
   exclusively for the run once their last consumer finishes. Check
   [ownership and disposability](SECURITY.md#file-changes-and-destructive-operations)
   before removal. In shared storage, target only entries the run owns exclusively.
4. Confirm the targets are gone. If cleanup fails or a crash prevents teardown,
   recheck ownership and retry at the first safe opportunity. Report any
   remaining path or resource ID, the reason and the next cleanup action.

## Status and trace reporting

A status request such as "how far is this project" or "how much of the
requirements are traced" is an analysis request. It authorizes reading the
project records and producing the report. It does not authorize document
edits, and it does not require the user to name document paths, tracker keys or stages. Derive
every statement from the owning records at a stated version; never estimate
progress from titles, labels or file counts alone.

### Scope and basis

1. Identify the requested scope: the whole project, an area, one plan or one
   requirement. Default to the whole project as indexed by the root overview.
2. Inspect Git status and record the baseline commit/snapshot, dirty work and
   the date. Treat unknown dirty files as someone else's work.
3. Start from the [project overview](DATA_MODEL.md#document-organization) and
   applicable [area overviews](DATA_MODEL.md#area-overviews), then read the
   owning requirement, design, plan, task, verification and open-item records
   for the scope. Take each task's state from where it is owned: its plan
   section or task file, or the designated
   [external tracker](DATA_MODEL.md#external-work-trackers) where it owns
   work status. If the tracker is unreachable, report that state as unknown
   rather than reusing a Markdown copy.
4. Take evidence of passed checks separately from task states:
   - for committed work, from the commit messages since the scope's baseline;
   - for uncommitted work, from the handoff notes at its
     [position](DATA_MODEL.md#resumption-state);
   - without Git, from the checks kept at that position.

   A state label is not evidence. Report a DONE task whose checked version
   and result cannot be identified as DONE without linked evidence.
5. Under [summary ownership](DATA_MODEL.md#summary-ownership-and-updates),
   owning records prevail over overview or plan summaries. Report the owning
   fact and list the disagreement as a discrepancy.

Mechanical scans (link resolution, path and status collection) may be
delegated under [model selection](CONTEXT_EFFICIENCY.md#model-selection-and-delegation).
The accountable agent interprets the result and makes the stage and
coverage judgments.

### Report content

| Section | Content |
|---|---|
| Basis | Scope, overview version/commit, date, dirty work, records read and records not read or not resolvable. |
| Stage summary | Derive the current stage and active work from owning records reached through the overview. Identify stale copied summaries as discrepancies. |
| Requirement trace | One row per in-scope requirement. The row shows the covering design/contract and plan, plus its tasks with their [states](#task-states). It also shows each [verification kind](#verification-kinds) reached and its subject version, from the [evidence sources](#scope-and-basis) for committed and uncommitted work. It shows acceptance, failures that still stand and blocking open items. Unrun, failed, partial or stale verification is reported as such, not as a weaker pass. |
| Coverage | Counts derived from the trace with stated denominators. Count separately: requirements in scope; with an owning design; with a plan; with every task they need DONE; with their plan's completion criteria passed; with evidence of each verification kind; accepted. List CANCELLED tasks on their own line, never as done. Apply the [completion claims](#completion-claims) below. Requirements whose records could not be read count as unresolved, never as covered. Subjects examined without a pass, blocked on a missing input, needing rework or not applicable are reported under their [own disposition](#dispositions-short-of-a-pass). They are never added to a pass count. A withdrawn pass is reported as withdrawn, with the condition for restoring it. |
| Gaps and discrepancies | Requirements without covering design or work. Work, contracts or verification missing their requirement/source trace under the item-boundary rules. Unresolved paths, section links, retained IDs or tracker references. Summaries that contradict owning records. Evidence whose subject version predates later changes to that subject. Open items past their needed-by point. |
| Blockers and next action | Real blockers under the [open-item lifecycle](#open-item-lifecycle), affected scope, and the next action for each. |

For a [compact work document](DATA_MODEL.md#minimum-documentation-for-a-small-change),
trace its owning sections and linked sources. Missing separate role files are
not a gap under those rules. If no independent requirement was established, report the
bounded outcome and its evidence. In that case, do not count it as full
feature/requirement coverage or invent a requirement to fill the report.

### Completion claims

Keep these claims apart. None establishes the one below it.

| Claim | What establishes it |
|---|---|
| A task is done | Its own completion checks passed on an identified version. |
| A task is cancelled | An owner decision that it will not be completed. The task is kept. |
| A plan has no task left to do | Every task in it is DONE or CANCELLED. This completes nothing by itself. |
| A plan is complete | Its own completion criteria pass, integration checks included, and the tasks those criteria need are DONE. |
| A requirement is met | The tasks it needs are DONE and its acceptance criteria are verified. |
| The product is verified | The declared [verification kinds](#verification-kinds) passed for the candidate version. |
| The customer accepted | Attributable acceptance of a stated candidate. |
| The project is closed | [Closure preparation](#closure-preparation) is satisfied. |

A CANCELLED task never counts toward completion. Where a requirement is still
in scope and a task it needs is CANCELLED, report the requirement as unmet,
unless another DONE task delivers what the cancelled one was to deliver. Name
that replacing task.

Where an authorized decision cancelled the requirement itself or removed it
from the approved scope, take it and its tasks out of the denominator. State
that decision and the scope it left. Cancelling a task alone changes no
denominator.

Progress numbers describe record states, not effort or schedule. State what
each count measures; a task-completion ratio is not a requirement-level
completion ratio, and a plan marked complete does not establish verification
or acceptance. Do not report a percentage without its definition and
denominator.

### After the report

The report is conversation output. If the user asks to keep it, store it with
its baseline version. A report document, for example, can hold it; the
overview does not, since it repeats no child status. A kept report
is a deliverable, not a parallel current status.
Repairing links, updating summaries or recording discrepancies as open items is
separate work. It follows the usual
[request authority](../AGENTS.md#authority-and-decisions). Propose it with the
report and perform it when requested. Handoff notes reuse
the same basis under [transfer](COLLABORATION.md#transfer-and-integration).

### Recurring reports

Some projects owe a report on a schedule rather than on request — weekly to a
customer, at each milestone or before a gate. That report is a deliverable. It
has an owner, a cadence, a storage location and a form its readers expect;
record those where the obligation is owned. Its basis is the one above: owning
records at a stated version, never titles or estimates. Two things differ.

**It is written at one moment and delivered at another,** and its reader acts
on it.

- Report what the writing point actually established as established.
- Report work expected between writing and delivery as expected.
- Report what could not be confirmed as unconfirmed, naming what would confirm
  it.

Closing that gap with an estimate misinforms the reader who acts on it.

**Its numbers reach people who cannot check them.** Name one source for each
progress figure, and take every issue from that same source at its current
version. That source is a designated
[external tracker](DATA_MODEL.md#external-work-trackers) where one owns work
status, and otherwise the owning records. Where nothing owns a figure, say so
instead of deriving one for the occasion.

Track the report's own state, such as drafted, ready and delivered. An
unfinished issue is then not submitted, and a delivered one is not quietly
changed. A correction after delivery is a new statement to its reader.

Each issue states its basis version. A delivered issue is a deliverable, not a
status record, and is not rewritten to match later facts. The current position
stays in the owning records and the
[resumption state](DATA_MODEL.md#resumption-state), not in the latest report.
Where readers expect a fixed form, keep one template with those records; the
form serves the reader and does not change what counts as established.

A report prepared for people outside the work is communication. It is not a
source of requirements, scope or status for the work itself; apply
[non-authoritative inputs](DEVELOPMENT_METHOD.md#non-authoritative-inputs). A
figure does not become a commitment by appearing in it. Where an issued report
and the owning records disagree, the records settle it and the next issue
carries the correction. Outstanding report obligations are part of
[closure preparation](#closure-preparation).

## Closure preparation

Aggregate the declared release/project across all contributing plans. Review
required outcomes, work dispositions, decisions, applicable evidence, actual
customer acceptance, delivery status, outstanding
[reporting obligations](#recurring-reports), handover and maintenance
obligations.
Use a release inventory or existing project document; a release inventory is a
deliverable at its basis version.

Every required item must be complete or have an explicit disposition consistent
with the agreed scope. Deployment alone is not closure. Do not omit unfinished
work to obtain closure. Final
customer acceptance and production actions retain [external controls](SECURITY.md).
A documentation engagement closes at its agreed document scope.
Reconcile retained open items, deferrals and non-resolution closures under the
[open-item lifecycle](#open-item-lifecycle); handing them over does not itself
satisfy an outstanding required obligation.

## Hotfixes and incidents

Record the incident, affected version, smallest feasible repair scope and risk
in its owning record. Check [plan approval](APPROVALS.md#implementation-plan-approval)
for the repair. Reuse valid coverage or obtain approval of the checked
repair plan for uncovered work. Check dependencies and ownership, fix, verify and
report the outcome. Urgency does not create consent.

Production rollback/redeployment, data repair, destructive actions and credential
access keep the decisions and controls that
[Security](SECURITY.md#five-high-risk-boundaries) sets for each. Keep the
failure evidence and recovery decisions in the incident's record; attempts need
no log. Once a check of the repair passes, move recovery decisions still in
force to their owners and delete the incident record, unless an external
process requires an incident report. Handle the repair's plan and tasks, or
its correction note where it was planned compactly, under
[current state only](DEVELOPMENT_METHOD.md#current-state-only).
The commit message carries the repair's verification.

## Starting over

Reset requires an explicit current user request. Prepare a dry run describing
the exact target paths, affected committed/uncommitted records, recoverable
copies and the version history that remains. Apply the destructive-operation
boundary in [Security](SECURITY.md#five-high-risk-boundaries). Never reset to
silence diagnostics.

Verify recoverability, including uncommitted records, before destructive work.

## Former runtime records

No tool gate, claim, PLAN fingerprint or runtime marker takes part in current
work. Management records are ordinary project documents under the
[Information model](DATA_MODEL.md).

A project adopted from the earlier runtime-required process may still hold
`.harness/` records, signed payloads, baselines and snapshots. Preserve them:
they retain their original format, meaning and evidentiary value, and they are
input from the earlier process rather than current authority. Record mutation,
migration, conversion or deletion needs its own matching task authority under
[Security](SECURITY.md#classifying-development-actions); no such migration is
implied by this repository dropping its tooling. Never forge records, rewrite
signed payloads, install authority markers by hand or fabricate past attempts.

When continuing that work, identify the actual owner decision, baseline,
remaining scope and applicable evidence, and resolve missing authority or
material changes before dependent work. Stopping tool use or changing record
format alone needs no renewed decision. Required project/CI checks, human
decisions and external controls remain binding regardless of local tooling.

The former runtime's source, tests, schemas and design documents remain in Git
history, together with the findings that motivated its retirement. Consult that
history only when an adopted project's existing records need interpreting; none
of it states a requirement for current work.
