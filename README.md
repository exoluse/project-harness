# Project Harness

**English** | [한국어](README.ko.md)

![Three robots study a shared blueprint, fit the last block into an arch bridge and test it with a cart carrying a yellow rubber duck.](assets/project-harness-bridge.webp)

**Agents evolve. Projects continue.**

Project Harness gives developers and AI agents a shared way to **start a new project or continue an existing one**. As models, tools and people change, the project documents retain the requirements, design decisions, implementation plans and verification criteria. When several people each work with their own agent, they rely on the same documents.

This repository provides policies and guidance for agents. There is no separate harness application to install; each product supplies its own build and test environment.

[Getting started](#getting-started) · [Skills](#optional-skills) · [Development flow](#development-flow) · [Reading the documents](#what-documents-record) · [Example requests](#example-requests) · [Checking results](#verification-and-completion) · [Case study](#codex-and-claude-code-in-practice)

<details>
<summary><strong>Overview</strong> · Eight principles for faithful, continuous work</summary>

## Purpose

- **For a new project**, identify who will use it and what problem it should solve. Document the requirements, design, implementation sequence and verification criteria so another developer or agent can [build the planned scope from scratch](docs/DEVELOPMENT_METHOD.md#building-from-scratch).
- **For an existing project**, compare the documents with the code to see what is complete and what remains. Record current decisions and verification status so the next contributor can [pick up where work stopped](docs/DATA_MODEL.md#resumption-state) without the previous conversation.
- **For a project with several people**, divide the areas among yourselves and work on each with your own agent. An area is a deliverable and a business function, such as orders in the mobile app. Nobody sees another person's conversation, so [share the goal, decisions and progress](docs/COLLABORATION.md#between-areas) through the project documents.

| Principle | How it works in practice |
|---|---|
| Faithful implementation | Everything you asked for is built the way you asked for it. Anything missing or different is reported. |
| Model independence | Every model follows the same requirements and design constraints. |
| Tool independence | Teams keep shared project rules separate from tool instructions. |
| Session independence | Work can start without chat history or agent memory. |
| Lasting knowledge | Each area records current decisions and the reasons behind them. |
| Continuity of work | The next contributor can see progress, blockers and next steps. |
| Consistent quality | Everyone checks actual results against the same completion criteria. |
| Adaptability | New models can help improve existing designs and implementations. |

[See how Codex and Claude Code worked together](#codex-and-claude-code-in-practice)

</details>

<details>
<summary><strong>Quick start</strong> · Setup and first request</summary>

## Getting started

1. Have the agent read this repository's [shared policy](AGENTS.md) and the entry guidance for its tool.
2. Describe the intended result, source/code locations, constraints and how far to proceed this time. Mention any build and test approach you have already chosen; otherwise it is decided during design and planning.
3. The agent checks the current state, writes the necessary documents and checks the plan. For implementation, review the plan and explicitly approve the scope you want built.

Entry guidance is available for [Codex](CODEX_START_PROMPT.md) and [Claude](CLAUDE.md). When adopting the harness in another project, inspect its existing policies and documents before integrating the relevant guidance.

You can start with either request below without choosing document names or paths in advance.

**Starting a new project**

> I want to build a service that helps 〈users〉 solve 〈problem〉.
> Define the scope and features for the first release, then prepare the design and a plan for implementation and verification.

**Continuing an existing project**

> Compare the documents with the code to see what has been implemented and verified.
> Plan the work and checks needed to achieve 〈change goal〉 while preserving existing functionality.

If the goal is still unclear, start with discovery and requirements. The agent prepares evidence and options for decisions that need your input.

**Starting with several people.** One person first has the agent write the overview with the goal items and the areas, and shares it. The people then divide the areas among themselves, and each names their own when starting a session. See [Set up team work](#planning-stage-name-the-area).

### Applying it to another project

The [file list and ZIP command](docs/DATA_MODEL.md#files-in-the-copy) in the chosen harness revision define what goes into `harness/`. The copy includes the policy, both adapters, detailed rules, skills, the document checker and license. The harness READMEs, images, examples, tests and repository settings stay in the source repository.

1. **Bring in the copy and set up project entry files.** Prepare the copy in an empty location and check it before installing it. Version it with the project. Keep it unchanged between [syncs](docs/DATA_MODEL.md#installing-and-syncing). For an older full copy, compare against its recorded commit before retiring any files. Protect local changes and preserve an existing root layout until a move is requested.

   The project owns its root entry files. Use only those for the tools you run. A root `CLAUDE.md` imports the adapter with `@harness/CLAUDE.md`. A root `AGENTS.md` directs Codex to the policy and [Codex adapter](CODEX_START_PROMPT.md) in the copy. If both tools use the entry in `AGENTS.md`, import `@AGENTS.md` in the root `CLAUDE.md` too.

   Keep the stack, actual build and test commands, top-level code layout and otherwise unrecorded writer rules in one [project entry](docs/DATA_MODEL.md#project-instruction-files). Record the copy's folder and source commit there and link the overview. Route other entry files to it. Reconcile existing instructions and keep project rules in project files. [Path-scoped instructions](docs/DATA_MODEL.md#path-scoped-instruction-files) can add detail for subtrees. Preserve project contracts and CI requirements.
2. **Choose a document root and path conventions.** Organize folders beneath `project-docs/` by area. An area is one deliverable and one business function. A deliverable is built and delivered on its own, such as a mobile app, a PC website, an API server or a batch job. Orders in the mobile app go in `mobile/order/` and orders on the PC website in `web/order/`. With only one deliverable, divide by business function alone, such as user management (`user/`) and orders (`order/`). Put definitions shared across areas in `shared/`. Name each file for its subject and role. Do not split folders by document kind, backend and frontend inside one deliverable, or individual feature. When a module covers several areas, give each its own folder from the start, because moving documents later needs a separate reorganization. Preserve established layouts and record the chosen conventions in the overview. See the [path examples](docs/DATA_MODEL.md#folders-by-area-and-purpose).
3. **Establish the overview when document work starts.** Reuse an existing overview; otherwise follow [compact documentation](docs/DATA_MODEL.md#minimum-documentation-for-a-small-change), which allows an eligible work document to also serve as the overview. A report-only request creates no files. Record the goal as [items](docs/DATA_MODEL.md#goal-items), the scope, the document root and path conventions, shared-document ownership boundaries, and the integration and quality conventions already decided. Write each area's name, one-line scope, document folder and code location once, without linking the area's documents. Build, test and check commands go in the root entry file from step 1. An undecided convention is recorded as undecided and settled during design and planning. Material that is not a development basis — customer communication documents, a superseded source, a legacy implementation being replaced — is designated in the overview as a [non-authoritative input](docs/DEVELOPMENT_METHOD.md#non-authoritative-inputs): it is not used as requirement, scope or evidence, and its divergence from the product is not raised as a defect or blocker.
4. **An existing project starts from its actual state.** Record the intake commit, analysis scope, what is already implemented and the known verification and deployment status in the overview. Requirements recovered from code are marked as observed or inferred; only an actual decision or an authoritative source makes a requirement confirmed. Existing documents and IDs stay as they are and are referenced.
5. **Add tool settings when the project has secrets, deployments or shared branches.** Policy text changes what the agent attempts; it does not stop execution. Configure blocked secret-file reads and prompts for risky commands from the [tool-level supporting controls](docs/SECURITY.md#tool-level-supporting-controls), and keep the actual boundary, such as refusing force pushes, in controls the agent cannot change, like branch protection.
6. **If the project uses a model roster, pin the main model.** In the root entry file, record which models each tier may use, the basis and the date checked. Test each listed model in the actual tool and account because access can differ from the tool's list. Pin the main session to a strongest-tier model using the tool's adapter. See the [project model roster](docs/CONTEXT_EFFICIENCY.md#project-model-roster).
7. **Optionally set the delegation limits in the tool.** By default, keep at most three subagents active and delegate only one level deep, including where the tool cannot enforce these limits. See the [settings and exceptions for each tool](docs/CONTEXT_EFFICIENCY.md#delegation-limits-in-the-tools).

Before completing adoption, check that each tool's root entry file reaches the policy and its adapter in the harness copy, and the project overview. The document folders listed in the overview must lead to each area's plan, which opens with the current position. Keep the project's own README. It introduces the product and links to its overview and to the usage guide in the harness source repository at the recorded revision. The actual stack, commands and paths must be discoverable. Also check that each recorded check runs where the entry says it runs. For a check agents run, try it in the agent's sandbox; if it cannot run there, record where it runs and who runs it. See the [project entry rules](docs/DATA_MODEL.md#project-instruction-files). To check actual behavior, try [discovery and resumption](docs/CONTEXT_EFFICIENCY.md#testing-discovery-and-resumption) in a fresh session without naming the files to read.

The example below is a project with one deliverable. User search and CSV export both belong to user management, so they are sections of that area's four documents. Each of the four is written when the area's work reaches that stage. The files below them exist only when something is managed or assigned separately. Do not automatically change existing projects' folders, filenames or IDs.

```text
project-docs/
  overview.md                       # goal items, path conventions, list of areas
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

With several deliverables, give each its own folder and divide it by business function. Each area has its own four documents. Write a rule they all follow once in `shared/` and link it from each area.

```text
project-docs/
  overview.md
  mobile/order/                     # orders in the mobile app
  web/order/                        # orders on the PC website
  api/order/                        # orders in the API server
  shared/
    order-policy.md                 # rules they all follow, such as the cancellation period
```

Do not number new documents or items. Identify documents by their full project-root-relative paths, and referenced sections by paths with stable fragments. New ordinary filenames use lowercase English subject words joined by hyphens, with no fixed word count. Leave mutable versions, states and dates out of names, and put the full title in the body. Research, guides, reviews and reports follow the same [path rules](docs/DATA_MODEL.md#document-paths). Resolve name conflicts by making the subject or role more specific. Connect features through document links.

</details>

<details>
<summary><strong>Optional skills</strong> · Adopt, resume, review or hand off a project</summary>

## Optional skills

Both tools use the same four [skill folders](skills/). You can point the agent directly to a linked `SKILL.md` or use the tool's native command after setup.

| Skill | When to use it |
|---|---|
| [harness-adopt](skills/harness-adopt/SKILL.md) | Apply the harness, check an existing setup or sync a specified copy. |
| [harness-resume](skills/harness-resume/SKILL.md) | Recover the next authorized step and remaining checks after an interruption. |
| [harness-review](skills/harness-review/SKILL.md) | Compare a user outcome with the documents, code and available evidence. |
| [harness-handoff](skills/harness-handoff/SKILL.md) | Prepare or check what a new session needs to continue. |

For native commands, link each selected directory from `harness/skills/` into [Codex's `.agents/skills/`](CODEX_START_PROMPT.md#optional-skills) or [Claude Code's `.claude/skills/`](CLAUDE.md#optional-skills) at the project root. In this repository the source is `skills/`. If directory links are unavailable, copy the folders and refresh them on sync, following the [harness copy](docs/DATA_MODEL.md#harness-copy) rules. Preserve existing skills with the same name until conflicts are resolved.

Start a new session. Try `$harness-resume` in Codex or `/harness-resume` in Claude Code and ask for the next step without edits. A skill uses the project's existing authority and checks. It grants no approval to implement or deliver.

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
| Plan approval | Checked plan, the agent's proposals and other-area changes | Explicit authorization for the selected scope | Which parts to implement |
| Implementation | Approved scope, ready inputs and permissions | Product changes and a plan showing what remains | Only changes beyond the approved scope |
| Verification | Candidate version, criteria, check environment | Actual results, failures, limits of applicability | How far to verify |
| Acceptance | The candidate and its verification | The authorized customer's acceptance or feedback | Whether to accept — never done on your behalf |
| Delivery | Release scope, operational prerequisites, permissions | The deployed version and post-delivery checks | Approval to go to production |
| Closure | All contributing work, evidence, outstanding obligations | An honest disposition per item, and acceptance, delivery, handover and maintenance obligations settled | When to declare closure |
| Maintenance | The released baseline, new requests and incidents | Traced changes and recheck results | The next request |

**Before implementation.** A request to build a product lets the agent investigate, establish the project overview and write the stage documents. The agent checks for gaps, contradictions, dependencies, feasibility and test coverage. It presents the result with three lists: what you asked for, its proposal for each rule you have not decided, and each change needed in another area. A proposal missing from the list is not approved. A planning-only request ends there, with the plan and findings. For implementation, the agent then waits for [your explicit approval](docs/APPROVALS.md#implementation-plan-approval) unless you have already approved that scope.

Detailed planning is the default for each area. New features, new or changed requirements, public contracts, data lifecycle or access-policy changes, coordinated independent outputs and high-risk external effects require it. Only one bounded correction of established behavior qualifies for a compact plan. Write its expected result, paths, steps and checks as a section of that area's plan before the first product edit, even when one session finishes it. A [requested fix](docs/APPROVALS.md#requested-fixes) that only restores documented behavior needs no separate approval. Any other use of the [shorter procedure](docs/DEVELOPMENT_METHOD.md#choosing-planning-depth) still waits for it.

**Could another agent build it?** Before calling a plan complete, the agent [walks through the build](docs/DEVELOPMENT_METHOD.md#building-from-scratch) using only the linked documents. A new project starts from an empty folder. Work on an existing product starts from its documented baseline. The agent documents how to rebuild an existing product from an empty folder only when you ask for that. The documents must explain how to set up the environment, create and connect the parts, run the product and check the results. If the only way to learn a required behavior is to read the old code, the plan is incomplete. See the [small web app example](docs/EXAMPLE_WEB_PROJECT.md#a-new-app-from-an-empty-folder).

[Implementation starts](docs/WORKFLOW.md#when-implementation-starts) with the first action that creates or changes the product: its code, data, environment or assets. Calling a tool or assigning a subagent to do so counts, even outside the checkout. For example, researching game art styles is preparation. Commissioning a character or stage background for the game must wait. This is an instruction to agents. The harness cannot block a tool call.

**Models suited to the work.** Definition, analysis, design, planning, decisions and verification judgments use the strongest suitable model currently available. Implementation models vary with difficulty and failure impact; analysis or design judgments discovered during development return to a strong model. Reasoning effort is chosen together with the model. At low effort, an agent can start work without reading the detailed rules. Concrete models are selected from the execution environment using current evidence, respecting explicit model pins and usage constraints. Where a project designates the models each tier may use, selection stays within that roster. See [model selection](docs/CONTEXT_EFFICIENCY.md#model-selection-and-delegation).

**Performance during implementation.** Apply the performance rules only when response time, throughput or resource use affects a deliverable's requirements or intended use. A document copy edit can go straight to its document checks without a performance test or an exclusion note. Keep the planned goal, requirements, contracts and checks fixed when improving performance. For a loaded path such as an API or a job, compare realistic approaches against the computation, I/O and memory the result requires. Choose the one that keeps costs lowest as the expected workload grows, preferring the simpler one when costs are similar. Add complexity such as a cache only where measurement shows the need.

Work that changes the cost of such a path requires a passing load test on the actual build. Use the owner's numeric criteria where they exist. Otherwise, increase the load in stages and check for correct results without errors or timeouts. Compare measured time and resource use with the work each load level requires. Fix material waste exposed by the measurements and report the tested range and observed values. For an existing path, also compare against the version before the change under the same conditions. Skip that comparison only when the prior version cannot run under them, and report why. Changing the goal or the criteria needs the owner's decision. See [performance during implementation](docs/DEVELOPMENT_METHOD.md#performance-during-implementation) and [load testing](docs/WORKFLOW.md#load-testing).

**Revising a plan.** Investigate unexpected results and update the affected requirements, design, plans, tasks and checks. Recheck what changed. Seek approval only for [material changes](docs/APPROVALS.md#material-changes) outside the approved scope. Keep independent approved work moving. Report failed or withdrawn checks and hold dependent work until its recovery conditions are met.

**What needs its own approval.** Production deployment, production data changes, destructive operations, access to secrets and protected credentials, and final customer acceptance are never covered by development authority. These five are confirmed separately even when you do not mention them, and acceptance requires the authorized customer's own sign-off. Production deployment and production data changes also need approval and execution the agent cannot control.

**Existing projects** start from their actual progress. The agent distinguishes implemented behavior from remaining work and uses existing documents, IDs and version history, keeping behavior observed in code, inferred intent, requirements confirmed by a decision or authoritative source and open unknowns apart from each other.

**When analyzing existing behavior**, the agent [checks the documents and code in both directions](docs/DEVELOPMENT_METHOD.md#comparing-project-documents-and-code). It traces the relevant requirements to the implementation and checks what decisions support the behavior it finds. It reports discrepancies and distinguishes code inspection from results observed during execution.

</details>

<details>
<summary><strong>Documents</strong> · Recording and resuming work</summary>

## What documents record

**Separate [personal preferences and project knowledge](docs/CONTEXT_EFFICIENCY.md#what-a-context-holds).** You may prefer replies in Korean while your project requires deliverables in English. Keep decisions, approvals and next steps in the documents or designated tracker that own them. A new writer must be able to find them without anyone's private notes or agent memory.

**Start with the overview for the whole project, or the top of an area's plan for work there.** The overview states the goal as [items](docs/DATA_MODEL.md#goal-items) you set. An area's plan opens with where its work stands. A task lives in its area's plan as a section, or in its own file when it is planned, assigned or delivered separately. Work items own execution state, the current execution mode with a link to the decision behind it, immediate next action and prerequisites; verification records own planned checks, each marked planned, not run, failed or passed, and failures that still stand. Passing results go to the commit message, and stay in the handoff notes until that commit. Plans manage order, dependencies and the current position. A parent plan links its child plans, and the overview gives the areas and their document folders. Neither repeats task statuses or pass counts.

**After a session reset**, follow the project entry to the [current position](docs/DATA_MODEL.md#resumption-state). Even a short task identifies the first unfinished step, any blocker and the checks that remain. Before continuing, the agent [compares the documents with the actual work](docs/DATA_MODEL.md#taking-over) and confirms that approval still applies. It judges [uncommitted changes already there](docs/DATA_MODEL.md#existing-changes) by their effect on the work, not by who made them. It continues without asking when it can preserve them. It asks what a change is for when the change conflicts with your requirements, when it must alter one whose intent is unclear, or when it would have to undo one. Work the change does not affect continues meanwhile. Work inside one area does not edit the overview. Progress reports describe the records at the time of the report.

Write documents around the decisions in force. State the decided outcome, scope and constraints directly, with only the rationale needed to apply them. Do not narrate discussions or successive changes. Keep what a reader needs to know where the work stands now, and nothing that only records how it got there: the decisions in force (requirements, designs, contracts, plans and tasks), open questions that block work, failures that still stand and the current position of active work. See [current state only](docs/DEVELOPMENT_METHOD.md#current-state-only). Checks run and their results, investigation results, the starting state and handoff notes go in the commit message instead. Until the commit, keep the starting state and handoff notes, including check results, at the current position. Without Git, keep them there. Overturned decisions and open questions whose answer is in its owner are deleted. Finished or cancelled tasks and plans are never deleted; they stay, marked with their state, so other writers can see what was done. A document does not grow only because time passes: once a commit holds the note of a finished small correction, the note leaves its plan the next time the plan is edited. Do not write change notes, dated history entries, session diaries, history files or snapshots; Git or the existing tracker's version history carries the past. Each fact lives in one document, and other places link to it. Keep an anchor that other documents link to, or repair those links in the same change.

| Document | What you can learn |
|---|---|
| Project overview | The goal as items, shared conventions, and the areas with their document folders |
| Requirements | Customer outcomes and the conditions for satisfying them |
| Design | How screens, APIs and data behave and connect |
| Plan | At the top, the current position. Then implementation order, dependencies between tasks and on other areas, verification methods and completion criteria. Finished work stays marked done. The design holds the contracts. |
| Task | What the work may currently produce, the inputs it reads and the paths it shares with other work, concrete execution steps, declared stop conditions, completion checks written as actual commands, and progress; kept once done or cancelled, marked with that state |
| Verification | What to check and how, and failures that still stand; passing results are in the commit message |
| Open items and decisions | Questions still to settle, their impact and next action (deleted once the answer is in its owner), and actual decisions |

Each area has its own requirements, design, plan and verification documents, and a feature is a section of them. A feature added later adds sections to the same documents. A separate file is made only for what is planned, assigned or delivered separately: for example, an area whose frontend and backend are planned separately has one plan file for each. Shared designs or contracts have their own linked documents. One bounded correction of established behavior is recorded as a section of its area's plan under [compact documentation](docs/DATA_MODEL.md#minimum-documentation-for-a-small-change); no folder or file named after the correction is made. Its checks and any failure that still stands belong to the area's verification document, or stay in that section where the area has none. Once a commit holds the finished section, it is removed the next time the plan is edited, with no commit made only for that; Git keeps it. A check or expected behavior that only that section owns stays in the plan. Existing owners stay in place and are updated only when their facts change.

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
| Area | The area you name is the edit scope for the whole session. If you name none, the agent finds it in the overview and tells you | `I am working on orders in the mobile app` |

Divide the areas among yourselves first, then name yours when you start a session. If the project has several deliverables, name the deliverable and the business function. For example: "I am working on orders in the mobile app. Add a date filter to the order list. Plan only." You need not repeat it in later requests. Name it again in a new session or after clearing the conversation, and say so when you switch areas.

If your request also needs a change in another area, the agent tells you before making it. If you leave it to that area, the agent records [what waits for it](docs/COLLABORATION.md#while-work-waits) in your own area's plan, and you pass it on to the people there. One approval can cover the reviewed plans for several areas. The agent preserves uncommitted changes already there and keeps working where it can do so safely.

`〈 〉` marks a placeholder; delete lines you do not need.

### Planning stage: name the area

**Analyze an existing project**

> Analyze the current code and documents and identify implemented features and remaining work.
> Distinguish observed facts, inferred intent and confirmed customer requirements.
> Stop after analysis and planning this time.

**Set up team work**

> This project has 〈3〉 people, each using a separate worktree on their own branch and merging through pull requests.
> It is finished when 〈members can sign in and order products〉 and 〈operators can search users and export them as CSV〉.
> The deliverables are 〈the mobile app (mobile/), the PC website (web/), the API server (api/)〉. The business functions are 〈authentication, user management, orders〉.
> People are divided by deliverable: 〈the mobile app, the PC website, the API server〉. Each edits only the code and documents of their own deliverable.
> Record a change needed in someone else's deliverable in your own plan, and wait until that person has made and merged it.
> For each business function, finish 〈the API〉 before connecting 〈the screens〉.
> The person working on 〈the API server〉 edits the overview and `shared/`.
> Record the goal items, the areas, where their code lives, document path conventions and how changes land in the overview.

Areas follow from the deliverables and the business functions. Orders in the mobile app and orders on the PC website are different areas, so each has its own documents. A rule both must follow, such as the cancellation period, goes in `shared/` and changes only if the user agrees.

Keep the four lines about who edits what if a different person works on each deliverable. A mobile app session then records the API change it needs in its own plan and waits, instead of editing the API. You pass the need on to the person working on the API. If the app and the website need different APIs, both still belong to the API server's areas. Delete the four lines if one person builds both the screens and the API.

The agent records these in the overview. Share it before the others start. Everyone uses the overview, so work inside one area does not edit it. The agent edits it only to change the goal, the list of areas or a shared convention, and asks you first. Everyone names their area when they start a session, so no assignment or owner table is needed. To keep task status in a tool such as GitHub Issues, say so; documents then link its keys as issued.

Before integration, check for different items created at one path and duplicate definitions created at different paths. Where two people decided the same thing differently, the agent shows you both and asks. Reconcile the content, choose distinct subject or role names, and repair references under [path collisions and integration](docs/DATA_MODEL.md#branch-path-collisions-and-integration).

**Join and check the current state**

> I am joining this project. The area I will work in is 〈orders in the mobile app〉.
> Read the overview and my area's items, and tell me the current stage, tasks, open items and blockers.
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

If the behavior is not in any requirement, the agent first adds it to that area's requirements. It shows you each rule you have not decided as a proposal.

<a id="after-planning-name-only-the-feature"></a>

### After planning

**Authorize a task in a checked plan**

> I reviewed 〈auth-plan.md at revision 9ac31ef〉. Implement only the 〈lock the account after five failed sign-ins〉 task in that plan.
> Start from that task in its plan and check the currently applicable requirements, design and decisions.
> Follow the task's actions and completion checks, and continue through verification.

This request explicitly authorizes the specified part of the reviewed plan. The agent confirms the task, version and prerequisites and proceeds without asking again. Documents of other areas and shared contracts change only where you agreed; other changes remain proposals. The completion report covers each requested item and lists the checks actually run and their results.

**Fix a defect**

> Fix 〈the lock notice not appearing after failed sign-ins〉.
> Report the cause and affected scope first, then after the fix check 〈before lock, at lock and after unlock〉.

The agent finds the related requirement from the symptom and reuses applicable definitions and verification. If the documents already state the right behavior and nothing else changes, it fixes the defect without asking again. Otherwise it presents the checked repair plan and waits. Data the defect already stored wrong stays as it is until you decide. The correction itself does not become a separate requirement.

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

The agent records the proposal and the waiting work in [your own area's plan](docs/COLLABORATION.md#while-work-waits). Pass it on to the person working on that document yourself.

**Check progress and requirement trace**

> How far are we from the goal? Summarize the current progress from the project documents.
> For each requirement, show how far design, plan, tasks and verification are linked, and where links or work are missing or blocked.
> Report only; do not edit the documents.

The agent answers for each goal item how far it has come, and names the items no area covers yet. It reads the plans to do so, because the overview stores no progress. Where an overview summary and the owning record differ, the owning record is reported and the difference is flagged.

**Prepare a scheduled report** (a weekly or milestone report the project owes)

> Prepare the report due 〈Wednesday〉. Take every progress figure from 〈the current WBS〉 only.
> Report what is confirmed as of today as done, and what is planned before the due date as planned.
> Leave anything unconfirmed as unconfirmed instead of filling it in.

A scheduled report is a deliverable, not a status summary produced on request. Its cadence, writing and delivery points, per-issue records and the single source for each figure are fixed in advance, and what is confirmed at the writing point is not mixed with what is merely expected before delivery. An issued report is not rewritten to match later facts; it is corrected in the next issue, and the current position stays in the owning records rather than in the report. A report written for a customer is communication, not a source of requirements or status.

**Report a blocker and record an open item**

> The 〈account lockout〉 task is blocked because 〈the sign-in API has no lock-status response definition〉.
> Record it as an open item with affected work, resolution criterion, who can resolve it and needed-by point.
> Continue the remaining unblocked work.

**Prepare for integration**

> Prepare my changes for integration.
> Summarize the diff of changed documents and code, the verification actually run, and checks that failed or did not run, and confirm document paths, anchors and links follow the rules.
> Fetch and tell me about conflicts with 〈main〉; push only after I confirm.

**Hand off to another session or contributor**

> Summarize the changes in the 〈authentication area〉 so far and the actual verification results.
> Include unfinished work, blockers, pending shared-document changes and what the next contributor should do first.

</details>

<details>
<summary><strong>Approvals and changes</strong> · Who decides what</summary>

## Implementation decisions and changes

You decide the goals, priorities and constraints. You may approve all or part of a checked plan. The agent records [your decision](docs/APPROVALS.md#preparing-and-recording-one-decision) with its basis, version and limits. Approval covers the plan version and scope you reviewed, not the file. A feature or task added to that document later needs its own approval, while splitting, merging or reordering the same scope does not. After a handoff or compaction, the agent confirms that the approval still applies. A general request to resume cannot supply missing approval.

When you delegate judgment, the agent records the [subject and limits](docs/APPROVALS.md#decision-requests-and-delegated-judgment), then records its choice and rationale within them. Delegated choices and routine implementation decisions need no repeated approval. A new specification version or plan prompts a coverage check against the actual delegation.

When an instruction, a specification, a contract, the running code and provisional material disagree, the agent follows the precedence the project records, or else a fixed [input precedence](docs/DEVELOPMENT_METHOD.md#input-precedence). A lower basis does not win by being newer or more detailed, and the conflict itself is recorded where it belongs.

When a material commitment changes, such as behavior, cost, data handling or use of an external service, the agent presents the reason and impact and obtains any needed decision. Production deployment, production data changes, destructive actions, protected-credential access and final customer acceptance need specific authorization and safeguards for the subject and effect. Sending external messages also needs explicit authority. See [decisions](docs/APPROVALS.md) and [security](docs/SECURITY.md) for the boundaries.

Before editing a file, we recommend investigating its related definitions, references, dependencies and affected checks. Scale the investigation to the expected impact and reuse current findings. For a correction, reuse applicable content and update affected owners. Changes to shared functions or APIs require checking consumers, tests and requirements. [Corrections across tasks](docs/COLLABORATION.md#corrections-in-another-task) link to owning work; deferred corrections record where they belong, a next action and a needed-by point. Update the overview only when the goal, the list of areas or a shared convention changes, with your agreement.

Do not copy or quote user prompts or replies into documents or commit messages. Routine decisions need no request-origin note or account of the conversation behind them. Record the decided content, scope and constraints, keeping technical rationale only when needed for application or verification. Separately required approval and acceptance evidence follows its owning rules. See [decision recording](docs/APPROVALS.md#preparing-and-recording-one-decision).

When a decision is settled in conversation, the agent first records it and replaces the instruction it supersedes. Only then does it take the next action that depends on it. The agent also searches the project documents for sentences that still state the old decision and corrects them in the requested area. It reports the rest. The next session should not need to recover the conversation to discover the current decision. For a report-only request, report the needed amendments without editing files.

Concurrent agents use a separate worktree or clone for each writer, and a single working tree runs one writing agent at a time; see [collaboration](docs/COLLABORATION.md#concurrent-writers). Work that needs an unresolved contract or input waits; independent work with ready prerequisites can continue.

For long-running or memory-intensive work, the agent checks the execution host's available memory before starting and monitors it throughout the run. It reduces concurrency or batch size if memory runs low. [Memory monitoring](docs/CONTEXT_EFFICIENCY.md#monitoring-available-memory)

### Context and subagents

Each agent's context holds what its current step needs. Requirements, decisions and the current position live in the project documents, which outlive any agent. The main agent keeps the request, decisions, integration and completion checks.

Before approval, subagents can help with research, analysis and planning. The main agent checks the plan, user approval and readiness [before assigning implementation](docs/APPROVALS.md#assigning-work-to-subagents).

Keeping the context small never lowers what a result must meet. The requirements, completion criteria and checks stay the same whether the work stays in one context, is compacted or is split across subagents. A subagent's result is checked against its brief before it is used, and parallel results are checked again once combined. When too little room remains to judge a check, it is recorded and run in the next context or by a fresh subagent, never skipped.

```mermaid
flowchart LR
    D[("Project documents<br/>requirements, decisions,<br/>tasks, current position")]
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

The tool can compact the context at any time, so the agent updates the current position at each step boundary instead of waiting for a usage level. A replacement then picks up from the documents rather than the conversation. A failure that keeps repeating, or drift from the requirements, calls for a fresh context. Where the agent cannot start one itself, it recommends one to the user and keeps working in small steps.

```mermaid
flowchart LR
    S["Step done"] --> C["Update the<br/>current position"]
    C --> N["Next step"]
    N --> S
    T["Compaction,<br/>at any time"] --> V["Recovery check:<br/>re-read the current position<br/>and the owning records"]
    R["Repeated failure<br/>or drift"] --> K["Fresh context"]
    K --> V
    V --> N
```

The position sits at the start of the area's plan, even for a single task. [Working context](docs/CONTEXT_EFFICIENCY.md#working-context) · [Subagent delegation](docs/COLLABORATION.md#subagent-delegation)

### When the agent stops and asks

In these situations the agent stops the affected work and asks for a decision or input. Unaffected work continues.

- **Implementation needs approval.** The checked plan or the part about to start lacks clear user approval.
- **The request alone cannot fix the outcome.** "Improve this" with no target, where the agent would have to choose the result for you.
- **A material commitment exceeds existing authority.** Behavior or acceptance criteria, interfaces other systems rely on, data collection, retention or deletion, security or permission boundaries, cost, external services or delivery promises, or the assumptions behind an earlier decision. The agent presents the before and after and asks for a decision.
- **Another area must change.** Completing the request needs a change in another area or in something areas share. The agent says what and why.
- **A high-risk boundary is reached.** Production deployment, production data changes, destructive operations, secret access and final customer acceptance. Ordinary implementation approval is not enough; a human decision naming the subject, version and effect is needed.
- **Essential input is missing.** An uncommitted change already there conflicts with your requirements, would have to be undone, or must be altered while its intent is unclear; the intended item is unclear among several candidates; or a scope/behavior choice cannot be resolved from available sources.
- **The basis is unreliable.** Uncertain authority provenance, conflicting changes or contradictory current evidence.

The agent finds filenames and test commands when possible. Within the approved scope it chooses technical details, splits or reorders tasks, starts the next ready task, fixes ordinary defects and runs planned checks without asking again.

</details>

<details>
<summary><strong>Results</strong> · Task status and verification</summary>

## Verification and completion

Look for three things in a result report:

1. **What you asked for:** each requested item as done, not done or done differently, with the reason and its task's state.
2. **Observed results:** what was checked, against which version and environment, and what passed or failed.
3. **Remaining work:** unrun checks, unresolved issues, required decisions and next actions.

Plan writing, planning checks, user approval, implementation, product verification, customer acceptance and project closure are distinct. Prepared documents or existing code do not by themselves establish working behavior or customer acceptance. Failed, unrun and partial checks are reported as such. Once decided, the project's build, test and check commands and where each runs (locally or in CI) are recorded in its root entry file. Shared verification environments, such as staging, are recorded in the overview, and verification results refer to both.

Checks run against the subject the claim names and are chosen from the intended result and the failure they must detect. A result from a stand-in — a fixture, a copied sample, a mock — is evidence about that stand-in, and element existence alone cannot establish readability in the rendered product. For UI and graphics, a representative result in the actual product is checked before a shared treatment is extended, and [product assumptions](docs/DEVELOPMENT_METHOD.md#testing-product-assumptions) such as enjoyment or usability get a planned check before dependent work expands. See [verification and completion](docs/WORKFLOW.md#verification-and-completion).

The agent removes each test-only directory, scratch script, container or cache as soon as the last test using it ends. After a failure or cancellation, it retains the evidence needed to reproduce the result and performs the same cleanup. [Test cleanup](docs/WORKFLOW.md#test-cleanup)

If work is blocked, the report identifies the cause and affected scope. A handoff states in the commit message what was done and which inputs are needed; the next action stays in the work item.

You can check document links and heading anchors yourself with `node tools/check-docs.mjs [document path]`. In an adopting project, run it from the harness copy, such as `node harness/tools/check-docs.mjs project-docs`. It needs only Node and changes no files; its scope is described under [document checker](docs/CONTEXT_EFFICIENCY.md#document-checker).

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

> **What you asked for** (`project-docs/auth/auth-requirement.md#account-lock`): lock after five failed sign-ins, done. Lock notice on the sign-in screen, done. Lock status in the API response, not done because `project-docs/auth/account-lock-api.md` does not define the field. Other tasks in `project-docs/auth/auth-plan.md` untouched.
>
> **Actually verified**: commit 9f3e21a, local Node 20 environment. `npm test`: 47 passed. Before-lock, at-lock and after-unlock scenarios confirmed by integration tests: INTEGRATION_VERIFIED. No browser check performed. Contract test `project-docs/auth/auth-verification.md#lock-response` cannot run yet. Task state: BLOCKED until the response field is defined.
>
> **Remaining**: the missing response field is recorded as `project-docs/auth/lock-response-question.md`, needed before the next integration; minsu can answer it. Unlock notification is out of scope. The lock counter adds a write on each failed sign-in, so the sign-in load test runs at the integration item in `project-docs/auth/auth-plan.md`. Next action: once `project-docs/auth/account-lock-api.md` defines the field, add it to the response and run contract test `project-docs/auth/auth-verification.md#lock-response`.

Three things to check in such a report: whether every item you asked for is there, whether each check names its command and environment with no unrun check hidden, and whether each blocker has a next action.

The policy does not guarantee development speed or token savings. Results depend on planning quality, the project and how the guidance is applied.

</details>

<details>
<summary><strong>Case study</strong> · Codex and Claude Code</summary>

## Codex and Claude Code in practice

Codex and Claude Code built a **marketplace web app** together. Each session started with memory off and no chat history. All handoffs used only Markdown files in `project-docs/`.

Each tool wrote requirements for six business areas. During implementation, they took turns working in the same folder and tested each other's code.

### Documents from the trial

Each of the 12 business areas has one requirements, design, plan and verification document, **48** in all.

```text
project-docs/
├── overview.md  # Overview
├── shared/      # Rules and examples
├── order/       # Orders
│   ├── order-requirement.md
│   ├── order-design.md
│   ├── order-plan.md
│   └── order-verification.md
└── …            # 11 more areas
```

The trial used the harness as of December 17, 2026. It also kept separate assignment, review and handoff documents, which the harness no longer creates.

### How we rated this trial

| Area | Rating | Evidence |
|---|---|---|
| Handoffs | Excellent | A fresh session resumed work from the documents alone. |
| Consistency | Good | Shared data stayed consistent across 12 business areas. |
| Policy changes | Good | All five affected areas adopted the revised rules. |
| Defect detection | Excellent | Peer tests exposed a bug and confirmed the fix. |
| Ease of use | Fair | Reviewing rules and updating documents took extra work. |

Codex left one decision open where the documents lacked guidance and continued with the rest of the work. Its peer tests caught a defect that Claude Code's own tests had missed.

| Module tests | Peer tests | HTTP tests | Passed after the fix |
|---:|---:|---:|---:|
| 25 | 24 | 7 | **56/56** |

[Case study (PDF, Korean)](docs/examples/marketplace-collaboration.ko.pdf) · The trial ran locally with synthetic data.

<details>
<summary>View the running app</summary>

![Order dashboard in the marketplace app](assets/marketplace-order.png)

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
| Document organization, stopping, taking over and handoff | [Information model](docs/DATA_MODEL.md) |
| Decisions, permissions and protection | [Approvals](docs/APPROVALS.md) · [Security](docs/SECURITY.md) |
| Open items, progress and closure | [Workflow](docs/WORKFLOW.md) |
| Work between areas, concurrent work and subagents | [Collaboration](docs/COLLABORATION.md) |
| Working context, reuse and verification | [Context efficiency](docs/CONTEXT_EFFICIENCY.md) |
| A worked project flow | [Web project example](docs/EXAMPLE_WEB_PROJECT.md) · [Detailed planning](docs/EXAMPLE_WEB_PROJECT.md#detailed-planning-example) · [Open-item lifecycle](docs/EXAMPLE_WEB_PROJECT.md#open-item-lifecycle-example) |

</details>

<details>
<summary><strong>License</strong> · Apache License 2.0</summary>

## License

This project is licensed under the [Apache License, Version 2.0](LICENSE).

</details>
