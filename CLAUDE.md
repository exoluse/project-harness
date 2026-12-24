# Claude Code Adapter

Follow [AGENTS.md](AGENTS.md) as the governing policy. Read it and this adapter
once per session; a current supplied/read copy counts. Use its
[startup and routing rules](AGENTS.md#startup-and-context) to identify the
requested scope and read applicable detailed rules before acting. All shared
authority, documentation, ownership, verification and safety requirements apply.

This adapter imports the shared policy.

@AGENTS.md

Apply the [project knowledge rules](docs/CONTEXT_EFFICIENCY.md#what-a-context-holds)
to Claude Code auto memory and private notes. A personal `MEMORY.md` cannot
serve as the project's handoff. Worktrees of one repository normally share
auto memory. For a [handoff trial](docs/CONTEXT_EFFICIENCY.md#testing-discovery-and-resumption),
set `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` for the test process or set
`autoMemoryEnabled` to `false` in the disposable project's settings.
Leave the user's defaults alone.

Last checked: 2026-12-18 against [auto memory](https://code.claude.com/docs/en/memory#auto-memory).

## Model tiers

Apply [model selection](docs/CONTEXT_EFFICIENCY.md#model-selection-and-delegation)
to reasoning and implementation. Resolve supported aliases or full model IDs
from the current tool and provider. Check their capability and effective model;
this adapter keeps no fixed family-to-tier ranking.

For delegation, set model and effort together under
[work and capability](docs/CONTEXT_EFFICIENCY.md#work-and-capability).
Use the Agent tool's options where exposed and permitted. Respect pins
and forced settings. Confirm inherited choices suit the assignment.

- For a custom non-fork agent, the usual model order is the Agent call's
  alias, the agent definition, `CLAUDE_CODE_SUBAGENT_MODEL`, then the parent.
  Forced model settings can override that order. Check the running model in
  `/tasks` when available.
- `CLAUDE_CODE_EFFORT_LEVEL` takes precedence over the call's `effort`,
  which overrides the definition's `effort`. Per-call effort for non-fork
  agents requires v2.1.292 or later. A different model can have a different
  default. Where the tool cannot select the required effort, include the
  applicable rules in the [brief](docs/COLLABORATION.md#briefs-and-results).

If the main model is unsuitable, recommend that the user select a suitable model
with `/model`, following the shared capability-gap procedure. Do not assume that
a model listed in provider documentation is enabled for this account or client.

Last checked: 2026-12-18 against the Claude Code
[subagent model selection](https://code.claude.com/docs/en/sub-agents#choose-a-model),
[effort selection](https://code.claude.com/docs/en/sub-agents#choose-an-effort-level)
and [model configuration](https://code.claude.com/docs/en/model-config) documentation.
These are documented controls. The observation below concerns rule reading.

Last checked: 2026-12-18 by observation in one Claude Code session.
Subagents started without `effort` ran Sonnet 5.5 at medium and Opus 5.5 at
xhigh. With `effort` set, each ran at the level given. On one small fixture
task, both models read the detailed rules at xhigh. At medium, Sonnet read
almost none and Opus read selected sections. Each combination ran three
times. This small trial did not establish a general effect.

To pin a project's main session under its
[model roster](docs/CONTEXT_EFFICIENCY.md#project-model-roster), set `model` in
the project's `.claude/settings.json`. The `--model` flag and the
`ANTHROPIC_MODEL` variable take precedence over it.

To hold selections to the roster, list its models there in `availableModels`
and set `enforceAvailableModels` to `true`. Without the second key, starting on
an unlisted model runs the default model, listed or not. User and local settings
can still add models; only managed settings prevent that. Where an organization
deploys managed settings, the second key is read only from them.

Last checked: 2026-12-24 against the Claude Code
[model configuration](https://code.claude.com/docs/en/model-config) and
[settings](https://code.claude.com/docs/en/settings-reference#availablemodels)
documentation. In headless runs of v2.1.267 and v2.1.357, a list of Haiku only
with both keys ran Haiku when `sonnet` was requested. With `availableModels`
alone, both versions ran Opus, the default. Pinning was not exercised by itself.

## Context and subagents

Apply [working context](docs/CONTEXT_EFFICIENCY.md#working-context) and
[subagent delegation](docs/COLLABORATION.md#subagent-delegation).
Before using the Agent tool for implementation, apply the
[assignment checks](docs/COLLABORATION.md#before-assigning-product-work).
A subagent starts with a fresh context, and a fork inherits the conversation.
Decide when to fork under [when to delegate](docs/COLLABORATION.md#when-to-delegate).
`/context` shows what fills the context, and `/compact` accepts instructions
on what to keep. The
[context lifecycle tools](docs/CONTEXT_EFFICIENCY.md#context-lifecycle-tools)
describe the limits, exceptions and hooks.

Built-in Explore, Plan and `web-fetch` skip the startup project instructions,
including imported policy. A custom agent with `omitClaudeMd` can skip them
too. Include the project entry, policy and adapter paths for work that needs
them. Put critical constraints directly in the brief. A fresh conversation
alone tells you nothing about which instructions loaded.

Last checked: 2026-12-18 against
[subagent startup context](https://code.claude.com/docs/en/sub-agents#what-loads-at-startup).

Last checked: 2026-12-07 against the Claude Code
[subagents](https://code.claude.com/docs/en/sub-agents) and
[context window](https://code.claude.com/docs/en/context-window) documentation.
Documentation reviewed; forks and `/context` were not exercised.

Last checked: 2026-12-07 by observation in one Claude Code session.
Subagents inherited `AGENTS.md` and `CLAUDE.md` as loaded at session start.
All three trials after edits in that session tested the original wording.
This behavior was not checked against official documentation. Follow the
[fixture procedure](docs/CONTEXT_EFFICIENCY.md#testing-guidance-with-subagents)
when testing changes to this harness.

Claude Code compacts automatically by default as a conversation nears its
auto-compact window. `autoCompactEnabled: false` in a settings file,
`DISABLE_AUTO_COMPACT=1` or `DISABLE_COMPACT=1` turns that off. Keep it on: the
[checkpoint rules](docs/CONTEXT_EFFICIENCY.md#checkpoints-compaction-and-replacement)
rely on it. `/compact` and `/clear` are user commands, and no documented tool
lets the agent start either.

Last checked: 2026-12-11 against the Claude Code
[context window](https://code.claude.com/docs/en/context-window),
[settings](https://code.claude.com/docs/en/settings) and
[environment variables](https://code.claude.com/docs/en/env-vars)
documentation. Documentation reviewed; the settings were not exercised.

## In an adopting project

The project's root `CLAUDE.md` belongs to the project. It imports this adapter
from the [harness copy](docs/DATA_MODEL.md#harness-copy) with a line such as
`@harness/CLAUDE.md`. Claude Code resolves a relative import from the importing
file, so the `AGENTS.md` import above then loads the policy from the copy.
Imports may nest up to four hops.

If the root `AGENTS.md` holds the project entry, also import `@AGENTS.md`
in the root `CLAUDE.md`. Otherwise put the entry below the adapter import.
Direct `AGENTS.md` support requires v2.1.277 or later. By default a project
`CLAUDE.md` or `CLAUDE.local.md` at or above the working directory can
suppress direct loading. Keep the explicit imports.

Keep the copy inside the project and start at its root. In an interactive
terminal, external imports from `CLAUDE.md` prompt once and stay disabled
if declined. For
[entry checks](docs/DATA_MODEL.md#project-instruction-files), inspect
`/memory` or `/context` in a new interactive session. Check the project
instructions setting if an expected file is missing. Where available,
`InstructionsLoaded` reports the file and load reason. Direct `AGENTS.md`
events require v2.1.346 or later. Loading does not establish compliance.

Last checked: 2026-12-18 against
[project instructions](https://code.claude.com/docs/en/memory)
and [InstructionsLoaded](https://code.claude.com/docs/en/hooks#instructionsloaded).
On Windows with v2.1.267, a headless `-p "/context"` run went to the model
instead of listing memory files.

Create a disposable trial project outside a session's scratchpad folder.
Newer versions load no `CLAUDE.md` from there, so the trial would run without
the policy.

Last checked: 2026-12-24 by observation in headless sessions on Windows.
v2.1.357 skipped the project `CLAUDE.md` in a scratchpad, and its debug log gave
that location as the reason. v2.1.267 loaded it.

### Optional skills

For native discovery, link each selected [skill directory](skills/) under
the project's `.claude/skills/` with its original name. For example,
`.claude/skills/harness-resume` can point to `harness/skills/harness-resume`.
The [harness copy](docs/DATA_MODEL.md#harness-copy) rules cover copying
instead of linking, syncs and name conflicts.
Start a new project session and look for `/harness-resume` in the command menu.

Last checked: 2026-12-18 against [Claude Code skills](https://code.claude.com/docs/en/skills)
and the [CLI reference](https://code.claude.com/docs/en/cli-reference).
On Windows with v2.1.267, a headless session with `--setting-sources project`
listed all four copied skills. A `--restricted` session in the same project
listed none of them. Check discovery in the mode you intend to use.
In the first mode, two headless runs on `claude-opus-5[1m]` each invoked a
copied `harness-resume` once. The status request opened none of the three
rule sections the skill names. The continuation request opened all three
before editing.
