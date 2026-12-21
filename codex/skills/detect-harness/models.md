# Harness model tiers

Data file for `$ace:detect-harness` (`SKILL.md`),
which reads the tier entries below and defines how consumers apply them. Tiers are this
workflow suite's own capability classification, not any vendor's. Each
tier maps to a model and a baseline reasoning effort.

## Tier definitions

- **Tier-1** -- the top tier: the most demanding work, where judgement rather than
  breadth decides the result.
- **Tier-2** -- the heavy general-purpose tier: synthesis, collation, judgement, and
  orchestrated writing.
- **Tier-3** -- the mid tier: bounded, well-briefed work such as per-file mapping,
  verification against a brief, and mechanical passes.

A tier's effort is its baseline: the consumer contract in `SKILL.md` selects the effort
each assignment passes, starting from it.

Tiers describe workflow roles, not benchmarked equivalence between models or harnesses.
Keep three tiers while they cover every consumer; add a lighter tier only when a
workflow needs one. Revisit the assignments when representative tasks show insufficient
quality or excessive cost or latency.

## Mapping

### Codex

A tier is a (model, baseline effort) pair. Pass its model and the effort selected
under `SKILL.md`'s consumer contract through `collaboration.spawn_agent`'s separate
`model` and `reasoning_effort` fields.

- Tier-1: model `gpt-6.3-astra`, effort `high`
- Tier-2: model `gpt-6.2-sol`, effort `high`
- Tier-3: model `gpt-6.1-terra`, effort `high`

**Overrides.** Model and effort overrides require explicit user, `AGENTS.md` or skill
instructions and `fork_turns: "none"` with a self-contained brief. ACE's consumer
contract explicitly requires this fork mode and both overrides on every fresh start.
The supported fork values are `"none"` and `"all"`; omitting the field or passing
`"all"` inherits the parent's model and effort and rejects overrides. Verified on
codex-cli 0.165.0.

**Spawn surface.** `collaboration.spawn_agent` requires `task_name` and `message`;
`fork_turns`, `model` and `reasoning_effort` are optional. It has no agent-type field.
Verified on codex-cli 0.165.0. A hyphenated `task_name` was rejected and underscore names
accepted, so separate words with underscores.
Observed in a later review session's runtime; the full accepted character set is not
documented.

**Continuation.** `collaboration.send_message` queues guidance to an existing agent
without starting a turn. `collaboration.followup_task` starts a turn if the agent is
idle; otherwise it delivers guidance at a message boundary or after the pending tool
call completes. Both take only `target` and `message`, with no model or effort
control. A different model or effort, even within one tier, needs a fresh spawn.
Verified on codex-cli 0.165.0.

**Effort.** The agent catalogue checked on 2026-12-20 lists both `high` and
`xhigh` for all three mapped models. ACE permits only those levels in
`reasoning_effort`, with `high` as the baseline for every tier. The consumer
contract selects the level and requires an assignment-specific reason for `xhigh`.

**Defaults.** For a `"none"` spawn, explicit settings override the corresponding
`[agents]` defaults, which override the parent's settings. Selecting a model without a
per-call or configured effort uses that model's default effort. The catalogue listed
`medium` for GPT-6.3 Astra. ACE explicitly sets both fields. The exposed spawn tool
cannot select a custom-agent TOML definition. See the
[subagent defaults](https://learn.chatgpt.com/docs/agent-configuration/subagents?surface=cli#choosing-models-and-reasoning).

**Reporting.** An accepted request records the pair requested. Follow the consumer
contract for evidence of applied settings, unavailable readback and contradictions.
The catalogue and tool contract establish available choices; actual applied child
settings require child-specific evidence.
