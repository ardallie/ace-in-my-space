# Orchestration

Consumed by the scope skills that run agents -- scope-envelope, scope-implement, scope-review and scope-code-review; scope-report-triage and scope-consultant read only the sections their read-first lists name, and scope-consultant copies `## Ground rules` into each consultant agent's assignment. Method stays with the orchestrator and each skill.

## Role

- Add, re-task and follow up agents as the work reveals the need (verification, gap-filling, adversarial checks); caps count roles, not spawns. A follow-up continues an agent only while its effort suits the follow-up; otherwise spawn fresh, as `../detect-harness/SKILL.md` directs.

## Route

- Use direct subagents. Keep the skill's own checks before confirmation and its order of work.
- Everything put to the user (the workstream conventions' `## Questions outside the interview`, and the interview) stays in the orchestrator's own loop.
- Agents inherit no conversation history: give each everything it needs, a unique id prefix, the template forms its record feeds and the `## Ground rules` below verbatim included; pass long records and sources by path, naming the parts each agent needs, not inline; a return that restates a record is paid for twice.
- Before the ws is resolved, confirm that agents can be spawned: resolve tiers and applicable overrides with detect-harness, then spawn one Tier-3 support agent through the route the run will use, with a minimal read-only task the run can use -- list each ws under `.ace/ws/` with what the offer in `../ws-shared/workstream-conventions.md` (`## Resolving a ws`) shows -- and continue only once its result comes back. This agent gets only that task and its model and effort (not the ground rules), writes nothing, and is not a role on `Team:`. Apply the detector's recovery rules even here. If delegation or the required settings remain unavailable, explain why the guarantees cannot be met and stop. Never run solo.

## Coordinating assignments

- Start ready independent assignments together, in waves as slots open. Honour the skill's prerequisites, role limits and isolation rules. For each fresh start, including confirmation, call `collaboration.spawn_agent` directly with the complete request in `../detect-harness/SKILL.md`. Keep a single writer per output, including records, caches and generated files. Protect readers' inputs until they finish or give them an isolated copy where permitted.
- Put applicable access, tool and command limits in the task itself, even for the read-only inventory. Carry them into retries and corrections. Ask agents to flag any departure with their result. Identify the root of each input and output. Resolve workstream-relative references such as `prompts/` under the chosen workstream. Pass verified paths to later owners.
- In `state.md` and the existing assignment records, link each task and attempt to its owner and handle, requested settings, write scope, current inputs and decisions, proof due and who needs it. Update at material changes. Point to command handles, returns and evidence where they already live. Before the step opens keep this in session only.
- Use `collaboration.send_message` to steer a running owner. It cannot wake an idle agent. Use `collaboration.followup_task` for a clarification, gap or correction on that assignment when the settings still fit, including after the agent finishes. Check which request the return actually answers. Start fresh for different settings, an unrecoverable assignment or independent verification, challenge or review.
- Collect each update once. `collaboration.wait_agent` can return on one update, user input or timeout. `collaboration.list_agents` exposes only the latest state. Continue independent work or wait for the next result. Avoid polling files for progress. Collect a yielded `exec_command` by handle with `write_stdin` through exit. Never restart merely because a wait ended.
- A message, interrupt, timeout or idle status releases no file. Match the start and handle to the records. Confirm the writer has finished, collect exits and check observed commands and effects against the grant. Disclose deviations and reconcile affected evidence before reliance or explicit transfer. If acceptance or outstanding writes remain uncertain, hold overlapping work. Never discard someone else's changes.
- On steering, hold affected work and its consumers. Follow the skill's decision and consent rules. Only an actual owner answer can change an owner decision. A pending question grants nothing. On withdrawal, stop affected actions and account for existing effects. Trace changed inputs through dependent conclusions, including shared configuration. Keep independent evidence and mark obsolete returns excluded, even a late pass. Recheck the affected chain on its current inputs.
- After compaction recover the same step, pins, assignments, decisions, pending questions, handles and actual outputs from the records and live state. Re-resolve a lost tier cache separately. Reconcile uncertain starts, results and ownership before repeating anything. Compaction alone starts no new step or confirmation. A later invocation follows the skill's normal opening and resume rules.
- Before releasing a dependency, check the matching attempt's inputs, result, changes, command output and exit as applicable, and the required independent outcomes. Share evidence by path and reuse valid checks. Account for every required result before the skill's decision point. If one is unavailable, use the skill's disclosure rule only where it permits proceeding. Otherwise stop and explain the gap. Close at the requested skill's hand-off.

## Guarantees

Outcomes to secure, not agents to launch:

- Fan-out with distinct ownership and shared, continuously de-duplicated findings.
- Adversarial verification of every load-bearing claim before anything leans on it.
- A completeness check before synthesis, runnable beside the challenge: every owned concern returned, and every guarantee the SKILL.md lists met.
- A verification or challenge counts only once its result reaches synthesis; drafting may start sooner, at the risk of rework.
- Under limited capacity, run in waves; never drop a role, the sceptic or the revision reviewer; disclose any verification that could not run (in a report, its `Not verified:` line and `(unverified)` markers).
- In a skill that writes a report, read its report template before planning the team, so every guarantee-bearing section has an owner.

## Team and tiers

- Sceptic: Tier-1, always; challenges premise, framing, simpler alternatives, unstated assumptions and gold-plating; each SKILL.md adds its angle.
- Analysts: Tier-2; up to two promoted to Tier-1 for the matters needing most judgement. Higher settings cost more for the same reading: reserve them for work where judgement, not breadth, is the bottleneck.
- Support agents: Tier-3, sparingly, for mechanical, verification or exploration tasks; not analysts.
- Revision reviewer: Tier-2 by default; it may run at settings that count toward the Tier-1 ceiling instead of a promoted analyst, taking that analyst's place.
- Tier-1 ceiling: three roles per run, sceptic and reviewer included. Reserve slots before dispatch. Count each distinct team role once if any of its agents is started with or shown to use Tier-1's mapped model at `high` or `xhigh`, including promotions and verifiers. Keep that charge through retries, reassignments, waves and a resumed step. A fourth such role needs a different allocation even at `high`, unless an explicit override forces the excess. Disclose unexpected excess, apply the detector's mismatch rule and replan remaining starts. Soft cap about 7-9 analysts for large scopes (excludes sceptic, support, reviewer); smaller scopes get smaller teams.
- Resolve tiers with `../detect-harness/SKILL.md`; its cache lives only in the orchestrator, so pass resolved values to agents and scripts explicitly.
- Read `../detect-harness/SKILL.md` before the first start and apply its complete-pair, recovery and reporting rules throughout. Add no tier-pinned agent definitions.

## Override

- `--model <name or instruction>` (or the same instruction in trailing text): a model name, a tier name, or prose (tiers per role, a mix, effort). Apply it within the detector's permitted range. Disclose any excess over the ceiling it requires. A change to Tier-1 settings alone authorises no extra promotions.
- An explicit model name is used as `../detect-harness/SKILL.md` directs.

## Allocation record

Per role: what it owned, tier, resolved model, effort requested (list differing levels comma-separated) with a one-line reason for each level that departs from the tier's baseline and the override or cap where one is known to have changed the requested level, plus the route and a one-line rationale; use the template's `## Run record` or the implementation state. Keep attempt details and applied settings separately in state. Mark missing readback unknown. Read older `inherited`, `default` and lower efforts as history only.

## Ground rules

Copied verbatim into every assignment:

- A fact names its anchor: a whole-file read (`path`), `path:line`, or an executed command with its exact result kept in the workstream's `workings/`. A sampled, counted-by-inspection or inferred claim is an assessment and says so; a partial read is marked `(sampled: path)`.
- Settle from code and records before asking; questions are only for what evidence cannot settle.
- `.ace/specification/` and `.ace/mappings/` are read-only grounding: never flagged stale, regenerated or made a subject; where they contradict source, source wins and the finding is about the source.
- Never change the shared checkout beyond what your assignment names as yours to write; a probe writes only in the isolated location its assignment names. Keep a record under the workstream's `workings/`: each finding with an id under your assignment's prefix (as is every other id the record mints, so none reads as a report id or another record's), any option it depends on and its proposed landing (a report section, a decision, a stage, or nowhere, with why), load-bearing ones marked; rejected alternatives with why they lost, hazards a stage must guard, files other work also changes and precedents to follow are findings too. Return its path and only what your assignment asks for.
- Propose decisions; never append them to decisions.md.

## Probes and external state

- Once a probe's evidence is in `workings/` and cited, remove only what you created; whoever prepared a copy removes it. Confirm removal where it was written (the copy, temporary scratch, tool output, anything written through dependency directories linked from the checkout), not by what git lists, and report what remains.
- Shared external state (a running service, a database, a user profile, an account) is not covered by checkout isolation: touch it only with the user's authorisation -- read-only, change and restore, or not at all (those claims stay unverified, owned by the user). One owning agent per resource records and restores what it changed and reports residue.

## Repository state

The orchestrator records HEAD and tree state at start for `Grounded at:`; if HEAD moves during the run, never reset it, and report the move on `Grounded at:`.

## Revision pass

- One fresh-context reviewer (no inherited history, never a fork) is given the draft, the template, the evidence, decisions.md, the run's proposed entries, the interview's option-list rules for the draft's questions, and the prior if any. It reads as the downstream orchestrator would and checks:
  - contract: template fields and order; id grammar (unique, never rebound, citations resolve); an owner for every open item; every `D{n}` resolves in decisions.md or among proposed entries; no proposed entry contradicts an owner's answer (the evidence behind it becomes a question for this run's interview); the skill's own guarantee list;
  - fidelity: no claim stronger than its evidence, above all one synthesis introduced or generalised, and no absence without the search that found nothing; `(sampled)`, `(unverified)` and assessment markers honest; the sceptic's dissent kept;
  - actionability: build one stage packet (template's Stages paragraph) and judge whether an agent could start from it without re-asking; nothing deferred without a stated reason.
- The orchestrator weighs the findings and applies the valid ones in one pass, with no loop; draft and findings stay in `workings/`. Saving the report and what follows belong to the SKILL.md.
