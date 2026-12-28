# Project Information Model

This is the detailed standard for project document organization, identity,
paths, exceptions and validation under
[AGENTS.md](../AGENTS.md#document-organization). Other guidance links these
definitions.

This file is long; do not load it whole. Pick the sections for the work from
the table below and read only those. Locate each by its heading text: for
example, search for `## Item identity` and read to the next `## ` heading.
Follow a link into another section only when the rule being applied depends on
it. Every section that applies to the work remains mandatory; a section that
does not apply is not required reading.

| Work | Sections to read |
|---|---|
| Create, name or rename a project document | [Identity scope](#identity-scope), [Item identity](#item-identity), [Document paths](#document-paths), [Path checks](#path-checks-and-verification-reuse), [Document validation](#document-validation) |
| Decide whether something is a separate item | [Item boundaries](#independent-items-and-supporting-detail) |
| Document one bounded correction of established behavior | [Minimum documentation for a small change](#minimum-documentation-for-a-small-change) |
| Write or update an overview, plan or task | [Document organization](#document-organization), [Plans and tasks](#plans-and-tasks), [Summary ownership and updates](#summary-ownership-and-updates) |
| Record or follow up an unresolved question | [Open items](#open-items) |
| Start, update or resume documented work | [Resumption state](#resumption-state) |
| Several teams, shared paths or an external tracker | [Area overviews](#area-overviews), [Path checks](#path-checks-and-verification-reuse), [External work trackers](#external-work-trackers) |
| Check documents before a completion claim | [Document validation](#document-validation), then the sections its rows name for the changed content |
| Keep a consumer-required name, write project or subtree instruction files, or adopt or sync the harness copy | [Required-name exceptions](#required-name-exceptions), [Project instruction files](#project-instruction-files), [Harness copy](#harness-copy), [Path-scoped instruction files](#path-scoped-instruction-files) |

Reference existing non-Markdown records, product files such as `package.json`
and original evidence such as logs in their own formats. Do not convert or
delete them automatically. Summarize verification in the commit message, or in
Markdown for a failure that still stands, and link those original artifacts.

<a id="id-scope"></a>

## Identity scope

Project Markdown deliverables use their canonical paths as identity under
[item identity](#item-identity). This includes overviews, requirements, designs,
plans, tasks, decisions, research and verification.
Use semantic paths for new work. Do not create sequential document or item IDs.

Harness policy, framework overviews, exception guidance and agent instructions
keep meaningful or consumer-required names. They need no project folder mapping
or identity registry, here or in a project's [harness copy](#harness-copy).
Maintain harness guidance under [policy maintenance](../AGENTS.md#harness-policy-maintenance).
A project's own [instruction files](#project-instruction-files) also keep their
required paths without an exception entry. The project owns those files.

Preserve existing filenames, IDs and externally required identities.
This policy change does not authorize migrating existing project records.
Examples in harness guidance illustrate paths; they do not create project items.

## Suggested information

| Information | Minimum useful content |
|---|---|
| Project overview | What all areas share: the objective with its [goal items](#goal-items), baseline, shared conventions, links to shared definitions and the list of areas. |
| Project entry | Stack and runtime versions, build, test and static-check commands with where each runs (such as locally or in CI), the top-level code layout, writer rules no other record owns and any [model roster](CONTEXT_EFFICIENCY.md#project-model-roster). The project's [root instruction file](#project-instruction-files) owns these. |
| Project conventions | Integration/branch model, quality criteria and shared verification environments, such as staging or a live-equivalent environment. The project overview owns these. |

Record entry and convention facts that are actually decided or observed, with
their source/version. Record each when it is decided or found at intake, not as
a placeholder, and mark an undecided one as undecided. Other records,
including verification records, link them instead of copying them.

Other records take their content from the rules that own them:

- requirements and design from the
  [stage contract](DEVELOPMENT_METHOD.md#stage-contract);
- plans and tasks from [plans and tasks](#plans-and-tasks);
- decisions from [Approvals](APPROVALS.md#preparing-and-recording-one-decision);
- open items from [open items](#open-items);
- verification from [verification](WORKFLOW.md#verification-and-completion);
- change trace from the
  [change cycle](DEVELOPMENT_METHOD.md#change-cycle-and-propagation);
- intake from
  [existing-project intake](DEVELOPMENT_METHOD.md#existing-project-intake-and-reverse-engineering);
- contract-required handoff documents from [handing over](#handing-over).

## Document organization

Use a project overview for shared context and navigation, with independently
scoped documents grouped by [area and purpose](#folders-by-area-and-purpose).
The agent records the document root and folder mapping, reusing established
project conventions.

Areas are the units the overview lists. An area is one deliverable and one
business function. Orders in the mobile app are one area, and orders on the PC
website are another. A deliverable is built and delivered on its own, such as a
mobile app, a PC website, an admin site, an API server or a batch job. A
technical layer inside one deliverable, a feature or a screen is not an area.
In a project with one deliverable, the areas are its business functions.

A project with several areas must not keep one accumulating file per document
type for the whole project; each area has its own.
Each area has one requirements document, one design document, one
plan and one verification document. Create each when the area's work reaches
that stage, not as a placeholder for a later stage; the verification document
starts when its checks are first planned. Features of the area are sections of
those documents, each with its own anchor, not separate files. A feature added
to the area later adds sections to the same documents. Give a plan, task,
contract or check its own file only when it is planned, assigned or delivered
separately, under [related work](#related-work-and-supporting-detail). For
example, an area whose frontend and backend are planned separately has one
plan file for each. Shared definitions or work keep one owning file linked by
all covered areas. A cancellation period that both the mobile app and the PC
website follow is one example.
Only one bounded correction of established behavior follows the
[compact documentation](#minimum-documentation-for-a-small-change) exception.

The overview holds what all areas share: the objective with its
[goal items](#goal-items), shared project context, links to shared requirements
and architecture, the baseline and an index of areas. It also records the
document root, folder and file name conventions and shared ownership boundaries.
It records the [project conventions](#suggested-information) once they are
decided or observed, and states an undecided convention as such. It links the
project entry for the stack and check commands.

Write an area's index entry once, when the area is defined: its name, a one-line
scope, the path of its document folder and where its code lives. Do not link the
area's documents there or say which of them exist. The folder and the file name
convention lead to them, such as `mobile/order/order-plan.md`. The area's plan
links the files split out from the area and states what the area depends on in
other areas. Follow the plan for current status under
[summary ownership](#summary-ownership-and-updates).

Use requirements as the primary basis for separating product scope under the
[item-boundary rules](#independent-items-and-supporting-detail). Connect design,
planned work and verification to the requirements they cover. Keep supporting
detail within its owning document role and link the other roles' definitions.
Length alone does not create a new item; use sections and navigation
when accumulated supporting detail obscures scope, decisions or evidence.
Record the chosen boundaries and rationale briefly in the area's plan or work note.

Write each document so its next reader can scan it:

- Keep table cells to short facts. Put rules, conditions and reasons in lists
  or prose.
- State ownership boundaries once, in the overview or the owning section.
  Elsewhere, link the owner where the text relies on it.
- A plan or task should let its next writer find scope, next action and checks
  in one reading.

Every area document links back to its overview and applicable shared specifications.
Connect requirements and acceptance criteria to the covering design, planned
work and planned checks. Use descriptive file or section links, optionally
in a compact trace table.
Links may be many-to-many: several plans can implement one requirement, and a
shared design can support several features. State cross-area dependencies and
the relevant input versions in the plan.

Edit the overview only when something all areas share changes:

- a goal item;
- the list of areas, or an area's scope line, folder or code location;
- a shared contract or shared document that it links;
- the document root or a folder or file name convention;
- an ownership boundary between areas;
- a project-wide decision or convention.

Such an edit changes a shared document and
[needs the user's agreement](../AGENTS.md#carrying-out-a-request). None of
these is a reason for it: an area's first document, a feature or a separate
file added to an area, a dependency on another area, a task state change or
progress. Where an existing overview links area documents, keep those links and
add no new ones.
When scope changes, update the owning detail and affected links, keeping the
decisions and evidence that still apply. New work uses
these boundaries even when earlier work lives in a large file; reference that
baseline. Do not automatically split, move or rewrite existing records merely
to adopt the layout. A requested stage still ends at its own outputs. Before
removing or renaming a heading or anchor, repair its links under
[moves, splits and merges](#item-identity).

### Goal items

State the objective in the overview as goal items: what must be true for the
project to be finished.

- The user sets the items. Propose an item, or a change to one, and mark it as
  a proposal until the user decides. Where an existing overview has no items,
  propose them the next time the work edits it.
- Record no progress here. Derive it from the plans when someone asks, under
  [status reporting](WORKFLOW.md#status-and-trace-reporting).

A [compact work document](#minimum-documentation-for-a-small-change) that serves
as the overview needs only its bounded objective.

### Summary ownership and updates

Keep each current fact in one owning location, within a file as well as across files:

- Requirements own expected outcomes and acceptance criteria.
- Designs and contracts own behavior and structure.
- Plans own order, dependencies and overall completion criteria.
- Work items own execution state, execution mode, immediate next action and
  dependency links. Shared decisions may be inherited by reference.
- Verification records own planned checks and failures that still stand; open
  items own unresolved questions until their answer is in its owner.

[External work trackers](#external-work-trackers) and
[compact corrections](#minimum-documentation-for-a-small-change) state their own
ownership.

The overview leads to each area's folder, and a parent plan links its child
plans, which hold each [position](#resumption-state). Neither repeats child
statuses, execution modes, blocker explanations, next actions or pass counts.
Update a parent plan when its own scope, dependency, navigation or decision
changes, not for a child status change alone. For the overview, apply
[document organization](#document-organization).

For a progress request, derive the answer from the owners at that time under
[status reporting](WORKFLOW.md#status-and-trace-reporting). Refresh a required
current view the same way. A kept report is a deliverable at its source version:
it supplies no current readiness and is not rewritten to match later events.

When affected work exposes an old duplicate current claim, replace it with an
owner link, without launching an unrelated document migration. Before relying on
a current fact, follow its owner link. Resolve discrepancies as in
[taking over](#taking-over).

### Area overviews

Split navigation into area overviews when one project overview no longer works
as a readable index or shared edit point. For example:

- several teams or work streams edit it concurrently;
- its unit index obscures current scope;
- subsystems, services or repositories progress independently.

Size alone is not the criterion. Record the split and its reason in the project
overview.

The project overview remains the root. An area overview has its own canonical
path, links back to the root and follows the same organization rules for its area.

| Content | Owning overview |
|---|---|
| Objective and goal items, shared constraints and specifications (or links), document root and shared folder mapping, area index | Project (root) overview |
| Index of its units, with entries like those in the root overview, and area-specific folder conventions | Area overview |
| Detailed definitions, decisions and evidence | Owning item documents, as without areas |

Each area index entry links the area overview. Area folder extensions must not
redefine a shared path or duplicate an owning definition. A requirement or
design used by several areas has one owning definition. Keep it at the root or
in a designated owning area, and link it from the others. Current-state links
lead downward to their owners; apply
[summary ownership](#summary-ownership-and-updates). An area may nest further
only when it meets the same split criterion.

Any change to the root overview, or to an area overview that covers several
areas, is a change to a shared document, which
[needs the user's agreement](../AGENTS.md#carrying-out-a-request). New areas can
start with their own overview. Moving existing index entries out of an
established overview is a reorganization. It needs a matching request and
repairs affected links.

## Plans and tasks

A plan organizes an outcome across work items. A task is a concrete output that
the actual work assigns and completes as a separate unit. What a plan contains
is under [writing the plan](DEVELOPMENT_METHOD.md#writing-the-plan), and what a
task records is under
[what each task declares](DEVELOPMENT_METHOD.md#what-each-task-declares).
Every plan opens with its [position](#resumption-state).

A project can use general, backend or screen implementation plans. API
contracts and screen specifications are inputs to plans, not plans themselves.
Preserve established project meanings where they differ.

Keep decisions that outlast the work in a design or specification owner. These
include contracts, data rules and state transitions; the plan links them. Where
an established plan already holds them, keep them in their own sections.

Each task has one owner, in one of two forms:

- a section of its area's plan, with a stable anchor. This is the default.
- its own file, where it is planned, assigned or delivered separately under
  [related work](#related-work-and-supporting-detail). The plan then links
  the file and does not repeat its state.

Having its own completion state is no reason for a file. Implementation steps
serving the output stay with the task. Where no task is needed yet, the plan or
stage document carries the work; do not create a placeholder task.

### Plans, tasks and their files

Keep each task's definition and execution status with its owner and nowhere
else, also when several plans share the task. Where a designated
[external tracker](#external-work-trackers) owns task status, it replaces the
Markdown state.

A parent plan may organize child plans, such as area or work-stream plans. The
parent owns the cross-plan goal, the scope split between children, integration
work, ordering between children and overall completion criteria. Each child owns
its own scope, tasks and checks.

The parent's planning completion checks cover that cross-plan content. They
reuse a child's passed planning checks for its stated scope and versions, and
recheck a child whose inputs changed. Completing every child does not complete
the parent outcome while integration work or parent criteria remain.

Record the actual edit scope in the task. Two tasks may work in one directory
when their file and resource boundaries are clear.

## Resumption state

Anyone must be able to continue the work from the project documents alone. Each
area's plan therefore opens with its position: where the work stands. Keep it
from the first step of documented project work, even when one session should
suffice.

### Where the position lives

Keep the position in one place, at the start of the plan that owns the work.

- Before a plan exists, the current stage document opens with it.
- A standalone work item without a separate plan holds its own.
- A parent plan holds the position of its own integration work and links its
  child plans for theirs.
- Overviews and entry files lead to the plans and state no progress.

Say which existing item you take a request to mean. When the request names no
item, read the start of the plan of the
[area the user named](../AGENTS.md#carrying-out-a-request), or of the plan in
each area folder the overview lists while none is named. Present the candidates
before editing when several could match. Do not create a new item merely because no description
matched.

### What the position holds

Give the current item and its
[requested items](../AGENTS.md#carrying-out-a-request), the first sections to
read, in order, and any next item in sequence. Then give the following. Link
each fact that another section or document owns.

- The item's state, execution mode, applicable decision, prerequisites and
  blockers, and any release, acceptance or closure conditions.
- The first unfinished step, what remains to check, and the actions and check
  definitions for it.
- For a partial step, what is already in place and how to check any uncertain
  effect before retrying.
- For work that must wait, what would allow it to continue.
- Until the work is committed, the starting state and
  [handoff notes](#handing-over). They stay here even when the position has
  moved on to another item.

Keep each fact once. A short reading list is enough. Keep no second status
table, no log of past positions and no finished items beyond those uncommitted
notes. Link a commit only where the next action depends on it.

A position establishes no permission, readiness or pass. The actual decision
and evidence govern under [Approvals](APPROVALS.md#preparing-and-recording-one-decision)
and [verification](WORKFLOW.md#verification-and-completion).

### Keeping it current

**Write first, then act**, as
[carrying out a request](../AGENTS.md#carrying-out-a-request) requires. Mark
each step when it ends, before starting the next.

At each step boundary, and before a handoff or deliberate context reset, record
each change once:

- a changed next action in its owner;
- a changed result in the handoff notes, or in its owner when it is a failure
  that still stands;
- verified facts, approaches that failed, open problems and risks that later
  steps need, in the handoff notes or in their owner;
- the [standing](WORKFLOW.md#check-status) of each planned check that ran;
- a finished task as DONE where it is owned, keeping the task;
- a blocker as a link, without copying its state;
- when work moves to another item, the position and its reading links.

Resolve superseded instructions in their owner under
[conversation decisions](DEVELOPMENT_METHOD.md#conversation-decisions-and-current-instructions).
Keep unresolved discrepancies visible; a position cannot settle them. A task
state change alone needs no separate report, note or parent edit.

At the commit, move the starting state and handoff notes into the commit
message. First keep any constraint, decision or unfinished action still needed
in its owner, and link evidence where the next action depends on it. Without
Git, the notes and the latest checks stay at the position.

### Starting in a checkout

Before the first edit of a work item, document edits included, establish the
actual state of the checkout you are about to write in.

1. Confirm the checkout contains the governing instructions this work must
   follow, including the policy, adapter and owning-document changes decided
   for it. Otherwise update the checkout or state the gap before editing.
2. Inspect uncommitted and staged changes.
3. Compare them with the item's declared
   [write scope](DEVELOPMENT_METHOD.md#what-each-task-declares). Judge those the
   work touches or relies on under [existing changes](#existing-changes). The
   others do not block the item.
4. Record the revision the work starts from, the uncommitted paths that were
   already there and the outcome for any overlap. A later session needs them to
   separate this item's diff from work it inherited.

Prefer investigating a file's relevant scope before modifying it:

- owning definitions and applicable instructions;
- callers, consumers or incoming document references;
- dependencies and affected checks.

Scale the investigation to the expected impact and reuse findings that remain
current. Expand it when new dependencies or uncertainty appear.

This establishes the starting state and its limits. It grants no authority,
covers no edit outside the scope and does not replace
[readiness](APPROVALS.md#coverage-and-currentness).

### Existing changes

Judge uncommitted changes already in the checkout by their effect on the work,
not by who made them. Check what they do, then ask:

- Can the work go on without damaging them?
- Do they agree with the requirements the user decided?
- Are they free of conflict with the work still to be done?

Continue without asking when the work can preserve them, in the same file too.
Completing or extending a change preserves it when what it does stays.

Ask the user what a change is meant to do in these cases:

- it conflicts with the requirements;
- the work must alter it and its intent is unclear;
- the work cannot go on without undoing it.

Leave that change as it is until the answer. Continue the work it does not
affect.

A change that matches the plan is not thereby your own earlier work. Do not
assume so or report it as such.

### Taking over

Enter from the position and read the records it links, in order. Then, before
the next step:

1. Compare the position with the owning records and the actual checkout,
   including any effects an interrupted step may have had. Judge uncommitted
   changes there under [existing changes](#existing-changes). Correct a position
   that has fallen behind.
2. Apply the [conditions for comparing documents and code](DEVELOPMENT_METHOD.md#comparing-project-documents-and-code)
   to the next step.
3. Resolve conflicting inputs under the
   [change cycle](DEVELOPMENT_METHOD.md#change-cycle-and-propagation) before
   relying on them, and follow links to affected shared constraints.
4. Confirm [readiness and approval](APPROVALS.md#coverage-and-currentness), and
   check the evidence supporting the next step. A request to resume supplies no
   missing approval.
5. Check permissions in the new environment and the current applicability of
   retained [open items](WORKFLOW.md#open-item-lifecycle).

Resolve discrepancies before repeating an action or continuing dependent work.

### Handing over

State the following in the commit message, or in the handoff notes at the
position while the work is not committed:

- the objective, each requested item with its standing, and the stopping point;
- input and output versions;
- dirty work, completed work and changed paths;
- applicable decisions;
- checks run with their results, failed or unrun checks, and approaches that
  failed;
- limits, outstanding obligations and next action;
- links to retained open items, with their current state, blocking impact,
  resolution criterion, who can resolve them, next action and needed-by or
  review trigger. Include unpropagated resolutions and deferred work.

Then walk the route from the project entry, using the linked project records
alone. Do this also when the position changes and before a completion claim.
Locate the objective, requested items, decisions in force, stopping point and
work already done. Identify the next permitted action or blocker and the
remaining checks. If an answer depends on the current conversation,
[personal memory or private notes](CONTEXT_EFFICIENCY.md#what-a-context-holds),
a diff or a session summary, correct the owning records first. Where evidence or
editing authority is missing, report the gap and who can resolve it. Leave the
affected handoff incomplete.

A handoff or a Git transfer establishes no current permission, decision
provenance or protected credential, and it does not widen the original
decision. Receiving one is not resolution or consent. A handoff document that a
delivery contract requires keeps that contract's format.

<a id="item-ids"></a>

## Item identity

**Canonical identity.** Identify a document by its project-root-relative path,
including filename and extension. Use forward slashes, for example
`project-docs/user/user-requirement.md`. The project overview records the document
root and folder conventions. Shorten a displayed path relative to that root
only when its context is unambiguous.

Each independently managed item has one owning document under
[item boundaries](#independent-items-and-supporting-detail).
A collection or compact work document may own supporting sections.
Identify a referenced section by its owning path and stable fragment, such as
`project-docs/user/user-requirement.md#user-search`.
Use heading anchors or explicit HTML anchors.

**Uniqueness and references.** Keep one current owning definition for each item.
Different paths must not duplicate the same authoritative definition.
The same basename may occur in different folders; it is not a project-wide identity.
Do not create paths differing only in letter case.
Use exact tracked spelling in links, including on case-insensitive filesystems.

Link to the owning file or section using a meaningful label or its path.
State the document's role, title and scope near the start of its body.
The path need not be copied into every body heading.
Relationships come from explicit links, not similar names or shared folders.
Plans, tasks, contracts and checks link the definitions they actually cover.
Parent/child relationships also use links, not copied serials or path-derived authority.

**Stable identity.** Keep paths and referenced fragments stable through ordinary
content or title changes. Do not rename files automatically when titles change.
Never repurpose a deleted or retired path for an unrelated item.
A reopened item may return at its former path from version history.

A path identifies an item, not its reviewed version or verification result.
For version-dependent decisions, evidence or handoffs, include the commit/version
and owning path or fragment. Across repositories, also name the repository or project.
A bare path does not identify an immutable candidate.

**Moves, splits and merges.** Search the project for links before removing or
renaming a path, heading or anchor. Repair overview entries, incoming links and
referenced fragments in the same change, or keep the anchor. An explicit HTML
anchor can keep an old fragment working after its heading changes.
Preserve an anchor or coordinate reference repair when a consumer is outside
this work's editing scope. Unresolved required references block affected completion.

For a split or merge, link successor definitions and update affected trace.
Where current work depends on a predecessor, identify its version and former path.
Keep reviewed or signed artifacts unchanged.
Link them to the current owner where needed and assess whether their evidence applies.
Version history holds earlier content; create no duplicate owner or archive
merely to preserve a former path.

**Existing and external identities.** Existing numbered filenames and IDs remain valid.
Preserve them and their meanings when revising their content.
Do not continue a counter merely because older records are numbered, or derive a
new document ID from a tracker key. Existing references may retain their
established ID labels. Resolve any conflicting external numbering requirement
before affected work. Keep external tracker keys with resolvable links under
[external work trackers](#external-work-trackers).
A requested migration of existing records has its own scope and reference checks.

## Document paths

Name new ordinary Markdown documents by their enduring subject, without a
sequential prefix: `<document-root>/<area-or-purpose>/<subject>.md`.
For example, use `project-docs/user/user-requirement.md` for the user area's
requirements and `project-docs/user/user-design.md` for its design.
A root overview can be `project-docs/overview.md`.

Use lowercase ASCII words separated by hyphens for new ordinary names.
There is no fixed word count. Digits may express a genuine subject, such as
`oauth2-login.md`; do not use them as allocation counters.
Leave mutable versions, statuses and dates out of ordinary names.
Write the full title, in any language, in the body.
[Required-name files](#required-name-exceptions) and existing names retain their formats.

Within the [owning folder](#folders-by-area-and-purpose), distinguish
independently managed outputs by subject and role in their filenames, such as
`user-plan.md` and `user-search-api-task.md`.
Do not combine separately planned, assigned or delivered outputs merely
because their paths share a name.
Apply [item boundaries](#independent-items-and-supporting-detail), including
[compact documentation](#minimum-documentation-for-a-small-change).

<a id="folders-by-document-kind"></a>

### Folders by area and purpose

Group new documents by [area](#document-organization) when no established
layout exists. Record the document root, folder conventions and area folders in
the project overview. Existing kind-based folders remain valid; do not migrate
them automatically.

| Purpose | Illustrative path beneath `project-docs/` |
|---|---|
| Project overview | `overview.md` |
| Area overview | `user/overview.md` |
| Area requirements | `user/user-requirement.md` |
| Area design | `user/user-design.md` |
| Area plan | `user/user-plan.md` |
| Area plans where the project has several deliverables | `mobile/order/order-plan.md`, `web/order/order-plan.md` |
| Separately planned parts of an area | `user/user-frontend-plan.md`, `user/user-backend-plan.md` |
| Area verification | `user/user-verification.md` |
| API contract | `user/user-search-api.md` |
| Screen specification | `user/user-search-screen.md` |
| Separately assigned tasks | `user/user-search-api-task.md`, `user/user-search-ui-task.md` |
| Open question | `user/search-permission-question.md` |
| Shared architecture | `shared/access-control-design.md` |
| Rules that several deliverables follow | `shared/order-policy.md` |
| Research, guides, reviews and reports | An enduring subject name in its owning area or a recorded purpose folder |

The rows beyond the four [area documents](#document-organization) illustrate
placement; create those files only when their independently managed outputs are
needed. Name each by its own subject or output, not by an incremented suffix.

Choose a new purpose folder within authorized work when needed. A new area also
changes the [overview](#document-organization).
The agent makes routine placement choices without asking the user to classify each document.

Make subfolders for the business functions the product serves, such as orders,
payments or membership. Where the project has several deliverables, give each
deliverable a folder and put its business functions below it, such as
`mobile/order/` and `web/order/`. Features within the same area share its folder.
Do not create separate folders for document kinds or stages, technical layers
inside one deliverable, such as its backend and frontend, or individual features
and screens.

When a module or deliverable covers several business functions, give each its own
folder. Documents shared by those areas stay at the top of the module's or
deliverable's folder. For example, a shop module uses `shop/order/` and
`shop/payment/`, with their shared design in `shop/`.

Create these folders when the overview first records folder conventions, from
the areas the scope already names. Moving documents later is a
reorganization that needs a matching request and link repair, so a flat start
tends to stay flat.
Do not create empty folders, placeholders or duplicate feature indexes.

<a id="allocation-and-validation-reuse"></a>

## Path checks and verification reuse

Before creating a document, inspect the overview and search existing owning paths
and subjects. Check relevant version history when a proposed path may have prior use.
Reuse an existing definition when it is the same item.
Choose a distinct meaningful path for a different item.

Use a checked baseline and subsequent changes to scope later checks.
For new or moved documents, check path uniqueness, case, ownership and affected links
against current records and relevant history.
Searching one folder cannot establish that another folder has no owner for the same item.
Record check scope, version, result and limits under
[verification reuse](CONTEXT_EFFICIENCY.md#reuse-and-verification).
Keep no path registry, next-number counter, reserved range or document-ID
dictionary for new work; use the overview, owning files and version history.

Working in one area does not permit duplicating a shared definition.
Check current shared work before choosing a path.
A clean local checkout cannot prove another writer has not chosen it.

<a id="branch-allocation-and-collision-repair"></a>

### Branch path collisions and integration

Before integrating isolated branches, compare new paths, subjects and owner links
against the current integration branch and other changes being integrated.
Writers may create the same path for different outputs, or different paths for one output.
For the same item, reconcile content into one owner and repair references. Where
the contents disagree, show the user both and ask.
For different items, choose distinct subject or role names and repair references.
Never overwrite another writer's content or append a sequence to avoid deciding.

Keep source versions and former paths where earlier decisions or evidence still rely on them.
Preserve published history and reviewed artifacts.
Repair required external references through their authorized owner.
Undecided content or ambiguous required references block affected integration.

## Independent items and supporting detail

Requirements are the primary basis for separating product scope. Establish
what must be satisfied, then organize the design, work and verification needed
to satisfy it. Each requirement is a section of its area's
requirements document, with its own anchor. A requirement owns a canonical
file of its own only when it is assigned or delivered separately; other
independently managed items retain their appropriate types and owning
files under [document paths](#document-paths).

### Requirement boundaries

A requirement states an intended behavior, outcome or constraint.
Create a separate requirement for a meaningful commitment needing its own scope
and fulfillment assessment. Search and the export of search
results are two such commitments. Requirements may depend on one another;
technical independence is not required. A shared security or performance
constraint can also be a requirement when it has its own scope and fulfillment
criteria.

Keep the conditions, rationale, examples, parent-specific acceptance criteria
and check methods that explain one requirement with that requirement. A
separately executable assertion or test does not alone make a new requirement.
Stages, algorithms, code files and test commands are not requirement boundaries.
An acceptance criterion that needs its own acceptance disposition gets its own
section and anchor within the requirement, not a file.
Do not relabel that criterion as a new requirement.

Before creating a requirement, check existing requirements. A correction that
restores an already specified behavior references the existing requirement;
adding a test for it does not create another requirement.
Revise the same requirement at its existing path when it remains the same item.
A new commitment or an actual split/merge follows the existing
[identity rules](#item-identity). Identity does not authorize a material
change to the requirement or acceptance criteria.

### Related work and supporting detail

A shared design or check has one owning definition linked to all relevant
requirements, without a copy for every requirement.

Beyond the four [area documents](#document-organization), give related work a
separate owning file only when the actual work needs any of these:

- a separate plan for part of the area's work;
- an output assigned to another writer or delivered separately;
- a shared definition maintained across areas.

Merely being able to assign a step to someone else, run a test separately or
link a paragraph is insufficient. Small size or a common owner does not remove
a real separate work boundary. A failed check is a result, not by itself a new
tracked item.

Discovery, research, project overviews and other work can precede or support
requirements. Use the appropriate document type and actual objective/source
without inventing a requirement or approval to fill a link. Link requirements when they
are established. Decisions, issues and other records retain their own types
when separately managed; requirements do not replace every other identity.

| Situation | Required treatment |
|---|---|
| Login and search have distinct requirements, even with the same owner | Separate requirement sections, each in its own area's requirements document; the overview lists the areas. |
| Search results must be exportable as a file in addition to being searchable | A separate export requirement section in the same area's requirements document, linked to the search requirement and relevant work. |
| An empty search result must display a count of zero | A condition/acceptance detail in the search requirement. |
| One requirement has input examples, rationale and parent-specific acceptance details | Sections of that requirement; no new file or identity for each explanation. |
| A fix restores the specified search count, or a regression test checks it | Reference the existing search requirement from the change/work and checks; no new requirement solely for the fix or test. |
| An acceptance criterion is separately tracked with its own disposition | Its own section and anchor within the parent requirement. |
| A plan's tasks are carried out by the area's own writer | Sections of the plan, each with its state. No task files. |
| A backend plan includes tasks assigned or delivered separately | Each such task has its own file under the project path convention; the plan links it and holds sequence/dependency information. |
| Several plans cover the same requirement | Reference the same owning requirement section rather than copy its definition. |
| A small correction restores an existing requirement | Reuse the requirement's linked files and put changed detail in its owners. Keep change trace in the work note only while the change is in progress; the commit message carries the results. |
| A bounded correction has no management definitions to reuse | Under the conditions below, one work document can own the correction's missing definitions and serve as its overview. |

Ordinary prose, navigation and explanatory headings need no separate item identity.
Do not use compact planning or the word "metadata" to conceal
separately managed items inside a single growing document.

### Minimum documentation for a small change

Record a [compact](DEVELOPMENT_METHOD.md#choosing-planning-depth) correction
as a section of the plan of the area whose behavior it restores, and
link the applicable requirements and contracts. That section is the
correction's work note. Where the area has no plan yet, create the area's plan
to hold it, in the area's folder. Do not create a folder or a file named after
the correction. Where the project has no documents at all, the conditions further
below apply instead.
Update another owning definition only when its facts or instructions change.

The note holds the correction's local approach and steps. Its check
definitions and any failure that still stands have one owner:

- where the area has a verification document, that document owns them and the
  note links them;
- where the area has none, the note owns them. Do not create a verification,
  requirements or design document solely for one correction;
- where the project has no documents at all, the single work document below
  owns them.

Never record the same check or failure in two places. Passing results follow
[check status](WORKFLOW.md#check-status).
An independently managed requirement or shared definition still has its own
owner under [item boundaries](#independent-items-and-supporting-detail).
Existing owners and required contractual files retain their roles.

The work note holds or links the [implementation decision](APPROVALS.md#preparing-and-recording-one-decision).
It also holds what the
[compact procedure](DEVELOPMENT_METHOD.md#choosing-planning-depth) records
before and during the work. [Current state only](DEVELOPMENT_METHOD.md#current-state-only)
says when to mark it DONE, when to remove it and what stays behind. Link existing
verification records instead of copying them. Task declarations still apply;
references to existing instructions satisfy them.

Write the note before the correction's first product edit, even when one
session finishes it. Stating the note in the session does not replace it. The
plan that holds the note holds its [position](#resumption-state).

Reuse the overview and its folder/path conventions where they exist.
If no management records exist to reuse, one work document may also serve as
the overview when all of these hold:

- One writer handles one compact work item.
- No additional independently managed requirement, shared definition or output
  needs its own owner.
- No project or contractual rule requires a separate overview.

Name it as its area's plan, such as `user/user-plan.md`; no additional overview file is needed.
Keep its bounded objective, baseline and analysis limits near the start. Record only the document root, path conventions and ownership context
actually needed. Hold known check commands and environments here only while the
project has no root instruction file to own them.
The normal identity, path and validation rules still apply.
Entry links point to this document;
its owned sections satisfy overview references without duplicating task state.
When the work is done, its work sections follow the same rule as a work note.
The project context keeps serving as the overview.

When authorized work expands beyond these conditions, establish a separate
overview before starting the affected work. Transfer current shared context,
conventions and shared ownership there, and link the original work item. Replace
live sections with links.
Preserve the work item's path unless the reorganization covers its move.
Do not combine existing owners or accumulate
unrelated work to keep a single file. If scope grows, establish only the new
independent owners or detailed planning that the change requires before the
affected work starts. Add scope to finished work
[as new work](WORKFLOW.md#adding-scope-to-finished-work).

## Required-name exceptions

Keep an exact filename or location when a consuming tool, project contract or
repository entry convention requires it. Examples include `SKILL.md` and a
repository landing `README.md`. The actual path is the document's identity;
no substitute ID or duplicate ordinary-name file is required.

For a project deliverable outside ordinary naming or placement conventions,
link its actual path and consumer/contract reason from the area's plan, or from
the overview where areas share it.
Instruction files and harness guidance follow [identity scope](#identity-scope)
and need no exception entry. Identity, trace, scope and verification still apply.

For example, a shipped skill may remain at `skills/report/SKILL.md`.
Link its path and consumer requirement; create no second file under the document root.
Keep independently managed definitions in their owners.
The agent preserves required names within authorized work without another approval ceremony.

### Project instruction files

A project's own root instruction file is the root `AGENTS.md`, `CLAUDE.md` or
other tool file a session loads before it reads anything else. The project owns
it. In an adopting project the tool adapters stay in the
[harness copy](#harness-copy); never put the project entry there. The root file
is the one document whose cost is paid in every session. It owns the
[project entry](#suggested-information), the facts the work cannot start
without and that rarely change:

- the stack and runtime versions actually in use;
- the real build/test/static-check commands and where each runs, such as
  locally or in CI;
- the top-level code layout;
- writer rules that no other record owns;
- the [model roster](CONTEXT_EFFICIENCY.md#project-model-roster), where the
  project designates one.

Where several tools are used, keep the project entry in one of their files and
let the others route to it. Where a project has no root instruction file yet,
its overview holds the project entry until one exists. Then move the entry and
leave a link.

Add a short pointer to the project overview and its
[non-authoritative](DEVELOPMENT_METHOD.md#non-authoritative-inputs) designations.
The overview leads to each area's plan, which opens with its
[position](#resumption-state). The entry file holds no position, reading list or
task status of its own.
For an eligible [compact work document](#minimum-documentation-for-a-small-change)
serving as the overview, the entry route points to that document and its sections.

Before reporting project instruction setup or harness adoption complete, check
the entry route against the project's actual state:

- Where the project uses the [harness copy](#harness-copy) layout, each tool's
  entry file reaches the policy and that tool's adapter in the copy. Check
  the folder and source commit recorded in the project entry. Verify the
  [files and contents](#files-in-the-copy) against that revision.
- The root instruction file reaches the project overview, and the overview
  reaches the position of each area where work is active.
- The stack, actual check commands and top-level code layout are recorded
  here, and the overview's conventions are linked. Mark undecided entries
  honestly; do not invent commands to complete setup.
- Each recorded check runs where the entry says it runs. For a check agents
  run, try it in the agent's sandbox. Where it cannot run there, record where
  it runs and who runs it.
- Where the project keeps a model roster, each listed model was confirmed in
  the actual tool and account. Tool configuration pins the main session to a
  strongest-tier model.
- The project's landing README introduces the project and links its overview.
  Link the usage guide in the harness source repository at the recorded
  revision. Preserve existing project guidance and required entry names.

Distinguish a route checked on disk from one exercised by the tool. For a
claim about automatic loading, start a new session from the intended directory
and check the active instruction sources. Use the
[Codex](../CODEX_START_PROMPT.md#in-an-adopting-project) or
[Claude Code](../CLAUDE.md#in-an-adopting-project) diagnostics.
Report any shadowed entry or untested route and its impact.

These checks apply to authorized adoption or instruction maintenance. A read-only
review reports missing entry information without creating files.

Keep other owning content out of it. An entry file that accumulates requirement
decisions, item-level instructions or verification gates becomes a second
owning definition that drifts from the first. Every session also loads it in
full, including the sessions it has nothing to do with. Move such content to
the item that owns it and link it, under
[summary ownership](#summary-ownership-and-updates). The entry file carries no
authority of its own: an execution mode, a decision and a pass stay with the
records that own them.

### Harness copy

A project that adopts the harness keeps two sets of files apart:

- **The harness copy.** Keep only the [selected files](#files-in-the-copy)
  unchanged in one project folder. Use `harness/` by default, or another
  name where the project already uses that one. Do not use `.harness/`, which holds
  [former runtime records](WORKFLOW.md#former-runtime-records). Links inside
  the copy are relative, so they work wherever the folder sits.
- **The project's entry files.** The root `AGENTS.md`, `CLAUDE.md` or other
  tool file that a session loads first. The project owns them. They route to
  the policy and the tool's adapter in the copy and hold the
  [project entry](#project-instruction-files).

Do not edit the copy inside the project. Put project additions in the entry
files or the owning project records. Make a harness change in the harness
repository and bring it in by sync. Keep the copy out of the project's own
test, lint and build discovery. The
[Claude](../CLAUDE.md#in-an-adopting-project) and
[Codex](../CODEX_START_PROMPT.md#in-an-adopting-project) adapters give each
tool's route from the entry file into the copy.

The `AGENTS.md` and `CLAUDE.md` inside the copy are the governing policy and
its adapter. They are not path-scoped rules for the copy's folder.

#### Files in the copy

Use the file list from the chosen harness commit. The paths after `--`
below are the complete list for this revision. Preserve their relative
paths and contents. Both adapters, the [skills](../skills/) and the document
checker ship together. Using a skill or running the checker remains optional.

One way to export the copy is to run this command at the harness repository
root with `HEAD` at the chosen commit. Choose an unused archive name.
The line continuations use Git Bash syntax.

```sh
git -c core.autocrlf=false archive --format=zip --prefix=harness/ \
  --output=harness.zip HEAD -- \
  AGENTS.md CLAUDE.md CODEX_START_PROMPT.md LICENSE \
  docs/APPROVALS.md docs/COLLABORATION.md docs/CONTEXT_EFFICIENCY.md \
  docs/DATA_MODEL.md docs/DEVELOPMENT_METHOD.md docs/SECURITY.md docs/WORKFLOW.md \
  skills/harness-adopt/SKILL.md skills/harness-handoff/SKILL.md \
  skills/harness-resume/SKILL.md skills/harness-review/SKILL.md \
  tools/check-docs.mjs
```

Keep the harness READMEs, images, examples, tests and repository settings
in the source repository. The project owns its README and settings.

Prepare the copy in an empty location. Compare the complete path set and
file contents with the selection at the chosen commit. Check links and
anchors within the isolated copy under [document validation](#document-validation).
Extra files in the source checkout can hide broken links.

#### Installing and syncing

On first adoption, place the verified copy in the chosen folder. Resolve
any existing contents before writing there. Record the folder and source
commit once in the [project entry](#project-instruction-files).

For a sync, read the changes between the recorded and target commits.
Use each commit's own copy rules. Under the former full-copy rule the
baseline includes every tracked file at the recorded commit.

1. Compare the installed files with that baseline, including locally
   committed changes and extra files. Ignore line endings, which a checkout may
   convert. Check separately installed skills too.
   Preserve local or unknown work. Resolve ownership and differences before
   replacing or removing affected files.
2. Prepare the target selection in isolation. Replace the managed files.
   Remove retired files only when they match the old source and their
   removal is [safe](SECURITY.md#file-changes-and-destructive-operations).
   On the first sync from a full copy this includes the old harness READMEs,
   examples, images, tests and repository settings.
3. Update installed skills and repair links into the copy. Redirect links
   to source-only material to the harness repository at the target revision.
   Verify the installed selection before updating the recorded commit.
   Check the [project entry routes](#project-instruction-files) and affected
   project links. A partial sync cannot establish the new revision.

#### Skill discovery

For native discovery, link each selected skill directory under the tool's
project skill folder. Keep its name. The [Claude](../CLAUDE.md#optional-skills) and
[Codex](../CODEX_START_PROMPT.md#optional-skills) adapters name that folder.
Copy the directory where links are unavailable or a checkout would not
preserve them. Never replace a skill of the same name that did not come from
the copy; resolve the conflict first.

A copied skill stays part of the copy. Do not edit it. Apply the same
[sync checks](#installing-and-syncing) when updating or retiring it.
For linked skills, verify the link target. If a skill moves or disappears,
repair or remove the managed link itself without following it for deletion.

#### Harness files at the project root

A project that copied the harness into its own root keeps that layout until a
requested reorganization moves it. Never replace the root as a folder or
apply the copy's file list to project-owned files. Until a move, a sync applies
the harness changes between the recorded and target commits. Merge changed files
with their local edits, and remove or rename files the harness removed or
renamed. Where the project entry is kept, record the new source commit and the
files that still carry local edits. Before a move, compare each
harness file with the harness commit it came from, so that every local edit is
relocated rather than lost. Move only the [selected files](#files-in-the-copy)
into the copy folder. Preserve local content in project-owned entry files
or records. Repair affected links and apply the [sync checks](#installing-and-syncing)
to retired harness files.

### Path-scoped instruction files

A project may keep an instruction file next to the area it governs, such as a
subtree's own `AGENTS.md` or tool adapter. The purpose is that rules for one
part of a repository need not sit in the root file every session loads. Where
these files exist, read the ones covering the paths the current work touches,
in addition to the root policy and adapter. Start with the file closest to those
paths, and name the applicable ones among a work item's inputs.

A path-scoped file adds detail for its subtree. It cannot weaken the root
policy, a contract or an external control. Where it appears to, the root
governs and the conflict is resolved rather than followed. Keep each rule in
one file at the narrowest path covering its subject instead of copying it into
several. Record these paths and their scope in the overview so a session can
tell which apply without scanning the tree. They keep the name their consumer
requires and, as instruction files, need no exception entry.

## Document validation

Before completing document work, apply these checks to the requested stage.
Use [path checks](#path-checks-and-verification-reuse) and
[verification reuse](CONTEXT_EFFICIENCY.md#reuse-and-verification) to determine
the affected scope and reusable evidence.

| Check | Evidence to verify |
|---|---|
| Coverage and ownership | Each independently managed item has one owning document under the boundary rules. Supporting detail stays with its owner. Work links covered requirements or pre-requirement sources. Compact work keeps planned checks apart from standing failures. The overview leads to each area's documents. |
| Path identity | Canonical paths and referenced fragments resolve unambiguously. No case-only path collisions or duplicate owners exist. New paths do not repurpose unrelated retired items. Apply branch collision checks before integration. |
| Project conventions | New ordinary names use semantic paths under the recorded root and area/purpose conventions. Check role distinctions, tracked case, stable anchors and repaired references after moves. New work has no sequential IDs, counters or reserved ranges. |
| Existing and required-name files | Preserve established names, IDs and externally required identities. Index required-name deliverables by actual path and consumer constraint. Create no duplicate ordinary-name copies. |
| Area overviews and trackers | Root and area entries resolve and hold only their owned content. Tracker-owned information has no parallel Markdown record. Tracker references carry resolvable keys/links. Record relied-on state with its decision, or in the commit message for completion or handoff. |
| Links and trace | Overview and item/section links reach intended owners. Requirements, design, work and evidence cover the requested stage. No required link points to a removed path or anchor. Version-dependent references identify source version and path. Resolution alone does not establish meaning or coverage. |
| Current instructions and navigation | Keep the position current under [keeping it current](#keeping-it-current) and walk its route for active work. Remove superseded instructions. Check the [project entry route](#project-instruction-files) for adoption or entry-file changes. |
| Planning detail and omissions | Apply the selected [planning depth](DEVELOPMENT_METHOD.md#choosing-planning-depth), including the [walkthrough from the documented starting point](DEVELOPMENT_METHOD.md#building-from-scratch). Check source coverage, executable work, scenarios, concrete verification and unknown dispositions. |
| Open-item trace | Verify affected open items' [content](#open-items), owning references and [lifecycle disposition](WORKFLOW.md#open-item-lifecycle). Delete closed items only after incorporating answers and reassessing dependents. |
| Scope and current state | No unauthorized migration of existing records. Keep only decisions in force, blocking questions, standing failures, current positions, the standing of planned checks and finished or cancelled tasks and plans marked with their state, under [current state only](DEVELOPMENT_METHOD.md#current-state-only). A finished correction note that a commit already holds is due for removal under that rule. Unrun checks are not success. |
| Document quality | Content agrees with inputs. Markdown structure and applicable format/contract requirements hold. |

The [document checker](CONTEXT_EFFICIENCY.md#document-checker) can supply link
and anchor resolution checks. Path conventions, unique logical ownership,
retired-path reuse, trace meaning and content need review beyond that tool.
Required-name constraints replace ordinary naming checks only to their stated extent.

## Open items

An open item is an unresolved question, decision, prerequisite, contradiction
or finding that needs follow-up to establish scope, readiness or completion.
It can arise at any stage. Routine work already defined by a task does not
need a second issue merely because it is unfinished. A failed check stays
in its owning verification record, linked from the work. The failed check's
unresolved impact still needs the follow-up information below when work
continues or is handed off.

Some questions are answered and checked within the same work session, with no
remaining follow-up or independent management boundary.
Put the answer into the affected definition or check.
For technical evidence, give its source and version in the commit message.
Routine user answers need no separate attribution under
[decision recording](APPROVALS.md#preparing-and-recording-one-decision). No note, separate open item
or transition log is required for that completed clarification. This
shortcut does not supply human decisions or product verification: actual
authority, evidence and material-change rules still apply. If the answer leaves
a dependency, unresolved impact or handoff, use the follow-up content below.

Use the existing [item boundaries](#independent-items-and-supporting-detail).
Keep a parent-specific question in the owning requirement, design, plan or
task when it needs no separate management boundary. A separately
assigned investigation, decision or shared issue with its own completion status
owns a separate semantic path, such as `user/search-permission-question.md`.
State whether it is a question, risk or other finding in its body. Retain
existing identities and link actual decisions and resolution tasks without copying them. Moving work between plans does not create a new identity for the same
issue. Small size alone does not exempt independently managed items.

For items needing continued follow-up, use the following content. Inherit
scope and review milestone from the parent when unambiguous; record
only differing values locally. Do not invent dates, people or intermediate
states merely to fill fields.

| Content | What to record in the owning item or linked authoritative section |
|---|---|
| Subject and source | The concrete question, missing input or conflicting observations. Include technical sources and relevant versions where needed; distinguish facts from assumptions. |
| State and resolver | Current lifecycle state and who can resolve it. If nobody is known, say so. |
| Impact | Affected requirements, criteria, plans/tasks and dependents; what cannot be planned, started or completed, and what can proceed independently. |
| Next action and timing | Investigation, decision or prerequisite action; provider being awaited, expected output, needed-by milestone/date and next review trigger. Use event-based timing when no date is established. |
| Resolution criterion | Observable evidence or attributable decision that will answer the question or satisfy the prerequisite, and how it will be checked. |
| Answer | For a RESOLVED item, the checked answer until it is in the owning definitions. Include sources and versions for technical evidence or specifically required approval records. |
| Deferral | For a deferred item, the reason, authority and retained obligation. |

Once its answer is in the owning definitions, the item is closed and deleted
under the [open-item lifecycle](WORKFLOW.md#open-item-lifecycle).
These are content requirements, not a fixed schema or a separate registry.
Compact sections/tables and links suffice. A project overview indexes only items
that areas share, where needed for navigation. An area's plan leads to its own.
Detailed tracking has one owner.
Do not create a parallel issue list, record for every checklist cell, or new
file for each state transition. Follow the
[open-item lifecycle](WORKFLOW.md#open-item-lifecycle) for handling and checks.
When open items are designated to an [external tracker](#external-work-trackers),
the tracker item holds this content and Markdown documents link it.

## External work trackers

A project may designate an existing tracker — GitHub Issues, Jira, Linear — as
the authoritative record for selected kinds of management information. Task
assignment and status, open items and progress are the usual ones.

Designation is an actual user decision. A tracker link, an existing integration
or an authenticated tool does not designate one. Record the designation in the
project overview, or in the relevant [area overview](#area-overviews):

| Designation | Required detail |
|---|---|
| Tracker and scope | Tool, project/space or repository, and the areas using it. |
| Owned information | Kinds of information whose authoritative record is the tracker; everything else stays in Markdown. |
| Identity and references | Key format and how Markdown documents reference items (key with a resolvable link). |
| Agent operations | Operations the agent may perform as routine parts of covered work, such as creating in-scope items, updating status or assignment, and adding links or comments. |
| Required content | Where the tracker holds content this model requires, such as an open item's resolution criterion and next action (fields, templates or comments). |

For each designated kind, the tracker is the single authoritative record. Do not
keep a parallel Markdown list or a copy of its status, assignment or history;
link the tracker item instead.

The tracker key and its resolvable link identify an item the tracker owns.
The tracker supplies any issue number.
Tracker identity does not replace a Markdown document's canonical path.

Some such items need a detailed Markdown definition, such as task implementation
detail. That definition, a plan section or a task file, links the tracker key.
The tracker owns status and assignment; the Markdown owns the detailed definition.

Requirements, acceptance criteria, design and decisions stay in versioned
Markdown, and passed-check evidence in commit messages. Where the project
already keeps them in a system with attributable version history, reference
the item and its version there instead.

Where a decision relies on tracker state, record the key and the observed state
with that decision, with the observed state's date or version. A completion
claim or handoff that relies on it states them in the commit message. That
records what was relied on; it is not a mirror to maintain.

These are external effects, and they need matching authorization under
[Security](SECURITY.md#authenticated-tools-and-protected-values):

- operations beyond the recorded agent operations;
- changes to tracker workflows, permissions or automation;
- messages that reach people outside the designated use.

Where the tracker is unavailable, note pending updates in the current work note
and apply them when access returns. That note is not the authoritative status.

Changing or ending a designation is a user decision. Preserve existing items
and links, and record where each kind of information is owned from then on.
