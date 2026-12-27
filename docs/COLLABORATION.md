# Collaboration

Follow [AGENTS.md](../AGENTS.md). These rules carry what one area needs from
another and keep concurrent changes from overwriting each other. They assign
work to no one and grant no authority to act. Stopping, taking over and handing
over are under [resumption state](DATA_MODEL.md#resumption-state).

## Between areas

Nobody needs an assignment before starting. The area a request names is the
edit scope, and several people may work in the same area. Do not ask who owns
an area, a document or an integration step, and do not hold work until someone
is named.

Writers share the [project documents](DATA_MODEL.md#document-organization),
whatever tool each uses. On the same requirement they link the same definition.
Do not create agent-specific copies of it. A handoff does not create another
requirement. A project may still assign work in an
[external work tracker](DATA_MODEL.md#external-work-trackers), which then owns
that assignment.

### Requests from other areas

Work in one area can show that another area has something to do. The work may
need a change there, find a defect there or change something both areas rely
on. When you change a shared contract, data format or component, check its
affected consumers, tests and fixtures under the
[change cycle](DEVELOPMENT_METHOD.md#change-cycle-and-propagation).

1. Tell the user what is needed and why. Change the other area, or anything
   areas share, only if [the user agrees](../AGENTS.md#carrying-out-a-request).
2. For what the other area still has to do or take into account, write a request
   beside its [position](DATA_MODEL.md#where-the-position-lives), at the start of
   its plan. Where the area has no documents yet, start its plan with the request
   and link it from the overview. A request changes none of that area's rules or
   code, so writing it or its answer needs no agreement first. Tell the user that
   you wrote it.
3. In your own plan, name the work that waits and link the request. Continue
   the rest.

A request is an [open item](DATA_MODEL.md#open-items) of the area that has to
solve the problem. It states:

- the problem: what is needed and why, with the defect, the failure observed or
  the evidence that is missing;
- any solution you propose, apart from the problem;
- what will show that the problem is solved;
- the area it comes from, the affected consumers and the work that waits;
- the next action and the point before which it is needed.

If the same request is already there, add only what is new. Where the task
allows no edits, report the request instead of writing it. Where a tracker owns
open items, the request lives there instead.

### Answering a request

A session that starts in an area reads its requests first and tells the user
about them. One that the user accepts becomes a requested item.

Declining a request does not solve its problem. A request therefore stays until
you have confirmed one of these under
[resolution and closure](WORKFLOW.md#resolution-closure-and-dependent-work):

- The problem is solved. Making the proposed change does not prove that by
  itself.
- The problem no longer needs solving, because it no longer applies or the user
  decided to drop it for good.

Then write the answer in each plan that waits for it, repair the links to the
request and delete it. Work that still lacks what it waited for stays blocked in
its own plan.

Any other answer leaves the problem unsolved:

- **It is put off.** Keep the request. Record the deferral with its reason, the
  next action and when to look again.
- **Only the proposed solution is declined.** Keep the request. Record why, and
  make finding another solution the next action.
- **Another area has to solve it.** Write the request at the start of that area's
  plan, with where it came from. Link it from the plans that wait. Only then
  delete it here.
- **It is unclear whether the user means for now or for good.** Keep the request.
  Ask which they mean if later work depends on it.

Follow a clear answer without asking again, in later sessions too.

### While work waits

Waiting never authorizes making the change silently or writing a competing
definition. "Outside this task" or "outside this area" identifies a boundary
but does not dispose of a defect. Keep dependent work blocked where the change
is a prerequisite.

| Awaited | Work that waits |
|---|---|
| A change in another area or a shared contract | Only what needs its unresolved content or version. |
| A merge or another Git step | That step and what needs its result. |
| An update to a progress summary | Nothing. A missing decision is not a summary update. |

Apply [summary currentness](DATA_MODEL.md#summary-ownership-and-updates) before
a decision, dependent start, resumption, handoff or completion claim relies on
a summary. A pending update cannot hide a failure, change actual readiness or
establish integration success.

### Corrections in another task

Within the requested area, keep each correction in the task that owns it, and
report it. Revise task allocations as needed within the authorized scope, and
declare changed write paths before editing. Task boundaries alone require no new
approval, but explicit exclusions still hold. Record a deferred correction with
the work that needs it or in an existing
[open item](WORKFLOW.md#open-item-lifecycle). Name the task it belongs to and
give the content of a request.
Add scope to finished work [as new work](WORKFLOW.md#adding-scope-to-finished-work).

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

### Integration

Do not silently reset unknown work, discard recorded failure evidence or hide a
newer failure behind an older success. Verify the actual integration impact; a
changed writer or document layout alone is no reason to rerun unaffected checks.

Stage by explicit path. A whole-tree or whole-directory stage takes whatever
else the checkout holds. That includes work that was already there and files
outside the item's declared scope. The resulting commit no longer shows who
changed what. Stage the paths the work actually changed, and confirm the staged
set before committing. Leave [existing changes](DATA_MODEL.md#existing-changes)
that are not part of the item unstaged, uncommitted and unreverted, also inside
a file the item changed. Where a tool stages automatically, inspect the staged
set and unstage what the item did not change.

## Subagent delegation

Delegation adds no authority. The accountable agent may delegate work already
permitted by the current request without separate permission to use a subagent.
Choose its capability under
[model selection](CONTEXT_EFFICIENCY.md#model-selection-and-delegation). Edits,
product-code execution, external effects and high-risk actions keep their own
requirements. Implementation work also needs the
[assignment checks](APPROVALS.md#assigning-work-to-subagents). Writing subagents
need edit scopes that do not overlap and follow the one-writer limit per working
tree in [concurrent writers](#concurrent-writers). Where subagents share a
checkout, run one writing subagent at a time and use read-only subagents for
parallel work. User instructions or tool rules that limit or prohibit delegation
remain binding.

The accountable agent orchestrates. It keeps the request and its requirements,
the breakdown and its dependencies, decisions, integration, the work state and
the completion checks. It delegates work whose detail it does not need to keep.
Its own context follows [working context](CONTEXT_EFFICIENCY.md#working-context).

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
[check scope](CONTEXT_EFFICIENCY.md#check-scope-and-scheduling). Delegated
output is evidence only for what it actually checked, under
[accountability](CONTEXT_EFFICIENCY.md#accountability-and-tool-limits).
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
