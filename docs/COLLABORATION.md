# Collaboration and Handover

Follow [AGENTS.md](../AGENTS.md). Ownership coordination prevents conflicting
writes; it does not create execution authority.

## Collaboration basis

All participating agents share plan/task boundaries, document roots and path
conventions, regardless of their tool. Before concurrent work, make these clear in the existing overview and linked plan/task
documents:

- [plans and tasks](DATA_MODEL.md#plans-and-tasks), with each task's writer and
  actual edit scope;
- the document root and [folder conventions](DATA_MODEL.md#folders-by-area-and-purpose);
- [canonical paths](DATA_MODEL.md#item-identity), referenced sections and shared
  ownership under [path checks](DATA_MODEL.md#path-checks-and-verification-reuse).

Writers on the same requirement link the same owning definition.
A task assignment or handoff does not create another requirement. One directory can contain several writers'
files when their edit scopes do not overlap. Do not create agent-specific copies
of the same owning definition.

Include the overview (root and [area overviews](DATA_MODEL.md#area-overviews)
when used), shared specifications and Git integration in the ownership
agreement. Identify who edits shared files and who integrates changes; other
writers hand their changes to that owner or agree a transfer before editing.
When a checkout is shared, serialize Git index/branch operations through the
assigned integration owner. Record relevant ownership and path-convention
changes before affected work continues. Existing Markdown notes are sufficient;
these principles add no separate approval or registry service.

An arrangement in which all of these hold satisfies the ownership agreement:

- each writer uses a separate worktree or clone on their own branch;
- each writer integrates through reviewed merges;
- a designated [external work tracker](DATA_MODEL.md#external-work-trackers)
  owns assignment.

In that arrangement, the tracker assignee and the branch identify the writer,
and whoever merges a change is its integration owner. Shared documents such as
the overview and contracts may then change through the same reviewed merge; no
separate owner table is needed in the overview. Record the arrangement once in
the overview. Writers sharing one checkout or shared document paths still need
the explicit assignments above.

The tracker owns its keys and designated assignment or status information.
Markdown documents use semantic paths and link the tracker items they concern.
All writers coordinate shared paths and logical outputs; resolve
[path collisions](DATA_MODEL.md#branch-path-collisions-and-integration) before integration.

## Concurrent writers

Agree owners and non-overlapping paths and logical resources before concurrent
editing. Prefer isolated worktrees when practical. Shared project documents or the
team's coordination tool can record ownership, baseline, scope and status. A
tool that owns assignment or status follows [external work trackers](DATA_MODEL.md#external-work-trackers).

Do not edit another writer's active scope. Account for shared schemas, generated
files, migrations and other logical collisions even if filenames differ.
Resolve ownership and integration order explicitly. Each writer still needs
applicable authority and real prerequisites for their own work. Under branch
isolation this rule applies at merge: resolve conflicts preserving both sides
and never overwrite the other change silently.

Concurrency is bounded by the checkout, not only by the writer. In one working
tree, keep one writing participant active at a time. Within that tree, every
participant's edits and any command that rewrites files merge into a single
uncommitted state that no one can attribute afterwards. Read-only work —
review, analysis, search and checks that write nothing into the tree — may run
alongside the active writer. Give each
concurrent writer a separate worktree or clone with its own working directory
and index.
Separate branch names within one checkout do not isolate uncommitted changes.
The ownership agreement above still applies at merge.

### Coordination waits

Identify the awaited input, responsible owner and affected dependent work in
the existing task/plan or open item. Keep unaffected, authorized work moving
when its path ownership, contracts, inputs and permissions are ready.
Use the shared assignments; a wait never authorizes taking over another
writer's scope or creating a competing owning definition.

| Awaited item | Work that waits |
|---|---|
| Ownership or path conflict | Work requiring that unresolved assignment or owning path. Existing independently assigned work may continue. |
| Shared contract or integration output | Consumers that require its unresolved content or version. Work with independent ready inputs may continue. |
| Progress-summary update | Reflection in the shared document follows its owner; already covered independent work need not wait solely for that edit. Missing decisions or assignments are not mere summary updates. |
| Git integration turn | The queued integration operation and work requiring its result. Independent work may continue without concurrent shared-index/branch operations or unauthorized shared-file edits. |

Record pending shared updates once with the owner and needed-by point in the
existing task. Apply
[summary currentness](DATA_MODEL.md#summary-ownership-and-updates) before a
decision, dependent start/resumption, handoff or completion claim
relies on the summary. Surface blockers promptly; pending reflection cannot
hide a failure, change actual readiness or establish integration success.

## Subagent delegation

Delegation adds no authority. The accountable agent may delegate work already
permitted by the current request without separate permission to use a subagent.
Choose its capability under [model selection](CONTEXT_EFFICIENCY.md#model-selection-and-delegation).
Edits, product-code execution, external effects and high-risk actions keep
their own requirements.
Writing subagents follow the [collaboration basis](#collaboration-basis) with
non-overlapping ownership. This includes the one-writer limit per working tree
in [concurrent writers](#concurrent-writers). Where subagents share a checkout,
run one writing subagent at a time and use read-only subagents for parallel
work. User instructions or tool rules that limit or prohibit delegation remain
binding.

The accountable agent orchestrates. It keeps the request and its requirements,
the breakdown and its dependencies, decisions, integration, the work state and
the completion checks. It delegates work whose detail it does not need to keep.
Its own context follows [working context](CONTEXT_EFFICIENCY.md#working-context).

### Before assigning product work

Before approval, the main agent may delegate authorized research, code and
document analysis, requirements work, design review, plan drafting and review,
or independent checks for omissions and contradictions. Limit the brief to
those outputs. Neither agent may start [implementation](WORKFLOW.md#when-implementation-starts)
for the unapproved scope.

Before launching or redirecting a subagent for implementation, the main
agent must check the proposed assignment.

- Confirm the written plan passed its [planning checks](DEVELOPMENT_METHOD.md#planning-complete-and-execution-ready).
- Confirm [user approval](APPROVALS.md#implementation-plan-approval) covers the intended outputs and actions.
- Confirm [work-item readiness](WORKFLOW.md#scope-decisions-and-work-item-readiness).

Link the plan and approval in the implementation brief. The subagent checks
those limits before acting and returns gaps to the main agent. Parallelism,
available capacity and speed never justify starting early.

### When to delegate

Consider a fresh subagent for:

- independent work that can run in parallel;
- a broad codebase search, or a large log or data analysis;
- a complex root-cause analysis or a separable implementation;
- review, security review or a test run;
- an unanchored second check of a conclusion;
- work that keeps failing in the current context, or a context that has degraded.

Do the work directly when it is short, continues tightly from the current
context, or cannot be separated. Do it directly also when briefing would cost
more than delegation saves. Weigh the context saved, the time gained in
parallel and the likely quality gain against the extra tokens and coordination.
Context pressure alone does not make work separable. Work the accountable
agent must integrate or judge stays with it, under a current
[checkpoint](CONTEXT_EFFICIENCY.md#checkpoints-compaction-and-replacement).

Start a subagent with a fresh context. Use an inherited context, such as a
fork, only when the work depends on conversation detail a brief cannot carry.
Start dependent work after its input has been checked.

### Briefs and results

A brief is the subagent's whole context. It carries:

- the task, by its path or anchor or a short label, and the objective;
- the scope and exclusions, and the paths it may write, or none;
- the requirements, constraints, decisions and contracts that apply, by link;
- the files and sections to start from;
- dependencies, acceptance criteria and the expected output;
- a context budget where useful, such as the files to read or the report length.

Check what the chosen agent inherits. Some agents start without the project
instructions. Even with them, lower
[reasoning effort](CONTEXT_EFFICIENCY.md#work-and-capability) or a weaker
model can leave detailed rules unread. Name the required sections among the
starting files or state the obligations in the brief. When the policy or
adapter is missing, direct the agent to the project's own entry and the
applicable copies before it acts. The accountable agent applies the rules
the brief leaves out.

Scale the brief to the work. A small read-only search needs only a few lines:
what to find, where to look and what to return. Never shorten a brief by
dropping requirements, security constraints, compatibility conditions or
acceptance criteria. Pass findings and evidence, not the conversation or
private reasoning.

The result returns:

- its status and a short summary;
- changed files and artifacts;
- verified facts with their evidence;
- decisions taken within [delegated judgment](APPROVALS.md#decision-requests-and-delegated-judgment);
- checks run and their results;
- unresolved issues, risks and the recommended next action.

Leave raw logs and the exploration narrative out of the result. Keep the
evidence needed to check it. Read the result first, and open raw sources only to
verify a claim. Check the result against the brief's acceptance criteria before
relying on it. A result that misses them goes back with the gap, or the work is
redone; it is never used as if complete. When parallel results come back, check
the combined result, including the interfaces between the parts, under
[check scope](CONTEXT_EFFICIENCY.md#check-scope-and-scheduling). Delegated output is evidence for what it actually checked,
under [accountability](CONTEXT_EFFICIENCY.md#accountability-and-tool-limits).
A consequential result gets a
[separate check](WORKFLOW.md#inspection-and-separate-checks), not the writer's
self-assessment.

### Limits and ending

- Run at most three subagents at once, and delegate one level deep. Apply
  any project-specific limits in the
  [tool settings](CONTEXT_EFFICIENCY.md#delegation-limits-in-the-tools).
  Where enforcement is absent or uncertain, track active assignments and
  tell each subagent to return follow-up work to the caller.
- Retry a failed delegation once, with a corrected brief. After that, reassess
  the approach before trying again. A project may record a different retry
  limit in its [project entry](DATA_MODEL.md#project-instruction-files).
- End a subagent once its result is extracted and what later work needs is in
  its owner. Where a tool keeps finished agents open, close them.
- Give unrelated work to a fresh subagent, not to one that has finished.
- Replace a subagent whose context has degraded, under
  [replacement](CONTEXT_EFFICIENCY.md#checkpoints-compaction-and-replacement).

## Transfer and integration

At transfer, state the following in the commit message:

- the actual owner, objective and stopping point;
- input/output versions;
- dirty work, completed work and changed paths;
- applicable decisions;
- checks run with their results, and failed or unrun checks;
- limits, outstanding obligations and next action.

Where the work is not committed, keep these with the
[current position](DATA_MODEL.md#resumption-state) until it is. Apply
[current-state updates](WORKFLOW.md#updating-current-work-state) before the
receiver relies on the entry pointers. A handoff document that a delivery
contract requires keeps that contract's format.

The recipient checks applicability and permissions in the new environment. A
handoff or a Git transfer does not by itself establish current permissions,
decision provenance or protected credentials. It does not widen the original
decision either.

Carry links to retained open items with their current state, blocking impact,
resolution criterion, owner, next action and needed-by/review trigger. Include
unpropagated resolutions, deferred work and missing assignments. Record any
actual ownership transfer; receipt of a handoff is not resolution or consent.
Apply the [open-item lifecycle](WORKFLOW.md#open-item-lifecycle) when the recipient
checks current applicability and dependent-work readiness.

Preserve both sides during integration. Do not silently reset unknown work,
discard recorded failure evidence or hide a newer failure behind an older success.
Verification should address the actual integration impact, rather than rerunning
unaffected checks solely because ownership or document layout changed.

Stage by explicit path. A whole-tree or whole-directory stage takes whatever
else the checkout holds. That includes work that was already there and files
outside the item's declared scope. The resulting commit no longer shows who
changed what. Stage the paths the work actually changed, and confirm the staged
set before committing. Leave another writer's uncommitted files unstaged,
uncommitted and unreverted, handing them back under
[concurrent writers](#concurrent-writers). Where a tool stages automatically,
inspect the staged set and unstage what the item did not change.
