# Codex Start Prompt

Follow [AGENTS.md](AGENTS.md) as the governing policy. Read it and this entry
once per session; a current supplied/read copy counts. Use its
[startup and routing rules](AGENTS.md#startup-and-context) to identify the
requested scope and read applicable detailed rules before acting. All shared
authority, documentation, ownership, verification and safety requirements apply.

Apply the [project knowledge rules](docs/CONTEXT_EFFICIENCY.md#what-a-context-holds)
to Codex memories. Treat project details recalled from memory or found in
private notes as leads to check in the owning records.

For a [handoff trial](docs/CONTEXT_EFFICIENCY.md#testing-discovery-and-resumption),
use a new chat with both memory controls off. In the CLI or desktop app,
`/memories` controls reading existing memories and contributing to future
ones for that chat. For an isolated CLI run, `--disable memories` turns the
feature off for that process. The corresponding settings are
`memories.use_memories = false` and `memories.generate_memories = false`.
Set them only in configuration that belongs to the trial. Leave the user's
`config.toml` alone.

Last checked: 2026-12-18 against OpenAI's [Memories documentation](https://learn.chatgpt.com/docs/customization/memories).
These controls concern local Codex memories. CLI 0.177.1 lists `memories`
as a feature and accepted `--disable memories` on one `codex exec` run. Its
effect on memory was not checked.

## Model tiers

Apply [model selection](docs/CONTEXT_EFFICIENCY.md#model-selection-and-delegation)
to reasoning and implementation. Resolve models from the current session's
supported choices; use the official model guidance to assess capability when
needed. This adapter keeps no fixed generation-to-tier mapping.

For delegation, set model and reasoning effort together when the tool
exposes and permits those overrides. Respect explicit pins. Check the
effective choices against the assignment.

- Resolve each value from the spawn request, then
  `agents.default_subagent_model` or `agents.default_subagent_reasoning_effort`,
  then the parent.
- If the spawn or those defaults select a model without specifying effort,
  use that model's default effort in place of the parent's.
- A custom agent file applies last. Its `model` and `model_reasoning_effort`
  override the respective choices. Setting only `model` there preserves the
  effort already resolved.

Last checked: 2026-12-18 against the Codex
[subagent guidance](https://learn.chatgpt.com/docs/agent-configuration/subagents)
and [configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference).
These precedence rules were checked in documentation.

The main model is selected through the client's model control, or `/model` in
an interactive CLI session. Apply the shared capability-gap procedure when it
is unsuitable; recommending a change does not perform one.

Last checked: 2026-12-24 against the [Codex models](https://learn.chatgpt.com/docs/models)
documentation. Model switching was not exercised.

The [Claude Code adapter](CLAUDE.md#model-tiers) records how reasoning effort
changed rule reading in that tool. In Codex, rule reading was
[observed](#in-an-adopting-project) at high effort only.

To pin the main session under a project's
[model roster](docs/CONTEXT_EFFICIENCY.md#project-model-roster), set `model` in
`config.toml`. A trusted project's `.codex/config.toml` can set it too; Codex
does not load project config for an untrusted project.
A model in the client's model list can still be refused for the account.
Confirm each roster model with a short `codex exec` run before listing it.

Last checked: 2026-12-24 against the Codex
[configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference).
In an earlier trial with Codex CLI 0.155.0 on a ChatGPT account, a model in the
local model list was refused with HTTP 400, and a short `codex exec` run
accepted another.
Explicit spawn models were exercised; project-scoped pinning was not.

## Context and subagents

Apply [working context](docs/CONTEXT_EFFICIENCY.md#working-context) and
[subagent delegation](docs/COLLABORATION.md#subagent-delegation).
Before spawning or redirecting a Codex agent for implementation, apply the
[assignment checks](docs/COLLABORATION.md#before-assigning-product-work).
Check the spawn tool's history default. Select a fresh context explicitly
when needed under [when to delegate](docs/COLLABORATION.md#when-to-delegate).
Where finished threads stay open, they count against
`agents.max_concurrent_threads_per_session`. Close them after extracting the
result when the tool supports closure. `/status` shows token usage and remaining
context. See the
[delegation limit settings](docs/CONTEXT_EFFICIENCY.md#delegation-limits-in-the-tools).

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

Use the project's root `AGENTS.md` for the project entry or its pointer.
Direct Codex to read the policy and this adapter in the
[harness copy](docs/DATA_MODEL.md#harness-copy) before acting, for example
`harness/AGENTS.md` and `harness/CODEX_START_PROMPT.md`.
Address that direction to Codex because Claude Code may import the same file.

At startup Codex walks from the project root to the working directory.
In each directory it takes the first nonempty file, trying
`AGENTS.override.md`, `AGENTS.md`, then configured fallback names.
The combined limit is `project_doc_max_bytes` (32 KiB by default).
A root override can hide the entire route. An ignored override can even
follow a project into a local Codex-managed worktree.

For [entry checks](docs/DATA_MODEL.md#project-instruction-files), start
from the intended directory. Ask for active instruction sources and check
the actual paths against the project entry. In a disposable fixture,
the experimental `codex debug prompt-input` command can show which entry
reached the model. Check for a distinctive instruction locally and avoid
publishing the full prompt. Verify the subsequent harness reads separately.
Repeat in a subtree when its instructions matter. A session started at
the root still needs the [rules for paths it touches](docs/DATA_MODEL.md#path-scoped-instruction-files).

Last checked: 2026-12-18 against the Codex
[AGENTS.md guide](https://learn.chatgpt.com/docs/agent-configuration/agents-md),
[CLI reference](https://learn.chatgpt.com/docs/developer-commands?surface=cli)
and [worktree guidance](https://learn.chatgpt.com/docs/environments/git-worktrees).
On Windows, CLI 0.177.1 showed the root instruction in a test project.
Adding a root override replaced it in the rendered prompt.

Last checked: 2026-12-26 by observation in 50 `codex exec` sessions of CLI
0.177.1 on Windows, all at high effort. The fixture's root `AGENTS.md` told
Codex to read the policy, this adapter and the project entry from start to end.
Every session read all three in full before its first edit, 47 on
`gpt-6.2-sol` and three on `gpt-6.3-astra`.

### Optional skills

For native discovery, link each selected [skill directory](skills/) under
the project's `.agents/skills/` with its original name. For example,
`.agents/skills/harness-resume` can point to `harness/skills/harness-resume`.
The [harness copy](docs/DATA_MODEL.md#harness-copy) rules cover copying
instead of linking, syncs and name conflicts.
Start a new project session and look for `$harness-resume` in the skill picker.

Last checked: 2026-12-18 against [Build skills](https://learn.chatgpt.com/docs/build-skills).
On Windows, CLI 0.177.1 listed a copied `harness-resume` in the rendered
prompt and ran it from `$harness-resume` in one `codex exec` run. That run
opened the three rule sections the skill names.
