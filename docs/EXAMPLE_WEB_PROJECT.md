# Example: Continuing an Existing Web Project

This illustrative workflow uses ordinary project documents under
[AGENTS.md](../AGENTS.md). The decisions and results below are examples, not
real approvals or verification evidence for this repository.

## A new app from an empty folder

For a **new web app**, start with the goal, research and project overview.
Write the area's requirements and design, then its detailed implementation
plan and verification scenarios. Check the plan and present it with the
[requested items and your proposals](../AGENTS.md#carrying-out-a-request).
Until the user approves, even generating the app skeleton or
assigning the search script to another agent must wait.

Consider a small offline page that counts matching names. These are excerpts
from the documents a new agent reaches through the project entry and overview.

| Owner | What the reader finds |
|---|---|
| Overview, goal | One item: visitors see how many names match what they type. It links the search requirement. |
| Project entry | Open `index.html` directly in Firefox 140 with JavaScript enabled. No server, packages or build step. |
| Search requirement | Show the count on load and after every edit. An empty query matches everyone. Show zero when nothing matches. |
| Search design | Use the fixed names `Ada`, `Alan` and `Bea`. Match a literal prefix, ignoring ASCII letter case. Preserve spaces. |
| Search plan, markup | Create `index.html` with an empty text input labelled “Name prefix” and a live status region. Give them IDs `prefix` and `count`. |
| Search plan, behavior | Create `search.js` beside the page with the names and matching rule. Load it as a deferred script. Render the decimal count on load and on each `input` event. |
| Search verification | Open the page as specified in the entry. Inspect the input name and live status role in the browser accessibility tree. Check the displayed counts below. |

Enter each query in the empty field. Expect 3 on load and after each clear.

| Query | Count | What it checks |
|---|---:|---|
| `a` | 2 | Both matching names count. |
| `AD` | 1 | Case does not affect the match. |
| `da` | 0 | A match inside a name does not count. |
| A space followed by `A` | 0 | The leading space matters. |
| `.` | 0 | A dot is literal. |

Try the [walkthrough](DEVELOPMENT_METHOD.md#building-from-scratch) with
“use the existing directory” in place of the fixed names. Nothing supplies
that directory in an empty folder. The walkthrough catches a missing input
even if every link resolves.

Now suppose the user approved implementing the checked search plan, including
both files and the browser check. The agent records that approval in the plan
before it creates a file. The session ends after the markup is written. The plan
opens with its [position](DATA_MODEL.md#resumption-state): the search task,
marked IN_PROGRESS, with the markup step done. Its next
action is to create `search.js`, then wire it into the page and run the
linked browser check. The handoff notes identify the starting revision and
the uncommitted edit to `index.html`. A new agent asked to continue
checks the approval and actual files. It judges uncommitted work as
[existing changes](DATA_MODEL.md#existing-changes). The markup meets the
requirements and the next step builds on it, so the agent goes on without asking
who wrote it. An uncommitted `search.js` that nothing mentions is treated the
same way. If its matching follows the requirement, the agent completes it. If it
shows zero for an empty query, the requirement says otherwise. The agent leaves
it as it is and asks what was intended.

## 1. Recover the current specification

The user requests: “Review this existing web app and write requirements, design
and a plan for the remaining work.”

The agent identifies the intake revision, dirty work, analysis scope and existing
project rules. It reads the relevant routes, components, configuration, tests
and product documents, then writes:

| Output | Contents |
|---|---|
| Requirements | Confirmed outcomes/criteria, observed features, inferred intent and unanswered questions. |
| Design | Current components, interfaces, data flow and risks, with source/version references. |
| Remaining-work plan | Actual gaps, tasks, dependencies, alternatives, risks and links to planned checks. |
| Verification | Scenarios, inputs, expected results, methods, environments and responsible work. |

Each business area has its own requirements, design, plan and verification
documents. The overview lists the areas and links those documents.
When the project has no established layout, organize files under `project-docs/`
by business area. In this example, sign-in belongs to account access (`auth/`)
and user search belongs to user management (`user/`). See the
[path examples](DATA_MODEL.md#folders-by-area-and-purpose).

An illustrative sign-in trace starts at the sign-in section of
`project-docs/auth/auth-requirement.md`. It links `auth/auth-design.md`,
`auth/auth-plan.md` and `auth/auth-verification.md` beneath the same document
root, and separately managed contracts such as `auth/sign-in-api.md`.
The plan links separately assigned tasks such as `auth/session-token-task.md`
and `auth/sign-in-ui-task.md`. Search belongs to another area, so its
requirement is a section of `project-docs/user/user-requirement.md`, without a
sequential ID.
Retain the actual project's established paths, IDs and meanings during intake.
These examples do not create project items or establish evidence.

For this planning-only request, check the plan and report coverage and gaps.
Stop there. The verification document holds planned checks. Report actual
results when those checks run and include them in the commit message.

For example, [compare the search documents and code](DEVELOPMENT_METHOD.md#comparing-project-documents-and-code).
Suppose the requirement calls for the total across all pages. Follow the
API's `total` to the display. If the formatter counts only the returned rows,
flag the mismatch. With 17 matches and ten rows on the page, expect 17.
The displayed count remains unverified until the check runs.

In the reverse direction, suppose the code sets the page size to ten.
Only a private note says the customer requires that size. Report ten as the
setting found in code. The requirement stays unconfirmed until you find an
authoritative source. Keep proposed behavior separate.

### Compact planning example

A user requests: "Fix the search count showing one for zero results; preserve
the search API and check zero and nonzero results." This fictional example
illustrates the procedure; it is not an actual decision or test result.

Assume the inspected contract defines a required non-negative `total`.
The requirement says to display that total even when pagination returns fewer
rows. The formatter currently substitutes one for zero.
These inputs define a bounded display correction using established contracts.

Write the correction as a section of the user area's plan and link the
existing definitions, under
[compact documentation](DATA_MODEL.md#minimum-documentation-for-a-small-change).
That short work note can contain:

| Content | Example |
|---|---|
| Outcome | Link the requirement and API contract. Preserve valid zero; keep established loading/error behavior. |
| Steps and boundary | Identify formatter/caller paths, inspect affected consumers, remove the incorrect fallback and run the relevant component checks. The API and persistent data remain outside the change. |
| Planned checks | The user area's verification document owns them, and the note links them. Name the actual runner and environment. Render totals 0, 1 and 17, including 17 with only ten returned rows; expect the displayed total to remain 0, 1 and 17. Reuse existing cases and add missing regression coverage only. |
| Results after execution | Put the tested candidate, commands, observed results and limits in the commit message, and mark the checks passed in the verification document. Keep a failure that still stands there, not in this note. |

Before editing, compare those steps and checks with the source contract and
affected consumers. A missing/null total outside that contract needs
investigation; do not invent a zero fallback.
Fix the findings, and keep only unresolved ones in this note; no eligibility
report or separate review log is needed. Unchanged requirement, design and
overview files need no edit. The requirement already states the result and no
other page uses the formatter, so the request
[approves this fix](APPROVALS.md#requested-fixes). Once the work is done, mark
the note DONE. Once a commit holds the finished note, remove it the next time
the plan is edited, under
[current state only](DEVELOPMENT_METHOD.md#current-state-only).

A new feature such as exporting search results uses detailed planning.
Add sections to the area's requirements, design, plan and verification
documents. Split out separately managed work under
[document organization](DATA_MODEL.md#document-organization).

### Small correction without existing management documents

Consider the same count defect in a repository with code and tests but no
requirement, design or work documents. The user explicitly requests: "Fix the
search count showing one for zero results; preserve the existing search API
and verify zero and nonzero results." This fictional request identifies the
desired correction. No project document states the behavior yet, so the
implementation plan still needs approval.

Inspect the relevant source revision, dirty work, API definition, formatter
callers and test setup. Establish the intended count behavior from the request
and attributable contract sources, distinguishing it from observed code. When
that resolves consequential unknowns, the correction qualifies for compact
planning under the [small-change rule](DATA_MODEL.md#minimum-documentation-for-a-small-change).
If the API's count semantics remain uncertain, resolve that uncertainty before
declaring the implementation plan complete.

Assume one writer owns this correction, the inspected sources establish its
expected behavior, and no shared definition or additional independently managed
output needs introducing. No project or delivery rule requires separate files.
Prepare one work document that also serves as the overview under
[compact documentation](DATA_MODEL.md#minimum-documentation-for-a-small-change).
Its path below is illustrative:

| Owning section in `project-docs/user/user-plan.md` | Bounded content |
|---|---|
| Project context | Bounded objective, intake revision and analysis limits, document root, path conventions actually used, and observed check commands/environment while the project has no root instruction file to own them. Other features remain outside this analysis. |
| Work and evidence | Current basis, source/expected behavior, approach, steps and checks, unresolved findings and failures that still stand, as described below. Keep each definition once; no separate overview or eligibility report is needed. |

Project entry links lead to this work document. It opens with the
[position](DATA_MODEL.md#resumption-state) and is the next session's entry point:

- **Current basis and expected behavior:** link the inspected API definition.
  State the bounded zero/nonzero count expectation and the existing
  loading/error behavior; do not claim confirmed requirements for all search
  behavior. Link the other sections and overview.
- **Approach:** identify the response-to-display flow and incorrect fallback;
  preserve valid zero while keeping the API contract. Reference the existing
  contract rather than copying it or creating another API record.
- **Plan and execution:** state the affected formatter/caller paths,
  exclusions, ordered edit/check steps and status.
  Plan the compact example's zero, nonzero, paginated-total and applicable
  loading/error checks with the actual runner/environment found in the project.
  Keep implementation pending until the user approves the checked plan.
  Record that decision here.
- **Findings, when needed:** keep unresolved findings and remaining prerequisites
  with the steps and checks. Compare those steps with the request and contract
  before implementation; no separate planning-review record is needed.
- **Actual verification:** put the candidate, actual commands/environment,
  expected/observed results, artifacts and limits in the commit message when
  checks run. Keep failures that still stand and unrun checks here, separate
  from planned checks.

When the correction is done, mark the work sections DONE. Once a commit holds
them, remove them the next time the document is edited, keeping the check
definitions and expected behavior that only this document owns. The
project context keeps serving as the overview. This needs no additional overview, requirement, design,
plan or verification file merely to fill those roles. Suppose scope expands to a new export requirement or to work
assigned to several writers. In that case, establish a separate overview under
the [expansion rule](DATA_MODEL.md#minimum-documentation-for-a-small-change)
before that work starts. This example demonstrates documentation scope, not
product success.

### Detailed planning example

If the requested work instead changes the public count contract and requires
independently assigned API and display changes, use the
[detailed procedure](DEVELOPMENT_METHOD.md#writing-the-plan). Reuse the
inspected sources and existing decisions, then define the new contract,
compatibility requirements, provider/consumer work, integration order and checks.
Keep source-to-work/check coverage in the plan; link owning definitions rather
than copying them. An unresolved choice about missing totals blocks completion
of the affected implementation plan. A missing integration environment can
remain an execution prerequisite only with the required follow-up recorded.

Approval of the display correction leaves the new contract outside scope.
Present the revised, checked plan for the affected work. Unchanged work
that remains independent and covered can continue.

### Open-item lifecycle example

First consider a question answered by the inspected, authoritative contract
during the same session: "Is zero a valid total?" The answer goes into the
owning definition: `total` is a non-negative integer, including zero, with the
corresponding planned zero-result check. The commit message names the contract
version. No note or separate open item is needed. The check
is still planned; a contract definition does not establish product success.

Consider a variant of the fictional count correction. Here the inspected
contract does not say whether a missing `total` means an empty result or an
invalid response. This changes the earlier example's known inputs; the agent cannot
assume zero. Keep the question in the owning work document unless investigation
or shared use needs a separate item under the normal boundary rules. The
following states and decisions illustrate the lifecycle, not a log; the item
holds only its current fields under
[current state only](DEVELOPMENT_METHOD.md#current-state-only).
These are illustrative states and decisions, not actual events.

| Event | State, impact and required record |
|---|---|
| Gap discovered | OPEN. Link the response contract/version and contradictory or missing definition. The agent follows up; the user must settle intended behavior. The affected display plan cannot be completed. Resolution requires an authoritative contract or attributable user decision defining the missing-total behavior. |
| Investigation starts | IN_PROGRESS. Inspect authorized contract sources and callers; record what they establish and any remaining ambiguity. Needed-by point: before finalizing the display/state design. Next review: after that inspection, or sooner if a relevant input changes. |
| Sources cannot settle intent | WAITING. Present the user with alternatives, evidence and the affected scope. Record whose answer is needed and revisit on response or at the needed-by point. Independent work may continue; do not silently implement a zero fallback. |
| User supplies a decision | RESOLVED only after checking its source and scope. Suppose the actual answer in this fictional variant is that a missing total must use the existing invalid-response state. Record the resulting decision in the item; this settles intent, not proof of product behavior. |
| Answer incorporated | Update affected owning definitions, such as the contract, display design, work steps and planned missing-total check; retain applicable definitions unchanged. Assess implementation authority and other prerequisites. Once those propagation checks pass, close the question and delete it. Product implementation and testing remain separate work with their actual states. |
| Later contradictory input | If a revised contract invalidates the answer, restore the same question from version history as OPEN. Record the new contract version, reason and next action, and reassess the affected plan and dependent work. |

Checking and incorporating the answer may finish together. Then one change
updates the contract, design, task and planned check and deletes the question.
Its commit message can state: "Closed the missing-total question: a missing
total uses the invalid-response state; implementation and product verification
remain pending." This is a fictional record shape, not an actual decision or
test result.

## 2. Prepare one concrete implementation decision

Suppose an orders page also uses the formatter and shows one for zero there.
The count correction would change that page too, so the request does not approve
it. Show the user the checked plan in `project-docs/user/user-plan.md` at
revision `a12bc34`. List the requested count fix, the effect on the orders page,
the unchanged API and the zero, nonzero and pagination
checks. Wait for [approval](APPROVALS.md#implementation-plan-approval).

Had the orders page kept its own copy of the formatter, the correction would not
touch it. Tell the user about that second defect. Unless they want it fixed now,
write it as a [request](COLLABORATION.md#requests-from-other-areas) at the start
of `project-docs/order/order-plan.md`. The next session in that area tells its
user about it first.

Suppose the user there wants to wait for the redesign of the orders page. The
[request stays](COLLABORATION.md#answering-a-request), with that reason and the
redesign as the time to look again. It also stays if they only turn down sharing
the search formatter, because the page still shows one for zero. It goes once a
check shows zero there, or once they decide to take the count off that page for
good.

Suppose the user reviews that revision and explicitly directs the agent to
implement it. The work document can now state that the user, in the
review of `a12bc34`, authorized the formatter correction and its regression
tests, excluding API and storage changes. Check readiness and proceed.
The same instruction identifying an already reviewed plan in the initial
request would suffice. Neither case needs another confirmation.

## 3. Implement across several plans

Suppose sign-in now has separate frontend and API plans. The user approves
only the frontend plan. Work on the screen can start against an existing
stable contract. The API change waits, as does integration that needs it.
Finishing the screen cannot authorize either.

Alternatively, the user can approve both reviewed plans, their integration
and a search plan together. Record that decision once and link it from the
covered items. If the API contract later needs an incompatible change,
revise the affected requirements, design, plans and checks. Seek approval
for the checked change, including affected consumers. Independent approved
search work continues.

When the API task finishes, keep it marked DONE where it is owned and put the
results in the commit message. Move the position at the start of the plan to the
next task. A new session [takes over](DATA_MODEL.md#taking-over) from there and
checks approval coverage before starting. If the record shows
only a request to build sign-in, recover the decision or ask for the
missing approval.

## 4. Verify and handle feedback

Schedule a task's changed API checks with that task and the combined browser
flow after API and UI integration. Run required release coverage at its required
checkpoint, reusing applicable evidence under [check scheduling](CONTEXT_EFFICIENCY.md#check-scope-and-scheduling).
For a shared dialog change, inspect one real product dialog in representative
states before migrating all dialogs. A narrow viewport and long error message
can expose clipping that an element-existence assertion misses. Report the
states actually examined; other dialogs still need their applicable checks.

The search API serves concurrent users. Run its [load test](WORKFLOW.md#load-testing)
against the actual build once the path runs end to end in an authorized
check environment. Suppose a new lookup by user ID has no numeric target or
pre-change baseline. Look up a mix of present and absent IDs at a fixed
request rate, then repeat with ten times as many stored users. Check the
returned rows and total at both sizes. Record the table sizes, latency and
rows examined per lookup. If each lookup reads the whole table at the larger
size, inspect the query plan, correct any avoidable scan and rerun the profile.
The zero-count display fix leaves the API outside its change, so it needs no
load test.

For a claim that an error message is readable, an assertion that its element
exists can pass even when an overlay hides it. Inspect the rendered message
in the required state and use a check that observes visibility and clipping.
For a displayed total, use the contract's expected value rather than calling
the formatter under test to calculate the expectation. Both choices follow
[claim-based verification](WORKFLOW.md#claim-based-verification).

For feedback, keep the observations that need work, with the candidate version,
as failures or open questions. Obtain a decision for a material delta when
needed, then reverify the affected outputs.

## 5. Accept, deliver and close

Where the contract requires acceptance, the authorized customer accepts the
identified candidate. Production deployment uses its specific human decision
and an independently controlled deployment boundary. A development decision or
agent test report replaces neither. A release inventory, built at closure,
aggregates the frontend/API work, actual decisions, evidence from the commit
messages, delivery, handover and maintenance obligations from every
contributing plan.
