# Project Harness

**English** | [한국어](README.ko.md)

<a id="purpose"></a>

Project Harness gives Codex and Claude Code Markdown guidelines for taking a customer requirement through design, implementation and testing. The next person can use the project documents and Git history to find the agreed behavior, the test results and the next task.

![Three AI agents design, build, and verify the same screen at a shared workbench.](assets/project-harness-agents.png)

[Getting started](#getting-started) · [Example requests](#example-requests) · [Reading a result](#verification-and-completion) · [Detailed documentation](#detailed-documentation)

## Getting started

Have your agent read the shared policy and the adapter for its tool. The guidance works with your project's own build and test environment. [Shared policy](AGENTS.md) · [Codex](CODEX_START_PROMPT.md) · [Claude Code](CLAUDE.md)

<a id="planning-stage-name-the-area"></a>

Describe the outcome, any constraints and how far you want the agent to go. Include the relevant code or documents if you know where they are.

> Plan a CSV export for the user search in the admin panel. When I select the active-user filter, the CSV should contain only active users. Keep the existing access rules. Stop after the requirements, design and implementation plan.

<a id="applying-it-to-another-project"></a>

<details>
<summary><strong>Applying it to another project</strong> (one-time setup)</summary>

1. Copy the repository's tracked files unchanged into `harness/`. Record the folder and source commit in the project's root instructions. Keep project-specific rules in the project. [Copy and update instructions](docs/DATA_MODEL.md#harness-copy)
2. Connect the tools you use. In the root `AGENTS.md`, tell Codex to read `harness/AGENTS.md` and `harness/CODEX_START_PROMPT.md`. In the root `CLAUDE.md`, import `@harness/CLAUDE.md`. If `AGENTS.md` also holds the shared project instructions, import `@AGENTS.md` from `CLAUDE.md` too.
3. In one root instruction file, list the stack, code layout, build and test commands, and where each runs. Try the checks in the stated environment. Link the project overview and, for ongoing work, the place to resume. [Project entry files](docs/DATA_MODEL.md#project-instruction-files)

</details>

## Development flow

```mermaid
flowchart LR
    A["Discovery & requirements"] --> B["Design & plan"]
    B --> C["Implement"]
    C --> D["Verify"]
    D -->|New finding| B
    D --> E["Acceptance & delivery"]
```

A small, reversible fix can use a short plan covering the expected result, affected files and checks. A change to a public API, the data lifecycle or access rules needs a detailed plan for the affected work. [Stage outputs](docs/DEVELOPMENT_METHOD.md#stage-contract) · [Planning depth](docs/DEVELOPMENT_METHOD.md#choosing-planning-depth)

<a id="implementation-decisions-and-changes"></a>
<a id="when-the-agent-stops-and-asks"></a>

A planning request ends with the plan. A clear implementation request covers the edits and checks in scope once their inputs are ready. If a change goes beyond the agreed scope, cost or use of data, the agent asks for a decision and continues independent work. [Decision rules](docs/APPROVALS.md)

Production deployment, production data changes, destructive operations and access to secrets require specific human authorization. Production changes also need approval and execution outside the agent's control. Final acceptance belongs to the authorized customer. [Security boundaries](docs/SECURITY.md#five-high-risk-boundaries)

### What documents record

Start at the project overview. It links to each requirement, design and plan by a stable path, such as `project-docs/user/csv-export.md`. The plan shows what remains and in what order. The current task holds the next action and any blockers. Commit messages record the checks run and their results. [Document organization](docs/DATA_MODEL.md#document-organization) · [Current state](docs/DEVELOPMENT_METHOD.md#current-state-only)

<a id="context-and-subagents"></a>

For work spanning sessions, the agent updates the resumption point before handoff or context compaction. Concurrent writers use separate worktrees. The main agent checks delegated results against the task criteria and verifies the combined work. [Resuming work](docs/DATA_MODEL.md#resumption-state) · [Concurrent writers](docs/COLLABORATION.md#concurrent-writers) · [Subagents](docs/COLLABORATION.md#subagent-delegation)

## Example requests

<a id="after-planning-name-only-the-feature"></a>

Once a feature is in the plan, you can name it directly. The agent finds its documents and asks if several items fit.

| When you want to… | Try asking… |
|---|---|
| Implement the plan | “Implement CSV export for the admin user search. Check the active-user filter and what happens when someone lacks export permission.” |
| Fix a regression | “Inactive users appear in the CSV when the active filter is on. Fix it and check the downloaded file with a mix of active and inactive users.” |
| Get a status report | “Give me a read-only update on CSV export. Which requirements have been verified, what's blocked and what comes next?” |
| Take over a task | “I'm taking over the export feature. Show me the current task, the decision it depends on and the first check I should run.” |

## Verification and completion

A result report identifies the version, what changed, what was checked in which environment and what still needs attention. In the CSV example, checking the exported rows can catch a broken filter even when the download succeeds.

<a id="example-result-report"></a>

> **Example report** — CSV export, revision `9f3e21a`, local Node.js 20. Running `npm test -- csv-export` with two active users and one inactive user produced a CSV with exactly the two active IDs. A request without export permission returned HTTP 403. The browser download check is pending. The task is `IMPLEMENTED`. Next, download the file from the admin screen with the same filter.

<a id="states-and-verification-kinds"></a>

A task reaches `DONE` when all its completion checks pass on the identified version. Report failed, partial and unrun checks explicitly. [Task states](docs/WORKFLOW.md#task-states) · [Verification kinds and evidence](docs/WORKFLOW.md#verification-and-completion)

For long or memory-intensive runs, the agent checks available memory before and during execution. Under pressure it reduces concurrency or batch size. Heavy suites run one at a time unless capacity for overlap is known. After the last test using a temporary container or cache, the agent saves the evidence and removes the test resource, even on failure, timeout or cancellation. [Memory monitoring](docs/CONTEXT_EFFICIENCY.md#monitoring-available-memory) · [Test scheduling](docs/CONTEXT_EFFICIENCY.md#check-scope-and-scheduling) · [Test cleanup](docs/WORKFLOW.md#test-cleanup)

## Detailed documentation

| What you need | Where to look |
|---|---|
| Start from an existing codebase | [Existing-project intake](docs/DEVELOPMENT_METHOD.md#existing-project-intake-and-reverse-engineering) · [Worked web project](docs/EXAMPLE_WEB_PROJECT.md) · [Small fix example](docs/EXAMPLE_WEB_PROJECT.md#small-correction-without-existing-management-documents) |
| Organize requirements and tasks | [Folders by business area](docs/DATA_MODEL.md#folders-by-area-and-purpose) · [Compact documentation](docs/DATA_MODEL.md#minimum-documentation-for-a-small-change) · [External trackers](docs/DATA_MODEL.md#external-work-trackers) |
| Resolve conflicting inputs or permissions | [Input precedence](docs/DEVELOPMENT_METHOD.md#input-precedence) · [Delegated decisions](docs/APPROVALS.md#decision-requests-and-delegated-judgment) · [Tool-level controls](docs/SECURITY.md#tool-level-supporting-controls) |
| Decide what to verify | [Reusing evidence](docs/CONTEXT_EFFICIENCY.md#reuse-and-verification) · [Testing product assumptions](docs/DEVELOPMENT_METHOD.md#testing-product-assumptions) · [Withdrawing an overturned pass](docs/WORKFLOW.md#pass-withdrawal) |
| Track issues, report or deliver | [Open items](docs/WORKFLOW.md#open-item-lifecycle) · [Recurring reports](docs/WORKFLOW.md#recurring-reports) · [Integration and handoff](docs/COLLABORATION.md#transfer-and-integration) · [Closure](docs/WORKFLOW.md#closure-preparation) |
| Manage models and long sessions | [Model selection](docs/CONTEXT_EFFICIENCY.md#model-selection-and-delegation) · [Working context](docs/CONTEXT_EFFICIENCY.md#working-context) · [Optional hooks and usage reports](docs/CONTEXT_EFFICIENCY.md#context-lifecycle-tools) |

To check Markdown links and anchors, run `node tools/check-docs.mjs` in this repository. In an adopting project, point the copy's checker at the project documents, for example `node harness/tools/check-docs.mjs project-docs`. [Document checker](docs/CONTEXT_EFFICIENCY.md#document-checker)

## License

[Apache License 2.0](LICENSE)
