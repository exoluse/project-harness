# Project Harness

**English** | [한국어](README.ko.md)

![Three AI agents design, build, and verify the same screen at a shared workbench.](assets/project-harness-agents.png)

**A working framework for managing software projects with AI agents, connecting customer requirements to detailed plans, implementation and verification.**

Agents can use this guidance without installing a harness application. Each project provides its own build and test environment.

[Getting started](#getting-started) · [Development flow](#development-flow) · [Reading the documents](#what-documents-record) · [Example requests](#example-requests) · [Checking results](#verification-and-completion)

## Purpose

<details>
<summary>What to build, how to check it and where to resume</summary>

The aim is to define behavior and implementation approaches early enough to reduce guesswork and rework during development. Documents keep current decisions and necessary rationale, and commit messages keep the results, so another session or contributor can continue the work.

The framework helps you keep track of four things throughout a project:

- **What to build:** customer requirements and the conditions for satisfying them.
- **How to build it:** design, implementation order, failure handling and verification methods at the depth the work needs.
- **Where the work stands:** completed work, observed results, blockers and next actions.
- **What a change affects:** related requirements and work that need updates.

Planning depth matched to risk, separate documents for independent items, stable document paths, and the agent's own judgment and verification are core principles. Existing content is reused after checking that it still applies.

</details>

## Getting started

1. Have the agent read this repository's [shared policy](AGENTS.md) and the entry guidance for its tool.
2. Describe the intended result, source/code locations, constraints and how far to proceed this time. Mention any build and test approach you have already chosen; otherwise it is decided during design and planning.
3. The agent checks the current state and prepares the documents and work for that scope.

Entry guidance is available for [Codex](CODEX_START_PROMPT.md) and [Claude](CLAUDE.md). When adopting the harness in another project, inspect its existing policies and documents before integrating the relevant guidance.

> Plan a CSV export for the user search in the admin panel. When I select the active-user filter, the CSV should contain only active users. Keep the existing access rules. Stop after the requirements, design and implementation plan.

[Implementation requests](#example-requests) · [CSV result report](#example-result-report) · [Detailed documentation](#detailed-documentation)

<details>
<summary>A first request with code locations and a stopping point</summary>

A first request can look like this. You do not need to specify every document name or path yourself.

> Use this harness to plan an administrator user-management feature.
> Administrators should be able to search users and export search results as CSV.
> Existing code and requirements are at [source location].
> Keep the existing login and permission model. For now, prepare requirements, design and a detailed plan only.

If the goal is still unclear, start with discovery and requirements. The agent prepares evidence and options for decisions that need your input.

</details>

### Applying it to another project

| Tool | Instructions to load from the project root |
|---|---|
| Codex | In `AGENTS.md`, point to `harness/AGENTS.md` and `harness/CODEX_START_PROMPT.md`. |
| Claude Code | In `CLAUDE.md`, import `@harness/CLAUDE.md`. Also import `@AGENTS.md` when it holds the shared project instructions. |

<details>
<summary>Copy the harness, connect your tools and check the setup</summary>

1. **Bring in the harness copy and connect the tools you use.** Keep an unmodified copy of this repository's tracked files under version control in the project. The default folder is `harness/`. To update the copy, replace its contents with the new commit's files. If the harness already sits at the project root, keep it there until you request a move. [Harness copy](docs/DATA_MODEL.md#harness-copy)

   Keep only the root entries for tools you use and connect them as shown in the table above. Resolve any conflicts with existing instructions and keep project rules in those entries. If you use both tools, put the shared instructions in one file and point the other to it. Claude Code reads the root `AGENTS.md` automatically only when `CLAUDE.md` is absent. [Codex adapter](CODEX_START_PROMPT.md)

   In the shared entry, record the stack, actual build and test commands, top-level code layout and writer rules that have no other owner. Record the copy's source commit and link the overview and current resumption point. Keep item-specific content in its owning document. Project contracts and CI rules apply throughout. In a large repository, subtree instructions can add detail within the root policy and contracts. Read them alongside the root policy when working on those paths. [Project instruction files](docs/DATA_MODEL.md#project-instruction-files) · [Path-scoped instructions](docs/DATA_MODEL.md#path-scoped-instruction-files)
2. **Choose a document root and path conventions.** Make folders beneath `project-docs/` by business division, such as `user/` and `order/`, with `shared/` for definitions several divisions use, and filenames describing each subject and role. Do not split folders by document kind, backend and frontend, or individual feature. When a module covers several divisions, give each its own folder from the start, because moving documents later needs a separate reorganization. Preserve established layouts and record the chosen conventions in the overview. See the [path examples](docs/DATA_MODEL.md#folders-by-area-and-purpose).
3. **Set up the overview when document work starts.** Reuse the existing overview. If there is none, create one or use an eligible work document as the overview. A report-only request creates no files. [Compact documentation](docs/DATA_MODEL.md#minimum-documentation-for-a-small-change)

   Record the goal, scope, document root, path conventions, shared-document ownership and agreed integration and quality conventions. Mark undecided conventions and settle them during design and planning. Keep build, test and check commands in the root entry file.

   In the overview, designate material that does not guide development as non-authoritative. Examples include customer communications, superseded sources and legacy code being replaced. Exclude designated sources from requirements, scope and evidence, and omit discrepancies with them from defect and blocker reports. [Non-authoritative inputs](docs/DEVELOPMENT_METHOD.md#non-authoritative-inputs)
4. **An existing project starts from its actual state.** Record the intake commit, analysis scope, what is already implemented and the known verification and deployment status in the overview. Requirements recovered from code are marked as observed or inferred; only what the customer confirmed counts as a confirmed requirement. Existing documents and IDs stay as they are and are referenced.
5. **Add tool settings when the project has secrets, deployments or shared branches.** Policy text changes what the agent attempts; it does not stop execution. Configure blocked secret-file reads and prompts for risky commands from the [tool-level supporting controls](docs/SECURITY.md#tool-level-supporting-controls), and keep the actual boundary, such as refusing force pushes, in controls the agent cannot change, like branch protection.
6. **Write a model roster and pin the main model.** Record in the root entry file which models each tier may use, such as judgment (definition, design, planning, completion), implementation and recording, with the basis and the date checked. Before listing a model, run it briefly in the actual tool and account; a model shown in the tool's list can still be refused for the account. Pin the main session to a judgment-tier model through tool configuration, rather than expecting a model to notice its own gaps. Each tool's adapter gives the setting; the rules are in the [project model roster](docs/CONTEXT_EFFICIENCY.md#project-model-roster).
7. **Optionally add the context lifecycle hooks.** If work often runs until the context is compacted, copy the settings in [context lifecycle tools](docs/CONTEXT_EFFICIENCY.md#context-lifecycle-tools) into the project's `.claude/settings.json` or `.codex/config.toml`. The tool then enforces at most three concurrent subagents and no nested delegation, with the exceptions that section lists. The hooks give each subagent the result format, tell compaction what to keep and ask for a recovery check after compaction. Once a context window is known, they also warn as measured usage rises; Codex records one, and Claude Code takes it from the status line or `calm.config.json`. Change the defaults in `calm.config.json` at the project root.

Before completing adoption, check that each tool's root entry file reaches the policy and its adapter in the harness copy, and the project overview and current resumption point. The project's README introduces the product and links its overview, with a separate link to harness usage guidance. The actual stack, commands and paths must be discoverable. Also check that each recorded check runs where the entry says it runs. For a check agents run, try it in the agent's sandbox; if it cannot run there, record where it runs and who runs it. See the [project entry rules](docs/DATA_MODEL.md#project-instruction-files).

</details>

<details>
<summary>Example document tree and filenames</summary>

Place each item's Markdown file under its feature or area path. This illustrates a layout; create only needed files. Do not automatically change existing projects' folders, filenames or IDs.

```text
project-docs/
  overview.md                       # objective, path conventions, item index
  user/                             # one business division
    user-search.md                  # search requirement
    csv-export.md                   # export requirement
    user-search-design.md           # design
    user-search-api.md              # API contract
    user-search-screen.md           # screen specification
    user-admin-plan.md              # implementation order and task links
    user-search-api-task.md         # independent task
    csv-download-task.md
    user-search-verification.md     # planned checks and standing failures
    search-response-check.md        # separately managed contract check
    export-limit-question.md        # open item
    csv-encoding-decision.md        # decision
  shared/
    search-storage-design.md        # shared architecture
```

Do not number new documents or items. Identify documents by their full project-root-relative paths, and referenced sections by paths with stable fragments. New ordinary filenames use lowercase English subject words joined by hyphens, with no fixed word count. Leave mutable versions, states and dates out of names, and put the full title in the body. Research, guides, reviews and reports follow the same [path rules](docs/DATA_MODEL.md#document-paths). Resolve name conflicts by making the subject or role more specific. Connect features through document links.

</details>

## Development flow

```mermaid
flowchart LR
    A["Review goals and sources"] --> B["Define requirements"]
    B --> C["Detailed design and plan"]
    C --> D["Implement"]
    D --> E["Verify"]
    E --> F["Applicable acceptance, delivery and handoff"]
    E -->|Change or issue| C
```

A small, reversible fix can use a short plan covering the expected result, affected files and checks. A change to a public API, the data lifecycle or access rules needs a detailed plan for the affected work. [Stage outputs](docs/DEVELOPMENT_METHOD.md#stage-contract) · [Planning depth](docs/DEVELOPMENT_METHOD.md#choosing-planning-depth)

<details>
<summary>Inputs, outputs and decisions at each stage, from discovery through maintenance</summary>

Each stage has defined inputs and outputs. You do not approve every stage — only the decisions in the last column.

| Stage | Inputs | Outputs | What you decide |
|---|---|---|---|
| Discovery | Goals, sources, existing code | Problem boundaries, stakeholders, constraints, unresolved questions | How far to investigate |
| Requirements | Discovery results and supporting evidence | Intended outcomes, acceptance criteria, priorities, source trace | Whether these are the right requirements |
| Design | Requirements at a fixed version, and constraints | Components, interfaces, data, alternatives, risks, requirement coverage | Which alternative to take |
| Planning | Original scope sources, requirements, design, current progress | Work order, exception handling, verification methods and unknown dispositions at the selected depth | Only where a choice is left open |
| Implementation | A concrete scope decision, ready inputs and permissions | Code and document changes, a plan showing what remains, and a commit message stating what was done | What to implement this time |
| Verification | Candidate version, criteria, check environment | Actual results, failures, limits of applicability | How far to verify |
| Acceptance | The candidate and its verification | The authorized customer's acceptance or feedback | Whether to accept — never done on your behalf |
| Delivery | Release scope, operational prerequisites, permissions | The deployed version and post-delivery checks | Approval to go to production |
| Closure | All contributing work, evidence, outstanding obligations | An honest disposition per item, and acceptance, delivery, handover and maintenance obligations settled | When to declare closure |
| Maintenance | The released baseline, new requests and incidents | Traced changes and recheck results | The next request |

**Moving between stages.** A planning-only request ends when the plan passes its completion checks. The plan must cover the original sources, specify consequential behavior clearly enough to implement and say how each open question will be handled. A clear implementation request authorizes the work in scope. Once its prerequisites are ready, implementation and verification proceed under that decision.

Compact planning is the default for bounded, reversible low-risk work with a clear outcome, including corrections and small additions using established contracts. Record the expected result, paths, steps and checks in the work document, review them and proceed; no separate exception justification or planning-review log is needed. Work that one session finishes, with no existing work document covering it, states the same content in the session and creates no file, whether or not a commit was requested. Public contract, data lifecycle or access-policy changes, coordinated independent outputs and high-risk external effects require detailed planning for the affected scope. See [planning depth](docs/DEVELOPMENT_METHOD.md#choosing-planning-depth).

**Models suited to the work.** Definition, analysis, design, planning, decisions and verification judgments use the strongest suitable model currently available. Implementation models vary with difficulty and failure impact; analysis or design judgments discovered during development return to a strong model. Concrete models are selected from the execution environment using current evidence, respecting explicit model pins and usage constraints. Where a project designates the models each tier may use, selection stays within that roster. See [model selection](docs/CONTEXT_EFFICIENCY.md#model-selection-and-delegation).

**Going back.** When implementation behaves unexpectedly, the cause is investigated first, then the affected plan is revised or the missing decision requested. Where that change touches what was already agreed, the related requirements, design, tasks and verification are updated with it. A failed check or a withdrawn pass is reported as it stands, and dependent work waits until the condition for restoring it is met.

**What needs its own approval.** Production deployment, production data changes, destructive operations, access to secrets and protected credentials, and final customer acceptance are never covered by development authority. These five are confirmed separately even when you do not mention them, and acceptance requires the authorized customer's own sign-off.

**Existing projects** start from their actual progress. The agent distinguishes implemented behavior from remaining work and uses existing documents, IDs and version history, keeping behavior observed in code, inferred intent, requirements confirmed by the customer and open unknowns apart from each other.

</details>

## What documents record

Start at the project overview. It links to each requirement, design and plan by a stable path, such as `project-docs/user/csv-export.md`. The plan shows what remains and in what order. The current task holds the next action and any blockers. Commit messages record the checks run and their results. [Document organization](docs/DATA_MODEL.md#document-organization) · [Current state](docs/DEVELOPMENT_METHOD.md#current-state-only)

<details>
<summary>Document roles, resumption records and examples of stable paths</summary>

**Start with the overview for the whole project, or the task document for work already identified.** Work items own execution state, the current execution mode with a link to the decision behind it, immediate next action and prerequisites; verification records own planned checks and failures that still stand. Passing results go to the commit message. Plans manage order, dependencies and resumption positions. Overviews and parent plans link these owners without repeating task statuses or pass counts.

Work spanning sessions, or likely to outlast its context, uses a resumption record linking the current item, next item and first owning sections to read. Read execution mode, next action and blockers from the work item, and checkpoint results from the commit message. Check [current instructions](docs/WORKFLOW.md#updating-current-work-state) when switching, resuming or handing off. A task status change alone requires no overview edit. Derive progress reports from the owners when requested; a kept report is a deliverable at its basis version, not a current status record.

Keep only what later work needs and cannot recover from code or version history. For current decisions (requirements, designs, contracts, plans and tasks), state the outcome, scope, constraints and the rationale needed to apply them. Also keep blocking questions, standing failures and the current position of work spanning sessions. Record each fact once and link to it elsewhere. Preserve referenced anchors or repair their links in the same change. [Current state only](docs/DEVELOPMENT_METHOD.md#current-state-only)

Record the starting state, checks run and their results, investigation findings and handoff notes in the commit message. Until then, keep the starting state and handoff notes at the resumption point if one exists. Without Git, keep the check and investigation results there as well.

Delete superseded decisions and completed or cancelled tasks. Remove finished work from its plan and open questions once their answers are in the owning document. Git or the existing tracker's history preserves past discussions and changes. Omit separate change notes, dated entries, session diaries, history files and snapshots.

| Document | What you can learn |
|---|---|
| Project overview | Overall goals, shared conventions, item index and links to current owning work |
| Requirements | Customer outcomes and the conditions for satisfying them |
| Design | How screens, APIs and data behave and connect |
| Plan | Implementation order, dependencies, verification methods, completion criteria and the current resumption point for work spanning sessions; finished work is deleted, and the contracts it uses stay in the design |
| Task | Owner, what the work may currently produce, the inputs it reads and the paths it shares with other work, concrete execution steps, declared stop conditions, completion checks written as actual commands, and progress; deleted once done or cancelled |
| Verification | What to check and how, and failures that still stand; passing results are in the commit message |
| Open items and decisions | Questions still to settle, their impact and next action (deleted once the answer is in its owner), and actual decisions |

Independently managed requirements and shared designs or contracts have their own linked documents. For bounded low-risk work, [compact documentation](docs/DATA_MODEL.md#minimum-documentation-for-a-small-change) keeps missing local approach, plan and verification definitions in distinct sections of the work document. Existing owners stay in place and are updated only when their facts change.

For example, **user search** and **CSV export** are separate requirements. “Display zero when no results match” is a condition within the search requirement. Fixing a search defect continues to reference that requirement.

Documents use project-root-relative paths such as `project-docs/user/user-search.md` as identity, without separate numbering. Preserve paths when titles change; repair incoming links during authorized moves or renames. Relationships come from actual links, not similar names. Identify reviewed or tested versions by their commit/version and path. See [item identity](docs/DATA_MODEL.md#item-identity).

</details>

## Example requests

Once a feature is in the plan, you can name it directly. The agent finds its documents and asks if several items fit.

| When you want to… | Try asking… |
|---|---|
| Implement the plan | “Implement CSV export for the admin user search. Check the active-user filter and what happens when someone lacks export permission.” |
| Fix a regression | “Inactive users appear in the CSV when the active filter is on. Fix it and check the downloaded file with a mix of active and inactive users.” |
| Get a status report | “Give me a read-only update on CSV export. Which requirements have been verified, what's blocked and what comes next?” |
| Take over a task | “I'm taking over the export feature. Show me the current task, the decision it depends on and the first check I should run.” |

<details>
<summary>How to specify a stopping point, exclusions and area</summary>

The only required input is which feature and what to do with it. You do not need file paths or folder names. The agent finds the matching documents in the overview and plans and reports which items it resolved to, with their owning paths. When several items could match, it presents the candidates before editing; when nothing matches, it says so instead of creating a new item.

Everything else has a default and is added only when you want something different.

| Optional line | Default | Example addition |
|---|---|---|
| Stopping point | Continue through ready stages within the request's authority and stopping point | `plan only`, `define the task only` |
| Exclusions | Production deployment, production data, secrets and final acceptance need separate approval even if unstated | `propose changes to the shared API contract, do not edit it` |
| Area | Derived from the item record after planning | `authentication area` |

Name the area during planning; later requests can use the item records. A feature spanning several areas can proceed when the requested scope and ownership are clear. The agent preserves others' uncommitted work and clarifies actual edit overlap or uncertain ownership. Being in the same area does not alone stop independent work.

`〈 〉` marks a placeholder; delete lines you do not need.

</details>

### Planning stage: name the area

<details>
<summary>Analyze an existing project, set up a team, join, plan a feature or define a task</summary>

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
> Create a descriptive file under the area's path conventions and link it in that plan's task list.
> Define the task only; do not implement it.

If the behavior is not in any requirement, the agent reports that a requirement change comes first.

</details>

### After planning: name only the feature

<details>
<summary>Implement, fix a defect, revise a plan or request a shared change</summary>

**Implement a defined task**

> Work on the 〈lock the account after five failed sign-ins〉 task.
> Start from its task document and check the currently applicable requirements, design and decisions.
> Follow the task document's actions and completion checks, and continue through verification.

The agent first states which task it is. Documents of other areas and shared contracts can be edited when covered by the authorized scope and ownership/integration rules. Uncovered changes remain proposals; changes to another writer's files go through that owner or the agreed merge process. The completion report lists the checks actually run and their results.

**Fix a defect**

> Fix 〈the lock notice not appearing after failed sign-ins〉.
> Report the cause and affected scope first, then after the fix check 〈before lock, at lock and after unlock〉.

The agent finds the related requirement from the symptom and reuses applicable definitions and verification. The correction itself does not become a separate requirement. One writer handling one compact item without management records can use a single work document that also serves as its overview, subject to the [compact documentation conditions](docs/DATA_MODEL.md#minimum-documentation-for-a-small-change). Distinguish project context, expected behavior, approach, steps and failures that still stand there; the commit message carries the actual verification. Additional independent items or concurrent writers require a separate overview. See the [small correction without existing documents](docs/EXAMPLE_WEB_PROJECT.md#small-correction-without-existing-management-documents).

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

</details>

<details>
<summary>Check progress, prepare a scheduled report or record a blocker</summary>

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

</details>

<details>
<summary>Prepare for integration, hand off or compare context hooks</summary>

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

## Implementation decisions and changes

You decide the goals, priorities, constraints and execution scope. Within that scope, the agent investigates technical details and performs detailed planning, implementation and verification.

Production deployment, production data changes, destructive operations and access to secrets require specific human authorization. Production changes also need approval and execution outside the agent's control. Final acceptance belongs to the authorized customer. [Security boundaries](docs/SECURITY.md#five-high-risk-boundaries)

<details>
<summary>Delegated decisions, conflicting sources and work shared across tasks</summary>

When you delegate judgment, the agent records the [subject and limits](docs/APPROVALS.md#decision-requests-and-delegated-judgment), then records its choice and rationale within them. Delegated choices and routine implementation decisions need no repeated approval. A new specification version or plan prompts a coverage check against the actual delegation.

When an instruction, a specification, a contract, the running code and provisional material disagree, the agent follows a fixed [input precedence](docs/DEVELOPMENT_METHOD.md#input-precedence). A lower basis does not win by being newer or more detailed, and the conflict itself is recorded where it belongs.

When a material commitment changes, such as behavior, cost, data handling or use of an external service, the agent presents the reason and impact and obtains any needed decision. Production deployment, production data changes, destructive actions, protected-credential access and final customer acceptance need specific authorization and safeguards for the subject and effect. Sending external messages also needs explicit authority. See [decisions](docs/APPROVALS.md) and [security](docs/SECURITY.md) for the boundaries.

Before editing a file, we recommend investigating its related definitions, references, dependencies and affected checks. Scale the investigation to the expected impact and reuse current findings. For a correction, reuse applicable content and update affected owners. Changes to shared functions or APIs require checking consumers, tests and requirements. [Corrections across tasks](docs/WORKFLOW.md#fixes-across-work-item-boundaries) link to owning work; deferred corrections retain responsibility, a next action and a needed-by point. Update the overview when its own scope, dependencies or navigation change.

Do not copy or quote user prompts or replies into documents or commit messages. Routine decisions need no request-origin note or account of the conversation behind them. Record the decided content, scope and constraints, keeping technical rationale only when needed for application or verification. Separately required approval and acceptance evidence follows its owning rules. See [decision recording](docs/APPROVALS.md#preparing-and-recording-one-decision).

When a decision is settled in conversation, replace the instruction it supersedes in its owner before the next action that depends on it. The next session should not need to recover the conversation to discover the current decision. For a report-only request, report the needed amendments without editing files.

Concurrent agents use a separate worktree or clone for each writer, and a single working tree runs one writing agent at a time; see [collaboration](docs/COLLABORATION.md#concurrent-writers). Work that needs an unresolved contract or input waits; independent work with ready prerequisites can continue.

</details>

### Context and subagents

For work spanning sessions, the agent updates the resumption point before handoff or context compaction. Concurrent writers use separate worktrees. The main agent checks delegated results against the task criteria and verifies the combined work. [Resuming work](docs/DATA_MODEL.md#resumption-state) · [Concurrent writers](docs/COLLABORATION.md#concurrent-writers) · [Subagents](docs/COLLABORATION.md#subagent-delegation)

<details>
<summary>How agents share work and when to compact a context (three diagrams)</summary>

Each agent's context holds what its current step needs. Requirements, decisions and the current position live in the project documents, which outlive any agent. The main agent keeps the request, decisions, integration and completion checks.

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

As context usage rises, the agent updates the resumption point before compacting or continuing in a fresh context, so a replacement picks up from the documents rather than the conversation. A failure that keeps repeating, or drift from the requirements, calls for the same step even when usage is low.

```mermaid
flowchart LR
    A["Under 40%<br/>work normally"] --> B["40–60%<br/>load only what is needed"]
    B --> C["60–75%<br/>update the resumption point"]
    C --> E["75–85%<br/>finish the step,<br/>then compact or hand off"]
    E --> F["85% and above<br/>no new broad work"]
    F --> K["Compaction or<br/>fresh context"]
    R["Repeated failure<br/>or drift"] --> K
    K --> V["Recovery check:<br/>re-read the resumption point<br/>and the owning records"]
    V --> A
```

These rules pay off in work long enough for the context to fill up and be compacted or handed over. A short task gains nothing from them and only reads a little more policy text. [Working context](docs/CONTEXT_EFFICIENCY.md#working-context) · [Subagent delegation](docs/COLLABORATION.md#subagent-delegation)

</details>

### When the agent stops and asks

<details>
<summary>Five situations that need a decision and the work that can proceed</summary>

In these situations the agent stops the affected work and asks for a decision or input. Unaffected work continues.

- **The request alone cannot fix the outcome.** "Improve this" with no target, where the agent would have to choose the result for you.
- **A material commitment exceeds existing authority.** Behavior or acceptance criteria, interfaces other systems rely on, data collection, retention or deletion, security or permission boundaries, cost, external services or delivery promises, or the assumptions behind an earlier decision. The agent presents the before and after and asks for a decision.
- **A high-risk boundary is reached.** Production deployment, production data changes, destructive operations, secret access and final customer acceptance. Ordinary implementation approval is not enough; a human decision naming the subject, version and effect is needed.
- **Essential input is missing.** Actual edit overlap with another writer needs coordination, the intended item is unclear among several candidates, or a scope/behavior choice cannot be resolved from available sources.
- **The basis is unreliable.** Uncertain authority provenance, an ownership conflict, or contradictory current evidence.

The agent does not ask about the following. Unknown filenames or test commands, splitting or reordering tasks, starting the next task in the same scope, or approval of planning completion itself. A clear fix request is its own scope decision, so the agent does not ask "shall I proceed?" again.

</details>

## Verification and completion

Look for three things in a result report:

1. **Scope addressed:** which requirements and tasks were worked on, with each task's state.
2. **Observed results:** what was checked, against which version and environment, and what passed or failed.
3. **Remaining work:** unrun checks, unresolved issues, required decisions and next actions.

<details>
<summary>What the check proves, its environment and what to hand over</summary>

Planning completion, implementation, verification, customer acceptance and project closure are distinct. Prepared documents or existing code do not by themselves establish working behavior or customer acceptance. Failed, unrun and partial checks are reported as such. Once decided, the project's build, test and check commands and where each runs (locally or in CI) are recorded in its root entry file. Shared verification environments, such as staging, are recorded in the overview, and verification results refer to both.

Checks run against the subject the claim names and are chosen from the intended result and the failure they must detect. A result from a stand-in — a fixture, a copied sample, a mock — is evidence about that stand-in, and element existence alone cannot establish readability in the rendered product. For UI and graphics, a representative result in the actual product is checked before a shared treatment is extended, and [product assumptions](docs/DEVELOPMENT_METHOD.md#testing-product-assumptions) such as enjoyment or usability get a planned check before dependent work expands. See [verification and completion](docs/WORKFLOW.md#verification-and-completion).

If work is blocked, the report identifies the cause and affected scope. A handoff states in the commit message what was done and which inputs are needed; the next action stays in the work item.

</details>

<details>
<summary>Available memory, test concurrency and cleanup</summary>

For long-running or memory-intensive work, the agent checks the execution host's available memory before starting and monitors it throughout the run. It reduces concurrency or batch size if memory runs low. [Memory monitoring](docs/CONTEXT_EFFICIENCY.md#monitoring-available-memory)

Run heavy suites one at a time until there is evidence the host can run them together. [Test scheduling](docs/CONTEXT_EFFICIENCY.md#check-scope-and-scheduling)

The agent removes each test-only directory, scratch script, container or cache as soon as the last test using it ends. After a failure or cancellation, it retains the evidence needed to reproduce the result and performs the same cleanup. [Test cleanup](docs/WORKFLOW.md#test-cleanup)

A timeout also triggers cleanup once the evidence has been saved.

</details>

<details>
<summary>Commands for checking document links and measuring context use</summary>

You can check document links and heading anchors yourself with `node tools/check-docs.mjs [document path]`. In an adopting project, run it from the harness copy, such as `node harness/tools/check-docs.mjs project-docs`. It needs only Node and changes no files; its scope is described under [document checker](docs/CONTEXT_EFFICIENCY.md#document-checker).

To see how a session used its context, run `node tools/calm/calm-usage.mjs <session file>` on a Claude Code transcript or Codex rollout. It reports tokens, peak context, compactions, tool calls and subagents; `--group before=<files> --group after=<files>` compares runs of the same task. Figures the record does not hold, such as cost, are shown as unavailable.

These figures show what the context rules cost, not whether they help. Their effect appears after a compaction or a handover: whether the requirements and decisions given early still hold, and whether a failed approach comes back. A very large task is not needed to see it. Lower the auto-compact window so that a moderate task compacts, run it several times with and without the hooks, and check each result against the conditions set at the start. One pair of runs shows mostly noise. See [context lifecycle tools](docs/CONTEXT_EFFICIENCY.md#context-lifecycle-tools).

</details>

### States and verification kinds

A task reaches `DONE` when all its completion checks pass on the identified version. Report failed, partial and unrun checks explicitly. [Task states](docs/WORKFLOW.md#task-states) · [Verification kinds and evidence](docs/WORKFLOW.md#verification-and-completion)

<details>
<summary>Task states, verification kinds, acceptance and closure</summary>

The policy requires these to be kept distinct. A report or commit message carries the actual method, environment, subject version, result and limits alongside each label, so the label alone is never the judgment. The definitions are in [task states](docs/WORKFLOW.md#task-states) and [verification and completion](docs/WORKFLOW.md#verification-and-completion).

**Task states.** A task is PLANNED, IN_PROGRESS, BLOCKED, IMPLEMENTED (changes made, completion checks not all run), DONE (its own completion checks passed, committed or not) or CANCELLED. DONE does not mean acceptance or closure. A done or cancelled task's document is deleted.

**Verification kinds.** These are separate kinds, not steps on one scale. A browser check does not imply an integration check.

| Kind | Meaning | What it does not prove |
|---|---|---|
| STATIC_VERIFIED | Checks that need no execution passed, such as compilation, static analysis and document or link checks. | Actual behavior or integration. |
| INTEGRATION_VERIFIED | Connected components were run together in a check environment. | Real screen behavior or the live environment. |
| BROWSER_VERIFIED | Confirmed through a real browser or user interface. | Live-environment data and configuration. |
| LIVE_ENV_VERIFIED | Confirmed in the live environment or one equivalent to it. | Customer acceptance. |

**Beyond verification.** Planning complete means the planning completion checks passed; it is not authority to execute. CUSTOMER_ACCEPTED means the authorized customer explicitly accepted a specific candidate version; it does not complete handover or maintenance obligations. CLOSED always names what was closed: an open item, a release or the project. Project closure means all contributing work and the acceptance, delivery, handover and maintenance obligations are settled.

A subject examined without passing, one that cannot be checked because a required input is missing, one needing rework and one the criteria do not apply to each carry their own disposition and stay out of pass counts. When a later check overturns an earlier pass, the pass is withdrawn explicitly, and the overturning finding stays in the owning document as a failure that still stands. See [verification and completion](docs/WORKFLOW.md#verification-and-completion) and [verification reuse](docs/CONTEXT_EFFICIENCY.md#reuse-and-verification).

</details>

### Example result report

A download can succeed even when the filter fails. Check that the CSV contains only active users.

> **Example report** — CSV export, revision `9f3e21a`, local Node.js 20. Running `npm test -- csv-export` with two active users and one inactive user produced a CSV with exactly the two active IDs. A request without export permission returned HTTP 403. The browser download check is pending. The task is `IMPLEMENTED`. Next, download the file from the admin screen with the same filter.

<details>
<summary>Account lockout after five failed sign-ins</summary>

After taking the "lock the account after five failed sign-ins" task through verification, the report looks roughly like this.

> **Scope addressed**: `project-docs/auth/account-lock-task.md` under `project-docs/auth/account-lock.md`. Lock counter, lock response and lock notice text. Other tasks in `project-docs/auth/account-lock-plan.md` untouched.
>
> **Actually verified**: commit 9f3e21a, local Node 20 environment. `npm test`: 47 passed. Before-lock, at-lock and after-unlock scenarios confirmed by integration tests: INTEGRATION_VERIFIED. No browser check performed. Task state: IMPLEMENTED, because contract test `project-docs/auth/lock-response-check.md` cannot run yet.
>
> **Remaining**: `project-docs/auth/account-lock-api.md` still lacks the lock-status response field, recorded as `project-docs/auth/lock-response-question.md`, follow-up by minsu, needed before the next integration. Unlock notification is out of scope. Next action: run contract test `project-docs/auth/lock-response-check.md` once `project-docs/auth/account-lock-api.md` is updated.

Three things to check in such a report: whether what was checked is stated as a command and environment, whether any unrun check is hidden, and whether each blocker has an owner and a next action.

The policy does not guarantee development speed or token savings. Results depend on planning quality, the project and how the guidance is applied.

</details>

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

<details>
<summary>Shortcuts to individual topics</summary>

| What you need | Where to look |
|---|---|
| Start from an existing codebase | [Existing-project intake](docs/DEVELOPMENT_METHOD.md#existing-project-intake-and-reverse-engineering) · [Worked web project](docs/EXAMPLE_WEB_PROJECT.md) · [Small fix example](docs/EXAMPLE_WEB_PROJECT.md#small-correction-without-existing-management-documents) |
| Organize requirements and tasks | [Folders by business area](docs/DATA_MODEL.md#folders-by-area-and-purpose) · [Compact documentation](docs/DATA_MODEL.md#minimum-documentation-for-a-small-change) · [External trackers](docs/DATA_MODEL.md#external-work-trackers) |
| Resolve conflicting inputs or permissions | [Input precedence](docs/DEVELOPMENT_METHOD.md#input-precedence) · [Delegated decisions](docs/APPROVALS.md#decision-requests-and-delegated-judgment) · [Tool-level controls](docs/SECURITY.md#tool-level-supporting-controls) |
| Decide what to verify | [Reusing evidence](docs/CONTEXT_EFFICIENCY.md#reuse-and-verification) · [Testing product assumptions](docs/DEVELOPMENT_METHOD.md#testing-product-assumptions) · [Withdrawing an overturned pass](docs/WORKFLOW.md#pass-withdrawal) |
| Track issues, report or deliver | [Open items](docs/WORKFLOW.md#open-item-lifecycle) · [Recurring reports](docs/WORKFLOW.md#recurring-reports) · [Integration and handoff](docs/COLLABORATION.md#transfer-and-integration) · [Closure](docs/WORKFLOW.md#closure-preparation) |
| Manage models and long sessions | [Model selection](docs/CONTEXT_EFFICIENCY.md#model-selection-and-delegation) · [Working context](docs/CONTEXT_EFFICIENCY.md#working-context) · [Optional hooks and usage reports](docs/CONTEXT_EFFICIENCY.md#context-lifecycle-tools) |

</details>

## License

This project is licensed under the [Apache License, Version 2.0](LICENSE).
