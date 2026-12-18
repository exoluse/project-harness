# Codex Start Prompt

Follow [AGENTS.md](AGENTS.md) as the governing policy. Read it and this entry
once per session; a current supplied/read copy counts. Use its
[startup and routing rules](AGENTS.md#startup-and-context) to identify the
requested scope and read applicable detailed rules before acting. All shared
authority, documentation, ownership, verification and safety requirements apply.

Apply the [project knowledge rules](docs/CONTEXT_EFFICIENCY.md#what-a-context-holds)
to Codex memories. Treat project details recalled from memory or found in
private notes as leads to check in the owning records.

Last checked: 2026-12-14 against OpenAI's [Memories documentation](https://learn.chatgpt.com/docs/customization/memories).
Only the terminology was checked. Memory behavior was not exercised.

## Model tiers

Apply [model selection](docs/CONTEXT_EFFICIENCY.md#model-selection-and-delegation)
to reasoning and implementation. Resolve models from the current session's
supported choices; use the official model guidance to assess capability when
needed. This adapter keeps no fixed generation-to-tier mapping.

For delegation, use an explicit spawn model when the tool exposes and permits
that override. Account for `agents.default_subagent_model` and any agent role's
`config_file` settings. Follow the actual tool's inheritance and override rules;
an inherited or configured model must still suit the assigned work. Respect
explicit pins and tool restrictions under the shared selection rules.

The main model is selected through the client's model control, or `/model` in
an interactive CLI session. Apply the shared capability-gap procedure when it
is unsuitable; recommending a change does not perform one.

Last checked: 2026-09-29 against the [Codex models](https://learn.chatgpt.com/docs/models),
[subagent guidance](https://learn.chatgpt.com/docs/agent-configuration/subagents)
and [configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference).
Documentation reviewed; model switching and delegation were not exercised.

The [Claude Code adapter](CLAUDE.md#model-tiers) records how reasoning effort
changed rule reading in that tool. This was not checked in Codex.

To pin the main session under a project's
[model roster](docs/CONTEXT_EFFICIENCY.md#project-model-roster), set `model` in
`config.toml`. A trusted project's `.codex/config.toml` can set it too; Codex
does not load project config for an untrusted project. `agents.default_subagent_model`
sets the default for spawned agents, and an explicit spawn model overrides it.
A model in the client's model list can still be refused for the account.
Confirm each roster model with a short `codex exec` run before listing it.

Last checked: 2026-10-06 against the Codex
[configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference).
With Codex CLI 0.155.0 on a ChatGPT account, a model in the local model list
was refused with HTTP 400, and a short `codex exec` run accepted another.
Explicit spawn models were exercised; project-scoped pinning was not.

## Context and subagents

Apply [working context](docs/CONTEXT_EFFICIENCY.md#working-context) and
[subagent delegation](docs/COLLABORATION.md#subagent-delegation).
Before spawning or redirecting a Codex agent for implementation, apply the
[assignment checks](docs/COLLABORATION.md#before-assigning-product-work).
A spawned agent starts from its first message unless the spawn asks to
fork the thread's history. Decide when to fork under
[when to delegate](docs/COLLABORATION.md#when-to-delegate).
A finished agent stays open and counts against
`agents.max_concurrent_threads_per_session` until it is closed, so close each
one once its result is extracted. `/status` shows token usage and remaining
context. The [context lifecycle tools](docs/CONTEXT_EFFICIENCY.md#context-lifecycle-tools)
give the settings and hooks.

Last checked: 2026-12-07 against the Codex
[subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents) and
[slash commands](https://learn.chatgpt.com/docs/developer-commands.md)
documentation, and the openai/codex source at tag `rust-v0.153.4` for the fork
and close options of its agent tools. Codex CLI 0.153.4 parsed the `[agents]`
keys; spawning, forking and closing were not exercised.

Codex compacts automatically as a conversation nears
`model_auto_compact_token_limit`. The limit is capped at 90% of the model's
context window and defaults to that 90% when unset, so compaction needs no
configuration; set `model_context_window` or the limit only to compact
earlier. The
[checkpoint rules](docs/CONTEXT_EFFICIENCY.md#checkpoints-compaction-and-replacement)
rely on automatic compaction. No documented setting or tool lets the agent
start a compaction.

Last checked: 2026-12-11 against the Codex
[configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference)
and the openai/codex source at tags `rust-v0.155.0` and
`rust-v0.177.0-alpha.2.1`. On Windows with `gpt-6-luna` and no limit set,
Codex CLI 0.155.0 at `model_context_window=30000` compacted once, and the
0.177.0-alpha.2.1 build in the VS Code extension at `model_context_window=20000`
compacted 12 times in one turn and still finished it correctly. That build's
`codex debug models` listed 272,000- and 500,000-token windows; the fallback
metadata for an unlisted model assumes 272,000.

## In an adopting project

Codex loads the project's root `AGENTS.md`, which belongs to the project. It
reads one `AGENTS.md` per directory from the project root down to the working
directory and has no documented import syntax. The root file therefore names
the [harness copy](docs/DATA_MODEL.md#harness-copy). It tells the session to
read the policy and this adapter there, such as `harness/AGENTS.md` and
`harness/CODEX_START_PROMPT.md`, before acting. Address that line to Codex,
since a root `CLAUDE.md` may import the same file. The root file also holds the
project entry or routes to the file that does.

Codex stops adding instruction files once their combined size reaches
`project_doc_max_bytes`, 32 KiB by default. A short root entry file stays well
under it, and the harness files are read on instruction instead.

Last checked: 2026-10-03 against the Codex
[AGENTS.md guide](https://learn.chatgpt.com/docs/agent-configuration/agents-md).
Documentation reviewed; loading was not exercised.
