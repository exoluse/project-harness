# Approvals and Decisions

[AGENTS.md](../AGENTS.md) defines authority. Decisions are attributable human
actions concerning concrete scope. A filename, status or passing
tool check cannot create them.

## Who decides and who checks

The user with authority over the work decides which parts of a checked
implementation plan may proceed. The agent writes and checks the plan,
confirms coverage for each item and exercises judgment within those limits.
It cannot approve its own plan or infer permission from delegated judgment.

### Decision requests and delegated judgment

Before asking the user, distinguish the choice from the authority needed to make it.

| Choice | Action |
|---|---|
| A commitment outside existing authority under the [material-change criteria](#material-changes) | Present the uncovered effect and obtain the user's decision. |
| Judgment explicitly delegated for a stated subject and limits | Choose within those limits and record the choice and rationale where it belongs. |
| Routine implementation or work ordering within an approved plan | Choose and proceed when ready. Update affected instructions without another approval. |

Record that the user delegated judgment with the owning scope decision. State
the subject, allowed choices or constraints, exclusions and conditions for asking
again. Use the request and its context; do not invent broader authority from
phrases such as "use your judgment."

A new specification version or plan does not alone renew or end a delegation.
Check whether its subject and conditions still cover the proposed choice under
[coverage and currentness](#coverage-and-currentness). Ask only about an
uncovered or genuinely ambiguous effect. Delegation does not replace the specific
human decisions required by [high-risk controls](../AGENTS.md#high-risk-and-external-control).

## Preparing and recording one decision

Establish the outcome, acceptance criteria, affected components, paths and
actions, data effects and exclusions. Assess feasibility, alternatives,
material risk, dependencies, uncertainties and verification. Identify the
concrete scope by a stable document version, commit or dated reference.
Scale detail to the work and link existing definitions. Ask only for
decisions still needed.

Keep the scope, constraints and resulting decisions in their owning sections.
Routine decisions need no account of the request or conversation that produced them.
Keep technical rationale only when needed to apply or verify the decision.
Never invent a request, consent, dates or signatures.
Required approval and acceptance evidence still follows
[Security](SECURITY.md#five-high-risk-boundaries).

Record implementation approval once in the owning plan or compact work
document. Where an [existing system](DATA_MODEL.md#external-work-trackers)
owns the decision, reference its item and version. Link a shared decision
from the items it covers. Capture these details before relying on approval.

- Identify who approved implementation and how the decision was established.
  Examples include a direct user response in an identifiable plan review
  and a verified decision in an existing tracker.
- Identify the reviewed plan versions and paths or sections, including
  relevant linked commitments.
- State the authorized scope, exclusions and conditions.

Use ordinary prose or links. No transcript, message ID, chat link or separate
approval log is required. Keep the decision distinct from the agent's check
results and the item's [execution mode](DEVELOPMENT_METHOD.md#what-each-task-declares).

## Implementation plan approval

Before [implementation](WORKFLOW.md#when-implementation-starts), establish
which scope already has explicit user approval. This applies equally to a
[compact plan](DEVELOPMENT_METHOD.md#choosing-planning-depth).

### What a request settles

Treat a direct implementation or fix request as clear when all of these hold:

- The requested action and target can be identified from the request, session
  context and relevant project inputs; investigation alone is not the request.
- The intended result and a useful completion check can be stated without
  choosing a materially different outcome for the user.
- The necessary work fits the stated boundaries and existing decisions without
  requiring a material choice outside the agent's established authority or
  [delegated judgment](#decision-requests-and-delegated-judgment).

A clear request settles the requested outcome and bounds. Record them on the
[owning item](DEVELOPMENT_METHOD.md#what-each-task-declares). It does not
approve a plan written later.

The user need not supply exact files, algorithms or test commands. Investigate
technical unknowns and choose routine details within scope. Clarify missing
outcomes, boundaries or material choices. Continue independent authorized work.

### Asking for approval

For any scope that still needs approval, follow these steps.

1. Finish the [planning checks](DEVELOPMENT_METHOD.md#planning-completion-checks)
   for the proposed scope. Resolve consequential gaps before seeking approval.
2. Show the user the checked plan or link its reviewable version. In the
   message itself, list the requested items, every rule you decided yourself
   and every change in another area or anything shared, under
   [carrying out a request](../AGENTS.md#carrying-out-a-request). Then
   summarize tradeoffs, dependencies, risks, outstanding prerequisites and
   planned verification.
3. Ask the user to authorize implementation of the proposed scope. Wait for an
   explicit decision. While waiting, stay within authorized preparation
   and independent work already covered.
4. [Record the decision](#preparing-and-recording-one-decision) and turn each
   agreed proposal into a rule before starting covered work. Check
   [readiness](#coverage-and-currentness) separately.

A user who has reviewed an existing checked plan can authorize its
implementation in the request itself. An explicit instruction to implement
that version and scope suffices when the reference is unambiguous in context.
Record and reuse the decision without another presentation or confirmation.
No special wording is required. Merely naming or supplying a plan, agreeing
on requirements, silence or advance permission for an unseen plan cannot
establish approval. A [requested fix](#requested-fixes) is the one exception.

### What an approval covers

One decision may cover several identified plans or areas, or only part of
one plan. Apply it only to the parts actually approved. Include shared and
integration work only where covered. An approved part can start independently
when its inputs are ready. Hold work that depends on an unapproved change.

Approval attaches to the plan version and scope the user reviewed, not to the
file that holds it. Content added later to an approved or finished plan
document is not covered. A new feature section, a task that adds scope and a
[compact correction](DATA_MODEL.md#minimum-documentation-for-a-small-change)
section each need their own approval, which a [requested fix](#requested-fixes)
already has. Record each against the
[sub-scope](DEVELOPMENT_METHOD.md#what-each-task-declares) it covers.

The reverse also holds. Moving a task from a plan section into its own file,
merging plans, moving sections or reordering work changes no approved scope
and needs no new approval. Neither does a task split out of approved scope, a
supporting step found while doing it, or an ordinary defect fixed before the
work is reported finished. A defect found after that follows
[requested fixes](#requested-fixes), also when it
[withdraws a pass](WORKFLOW.md#pass-withdrawal).

Within the approved scope, choose technical methods, switch between covered
plans and run planned checks without further approval. Preserve the agreed
requirements, contracts, constraints and verification criteria. Assess [material changes](#material-changes)
by their effects. A new revision or changed record format alone needs no
new decision.

Preserving a check means it is not weakened, removed or given a different
expected result. A check added for behavior the approved requirements already
state stays within the approved scope. This holds also where a planned check
[could pass with the defect present](WORKFLOW.md#claim-based-verification).
Define the added check where the area's [checks are owned](WORKFLOW.md#check-status),
not only in a brief or a report, and say in the report that it was added.
A check that needs a change in one of the areas
[material changes](#material-changes) lists is assessed as that change.
Examples are a changed requirement or interface, a paid service and access to
user data.

### Coverage and currentness

Check readiness before starting, selecting, delegating or resuming work, even
when no checkout edit is expected. Compare the work's outcome, actions, paths,
data, risks, constraints and checks with the decision in force. Confirm
dependencies and required external permissions. Review the
[open items](WORKFLOW.md#open-item-lifecycle) affecting the selected scope.

For implementation, confirm the applicable planning checks passed and
[approval](#implementation-plan-approval) covers the selected work.
Trace the recorded decision to the user's actual authorization. Compare the
reviewed version with current inputs and check for later changes or withdrawals.
A label, handoff summary or earlier product request alone cannot establish
coverage or readiness. If the basis is missing, contradictory or unreliable, hold affected
implementation. Recover the basis or ask the user about just the uncertain part.

Record only what the assessment finds missing, as blockers or open questions in
the owning plan or task. A passed assessment needs no record or checklist, and
moving to another covered work item needs no new approval. Changed inputs,
failed checks, conflicting changes or unavailable permissions reopen the
affected assessment.
Use [verification reuse](CONTEXT_EFFICIENCY.md#reuse-and-verification) to determine
which supporting checks remain applicable. Harness policy maintenance uses
the Git/conversation basis specified in [AGENTS](../AGENTS.md#harness-policy-maintenance).

Never widen an earlier decision's scope or copy evidence into a new PASS
without assessment.

### Assigning work to subagents

Before approval, the main agent may delegate authorized research, code and
document analysis, requirements work, design review, plan drafting and review,
or independent checks for omissions and contradictions. Limit the brief to
those outputs. Neither agent may start implementation for the unapproved scope.

Before launching or redirecting a subagent for implementation, the main agent
must confirm three things:

- the written plan passed its [planning checks](DEVELOPMENT_METHOD.md#planning-completion-checks);
- approval covers the intended outputs and actions;
- the work item is [ready](#coverage-and-currentness).

Link the plan and approval in the implementation brief. The subagent checks
those limits before acting and returns gaps to the main agent. Parallelism,
available capacity and speed never justify starting early.

### Requested fixes

A direct request to fix a defect approves the fix when all of these hold:

- The user asked for this defect to be fixed. Reporting, discussing or finding
  a defect is not such a request.
- The project's documents already state the right behavior, and the fix
  qualifies for [compact planning](DEVELOPMENT_METHOD.md#choosing-planning-depth).
- The fix changes no other behavior, rule or existing data. Check everything
  that uses the code before concluding this.

Write the [work note](DATA_MODEL.md#minimum-documentation-for-a-small-change)
with the request as its approval, make the fix, run its checks and report the
cause, the change and the results. Where the defect has already stored wrong
data, leave that data as it is, report which records and how many, and ask. If
a condition fails or cannot be established, show the note, ask and wait.
[High-risk controls](../AGENTS.md#high-risk-and-external-control) still apply.

## Material changes

Compare the proposed action with the actual authorized scope and conditions.
A change is material when it introduces or alters a commitment not already
covered by that decision in any of these areas:

- Intended behavior, deliverables or acceptance criteria.
- Public interfaces or compatibility relied on by users or other systems.
- Data collection, access, retention, migration or destructive effects.
- Security/privacy boundaries, external permissions or required controls.
- Spending, service dependencies, agreed resource limits or delivery promises.
- Assumptions or risks whose change invalidates the basis of the prior decision.

File count, code size, task splitting and implementation difficulty alone do
not make a change material. Investigate uncertain impact before acting.
For a material change, pause affected work and its dependents. Follow the
[change cycle](DEVELOPMENT_METHOD.md#change-cycle-and-propagation) to update
and recheck the affected definitions. Present the before/after effects and
obtain [approval of the revised scope](#implementation-plan-approval).
Reuse a decision that already covers that specific revision. Preserve
unaffected approvals and continue independent ready work.
Specific high-risk and external controls still apply.

| Situation | Assessment and action |
|---|---|
| Restore an established calculation result | A request to fix it is the approval under [requested fixes](#requested-fixes). Without one, present a checked compact plan if eligible. |
| Split an internal function or add regression tests while making that approved correction | Choose within the approved scope while preserving contracts and checks. |
| "Improve this" without a target outcome or usable context | Investigate what can be established and clarify the missing outcome before selecting one. |
| Change an API response format consumed by other systems during an internal fix | Material if compatibility change is not covered; present the effect and obtain a decision. |
| Add a paid service or send user data to a new provider | Check spending, data and external permissions; obtain any uncovered decision before the effect. |
| User requests a defined response-format migration | Use the specified outcome to revise the plan. Confirm approval covers the checked migration plan before implementing it. |

## Cancellation, withdrawal and resumption

Apply the latest attributable user decision to its actual scope. Cancellation
ends the selected work; a pause leaves it pending; withdrawal removes the
specified permission. Identify affected work and its dependents. Continue other
work only when it remains authorized and outside the requested stop boundary.

1. Stop starting affected work. Use available authorized stop controls for work
   in progress; report an operation that cannot be stopped safely and its known
   effects. A stop request does not prove that an operation has stopped or that
   earlier effects have been undone.
2. Where the work is owned, in its plan section, task file or work note, record
   the user's cancellation, pause or withdrawal as the decision in force. Record
   the affected scope and version, effects that remain in place and any
   condition for resumption. Leave code, product documents and evidence in
   place.
3. Cancellation, pause or withdrawal alone does not authorize deletion, rollback
   or data repair. Those actions retain their own scope and applicable
   [external controls](SECURITY.md).
4. Withdrawing a granted verification or acceptance result is a separate act
   from withdrawing a permission. Withdrawing such a result follows
   [pass withdrawal](WORKFLOW.md#pass-withdrawal).
   Under that procedure, the overturned result is named, dependent work
   returns to its prior state, and the condition for restoring it is recorded.
   A decision that rested on the withdrawn result loses its basis and is
   reassessed under
   [coverage and currentness](#coverage-and-currentness).
5. Before resuming, check the current request, changed files and environment,
   and [coverage and currentness](#coverage-and-currentness). Reuse decisions
   that still cover the work. A request to resume can lift a pause. A withdrawn
   permission is usable again only when the current decision restores it and any
   required external control is satisfied. The old record alone cannot restore
   it.

For example, withdrawing deployment approval blocks further deployment work
and its dependents, while separately authorized development may continue. A request
to resume development does not itself restore deployment permission. A pause
of the whole project stops new work across that project.
