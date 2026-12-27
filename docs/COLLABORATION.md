# Collaboration and Handover

Follow [AGENTS.md](../AGENTS.md). These rules keep concurrent changes from
overwriting each other. They assign work to no one and grant no authority to
act.

## Collaboration basis

Nobody needs an assignment before starting. The area a request names is the
edit scope, and several people may work in the same area. Do not ask who owns
an area, a document or an integration step, and do not hold work until someone
is named.

What writers share is already in the project documents, whatever tool they use:

- the document root and [folder conventions](DATA_MODEL.md#folders-by-area-and-purpose);
- [plans and tasks](DATA_MODEL.md#plans-and-tasks), with their states and edit
  scopes;
- [canonical paths](DATA_MODEL.md#item-identity), with one owning document for
  each item.

Writers on the same requirement link the same definition. Do not create
agent-specific copies of it. A handoff does not create another requirement.

A project may still assign work in an
[external work tracker](DATA_MODEL.md#external-work-trackers). The tracker then
owns its keys and the assignment or status it was given. Documents keep
semantic paths and link the tracker items they concern.

## Concurrent writers

Give each writer a separate worktree or clone with its own working directory
and index. Separate branch names within one checkout do not isolate uncommitted
changes.

In one working tree, keep one writing participant active at a time. Edits by
several participants, and any command that rewrites files, merge there into a
single uncommitted state that no one can attribute afterwards. Read-only work —
review, analysis, search and checks that write nothing into the tree — may run
alongside the active writer. Run one Git index or branch operation at a time in
a shared checkout.

Do not continue or change a task in progress that the request does not mention.
Tell the user when the request overlaps one.

When changes meet at a merge, keep both sides and never overwrite the other
change silently. Where the two sides decide the same thing differently, show
the user both and ask. Look for collisions in shared schemas, generated files
and migrations even when filenames differ, and resolve
[path collisions](DATA_MODEL.md#branch-path-collisions-and-integration) before
integration.

### Coordination waits

When work waits for a change it may not make itself, record that change, the
affected work and what would let it continue in the plan or task. Continue the
rest. A wait never authorizes making the change silently or writing a competing
definition.

| Awaited | Work that waits |
|---|---|
| A change in another area or a shared contract | Only what needs its unresolved content or version. |
| A merge or another Git step | That step and what needs its result. |
| An update to a progress summary | Nothing. A missing decision is not a summary update. |

Apply [summary currentness](DATA_MODEL.md#summary-ownership-and-updates) before
a decision, dependent start, resumption, handoff or completion claim relies on
a summary. A pending update cannot hide a failure, change actual readiness or
establish integration success.

## Subagent delegation

Delegation adds no authority. The accountable agent may delegate work already
permitted by the current request without separate permission to use a subagent.
Choose its capability under
[model selection](CONTEXT_EFFICIENCY.md#model-selection-and-delegation). Edits,
product-code execution, external effects and high-risk actions keep their own
requirements. Writing subagents need edit scopes that do not overlap and follow
the one-writer limit per working tree in
[concurrent writers](#concurrent-writers). Where subagents share a checkout, run
one writing subagent at a time and use read-only subagents for parallel work.
User instructions or tool rules that limit or prohibit delegation remain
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

- the objective, each requested item with its standing, and the stopping point;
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
resolution criterion, who can resolve them, next action and needed-by/review
trigger. Include unpropagated resolutions and deferred work. Receipt of a
handoff is not resolution or consent.
Apply the [open-item lifecycle](WORKFLOW.md#open-item-lifecycle) when the recipient
checks current applicability and dependent-work readiness.

Preserve both sides during integration. Do not silently reset unknown work,
discard recorded failure evidence or hide a newer failure behind an older success.
Verification should address the actual integration impact, rather than rerunning
unaffected checks solely because the writer or document layout changed.

Stage by explicit path. A whole-tree or whole-directory stage takes whatever
else the checkout holds. That includes work that was already there and files
outside the item's declared scope. The resulting commit no longer shows who
changed what. Stage the paths the work actually changed, and confirm the staged
set before committing. Leave another writer's uncommitted files unstaged,
uncommitted and unreverted, handing them back under
[concurrent writers](#concurrent-writers). Where a tool stages automatically,
inspect the staged set and unstage what the item did not change.
