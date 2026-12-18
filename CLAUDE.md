# Claude Code Adapter

Follow [AGENTS.md](AGENTS.md) as the governing policy. Read it and this adapter
once per session; a current supplied/read copy counts. Use its
[startup and routing rules](AGENTS.md#startup-and-context) to identify the
requested scope and read applicable detailed rules before acting. All shared
authority, documentation, ownership, verification and safety requirements apply.

The import below supplies the current policy with this adapter in every
session, so it stays in context after compaction:

@AGENTS.md

Apply the [project knowledge rules](docs/CONTEXT_EFFICIENCY.md#what-a-context-holds)
to Claude Code auto memory and private notes. A personal `MEMORY.md` cannot
serve as the project's handoff.

## Model tiers

Apply [model selection](docs/CONTEXT_EFFICIENCY.md#model-selection-and-delegation)
to reasoning and implementation. Resolve supported aliases or full model IDs
from the current tool and provider. Check their capability and effective model;
this adapter keeps no fixed family-to-tier ranking.

For delegation, use the Agent tool's `model` option when exposed and permitted.
Account for the subagent definition's `model` frontmatter and effective managed
or forced settings. An alias or `inherit` can resolve to the main session's
model; use it only when that model suits the work. Respect explicit pins and
tool restrictions under the shared selection rules.

If the main model is unsuitable, recommend that the user select a suitable model
with `/model`, following the shared capability-gap procedure. Do not assume that
a model listed in provider documentation is enabled for this account or client.

Last checked: 2026-09-29 against the Claude Code
[subagent model selection](https://code.claude.com/docs/en/sub-agents#choose-a-model)
and [model configuration](https://code.claude.com/docs/en/model-config) documentation.
Documentation reviewed; model switching and delegation were not exercised.

The Agent tool also takes an `effort` option. Set it with the model under
[work and capability](docs/CONTEXT_EFFICIENCY.md#work-and-capability).

Last checked: 2026-12-18 by observation in one Claude Code session.
Subagents started without `effort` ran Sonnet 5.5 at medium and Opus 5.5 at
xhigh. With `effort` set, each ran at the level given. On one small fixture
task, both models read the detailed rules at xhigh. At medium, Sonnet read
almost none and Opus read selected sections. Each combination ran three
times. This behavior was not checked against official documentation.

To pin a project's main session under its
[model roster](docs/CONTEXT_EFFICIENCY.md#project-model-roster), set `model` in
the project's `.claude/settings.json`. The `--model` flag and the
`ANTHROPIC_MODEL` variable take precedence over it. A subagent uses the model
given in the Agent call first. Otherwise it uses the `model` in its definition,
then `CLAUDE_CODE_SUBAGENT_MODEL`, then the main session's model. An
`availableModels` allowlist applies only in managed settings; elsewhere the
roster sets the limit.

Last checked: 2026-10-06 against the Claude Code
[model configuration](https://code.claude.com/docs/en/model-config) documentation.
Documentation reviewed; pinning was not exercised.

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
give the settings that enforce delegation limits and the hooks to wire.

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

Where the project entry lives in a root `AGENTS.md` shared with other tools,
import that file as well with `@AGENTS.md`. Claude Code reads a root
`AGENTS.md` by itself only when no `CLAUDE.md` exists, so the import is needed.
Otherwise write the project entry in the root `CLAUDE.md` below the import.

An import that resolves outside the working directory asks for approval once
and stays disabled if declined. Keep the copy inside the project and start
sessions at the project root, so the copy stays inside the working directory.

Last checked: 2026-10-03 against the Claude Code
[memory documentation](https://code.claude.com/docs/en/memory).
Documentation reviewed; imports were not exercised.
