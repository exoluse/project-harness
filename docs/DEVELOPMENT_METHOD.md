# Development Method

This repository uses waterfall stages with planning depth matched to the work.
[AGENTS.md](../AGENTS.md) is the governing policy. Stages describe work and
evidence. Existing projects enter at their actual stage without recreating
an invented history.

## Stage contract

For each requested stage, identify the input versions, scope, deliverables,
dependencies, verification and exit criteria. Organize deliverables under the
[document boundaries](DATA_MODEL.md#document-organization), with
[compact documentation](DATA_MODEL.md#minimum-documentation-for-a-small-change)
for a bounded correction. Sprints are optional.

| Stage | Inputs | Deliverables and exit criteria |
|---|---|---|
| Discovery | User objective, sources, current project | Identify the problem, boundaries, stakeholders, constraints and unresolved questions. Establish the project overview for project document work where none exists. |
| Requirements | Discovery and attributable evidence | Outcomes, acceptance criteria, priorities and trace are clear enough for the requested scope. |
| Design | Versioned requirements and constraints | Components, interfaces, data, alternatives, risks and requirement coverage are described. |
| Planning | Original scope sources, requirements, design and current progress | Write the implementation and verification plans. Check source coverage, detail, integration order, feasibility, outstanding prerequisites and verification. |
| Implementation plan approval | Checked plan, the agent's proposals and other-area changes | The user explicitly authorizes implementation of an identified scope under [Approvals](APPROVALS.md#implementation-plan-approval). |
| Implementation | Approved scope, ready inputs and permissions | Covered work is implemented. The plan shows what remains, and the commit message states what was done. |
| Verification | Candidate version, criteria and check environment | Actual results, applicability and limits are stated for the declared [verification kinds](WORKFLOW.md#verification-kinds); failures that still stand stay in their owning documents. |
| Acceptance | Candidate and applicable verification | The authorized customer gives attributable acceptance or feedback for the stated candidate. |
| Delivery | Release scope, operational prerequisites and permits | Delivery is performed within authority; the release inventory records the deployed version and applicable post-delivery checks. |
| Closure | Contributions from all plans, evidence and obligations | Required work has an honest disposition; acceptance, delivery, handover and maintenance obligations are satisfied as applicable. |
| Maintenance | Released baseline and new requests/incidents | Authorized changes are traced, implemented and reverified. |

A documentation-only engagement can close with its document deliverables;
it does not claim product implementation, production delivery or customer
acceptance. Stage readiness is an assessment, not another human approval at
every row.

## Stage-by-stage or continuous execution

Honor the user's stopping point. Requirements-only, design-only, planning-only
and verification-only requests end with those outputs and findings.
A planning-only request ends after the agent's checks and report, without
seeking permission to implement.

For a product request, confirm the goal and investigate sources and existing
work. Write the [project documents](DATA_MODEL.md#document-organization)
as each stage is reached. Reuse current definitions and applicable checks.
Continue through planning, then follow
[implementation plan approval](APPROVALS.md#implementation-plan-approval), also
for a full-workflow request.
After approval, carry ready work through implementation, verification and
reporting within scope. Apply acceptance, delivery and closure as required.

## Planning complete and execution ready

Distinguish three outcomes for the same scope.

| Outcome | Who establishes it and how |
|---|---|
| Plan written | The agent documents the applicable requirements, design, implementation steps and planned verification at the selected depth. |
| Plan verified | The agent confirms the plan passes its completion checks. This includes resolving omissions, contradictions and consequential unknowns, checking dependencies and feasibility, and assessing whether planned checks can detect relevant failures. |
| Implementation approved | The user reviews the checked plan and explicitly authorizes the covered work under [Approvals](APPROVALS.md#implementation-plan-approval). |

Planning completion requires the first two outcomes. A failed check leaves
the affected plan incomplete. Product checks remain planned until run.
Implementation follows the approved plan and its linked specifications
and tasks. Before starting, also confirm
[execution readiness](APPROVALS.md#coverage-and-currentness).

### Choosing planning depth

Use the detailed procedure by default. Work that adds or changes a
requirement, such as a new feature or a changed behavior, always uses it. Each
stage the work reaches then writes that stage's document for its
area: requirements, design, plan and verification, under
[document organization](DATA_MODEL.md#document-organization). The detailed
procedure also applies to the affected scope when it introduces:

- New or changed public contracts, data lifecycle or access policies.
- Independently managed outputs needing coordinated delivery or ownership.
- High-risk external effects or an applicable contract requiring detailed planning.

Use compact planning only for one bounded correction. Its expected behavior
is already established by a requirement, contract or other attributable
source, one coherent set of work and checks covers the outcome, and no
consequential scope or design unknown remains. File count alone decides
neither way. Compact planning shortens the document and review. The same
approval rule applies, including [requested fixes](APPROVALS.md#requested-fixes).

Apply the same depth criteria to standalone refactoring or test work. A
local refactor or regression test within an approved task can stay in that
task under [existing approval](APPROVALS.md#coverage-and-currentness).

For compact work, write the work note in its area's plan under
[compact documentation](DATA_MODEL.md#minimum-documentation-for-a-small-change).

1. Before implementation, state the expected result and affected paths. Describe the
   chosen approach and ordered edit/check steps. Name the actual check commands
   or targets and their environment, or link them where the area's verification
   document holds them; reference existing details.
2. Compare that short plan with the governing inputs and affected consumers.
   Check for omissions, conflicts, dependencies and feasibility.
   Follow the [document walkthrough](#building-from-scratch) for this correction
   against its stated baseline.
   Confirm that the checks can detect the relevant wrong result under
   [claim-based verification](WORKFLOW.md#claim-based-verification).
   Fix the gaps found; keep unresolved prerequisites in the same work note.
3. For implementation, confirm [approval covers the short plan](APPROVALS.md#implementation-plan-approval)
   and check readiness. Report actual results and limits after execution, and
   record them where
   [compact documentation](DATA_MODEL.md#minimum-documentation-for-a-small-change)
   puts them.

The first two steps establish compact planning completion. The
[unknown dispositions](#planning-completion-checks) still apply. Do not add
an eligibility report, separate planning-review log or coverage matrix.
Unchanged linked definitions need no ceremonial edit.

If a detailed trigger appears, expand only affected planning before that work
starts. Preserve useful analysis and evidence. Changing depth alone needs no approval.

### Writing the plan

Work that needs detailed planning follows this order. Reuse current inputs and
applicable checks; update affected parts when later work reveals a gap. Keep
the requested stopping point and actual implementation authority.

1. **Establish the inputs.** Read the relevant original requests,
   specifications and constraints. Identify the requested outcome, stopping
   point, source versions, actual decisions, existing progress and analysis
   boundaries.
   - Record the [requested items](../AGENTS.md#carrying-out-a-request) first,
     without a prompt reference. Then extract each obligation and its
     supporting conditions into a source-linked inventory in the owning
     documents, with exclusions and unresolved contradictions.
   - Separate confirmed requirements, observed behavior, inferred needs,
     proposals and unknowns.
   - Record observed behavior only where it affects a requirement, gap or
     check, and link its source instead of describing the code.
   - Do not infer that uninspected inputs are covered.
2. **Define observable outcomes.** For each requirement, specify acceptance
   details, normal behavior, applicable boundary and failure cases, and
   constraints. Mark each answer the user did not give as a
   [proposal](../AGENTS.md#carrying-out-a-request). Walk through the affected
   user or system flow from trigger to final result.
   - Use the [detail areas](#required-implementation-detail) to find supporting
     work the request does not name, and record why it is needed. Newly proposed
     commitments remain proposals until an actual scope decision covers them.
   - Plan [product-assumption checks](#testing-product-assumptions) where the
     outcome depends on use that has not yet been observed.
3. **Resolve the approach.** Locate the affected components and existing
   contracts. Specify behavior, interfaces, data changes and integration points,
   with feasibility, relevant alternatives and why the selected approach fits.
   - Choose the simplest approach that meets the requirements, including any
     load criteria. Add complexity for speed only where a measurement shows the
     need.
   - Investigate technical unknowns within current authority. Do not invent
     file paths, API contracts, limits or user decisions to make the plan appear
     complete. Label proposed elements and unresolved ones.
4. **Define executable work.** Give each work item its
   [declarations](#what-each-task-declares), with ordered actions and the
   applicable implementation details. Include setup, wiring, configuration,
   compatibility, documentation and delivery work the scope needs. Titles such
   as "implement API" or "add tests" alone do not define executable work. Steps
   and checklist entries do not automatically become separate tasks or files.
5. **Order and connect the work.** Identify what each dependency supplies, its
   provider and consumer, required version or contract and readiness condition.
   Include shared changes and integration work across task boundaries. Check
   for cycles, missing providers and incompatible assumptions. Separate work
   that can proceed from work blocked on a specific input or decision.
6. **Plan verification with the work.** Cover every acceptance detail and
   material failure or risk. For each, specify the scenario or input, expected
   observable result, check method, environment and fixtures, and responsible
   work item. Include integration and affected regression checks.
   - **Check through the real code.** Observe the result the request names and
     run every part of the code that produces it, code in other areas included.
     Use a [stand-in](WORKFLOW.md#actual-subject-and-stand-ins) only for what
     lies outside the repository or is not built yet.
   - Apply [claim-based verification](WORKFLOW.md#claim-based-verification) so
     that each check distinguishes a correct result from the relevant failure.
   - Use the [recorded check commands](DATA_MODEL.md#suggested-information) or
     known targets where available. Otherwise specify the check to create and
     how it will run. State unrun checks as planned, including any unavailable
     environment or permission.
   - Apply [check scheduling](CONTEXT_EFFICIENCY.md#check-scope-and-scheduling)
     to separate task, integration and release checks, with resource limits for
     costly runs. Schedule the
     [representative product inspection](WORKFLOW.md#visible-and-interactive-results)
     of a shared UI pattern or repeated asset before extending the treatment to
     the remaining instances.
7. **Trace the coverage.** Keep a coverage table like the one below, or an
   equivalent linked checklist, in the plan or owning work document. Start from
   the requested items and the source inventory, not from the tasks already
   written. Each input obligation and supporting acceptance detail must reach
   the applicable requirement, design, work and planned verification, or have a
   justified disposition.
8. **Audit from the sources.** Apply the
   [completion checks](#planning-completion-checks) against the original inputs,
   linked definitions and candidate plan. Repair omissions and check their
   effects. Report the reviewed versions and coverage result and include them in
   any commit message. Report completion only for the scope that passed. A
   narrower completed subset does not complete the original request.

| Source/requirement and condition | Design/behavior definition | Work and dependencies | Verification scenario and expected result | Disposition/open item |
|---|---|---|---|---|
| Link to original input and owning requirement/condition | Link to the relevant contract or decision | Link to the implementing and integrating work | Link to the planned check details | Covered, existing with evidence, proposed, deferred, excluded or unresolved; include reason and authority where required |

Supporting conditions need no separate item, and shared work may cover multiple
rows. "Covered" means planning coverage, not successful verification. Existing
implementation requires a baseline and applicable evidence; where evidence is
missing, plan the needed verification. A deferred or excluded label cannot
silently remove required scope. Preserve the requested boundary and identify
any decision needed to change it.

A new detailed plan uses this working order unless the project's existing
layout already presents the same information clearly:

1. [Position](DATA_MODEL.md#resumption-state) and next action.
2. Requested items and, apart from them, the agent's proposals.
3. Goal, scope and exclusions, baseline and source or decision links.
4. Input inventory and requirement/acceptance coverage.
5. Linked design and resolved implementation details, rationale and alternatives.
6. Ordered work links or owned work steps, dependencies and integration.
7. Verification scenarios, expected results, environment and coverage links.
8. Overall completion criteria.
9. Risks, unknowns, unresolved findings and remaining prerequisites, with
   resolution work and readiness impact.

This is a writing aid, not a mandatory set of documents. The
[Information model](DATA_MODEL.md#plans-and-tasks) governs ownership and file
boundaries.

### What each task declares

A resuming session reads these from the task instead of reconstructing them from
an earlier conversation. In a detailed plan, every task records its output and
trace, actions, write scope, inputs and completion checks. It records the rest
as far as the work needs it. These are content requirements, not mandatory
headings or front matter. The task's opening makes its outcome, requirement and
design sections, decided scope, input versions, approval, checks and next action
or blocker easy to find.

- **Output and trace.** The expected output, the requirement and design sections
  it serves and its prerequisites. A task file also links its parent plan.
- **Progress.** The current [state](WORKFLOW.md#task-states) and ordered actions.
- **Write scope.** The paths and logical resources the task may write, and no
  others.
  - Declare a newly required path, shared file or generated artifact before
    editing it.
  - Name excluded targets where an adjacent path would otherwise look in scope.
  - Necessity does not widen the scope. Inside the requested area, extend the
    declaration under the [change cycle](#change-cycle-and-propagation), or stop
    when that needs a decision the work does not have. A path in another area,
    or one that areas share, needs the
    [user's agreement](../AGENTS.md#carrying-out-a-request) first.
- **Inputs.** Links to the governing instructions, requirement and design
  sections, contracts, source files and prior outputs the result depends on.
  - Reading an input does not make it writable.
  - Do not restate its content or what reading it showed. A finding goes where
    [current state only](#current-state-only) puts it.
  - A missing, unreadable or changed input is a stop condition.
  - Reading something else is not a violation. Declare it when it turns out to
    carry the result, and reassess the task when it contradicts a declared input.
- **Shared paths.** Any declared path that another item also owns or consumes,
  and how this task may touch it. The normal answer is consume-only, with any
  unavoidable registration or integration edit named as such.
  - Where two items must both write a shared path, order them before either
    starts.
  - A defect in a shared component goes back to the item that owns it, under
    [between areas](COLLABORATION.md#between-areas). The consuming task's scope,
    review and evidence do not cover that component.
- **Completion checks.** The actual commands or check targets and their
  environment, referencing the
  [project entry and conventions](DATA_MODEL.md#suggested-information) where they
  exist. A resuming writer or a separate auditor then runs the same check. A
  check that cannot be named concretely is not yet a completion criterion.
  Naming a check does not [run it](WORKFLOW.md#verification-and-completion).
- **Execution mode.** What the work may presently produce: analysis and
  specification only, review output only, or implementation and its checks.
  - Derive it from the [decision in force](APPROVALS.md#preparing-and-recording-one-decision),
    and link the approval for implementation. While approval is pending, keep
    the scope in preparation or review and point to the missing decision.
  - A mode cannot grant permission. Correct it if it differs from the actual
    decision.
- **Sub-scopes authorized at different times.** Each with what it covers, its
  decision or plan approval, its write scope and exclusions, and its checks.
  - Keep the item's own mode at the narrowest current standing. One authorized
    part does not make the whole item implementable, and a later authorization
    does not widen the earlier ones.
  - Mark a sub-scope finished once it is.
- **Stop conditions.** The inputs, contracts, fixtures, authority and scope
  boundaries whose absence or change makes continuing unsafe or meaningless.
  Name them before they occur. They do not replace the
  [real blockers](../AGENTS.md#current-state-evidence-and-real-blockers): an
  unlisted condition is not permission to continue past it.

### Required implementation detail

Use these areas to find omissions in the affected scope. Record applicable
details in their owning sections; do not copy them into an applicability table
or write N/A for unrelated rows. Explain an exclusion when it could otherwise
hide a source obligation or material risk. State another exclusion only where
a reader would otherwise assume it is in scope. Write each exclusion once, in
the scope section; other sections link there. This checklist grants no
authority to add features. Domain-specific obligations from the inputs remain
required even when this checklist does not name them.

| Area | Details to resolve in the plan or linked owning specification/task |
|---|---|
| Behavior and flow | Actors/triggers, preconditions, ordered flow, states/transitions, success result, alternate paths, cancellation and repeated actions where relevant. |
| Inputs, outputs and interfaces | Producers/consumers, actual or proposed interface locations, fields/types, required/optional values, defaults, validation, bounds, response/error behavior and compatibility. |
| Data and lifecycle | Reads/writes, relationships, invariants, transaction boundaries, ordering, concurrent updates, persistence and applicable migration, retention or cleanup effects. |
| User-facing behavior | Loading, empty, success, validation and failure states; navigation, input preservation, accessibility and supported layouts/locales when applicable. |
| Failure and recovery | Invalid or missing input, missing resources, dependency errors, timeouts, partial success, retry/duplicate behavior and recovery without inconsistent state. |
| Access and protection | Relevant identity, permission and ownership checks; sensitive-data handling, trust boundaries and applicable abuse controls. Reference protected configuration without exposing values. |
| Integration and environment | Callers, consumers and shared contracts; configuration/defaults, dependencies/versions, setup, feature activation and compatibility with existing behavior. |
| Quality and operations | Applicable observability, diagnostics and operational failure handling. Where [performance matters to the deliverable](#performance-during-implementation), give applicable performance and resource budgets with their sources. For paths that require [load testing](WORKFLOW.md#load-testing), give the profile and any owner-set criteria. Identify required targets that are still unknown. |
| Delivery and maintenance | Applicable build/package, rollout order, migration/recovery, documentation and handover work, with specific external permissions kept separate from planning. |
| Verification | Normal, boundary, failure, access and regression scenarios as applicable; concrete inputs, expected results, method, environment and task coverage, including integrated behavior. |

Resolve consequential algorithms and ordering rules. Routine local coding
choices may remain with the implementer.

### Building from scratch

Check the plan by walking through the build using only the current project
documents. Start at the [project entry](DATA_MODEL.md#project-instruction-files)
and follow the overview to the relevant plans and their linked definitions.
Set aside the conversation, session memory, commit history and product code
when deciding what the documents explain.

Begin at the starting point the plan states.

- A project planned from an empty product tree starts there, with only the
  declared external inputs. Include shared foundations and every area, even
  parts already delivered.
- Work on an existing product starts from its declared baseline. Identify
  the version, interfaces and guarantees the work relies on. Limit the
  claim to that scope.

A product recovered at
[intake](#existing-project-intake-and-reverse-engineering) is an existing
product. Its intake version is the baseline. Walk an existing product
through from an empty tree only when the user asks for documents at that
level.

1. Identify what the project must do and how to recognize success and failure.
   Find the first action, the environment setup steps and required versions.
   Locate the source of each external input.
2. Follow the work in dependency order. Trace each required component, asset,
   configuration and initial data set to its creation steps or declared input.
   Check that each consumer can use its provider's output as specified.
3. Trace how the parts connect across areas. Find how to build, start and
   use the product. For each required outcome, locate the check, its inputs
   and its expected result. For a command that does not yet exist, find the
   work that creates it.

The plan is incomplete wherever the reader must invent required behavior,
contracts, data effects or verification criteria. For example, a link to a
working service cannot supply its missing contract. Fill gaps in the owning
documents and repeat the affected part of the walkthrough. This review
creates no product files and runs no product checks.

### Planning completion checks

For detailed planning, perform these distinct checks; compact plans use the
review under [choosing planning depth](#choosing-planning-depth). Rereading only
the plan or asking generally whether anything is missing is insufficient.
One writer can run these checks. No fixed number of review rounds is required.

| Check | Passing condition |
|---|---|
| Original inputs to inventory | Each relevant request, requirement, supporting condition, constraint and decision in the inspected sources is represented. Check the originals independently of the drafted inventory; report any unavailable source and its impact. |
| Inventory to implementation and verification | Every included obligation or acceptance detail has concrete design, work and check coverage. Each work item traces back to scope or a justified supporting need; exclusions and deferments respect actual authority. No unexplained empty cells or umbrella task titles stand in for detail. |
| Plan back to the request | Each rule about what the product allows, refuses, shows, stores or charges traces to an original input or a user decision for this case, or is marked as a proposal, also in the design and planned checks. The [message to the user](../AGENTS.md#carrying-out-a-request) shows every proposal and each change outside the requested area. |
| Checks to the real result | Each requested result has a check that observes it through the real code that produces it. Every stand-in is named, with the reason the real part cannot run. |
| Scenario walkthrough | Follow normal, alternate, boundary and failure flows through the affected components and task handoffs. Applicable checklist details have definitions, compatible contracts and expected results; include interactions between requirements. |
| [Build from the documents](#building-from-scratch) | A new agent can trace the entire planned scope from the stated starting point to a working, integrated result and its checks. No step assumes an undocumented product artifact or decision. |
| Executability and order | Each task has its [declarations](#what-each-task-declares). Dependencies have providers and readiness conditions; order is feasible and integration work is included. Check scheduling identifies where task, integration and release evidence is obtained, with resource limits for costly checks and representative product inspection where applicable. |
| Unknowns and decisions | Apply the disposition rules below; consequential scope or design unknowns are resolved for any scope claimed complete. Remaining prerequisites have resolution actions, timing and affected dependents. |
| Document consistency | Apply [document validation](DATA_MODEL.md#document-validation), including links to owning definitions and consistency with source versions. |

Classify remaining unknowns explicitly:

- An unknown that can change required behavior, acceptance, public contracts,
  data effects, the chosen approach or task feasibility blocks completion of
  the affected implementation plan. Record an investigation or decision action,
  who can answer it, expected output and affected work.
  An investigation plan may be complete for its own requested scope; it does
  not complete the dependent implementation plan. Do not hide this gap as
  "TBD during implementation."
- A later execution prerequisite, such as an environment becoming available
  or a specific deployment permission, may remain open when two conditions
  hold. First, its required state, resolution action, needed-by point and
  dependent work are clear. Second, it does not conceal an unresolved scope or
  design choice. Planning completion does not mark that work execution-ready.
- A routine local implementation choice may remain open when its constraints
  and observable result are fixed and it cannot change the reviewed commitments.

Track follow-up under the [open-item lifecycle](WORKFLOW.md#open-item-lifecycle).
These dispositions describe impact, not lifecycle states. An OPEN or WAITING
execution prerequisite can be compatible with a complete plan. Before removing
a planning gap, check the resolution evidence and its propagation into the
affected plan. Deferral or a status label alone does not satisfy a check.

Fix the actual gaps these checks find, and recheck affected coverage and
dependencies. Keep only unresolved findings and remaining execution
prerequisites, as open questions in the plan. Reuse unaffected review evidence.
Do not:

- restart the entire plan for wording preferences;
- stop after an arbitrary retry count;
- declare completion because a checklist was filled without checking its
  linked content.

If essential input is unavailable, report the incomplete scope and needed input
honestly. Subsequent source or scope changes reopen the affected coverage checks
under the existing change rules.

### Testing product assumptions

Separate specified behavior from assumptions about its usefulness, usability
or balance. Implementing the specified values does not establish the intended
experience. Keep each consequential assumption with its owning requirement,
design or open item; no separate hypothesis register is required.

Plan the smallest authorized experiment or representative flow that can inform
the affected decision. Record the following in the owning plan or task:

- The assumption and the decision or dependent work it affects.
- The method, representative inputs or participants, and observations needed.
- The decision criteria and their source, or the criteria still to be decided.
- The responsible work and when the evidence is needed.

Schedule the check before expanding work that depends on the unconfirmed
assumption. An actual decision may defer it; record that decision, the risk
and the later checkpoint. Do not present an estimate or agent preference as
observed user experience.

Apply the [unknown dispositions](#planning-completion-checks) when the assumption
can change required behavior, acceptance or the approach. Calling it a hypothesis
does not make an incomplete implementation plan complete. Apply the
[implementation boundary](WORKFLOW.md#when-implementation-starts) to experiments.
Record what the experiment establishes and its limits.
[Verification](WORKFLOW.md#verification-and-completion) still
distinguishes agent review, observed use and customer acceptance.

## Comparing project documents and code

Start with the project goal and the question being asked. Compare the affected
behavior and its dependencies in both directions if any condition below applies.

- The user asks to analyze existing behavior.
- A conclusion or next step relies on behavior outside the plan's declared
  baseline, or on behavior that no
  [applicable evidence](CONTEXT_EFFICIENCY.md#reuse-and-verification) covers.
  Either gap alone is enough.
- Relevant code or documentation has changed since the version covered by the evidence.

For behavior delivered by an earlier task, use its tested version as the
baseline. The results of its passing completion checks supply evidence only
for what they covered. If no condition applies, reuse the evidence without
repeating the comparison.

When comparing, use the versions under review.

1. **Documents to code.** Follow each relevant requirement and acceptance
   criterion through the design or contract to the code, configuration and
   checks that implement or exercise it. Identify missing or divergent paths.
2. **Code to documents.** Trace the behavior you find, including side effects
   and failure paths, back to its governing decision or contract. Distinguish
   undocumented behavior from a confirmed requirement or defect.
3. **Observed results.** Compare available execution evidence with both the
   implementation and the intended outcome. Distinguish what you read, what
   was run and what the results actually establish.

For material findings, cite the versions, document sections, code locations
and evidence another reader can check. State what remains unknown when a
source or check is missing. Respect [source designations](#non-authoritative-inputs)
and apply [input precedence](#input-precedence) to disagreements. Never
silently change a requirement to match code or infer permission to fix a gap.
For a review alone, report findings without edits.

Keep the [document walkthrough](#building-from-scratch) independent. Code
cannot fill a missing step in that check. A report confined to recorded
[status](WORKFLOW.md#status-and-trace-reporting) needs no new code survey.

## Existing project intake and reverse engineering

Record the intake commit, or keep a versioned copy without Git, and identify
dirty/unknown work before editing. Record each finding where it is owned:

- in the [project overview](DATA_MODEL.md#document-organization), the intake
  commit and the analysis boundaries with the available sources;
- in the [project entry](DATA_MODEL.md#suggested-information), the observed
  stack and build, test and check commands;
- in each area's plan, at its [position](DATA_MODEL.md#resumption-state),
  actual progress and known verification and deployment status.

The overview states no progress. Leave the deployed version and undeployed
commits out of it.

Existing documents and tools remain inputs; resolve conflicting project rules
explicitly. Some material is kept for communication, superseded by a later
decision or scheduled for replacement. Such material is designated under
[non-authoritative inputs](#non-authoritative-inputs) rather than treated as a
source of requirements.

Use the [comparison](#comparing-project-documents-and-code) to recover
requirements and design from code, configuration, tests, interfaces and
attributable product documents. Keep the following statements distinct.

| Kind of statement | How to record it |
|---|---|
| Observed implementation | Source location, revision and observed behavior; state whether it was read or executed. |
| Inferred intent | Supporting evidence, uncertainty and any clarification needed from the user. |
| Confirmed requirement | Actual decision or authoritative source and acceptance criterion. |
| Contradiction or unknown | Conflicting sources, missing information and affected conclusions. |
| Proposed target | Explicit desired change and its difference from the current implementation. |

This recording recovers definitions that no owner holds. Later planning links
those definitions and records only gaps against them. It does not survey the
code again into its plan. That plan starts from the intake version, under
[building from scratch](#building-from-scratch).

Code is not proof of the original business intent, correctness or acceptance.
Tests found in the repository are not tests that have passed. Do not turn
existing code into a retrospectively approved plan or reset completed work.
Plan the remaining work from the actual baseline and report analysis coverage.
Running unfamiliar code requires a suitable environment and applicable scope;
static recovery does not require executing it.

## Execution order

Follow user priorities subject to real dependencies. Explain a material
tradeoff when priority and feasibility conflict. Refine plan-level grouping,
ordering and dependencies in the plan. Refine a separately managed task in its
owning task file. The plan updates its links rather than holding a second
definition.

## Performance during implementation

Apply these rules per deliverable. Performance matters when response time,
throughput or resource use affects a requirement or the deliverable's
intended use. Expected traffic or data volume can establish that need even
without a numeric target. For other deliverables, skip performance analysis,
measurement and testing without recording an exclusion.

Choose an efficient implementation within the planned goal, requirements,
contracts, behavior and completion checks.

Avoid unnecessary work and resource use as data or traffic grows.

- Repeated queries or remote calls that can be batched.
- Full reads or copies where a bounded read suffices.
- Quadratic or worse processing where a cheaper algorithm produces the same result.
- Unbounded memory, queues or result sets.
- Blocking calls on a request path or another hot path.

Where work can change how a loaded path performs, the implemented result must
then pass [load testing](WORKFLOW.md#load-testing).

### Choosing the implementation path

Use the work a [loaded path](WORKFLOW.md#load-testing) must do as the basis
for choosing its implementation. A CSV export must read every row it emits.
Batched reads and streaming output can keep its buffers bounded as the row
count grows.

1. Identify the computation, reads, writes and memory needed to produce the
   required result at the expected load.
2. Compare realistic approaches by their cost per operation and how it grows
   with data or traffic. Consider round trips, data moved, peak memory and
   time spent waiting.
3. If analysis leaves a material difference uncertain, measure the competing
   approaches under the same load and environment. Choose the approach that
   keeps costs lowest as the expected workload grows. When costs are similar,
   choose the simpler one.
4. Before running the load test, state how the relevant costs should change
   as load increases. Justify that expectation from the required work and
   the comparison. Put the comparison and the reason for the choice in the
   commit message.

Add complexity for speed, such as a cache, only where a measurement under load
shows the need. Claim an improvement only with a
[measurement](CONTEXT_EFFICIENCY.md#accountability-and-tool-limits).

## Baselines and review boundaries

Use commits or versioned copies sufficient to identify the basis for
dependent work. Keep the decided scope in its owner under
[Approvals](APPROVALS.md#preparing-and-recording-one-decision).
Do not require hashes or a fixed record format solely for ceremony.

When a version changes, assess whether existing decisions and evidence still
apply, under [verification reuse](CONTEXT_EFFICIENCY.md#reuse-and-verification).
Replace or remove evidence that does not. Keep a failure that still stands,
under [current state only](#current-state-only).

### Current state only

Project documents hold where the work stands now, as
[AGENTS](../AGENTS.md#current-state-evidence-and-real-blockers) lists it. They
hold nothing that only records how it got there. Version history, in Git or the
designated tracker, carries that; link the commit or version where current work
depends on it.

A document should not grow merely because time passes. A finished
[compact correction](DATA_MODEL.md#minimum-documentation-for-a-small-change)
adds no delivered scope: it restores behavior the area's definitions already
state. Its working note is therefore not part of what stands now. An area's
tasks stay, finished and cancelled ones included, because they show other
writers what the area delivered and what it dropped.

Requirements, designs, contracts, plans and tasks are decisions. State their
decided outcome, scope and constraints directly, with only the rationale later
work needs. Link necessary sources instead of reproducing discussions or a
decision's history. Update the owning document in place when a decision changes.

| Content | Handling |
|---|---|
| Checks run and their results, the starting state and handoff notes | Report them. Keep them at the [position](DATA_MODEL.md#keeping-it-current) until the commit message carries them. The owner of a planned check shows only its [standing](WORKFLOW.md#check-status). |
| History | Write none: no change notes or dated entries; no reopening, withdrawal or amendment notes; no session diaries, history files or archive snapshots. |
| A decision overturned by a later one | Delete it and record the decision in force in its place. Where no new decision replaces it, record the user's cancellation or withdrawal as the decision in force. Update what relied on it under the [change cycle](#change-cycle-and-propagation). |
| A superseded instruction or contract | Replace it with the current one. |
| A finished or cancelled task | Keep it where it is owned, with its [state](WORKFLOW.md#task-states), and never delete it. A compact correction's note follows its own row below. Its scope, steps and completion checks stay readable, so other writers can see what was done and a [withdrawn pass](WORKFLOW.md#pass-withdrawal) can reopen it. A finished task is not frozen: when a later decision changes something it states, update it in place like any other document, without a change note. A change to what its checks verified is [new work](WORKFLOW.md#adding-scope-to-finished-work). Move any decision later work still needs to its owner and link it from the task. |
| Finished work in a plan | Keep the plan and never delete it or its finished steps. Mark a step that the plan itself holds as done there. Once the plan's completion criteria pass or its cancellation is recorded, mark the plan's work as finished or cancelled and move lasting decisions to their owner. Having no task left to do does not by itself meet those criteria. A finished plan can still be updated in place, and new work in the area adds to it under [adding scope to finished work](WORKFLOW.md#adding-scope-to-finished-work). The plan links those owners. |
| A finished compact correction's note | Mark it DONE and keep it until a commit holds the note in that state. After that, remove it the next time its plan is edited, together with its approval record. Make no commit only to remove it. Whatever the note alone owns and still stands stays in the plan: a check definition, the expected behavior it verifies, a failure. Before removing it, repair any link to its anchor, a tracker item's included. A [withdrawn pass](WORKFLOW.md#pass-withdrawal) brings the note back from version history. The plan file itself is never deleted. Without Git, keep the note, since no history holds it. A cancelled correction's note is a cancelled task and stays, as the row above says. |
| Investigation, survey and review results | Put them in the commit message or the report. Keep only what they produce: a decision, work for a gap, an open question or a failure that still stands. Keep no reading lists. Describe current code only where no design owns that behavior yet, as at [intake](#existing-project-intake-and-reverse-engineering). |
| An answered open question | Put the answer in its owning definitions, then delete the question under the [open-item lifecycle](WORKFLOW.md#open-item-lifecycle). |
| A failure | Keep it while it still stands or a decision in force rests on it. A failed check stands until a later check of its scope passes, or until an actual user decision removes its subject from scope. The same holds for a finding that overturned a pass and for an incident not yet repaired. |
| A record an external process requires | Keep that process's format and retention rules. Examples are approval records, issued reports and delivered verification evidence. |

Without version history, the versioned copy kept at
[startup](../AGENTS.md#startup-and-context) is the only earlier version.

## Input precedence

Work inputs conflict routinely. A current instruction, a received
specification, an approved contract, the code as it runs, provisional material
and the agent's own proposal rarely agree. Where the owning project records no
precedence of its own, rank them:

1. The user's current instruction and the scope and constraints it records.
2. Received specifications and the approved changes to them.
3. Approved requirements, design decisions and interface contracts.
4. Current code, configuration and tests, as evidence of present behavior.
5. Provisional material such as mock-ups, samples and drafts, as reference for
   what nothing above specifies.
6. The agent's own proposal, until it is decided.

The ladder decides which input to follow so bounded work continues; it does not
hide the conflict. Record the divergence where the losing input is owned, and
apply the [change cycle](#change-cycle-and-propagation) when the correct
reading changes a commitment. A lower rank does not overtake a higher one by
being newer, more detailed or easier to implement. Detail found only in
provisional material does not become a requirement. Current behavior that
contradicts an approved contract is a defect to report, not a specification to
preserve.

The ladder ranks inputs, not authority, and it ranks what to follow rather than
what is true. It does not settle a
[material change](APPROVALS.md#material-changes), a high-risk action, a missing
required input, or contradictory evidence about whether something actually
works. Those remain [real blockers](../AGENTS.md#current-state-evidence-and-real-blockers)
for the scope they affect. Where applying the ladder would decide one of them,
stop and resolve it as an [open item](WORKFLOW.md#open-item-lifecycle) instead.

## Non-authoritative inputs

A project can designate an input as non-authoritative for development:

- material kept for communication, reporting or reference;
- a source that a later decision has superseded; or
- an implementation the current work replaces.

Record the designation and the material it covers once in the owning overview
or plan, and keep the material itself in place.

A non-authoritative input is not a requirement, scope boundary, acceptance
criterion or verification evidence. Do not derive work from it, synchronize
project documents to it, or raise its divergence from the product as a defect,
conflict or blocker. It becomes a work subject only when the user explicitly
requests work on that material, in its own context.

The designation is bounded. It does not apply to an input the project still
depends on. A contract, an external control, an authorized customer statement
and a current owning instruction stay binding wherever they are kept. An
earlier version that dependent work still names as its
[baseline](#baselines-and-review-boundaries) stays identifiable in version
history. Where actual reliance is unclear, resolve it as an
[open item](WORKFLOW.md#open-item-lifecycle) instead of assuming either reading.

## Change cycle and propagation

Apply the [material-change criteria](APPROVALS.md#material-changes) against the
actual authorized scope. Record the impact assessment once in the owning
plan/work document and reference it from affected items. Identify the change and baseline, affected owning paths and
reasons, required updates/work/checks, and the basis for reusing existing content
or evidence. Follow consumers, shared contracts and dependencies across
requirements, designs, plans, tasks and verification, including effects on
acceptance, data, authority, blockers and delivery commitments. An unchanged file
is not proof of no impact. Broaden investigation when links, baseline coverage
or effects are uncertain. Group unaffected content with a common reuse basis;
do not require a separate impact report or an N/A row for every project document.
Assign required corrections under [between areas](COLLABORATION.md#between-areas).

1. Identify the prior baseline and the applicable decided scope.
2. Assess feasibility, alternatives, uncertainty and effects on behavior, data,
   dependencies, effort/schedule, verification and delivery.
3. Update affected owning definitions into a reviewable current version.
   Implementers must not have to reconstruct current instructions from a chain
   of change notes. Mark uncovered commitments as proposed until an actual
   decision covers them. Identify affected and reusable work.
4. Recheck affected planning and dependencies. Keep the
   [build order](#building-from-scratch) usable from the current definitions
   after a change, including when earlier steps have been superseded.
   Reuse approval for covered refinements. For a
   [material change](APPROVALS.md#material-changes),
   present the revised plan and obtain approval only for the affected scope.
5. Implement approved work when its real prerequisites are ready.
6. Verify changed outputs and affected dependencies. Reuse applicable evidence,
   and state the applicability assessment in the commit message.
7. Update remaining obligations and the current position under the
   [summary update rules](DATA_MODEL.md#summary-ownership-and-updates).
   Reassess affected [open items](WORKFLOW.md#open-item-lifecycle), propagate
   answers and reopen items whose basis no longer holds.

Propagation is complete when all of these hold:

- affected definitions, references and summaries are current;
- required checks for the requested stage are accounted for;
- remaining blockers/obligations have next actions.

Review actual results before claiming implementation complete.
Do not revisit unaffected documents without a new impact, contradictory evidence
or a required project check.

Keep this trace in the owning plan or work document while the change is in
progress. Delete it once propagation is complete; the current definitions and
the commit message carry it under [current state only](#current-state-only).
A separate CHANGE/CR record is needed only when an agreed project or external
process requires it.

### Conversation decisions and current instructions

When the user settles a question or changes a prior decision in conversation,
record the decision and its covered scope in its owner under
[Approvals](APPROVALS.md#preparing-and-recording-one-decision).
Replace the superseded instruction there. Update the affected owning definitions
and the work item's current basis before the next action that relies on the
decision, and before handoff or completion. A commit message cannot replace the
current owning instructions.

Then find what still states the old decision. Search all project documents for
the same name, amount, date or state in each wording they use. Sentences wrap
across lines, so read each match to the end of its sentence before judging it.
Correct every overturned sentence in the requested area. Report one elsewhere
with its location, and correct it only if the user agrees; until then record it
under [while work waits](COLLABORATION.md#while-work-waits). Do not present the
old definition as current or claim propagation complete. In a report-only
request, describe the needed amendments without editing files.

### Discoveries during implementation

Implementation can reveal that a planned approach or assumption is wrong. Apply
the change cycle to the affected work, record the observation and reopen its
planning/readiness assessment when needed. Use the
[unknown dispositions](#planning-completion-checks) to distinguish these cases:

| Discovery | Next action |
|---|---|
| A library or existing component may behave differently from the plan | Inspect the relevant version or perform an authorized, suitably isolated experiment with a stated question, boundaries and expected evidence. A bounded investigation may proceed while the dependent implementation plan remains incomplete. Record observations, then revise the approach and affected checks before resuming that implementation. |
| A load test shows that the planned approach cannot meet its load criteria | Revise the approach within the planned behavior and contracts, then update the affected plan and checks. If only a change to the goal or the criteria could meet them, show the measured results, cause and alternatives to the user. Do not weaken either to pass. |
| Observed behavior leaves a material outcome undecided, such as whether a missing API total means zero or an error | Show the source conflict, alternatives and affected work to the user. Do not invent the contract to finish the plan. Continue independent covered work. |
| A local coding choice changes while behavior, contracts and checks remain valid | Choose within the established constraints without another approval. Update instructions only where the choice changes their facts or dependent work. |

Plan only the experiment needed to answer the question. Its execution needs
matching authority under the [implementation boundary](WORKFLOW.md#when-implementation-starts)
and applicable security controls. Its result establishes only what it exercised.
Product acceptance remains separate. Reuse unaffected planning and
verification instead of restarting the whole project for a local discovery.
