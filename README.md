# Project Harness

**English** | [한국어](README.ko.md)

![Three robots study a shared blueprint, fit the last block into an arch bridge and test it with a cart carrying a yellow rubber duck.](assets/project-harness-bridge.webp)

**Agents evolve. Projects continue.**

Project Harness helps software teams keep working as models, tools and people change. Developers and AI agents share customer requirements, design decisions, implementation plans and verification criteria through the project's own documents.

This repository provides policies and guidance for agents. There is no separate harness application to install; each product supplies its own build and test environment.

[Getting started](#getting-started) · [Development flow](#development-flow) · [Reading the documents](#what-documents-record) · [Example requests](#example-requests) · [Checking results](#verification-and-completion) · [Case study](#codex-and-claude-code-in-practice)

<details>
<summary><strong>Overview</strong> · Seven principles for continuity</summary>

## Purpose

Imagine a new developer and a different model taking over the [order and returns app](#codex-and-claude-code-in-practice) a year later. Someone proposes raising the advance refund limit by one won. From the project documents alone, the developer should be able to tell which items would qualify for an earlier refund and which checks to rerun.

| Principle | How it works in practice |
|---|---|
| Model independence | Every model follows the same customer requirements and design constraints. |
| Tool independence | Tools share project rules and have their own startup instructions. |
| Session independence | A fresh session starts from project documents without chat history or agent memory. |
| Lasting knowledge | Teams record current decisions and their rationale alongside related requirements and tasks. |
| Continuity of work | The next contributor can find completed work, blockers, pending checks and next steps. |
| Consistent quality | Everyone checks actual results against the same completion criteria. |
| Adaptability | A new model can revisit a design, spot a missed defect or propose a better implementation. |

**Another agent should be able to use the current documents alone to [build the planned scope from scratch](docs/DEVELOPMENT_METHOD.md#building-from-scratch) or [pick up where work stopped](docs/DATA_MODEL.md#resumption-state).**

The risk of the work determines how much detail to include in the design, implementation sequence, failure handling and verification plan. Independently managed items have separate documents with stable paths. Agents check that earlier decisions and results still apply before reusing them.

</details>

<details>
<summary><strong>Quick start</strong> · Setup and first request</summary>

## Getting started

1. Have the agent read this repository's [shared policy](AGENTS.md) and the entry guidance for its tool.
2. Describe the intended result, source/code locations, constraints and how far to proceed this time. Mention any build and test approach you have already chosen; otherwise it is decided during design and planning.
3. The agent checks the current state, writes the necessary documents and checks the plan. For implementation, review the plan and explicitly approve the scope you want built.

Entry guidance is available for [Codex](CODEX_START_PROMPT.md) and [Claude](CLAUDE.md). When adopting the harness in another project, inspect its existing policies and documents before integrating the relevant guidance.

A first request can look like this. You do not need to specify every document name or path yourself.

> Use this harness to plan an administrator user-management feature.
> Administrators should be able to search users and export search results as CSV.
> Existing code and requirements are at [source location].
> Keep the existing login and permission model. For now, prepare requirements, design and a detailed plan only.

If the goal is still unclear, start with discovery and requirements. The agent prepares evidence and options for decisions that need your input.

### Applying it to another project

1. **Bring in the harness copy and write the project's entry files.** Copy this repository's tracked files unchanged into one folder of the project, `harness/` by default, so the policy is versioned with the project. Do not edit that copy; a harness update replaces the folder with a newer commit's files. The project owns its root entry files and keeps only those of the tools it uses: a root `CLAUDE.md` imports the Claude adapter from the copy (for example `@harness/CLAUDE.md`), and a root `AGENTS.md` tells Codex to read the policy and the [Codex adapter](CODEX_START_PROMPT.md) there. One entry file holds what work cannot start without (the stack, the real build and test commands, the top-level code layout, writer rules no other record owns), plus the copy's source commit and a short pointer to the overview and the current resumption point. Where both files exist, the other routes to it. If that file is `AGENTS.md`, the root `CLAUDE.md` also imports it with `@AGENTS.md`, because Claude Code reads a root `AGENTS.md` by itself only when no `CLAUDE.md` exists. Content that an item owns stays with that item; see the [harness copy](docs/DATA_MODEL.md#harness-copy) and [project instruction files](docs/DATA_MODEL.md#project-instruction-files). If the project already has a CLAUDE.md or AGENTS.md, compare the rules, resolve conflicts and keep the project's rules in its own entry files. A project that already copied the harness into its root keeps that layout until you ask to move it. The harness policy never weakens the project's contracts or CI rules. In a large repository, rules for one area can live in a [path-scoped instruction file](docs/DATA_MODEL.md#path-scoped-instruction-files) inside that subtree, read together with the root policy by work that touches those paths. A path-scoped file adds detail; it cannot weaken the root policy or a contract.
2. **Choose a document root and path conventions.** Organize folders beneath `project-docs/` by business area, such as user management (`user/`) and orders (`order/`). Put definitions shared across areas in `shared/`. Name each file for its subject and role. Do not split folders by document kind, backend and frontend, or individual feature. When a module covers several areas, give each its own folder from the start, because moving documents later needs a separate reorganization. Preserve established layouts and record the chosen conventions in the overview. See the [path examples](docs/DATA_MODEL.md#folders-by-area-and-purpose).
3. **Establish the overview when document work starts.** Reuse an existing overview; otherwise follow [compact documentation](docs/DATA_MODEL.md#minimum-documentation-for-a-small-change), which allows an eligible work document to also serve as the overview. A report-only request creates no files. Record the objective and scope, the document root and path conventions, shared-document ownership boundaries, and the integration and quality conventions already decided. Build, test and check commands go in the root entry file from step 1. An undecided convention is recorded as undecided and settled during design and planning. Material that is not a development basis — customer communication documents, a superseded source, a legacy implementation being replaced — is designated in the overview as a [non-authoritative input](docs/DEVELOPMENT_METHOD.md#non-authoritative-inputs): it is not used as requirement, scope or evidence, and its divergence from the product is not raised as a defect or blocker.
4. **An existing project starts from its actual state.** Record the intake commit, analysis scope, what is already implemented and the known verification and deployment status in the overview. Requirements recovered from code are marked as observed or inferred; only what the customer confirmed counts as a confirmed requirement. Existing documents and IDs stay as they are and are referenced.
5. **Add tool settings when the project has secrets, deployments or shared branches.** Policy text changes what the agent attempts; it does not stop execution. Configure blocked secret-file reads and prompts for risky commands from the [tool-level supporting controls](docs/SECURITY.md#tool-level-supporting-controls), and keep the actual boundary, such as refusing force pushes, in controls the agent cannot change, like branch protection.
6. **Write a model roster and pin the main model.** Record in the root entry file which models each tier may use, such as judgment (definition, design, planning, completion), implementation and recording, with the basis and the date checked. Before listing a model, run it briefly in the actual tool and account; a model shown in the tool's list can still be refused for the account. Pin the main session to a judgment-tier model through tool configuration, rather than expecting a model to notice its own gaps. Each tool's adapter gives the setting; the rules are in the [project model roster](docs/CONTEXT_EFFICIENCY.md#project-model-roster).
7. **Optionally add the context lifecycle hooks.** If work often runs until the context is compacted, copy the settings in [context lifecycle tools](docs/CONTEXT_EFFICIENCY.md#context-lifecycle-tools) into the project's `.claude/settings.json` or `.codex/config.toml`. The tool then enforces at most three concurrent subagents and no nested delegation, with the exceptions that section lists. The hooks give each subagent the result format, tell compaction what to keep and ask for a recovery check after compaction. In Claude Code they also flag a failure that keeps repeating. Change the defaults in `calm.config.json` at the project root.

Before completing adoption, check that each tool's root entry file reaches the policy and its adapter in the harness copy, and the project overview and current resumption point. The project's README introduces the product and links its overview, with a separate link to harness usage guidance. The actual stack, commands and paths must be discoverable. Also check that each recorded check runs where the entry says it runs. For a check agents run, try it in the agent's sandbox; if it cannot run there, record where it runs and who runs it. See the [project entry rules](docs/DATA_MODEL.md#project-instruction-files).

In the example below, user search and CSV export both belong to user management, so they are sections of that area's four documents. Each of the four is written when the area's work reaches that stage. The files below them exist only when something is managed or assigned separately. Do not automatically change existing projects' folders, filenames or IDs.

```text
project-docs/
  overview.md                       # objective, path conventions, area index
  user/                             # user management
    user-requirement.md             # requirements; search and CSV export are sections
    user-design.md                  # design
    user-plan.md                    # implementation order, work steps and progress
    user-verification.md            # planned checks and standing failures
    user-search-api.md              # API contract, managed separately
    user-search-api-task.md         # task assigned separately
    export-limit-question.md        # open item
    csv-encoding-decision.md        # decision
  shared/
    search-storage-design.md        # shared architecture
```

Do not number new documents or items. Identify documents by their full project-root-relative paths, and referenced sections by paths with stable fragments. New ordinary filenames use lowercase English subject words joined by hyphens, with no fixed word count. Leave mutable versions, states and dates out of names, and put the full title in the body. Research, guides, reviews and reports follow the same [path rules](docs/DATA_MODEL.md#document-paths). Resolve name conflicts by making the subject or role more specific. Connect features through document links.

</details>

<details>
<summary><strong>Workflow</strong> · From requirements to handoff</summary>

## Development flow

```mermaid
flowchart LR
    A["Goals, research<br/>and overview"] --> B["Requirements"]
    B --> C["Detailed design,<br/>work and test plans"]
    C --> P["Agent verifies<br/>the plan"]
    P -->|Present plan| A1["User approves<br/>implementation"]
    A1 -->|Ready| D["Implement"]
    D --> E["Verify and report"]
    E --> F["Applicable acceptance,<br/>delivery, handoff and closure"]
    E -->|Material change| B
    E -->|Covered fix| D
```

The agent handles routine choices as it goes. You decide which work to authorize after reviewing the checked plan.

| Stage | Inputs | Outputs | What you decide |
|---|---|---|---|
| Discovery | Goals, sources, existing code | Problem boundaries, stakeholders, constraints, unresolved questions | How far to investigate |
| Requirements | Discovery results and supporting evidence | Intended outcomes, acceptance criteria, priorities, source trace | Whether these are the right requirements |
| Design | Requirements at a fixed version, and constraints | Components, interfaces, data, alternatives, risks, requirement coverage | Which alternative to take |
| Planning | Sources, requirements, design and current progress | Written implementation and verification plans, findings from planning checks | Any unresolved material choices |
| Plan approval | Checked plan and key decisions | Explicit authorization for the selected scope | Which parts to implement |
| Implementation | Approved scope, ready inputs and permissions | Product changes and a plan showing what remains | Only changes beyond the approved scope |
| Verification | Candidate version, criteria, check environment | Actual results, failures, limits of applicability | How far to verify |
| Acceptance | The candidate and its verification | The authorized customer's acceptance or feedback | Whether to accept — never done on your behalf |
| Delivery | Release scope, operational prerequisites, permissions | The deployed version and post-delivery checks | Approval to go to production |
| Closure | All contributing work, evidence, outstanding obligations | An honest disposition per item, and acceptance, delivery, handover and maintenance obligations settled | When to declare closure |
| Maintenance | The released baseline, new requests and incidents | Traced changes and recheck results | The next request |

**Before implementation.** A request to build a product lets the agent investigate, establish the project overview and write the stage documents. The agent checks for gaps, contradictions, dependencies, feasibility and test coverage. A planning-only request ends with the plan and findings. For implementation, the agent presents the plan and key decisions and waits for [your explicit approval](docs/APPROVALS.md#implementation-plan-approval) unless you have already approved that scope.

Detailed planning is the default for each business area. New features, new or changed requirements, public contracts, data lifecycle or access-policy changes, coordinated independent outputs and high-risk external effects require it. Only one bounded correction of established behavior qualifies for a compact plan. Write its expected result, paths, steps and checks as a section of that area's plan before the first product edit, even when one session finishes it. The [shorter procedure](docs/DEVELOPMENT_METHOD.md#choosing-planning-depth) still requires approval before implementation.

**Could another agent build it?** Before calling a plan complete, the agent [walks through the build](docs/DEVELOPMENT_METHOD.md#building-from-scratch) using only the linked documents. A new project starts from an empty folder. Work on an existing product starts from its documented baseline. The agent documents how to rebuild an existing product from an empty folder only when you ask for that. The documents must explain how to set up the environment, create and connect the parts, run the product and check the results. If the only way to learn a required behavior is to read the old code, the plan is incomplete. See the [small web app example](docs/EXAMPLE_WEB_PROJECT.md#a-new-app-from-an-empty-folder).

[Implementation starts](docs/WORKFLOW.md#when-implementation-starts) as soon as the agent calls a tool or assigns a subagent to create a product asset, even outside the checkout. For example, researching game art styles is preparation. Commissioning a character or stage background for the game must wait. This is an instruction to agents. The harness cannot block a tool call.

**Models suited to the work.** Definition, analysis, design, planning, decisions and verification judgments use the strongest suitable model currently available. Implementation models vary with difficulty and failure impact; analysis or design judgments discovered during development return to a strong model. Concrete models are selected from the execution environment using current evidence, respecting explicit model pins and usage constraints. Where a project designates the models each tier may use, selection stays within that roster. See [model selection](docs/CONTEXT_EFFICIENCY.md#model-selection-and-delegation).

**Performance during implementation.** Apply the performance rules only when response time, throughput or resource use affects a deliverable's requirements or intended use. A document copy edit can go straight to its document checks without a performance test or an exclusion note. Keep the planned goal, requirements, contracts and checks fixed when improving performance. For a loaded path such as an API or a job, compare realistic approaches against the computation, I/O and memory the result requires. Choose the one that keeps costs lowest as the expected workload grows, preferring the simpler one when costs are similar. Add complexity such as a cache only where measurement shows the need.

Work that changes the cost of such a path requires a passing load test on the actual build. Use the owner's numeric criteria where they exist. Otherwise, increase the load in stages and check for correct results without errors or timeouts. Compare measured time and resource use with the work each load level requires. Fix material waste exposed by the measurements and report the tested range and observed values. For an existing path, also compare against the version before the change under the same conditions. Skip that comparison only when the prior version cannot run under them, and report why. Changing the goal or the criteria needs the owner's decision. See [performance during implementation](docs/DEVELOPMENT_METHOD.md#performance-during-implementation) and [load testing](docs/WORKFLOW.md#load-testing).

**Revising a plan.** Investigate unexpected results and update the affected requirements, design, plans, tasks and checks. Recheck what changed. Seek approval only for [material changes](docs/APPROVALS.md#material-changes) outside the approved scope. Keep independent approved work moving. Report failed or withdrawn checks and hold dependent work until its recovery conditions are met.

**What needs its own approval.** Production deployment, production data changes, destructive operations, access to secrets and protected credentials, and final customer acceptance are never covered by development authority. These five are confirmed separately even when you do not mention them, and acceptance requires the authorized customer's own sign-off.

**Existing projects** start from their actual progress. The agent distinguishes implemented behavior from remaining work and uses existing documents, IDs and version history, keeping behavior observed in code, inferred intent, requirements confirmed by the customer and open unknowns apart from each other.

**When analyzing existing behavior**, the agent [checks the documents and code in both directions](docs/DEVELOPMENT_METHOD.md#comparing-project-documents-and-code). It traces the relevant requirements to the implementation and checks what decisions support the behavior it finds. It reports discrepancies and distinguishes code inspection from results observed during execution.

</details>

<details>
<summary><strong>Documents</strong> · Recording and resuming work</summary>

## What documents record

**Separate [personal preferences and project knowledge](docs/CONTEXT_EFFICIENCY.md#what-a-context-holds).** You may prefer replies in Korean while your project requires deliverables in English. Keep decisions, approvals and next steps in the documents or designated tracker that own them. A new writer must be able to find them without anyone's private notes or agent memory.

**Start with the overview for the whole project, or the task's own section or file for work already identified.** A task lives in its area's plan as a section, or in its own file when it is planned, assigned or delivered separately. Work items own execution state, the current execution mode with a link to the decision behind it, immediate next action and prerequisites; verification records own planned checks, each marked planned, not run, failed or passed, and failures that still stand. Passing results go to the commit message, and stay in the handoff notes until that commit. Plans manage order, dependencies and resumption positions. Overviews and parent plans link these owners without repeating task statuses or pass counts.

**After a session reset**, follow the project entry to the [current position](docs/DATA_MODEL.md#resumption-state). Even a short task identifies the first unfinished step, any blocker and the checks that remain. Before continuing, the agent [compares the documents with the actual work](docs/WORKFLOW.md#updating-current-work-state) and confirms that approval still applies. A task status change alone requires no overview edit. Progress reports describe the records at the time of the report.

Write documents around the decisions in force. State the decided outcome, scope and constraints directly, with only the rationale needed to apply them. Do not narrate discussions or successive changes. Keep what a reader needs to know where the work stands now, and nothing that only records how it got there: the decisions in force (requirements, designs, contracts, plans and tasks), open questions that block work, failures that still stand and the current position of active work. See [current state only](docs/DEVELOPMENT_METHOD.md#current-state-only). Checks run and their results, investigation results, the starting state and handoff notes go in the commit message instead. Until the commit, keep the starting state and handoff notes, including check results, at the resumption point. Without Git, keep them there. Overturned decisions and open questions whose answer is in its owner are deleted. Finished or cancelled tasks and plans are never deleted; they stay, marked with their state, so other writers can see what was done. A document does not grow only because time passes: once a commit holds the note of a finished small correction, the note leaves its plan the next time the plan is edited. Do not write change notes, dated history entries, session diaries, history files or snapshots; Git or the existing tracker's version history carries the past. Each fact lives in one document, and other places link to it. Keep an anchor that other documents link to, or repair those links in the same change.

| Document | What you can learn |
|---|---|
| Project overview | Overall goals, shared conventions, area index and links to current owning work |
| Requirements | Customer outcomes and the conditions for satisfying them |
| Design | How screens, APIs and data behave and connect |
| Plan | Implementation order, dependencies, verification methods, completion criteria and the current resumption point. Finished work stays marked done. The design holds the contracts. |
| Task | Owner, what the work may currently produce, the inputs it reads and the paths it shares with other work, concrete execution steps, declared stop conditions, completion checks written as actual commands, and progress; kept once done or cancelled, marked with that state |
| Verification | What to check and how, and failures that still stand; passing results are in the commit message |
| Open items and decisions | Questions still to settle, their impact and next action (deleted once the answer is in its owner), and actual decisions |

Each business area has its own requirements, design, plan and verification documents, and a feature is a section of them. A feature added later adds sections to the same documents. A separate file is made only for what is planned, assigned or delivered separately: for example, an area whose frontend and backend are planned separately has one plan file for each. Shared designs or contracts have their own linked documents. One bounded correction of established behavior is recorded as a section of its area's plan under [compact documentation](docs/DATA_MODEL.md#minimum-documentation-for-a-small-change); no folder or file named after the correction is made. Its checks and any failure that still stands belong to the area's verification document, or stay in that section where the area has none. Once a commit holds the finished section, it is removed the next time the plan is edited, with no commit made only for that; Git keeps it. A check or expected behavior that only that section owns stays in the plan. Existing owners stay in place and are updated only when their facts change.

For example, **user search** and **CSV export** are separate requirements. “Display zero when no results match” is a condition within the search requirement. Fixing a search defect continues to reference that requirement.

Documents use project-root-relative paths such as `project-docs/user/user-requirement.md` as identity, without separate numbering. Preserve paths when titles change; repair incoming links during authorized moves or renames. Relationships come from actual links, not similar names. Identify reviewed or tested versions by their commit/version and path. See [item identity](docs/DATA_MODEL.md#item-identity).

</details>

<details>
<summary><strong>Examples</strong> · Requests for each stage</summary>

## Example requests

To get started, name the feature and desired outcome. You do not need file paths or folder names. For existing work, the agent finds the matching documents in the overview and plans and reports their paths. If several items match, it presents the candidates before editing. If a lookup finds nothing, the agent reports the gap. A new project or a requested correction still gets the documents it needs.

Use these optional details to refine the request.

| Optional line | Default | Example addition |
|---|---|---|
| Stopping point | For product work, prepare and check the plan, then implement only approved, ready work | `plan only`, `define the task only` |
| Exclusions | Production deployment, production data changes, destructive operations, protected credential access and final customer acceptance need separate approval even if unstated | `propose changes to the shared API contract, do not edit it` |
| Area | Derived from the item record after planning | `authentication area` |

Name the area during planning. Later requests can use the item records. One approval can cover the reviewed plans for several areas. Each part still needs clear ownership and ready inputs. The agent preserves others' uncommitted work and clarifies actual edit overlap or uncertain ownership. Being in the same area does not alone stop independent work.

`〈 〉` marks a placeholder; delete lines you do not need.

### Planning stage: name the area

**Analyze an existing project**

> Analyze the current code and documents and identify implemented features and remaining work.
> Distinguish observed facts, inferred intent and confirmed customer requirements.
> Stop after analysis and planning this time.

**Set up team work**

> This project has 〈3〉 people, each using a separate worktree on their own branch and merging through pull requests.
> The areas are 〈authentication (src/auth), backend API (src/api), screens (web)〉.
> Task assignment and status live in 〈GitHub Issues〉, and documents link the relevant issues.
> Record the areas, document path conventions, where task status lives and how changes land in the overview.

The agent records the area list, path conventions, tracker designation and change flow in the overview. Reference tracker keys as issued; do not add sequence numbers to Markdown documents. With separate worktrees and branches, issue assignees and reviewed pull-request merges as in this example, no separate owner table is needed. Shared documents can change within authorized scope through the same merge process.

Before integration, check for different items created at one path and duplicate definitions created at different paths. Reconcile ownership and content, choose distinct subject or role names, and repair references under [path collisions and integration](docs/DATA_MODEL.md#branch-path-collisions-and-integration).

**Join and check the current state**

> I am joining this project. The area I will work in is 〈authentication〉.
> Read the overview and my area's items, and tell me the current stage, assigned tasks, open items and blockers.
> Report only; do not edit documents.

In a small project with a single area, the first line can simply be "tell me the current state".

**Plan a new feature**

> Plan a 〈password reset link expiry〉 feature in the 〈authentication area〉.
> Write the requirement, design and detailed plan only, and flag any impact on other areas.

**Define a new task**

> Create a new task in the 〈authentication area〉.
> Content: 〈notify an administrator when an unlock is requested〉. It belongs to the 〈account lockout〉 requirement.
> Add it as a task section in that area's plan.
> Define the task only; do not implement it.

If the behavior is not in any requirement, the agent reports that a requirement change comes first.

<a id="after-planning-name-only-the-feature"></a>

### After planning

**Authorize a task in a checked plan**

> I reviewed 〈auth-plan.md at revision 9ac31ef〉. Implement only the 〈lock the account after five failed sign-ins〉 task in that plan.
> Start from that task in its plan and check the currently applicable requirements, design and decisions.
> Follow the task's actions and completion checks, and continue through verification.

This request explicitly authorizes the specified part of the reviewed plan. The agent confirms the task, version and prerequisites and proceeds without asking again. Documents of other areas and shared contracts can be edited when covered by the authorized scope and ownership/integration rules. Uncovered changes remain proposals. Changes to another writer's files go through that owner or the agreed merge process. The completion report lists the checks actually run and their results.

**Fix a defect**

> Fix 〈the lock notice not appearing after failed sign-ins〉.
> Report the cause and affected scope first, then after the fix check 〈before lock, at lock and after unlock〉.

The agent finds the related requirement from the symptom and reuses applicable definitions and verification. If the correction falls outside existing approval, the agent presents the checked repair plan and waits for approval. The correction itself does not become a separate requirement.

One writer handling one compact item without management records can use a single work document that also serves as its overview, subject to the [compact documentation conditions](docs/DATA_MODEL.md#minimum-documentation-for-a-small-change). Distinguish project context, expected behavior, approach, steps and failures that still stand there. The commit message carries the actual verification. Additional independent items or concurrent writers require a separate overview. See the [small correction without existing documents](docs/EXAMPLE_WEB_PROJECT.md#small-correction-without-existing-management-documents).

**Revise the plan during development**

> The observed 〈library response format〉 differs from the plan's assumption.
> Investigate while preserving the existing requirements and contracts, then update the affected design, work instructions and planned checks from the findings.
> Tell me where a new behavior or scope decision is needed, and continue ready work.

Resolve technical questions through authorized investigation or a bounded experiment. Use the findings to revise the affected plan and reuse applicable planning and verification evidence. Planning an experiment or revising a document does not establish passed product verification.

**Review a proposed change**

> I want to change 〈the session timeout from 30 to 15 minutes〉.
> Summarize the impact on related requirements, shared contracts, and other areas' tasks and verification.
> Mark the parts that need a decision in another area. Do not edit yet.

**Request a change to a shared document**

> The 〈sign-in API〉 response needs 〈a lock-status field〉.
> Do not edit it; leave a proposal with the change, reason and impact.
> Mark work that depends on this input as waiting until the proposal is applied, and continue independent work.

**Check progress and requirement trace**

> Summarize the current project progress from the project documents.
> For each requirement, show how far design, plan, tasks and verification are linked, and where links or work are missing or blocked.
> Report only; do not edit the documents.

Where an overview summary and the owning record differ, the owning record is reported and the difference is flagged.

**Prepare a scheduled report** (a weekly or milestone report the project owes)

> Prepare the report due 〈Wednesday〉. Take every progress figure from 〈the current WBS〉 only.
> Report what is confirmed as of today as done, and what is planned before the due date as planned.
> Leave anything unconfirmed as unconfirmed instead of filling it in.

A scheduled report is a deliverable, not a status summary produced on request. Its cadence, writing and delivery points, per-issue records and the single source for each figure are fixed in advance, and what is confirmed at the writing point is not mixed with what is merely expected before delivery. An issued report is not rewritten to match later facts; it is corrected in the next issue, and the current position stays in the owning records rather than in the report. A report written for a customer is communication, not a source of requirements or status.

**Report a blocker and record an open item**

> The 〈account lockout〉 task is blocked because 〈the sign-in API has no lock-status response definition〉.
> Record it as an open item with affected work, resolution criterion, owner and needed-by point.
> Continue the remaining unblocked work.

**Prepare for integration**

> Prepare my changes for integration.
> Summarize the diff of changed documents and code, the verification actually run, and checks that failed or did not run, and confirm document paths, anchors and links follow the rules.
> Fetch and tell me about conflicts with 〈main〉; push only after I confirm.

**Hand off to another session or contributor**

> Summarize the changes to my assigned items so far and the actual verification results.
> Include unfinished work, blockers, pending shared-document changes and what the next contributor should do first.

**Check whether the context hooks help**

> Run 〈the same task〉 〈3〉 times with the context lifecycle hooks and 〈3〉 times without.
> Lower the auto-compact window to 〈100000〉 tokens so each run compacts, and set 〈an output format and one constraint〉 at the start.
> Check each result against those conditions, compare the usage figures, and keep total spend under 〈$20〉.

The agent reports each run's result and spend, and what so few runs can and cannot show.

</details>

<details>
<summary><strong>Approvals and changes</strong> · Who decides what</summary>

## Implementation decisions and changes

You decide the goals, priorities and constraints. You may approve all or part of a checked plan. The agent records [your decision](docs/APPROVALS.md#preparing-and-recording-one-decision) with its basis, version and limits. Approval covers the plan version and scope you reviewed, not the file. A feature, task or correction added to that document later needs its own approval, while splitting, merging or reordering the same scope does not. After a handoff or compaction, the agent confirms that the approval still applies. A general request to resume cannot supply missing approval.

When you delegate judgment, the agent records the [subject and limits](docs/APPROVALS.md#decision-requests-and-delegated-judgment), then records its choice and rationale within them. Delegated choices and routine implementation decisions need no repeated approval. A new specification version or plan prompts a coverage check against the actual delegation.

When an instruction, a specification, a contract, the running code and provisional material disagree, the agent follows a fixed [input precedence](docs/DEVELOPMENT_METHOD.md#input-precedence). A lower basis does not win by being newer or more detailed, and the conflict itself is recorded where it belongs.

When a material commitment changes, such as behavior, cost, data handling or use of an external service, the agent presents the reason and impact and obtains any needed decision. Production deployment, production data changes, destructive actions, protected-credential access and final customer acceptance need specific authorization and safeguards for the subject and effect. Sending external messages also needs explicit authority. See [decisions](docs/APPROVALS.md) and [security](docs/SECURITY.md) for the boundaries.

Before editing a file, we recommend investigating its related definitions, references, dependencies and affected checks. Scale the investigation to the expected impact and reuse current findings. For a correction, reuse applicable content and update affected owners. Changes to shared functions or APIs require checking consumers, tests and requirements. [Corrections across tasks](docs/WORKFLOW.md#fixes-across-work-item-boundaries) link to owning work; deferred corrections retain responsibility, a next action and a needed-by point. Update the overview when its own scope, dependencies or navigation change.

Do not copy or quote user prompts or replies into documents or commit messages. Routine decisions need no request-origin note or account of the conversation behind them. Record the decided content, scope and constraints, keeping technical rationale only when needed for application or verification. Separately required approval and acceptance evidence follows its owning rules. See [decision recording](docs/APPROVALS.md#preparing-and-recording-one-decision).

When a decision is settled in conversation, replace the instruction it supersedes in its owner before the next action that depends on it. The next session should not need to recover the conversation to discover the current decision. For a report-only request, report the needed amendments without editing files.

Concurrent agents use a separate worktree or clone for each writer, and a single working tree runs one writing agent at a time; see [collaboration](docs/COLLABORATION.md#concurrent-writers). Work that needs an unresolved contract or input waits; independent work with ready prerequisites can continue.

For long-running or memory-intensive work, the agent checks the execution host's available memory before starting and monitors it throughout the run. It reduces concurrency or batch size if memory runs low. [Memory monitoring](docs/CONTEXT_EFFICIENCY.md#monitoring-available-memory)

### Context and subagents

Each agent's context holds what its current step needs. Requirements, decisions and the current position live in the project documents, which outlive any agent. The main agent keeps the request, decisions, integration and completion checks.

Before approval, subagents can help with research, analysis and planning. The main agent checks the plan, user approval and readiness [before assigning implementation](docs/COLLABORATION.md#before-assigning-product-work).

Keeping the context small never lowers what a result must meet. The requirements, completion criteria and checks stay the same whether the work stays in one context, is compacted or is split across subagents. A subagent's result is checked against its brief before it is used, and parallel results are checked again once combined. When too little room remains to judge a check, it is recorded and run in the next context or by a fresh subagent, never skipped.

```mermaid
flowchart LR
    D[("Project documents<br/>requirements, decisions,<br/>tasks, resumption point")]
    M["Main agent context<br/>only what this step needs"]
    S["Subagent<br/>fresh context"]
    G[("Commit history<br/>checks and results")]
    D -->|"read by section"| M
    M -->|"brief"| S
    S -->|"result"| M
    M -->|"decisions, next position"| D
    M -->|"commit"| G
```

Where it saves more than briefing costs, the main agent delegates separable work, such as broad searches, log analysis, independent implementation and review, to subagents that start with a fresh context and a brief. A subagent returns its status, changed files, verified facts with evidence, checks, open issues and next action, not its raw logs. A consequential result is checked by a context that did not produce it, and an acceptance-level result by a check the writer neither starts nor briefs.

```mermaid
sequenceDiagram
    participant M as Main agent
    participant S as Subagent
    participant D as Project documents
    M->>S: Brief: goal, scope, paths it may write, criteria, links
    Note over S: Starts with a fresh context.<br/>At most three at once, no nesting.
    S->>D: Reads the linked sections
    S-->>M: Result: status, changes, evidence, checks, open issues, next step
    M->>M: Checks the result against the criteria
    M->>D: Records lasting decisions in their owners
    Note over S: Ends. Unrelated work goes to a new subagent.
```

The tool can compact the context at any time, so the agent updates the resumption point at each step boundary instead of waiting for a usage level. A replacement then picks up from the documents rather than the conversation. A failure that keeps repeating, or drift from the requirements, calls for a fresh context. Where the agent cannot start one itself, it recommends one to the user and keeps working in small steps.

```mermaid
flowchart LR
    S["Step done"] --> C["Update the<br/>resumption point"]
    C --> N["Next step"]
    N --> S
    T["Compaction,<br/>at any time"] --> V["Recovery check:<br/>re-read the resumption point<br/>and the owning records"]
    R["Repeated failure<br/>or drift"] --> K["Fresh context"]
    K --> V
    V --> N
```

For a single task, its opening lines and links can serve as the resumption point. [Working context](docs/CONTEXT_EFFICIENCY.md#working-context) · [Subagent delegation](docs/COLLABORATION.md#subagent-delegation)

### When the agent stops and asks

In these situations the agent stops the affected work and asks for a decision or input. Unaffected work continues.

- **Implementation needs approval.** The checked plan or the part about to start lacks clear user approval.
- **The request alone cannot fix the outcome.** "Improve this" with no target, where the agent would have to choose the result for you.
- **A material commitment exceeds existing authority.** Behavior or acceptance criteria, interfaces other systems rely on, data collection, retention or deletion, security or permission boundaries, cost, external services or delivery promises, or the assumptions behind an earlier decision. The agent presents the before and after and asks for a decision.
- **A high-risk boundary is reached.** Production deployment, production data changes, destructive operations, secret access and final customer acceptance. Ordinary implementation approval is not enough; a human decision naming the subject, version and effect is needed.
- **Essential input is missing.** Actual edit overlap with another writer needs coordination, the intended item is unclear among several candidates, or a scope/behavior choice cannot be resolved from available sources.
- **The basis is unreliable.** Uncertain authority provenance, an ownership conflict, or contradictory current evidence.

The agent finds filenames and test commands when possible. Within the approved scope it chooses technical details, splits or reorders tasks, starts the next ready task, fixes ordinary defects and runs planned checks without asking again.

</details>

<details>
<summary><strong>Results</strong> · Task status and verification</summary>

## Verification and completion

Look for three things in a result report:

1. **Scope addressed:** which requirements and tasks were worked on, with each task's state.
2. **Observed results:** what was checked, against which version and environment, and what passed or failed.
3. **Remaining work:** unrun checks, unresolved issues, required decisions and next actions.

Plan writing, planning checks, user approval, implementation, product verification, customer acceptance and project closure are distinct. Prepared documents or existing code do not by themselves establish working behavior or customer acceptance. Failed, unrun and partial checks are reported as such. Once decided, the project's build, test and check commands and where each runs (locally or in CI) are recorded in its root entry file. Shared verification environments, such as staging, are recorded in the overview, and verification results refer to both.

Checks run against the subject the claim names and are chosen from the intended result and the failure they must detect. A result from a stand-in — a fixture, a copied sample, a mock — is evidence about that stand-in, and element existence alone cannot establish readability in the rendered product. For UI and graphics, a representative result in the actual product is checked before a shared treatment is extended, and [product assumptions](docs/DEVELOPMENT_METHOD.md#testing-product-assumptions) such as enjoyment or usability get a planned check before dependent work expands. See [verification and completion](docs/WORKFLOW.md#verification-and-completion).

The agent removes each test-only directory, scratch script, container or cache as soon as the last test using it ends. After a failure or cancellation, it retains the evidence needed to reproduce the result and performs the same cleanup. [Test cleanup](docs/WORKFLOW.md#test-cleanup)

If work is blocked, the report identifies the cause and affected scope. A handoff states in the commit message what was done and which inputs are needed; the next action stays in the work item.

You can check document links and heading anchors yourself with `node tools/check-docs.mjs [document path]`. In an adopting project, run it from the harness copy, such as `node harness/tools/check-docs.mjs project-docs`. It needs only Node and changes no files; its scope is described under [document checker](docs/CONTEXT_EFFICIENCY.md#document-checker).

To see how a session used its context, run `node tools/calm/calm-usage.mjs <session file>` on a Claude Code transcript or Codex rollout. It reports tokens, peak context, compactions, tool calls and subagents; `--group before=<files> --group after=<files>` compares runs of the same task. Figures the record does not hold, such as cost, are shown as unavailable.

These figures show what the context rules cost, not whether they help. Their effect appears after a compaction or a handover: whether the requirements and decisions given early still hold, and whether a failed approach comes back. A very large task is not needed to see it. Lower the auto-compact window so that a moderate task compacts, run it several times with and without the hooks, and check each result against the conditions set at the start. One pair of runs shows mostly noise. See [context lifecycle tools](docs/CONTEXT_EFFICIENCY.md#context-lifecycle-tools).

### States and verification kinds

The policy requires these to be kept distinct. A report or commit message carries the actual method, environment, subject version, result and limits alongside each label, so the label alone is never the judgment. The definitions are in [task states](docs/WORKFLOW.md#task-states) and [verification and completion](docs/WORKFLOW.md#verification-and-completion).

**Task states.** A task is PLANNED, IN_PROGRESS, BLOCKED, IMPLEMENTED (changes made, completion checks not all run), DONE (its own completion checks passed, committed or not) or CANCELLED. DONE does not mean acceptance or closure. A done or cancelled task stays where it is recorded, marked with that state. A cancelled task never counts as done: the requirement it served is unmet until another task delivers it, unless you also cancelled that requirement or removed it from scope. A plan whose tasks are all done is complete only once its own completion criteria pass, integration checks included.

**Verification kinds.** These are separate kinds, not steps on one scale. A browser check does not imply an integration check.

| Kind | Meaning | What it does not prove |
|---|---|---|
| STATIC_VERIFIED | Checks that need no execution passed, such as compilation, static analysis and document or link checks. | Actual behavior or integration. |
| INTEGRATION_VERIFIED | Connected components were run together in a check environment. | Real screen behavior or the live environment. |
| BROWSER_VERIFIED | Confirmed through a real browser or user interface. | Live-environment data and configuration. |
| LIVE_ENV_VERIFIED | Confirmed in the live environment or one equivalent to it. | Customer acceptance. |

**Beyond verification.** The agent verifies the written plan. The user decides whether to authorize implementation. CUSTOMER_ACCEPTED means the authorized customer explicitly accepted a specific candidate version. Handover and maintenance obligations remain separate. CLOSED identifies the open item, release or project that was closed. Project closure means all contributing work and the acceptance, delivery, handover and maintenance obligations are settled.

A subject examined without passing, one that cannot be checked because a required input is missing, one needing rework and one the criteria do not apply to each carry their own disposition and stay out of pass counts. When a later check overturns an earlier pass, the pass is withdrawn explicitly, and the overturning finding stays in the owning document as a failure that still stands. See [verification and completion](docs/WORKFLOW.md#verification-and-completion) and [verification reuse](docs/CONTEXT_EFFICIENCY.md#reuse-and-verification).

### Example result report

After taking the "lock the account after five failed sign-ins" task through verification, the report looks roughly like this.

> **Scope addressed**: `project-docs/auth/auth-plan.md#account-lock` under `project-docs/auth/auth-requirement.md#account-lock`. Lock counter, lock response and lock notice text. Other tasks in `project-docs/auth/auth-plan.md` untouched.
>
> **Actually verified**: commit 9f3e21a, local Node 20 environment. `npm test`: 47 passed. Before-lock, at-lock and after-unlock scenarios confirmed by integration tests: INTEGRATION_VERIFIED. No browser check performed. Task state: IMPLEMENTED, because contract test `project-docs/auth/auth-verification.md#lock-response` cannot run yet.
>
> **Remaining**: `project-docs/auth/account-lock-api.md` still lacks the lock-status response field, recorded as `project-docs/auth/lock-response-question.md`, follow-up by minsu, needed before the next integration. Unlock notification is out of scope. The lock counter adds a write on each failed sign-in, so the sign-in load test runs at the integration item in `project-docs/auth/auth-plan.md`. Next action: run contract test `project-docs/auth/auth-verification.md#lock-response` once `project-docs/auth/account-lock-api.md` is updated.

Three things to check in such a report: whether what was checked is stated as a command and environment, whether any unrun check is hidden, and whether each blocker has an owner and a next action.

The policy does not guarantee development speed or token savings. Results depend on planning quality, the project and how the guidance is applied.

</details>

<details>
<summary><strong>Case study</strong> · Codex and Claude Code</summary>

## Codex and Claude Code in practice

Codex and Claude Code took turns building a web app for **orders, shipping, returns and settlement** across two sellers. Each session started with memory off and no chat history. The only handoff material was Markdown in `project-docs/`.

Each tool wrote requirements for six business areas. Codex built the order module and handed it to Claude Code, which tested it and built the returns ledger. A fresh Codex session then tested the ledger.

### Documents from the trial

Of the **79 Markdown files** in `project-docs/`, **48** cover requirements, design, planning and verification for 12 business areas. The other **31** include the project overview, shared rules, assignments, reviews and handoffs.

```text
project-docs/
├── overview.md  # Where to resume
├── shared/      # Rules and examples (6)
├── order/       # Orders (4)
│   ├── order-requirement.md
│   ├── order-design.md
│   ├── order-plan.md
│   └── order-verification.md
├── …            # 11 more areas
├── work/        # Trial assignments (7)
├── review/      # Review findings (5)
└── direct/      # Build & tests (4 of 12)
    ├── commerce-handoff.md  # Codex
    ├── claims-handoff.md    # Claude Code
    ├── cross-review.md      # Codex
    └── result.md            # Integration
```

<details>
<summary>View the full tree · 16 folders, 79 files</summary>

```text
project-docs/
├── overview.md
├── shared/
│   ├── business.md
│   ├── basket.md
│   ├── commerce-source.md
│   ├── service-source.md
│   ├── advance.md
│   └── incident.md
├── seller/
│   ├── seller-requirement.md
│   ├── seller-design.md
│   ├── seller-plan.md
│   └── seller-verification.md
├── catalog/
│   ├── catalog-requirement.md
│   ├── catalog-design.md
│   ├── catalog-plan.md
│   └── catalog-verification.md
├── inventory/
│   ├── inventory-requirement.md
│   ├── inventory-design.md
│   ├── inventory-plan.md
│   └── inventory-verification.md
├── order/
│   ├── order-requirement.md
│   ├── order-design.md
│   ├── order-plan.md
│   └── order-verification.md
├── payment/
│   ├── payment-requirement.md
│   ├── payment-design.md
│   ├── payment-plan.md
│   └── payment-verification.md
├── dispatch/
│   ├── dispatch-requirement.md
│   ├── dispatch-design.md
│   ├── dispatch-plan.md
│   └── dispatch-verification.md
├── delivery/
│   ├── delivery-requirement.md
│   ├── delivery-design.md
│   ├── delivery-plan.md
│   └── delivery-verification.md
├── returns/
│   ├── returns-requirement.md
│   ├── returns-design.md
│   ├── returns-plan.md
│   └── returns-verification.md
├── refund/
│   ├── refund-requirement.md
│   ├── refund-design.md
│   ├── refund-plan.md
│   └── refund-verification.md
├── settlement/
│   ├── settlement-requirement.md
│   ├── settlement-design.md
│   ├── settlement-plan.md
│   └── settlement-verification.md
├── payout/
│   ├── payout-requirement.md
│   ├── payout-design.md
│   ├── payout-plan.md
│   └── payout-verification.md
├── operations/
│   ├── operations-requirement.md
│   ├── operations-design.md
│   ├── operations-plan.md
│   └── operations-verification.md
├── work/
│   ├── protocol.md
│   ├── commerce.md
│   ├── service.md
│   ├── impact.md
│   ├── revise.md
│   ├── correction.md
│   └── recover.md
├── review/
│   ├── withheld.md
│   ├── impact.md
│   ├── revision.md
│   ├── resumption.md
│   └── report.md
└── direct/
    ├── scope.md
    ├── areas.md
    ├── contracts.md
    ├── design.md
    ├── plan.md
    ├── verification.md
    ├── claim-cases.md
    ├── plan-review.md
    ├── commerce-handoff.md
    ├── claims-handoff.md
    ├── cross-review.md
    └── result.md
```

</details>

### How we rated this trial

| Area | Rating | Evidence |
|---|---|---|
| Handoffs | Excellent | A fresh session recovered the transaction from documents alone. |
| Consistency | Good | Item IDs and amounts matched across 12 areas. |
| Policy changes | Good | All five affected areas adopted the new terms. |
| Defect detection | Excellent | Peer tests exposed a bug and confirmed the fix. |
| Ease of use | Fair | Reviewing rules and updating documents took extra work. |

### Missing terms left just one decision open

Two Codex sessions received identical order records. Only one received the advance refund terms. The session without them calculated the order total and standard refunds but left advance refund eligibility open. The other applied the **₩16,625 inclusive limit** to two items that met all other conditions.

| Item | Paid after coupon | When to request a refund |
|---|---:|---|
| A1 | ₩16,625 | On confirmed pickup |
| A2 | ₩16,626 | After inspection approval |

Claude Code updated the documents for returns, refunds, settlement, payouts and operations. A fresh Codex session used only the current project documents and incident record to recalculate **₩33,251 in refunds** and a **₩75,846 balance**.

### Peer tests caught a one-won discrepancy the original tests missed

Codex tested the returns ledger with a different coupon amount. The buyer paid ₩16,626 for an item. Two identical notifications reported a successful ₩16,625 refund before the app had even sent a request. The ledger skipped the amount comparison because there was no request. The integrator separated the two checks and reran the same tests.

| Test scope | Passed | Result |
|---|---:|---|
| Ledger tests by Claude Code | 15/15 | The missing comparison went undetected. |
| Peer tests by Codex | 15/16 → **16/16** | The fixed ledger flagged the discrepancy once. |
| Full suite after the fix | **56/56** | 25 author tests, 24 peer tests and 7 HTTP tests. |

**Keeping business knowledge in the project lets the next agent pick up the work across tools and sessions.** The documents helped one session decide when to withhold judgment and another check whether the code followed the rules.

[Case study (PDF, Korean)](docs/examples/marketplace-collaboration.ko.pdf) · The local simulation used one synthetic order and variations on it. No real payments or transfers took place.

<details>
<summary>View the documents and the running app</summary>

**Codex** · Two rows from `project-docs/order/order-requirement.md`, with headings translated.

```markdown
| Unit ID | Price | Coupon | Paid |
|---|---:|---:|---:|
| M7KQ-H-A-1 | 17,900 | 1,275 | 16,625 |
| M7KQ-H-A-2 | 17,900 | 1,274 | 16,626 |
```

**Claude Code** · Four columns from `project-docs/returns/returns-requirement.md`, with headings translated.

| Return ID | Unit ID | Package ID | Tracking ID |
|---|---|---|---|
| RTN-7K-A1 | M7KQ-H-A-1 | BOX-H7X | INV-H7X |
| RTN-7K-A2 | M7KQ-H-A-2 | BOX-H7Y | INV-H7Y |

In the first experiment, the coordinator supplied Markdown to each session. During implementation, the CLIs took turns reading and writing handoff documents in the same folder.

**Running app** · Change the order terms and replay 17 events to see how refunds, inventory and each seller’s settlement change.

![Order M7KQ in the running app, showing ₩33,251 refunded, a ₩75,846 balance, one dispute and one item restocked.](assets/marketplace-order.png)

</details>

</details>

<details>
<summary><strong>References</strong> · Policies and examples by topic</summary>

## Detailed documentation

This README explains the harness for people using it. Agents apply the relevant detailed rules through the [shared policy's reading guide](AGENTS.md#startup-and-context).

| To learn more about | Read |
|---|---|
| Overall operating principles | [Shared policy](AGENTS.md) |
| Planning depth and existing-project analysis | [Development method](docs/DEVELOPMENT_METHOD.md) |
| Document organization and paths | [Information model](docs/DATA_MODEL.md) |
| Decisions, permissions and protection | [Approvals](docs/APPROVALS.md) · [Security](docs/SECURITY.md) |
| Open items, progress and closure | [Workflow](docs/WORKFLOW.md) |
| Concurrent work, subagents and handoff | [Collaboration](docs/COLLABORATION.md) |
| Working context, reuse and verification | [Context efficiency](docs/CONTEXT_EFFICIENCY.md) |
| A worked project flow | [Web project example](docs/EXAMPLE_WEB_PROJECT.md) |

</details>

<details>
<summary><strong>License</strong> · Apache License 2.0</summary>

## License

This project is licensed under the [Apache License, Version 2.0](LICENSE).

</details>
