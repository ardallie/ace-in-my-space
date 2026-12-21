# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Claude Tier-1 now uses `opus` (`claude-opus-5-6`) at `xhigh` baseline effort, in place
  of `fable` at `high`. A Claude Code consultant's sceptic at short size runs one level
  below, at `high`.
- Claude Tier-2 now references `claude-opus-5-6` and Tier-3 `claude-sonnet-5-6`; their
  spawn aliases and `high` baseline effort are unchanged. Both models need Claude Code
  2.1.354 or later.

## [0.14.0]

### Changed

- Codex Tier-1 now uses `gpt-6.3-astra`. Each new delegate gets an explicit model and
  reasoning effort. The default is `high`, and `xhigh` requires a recorded reason.
  The README explains how to check Persistent mode in the main session.
- When instructions change, Codex workstreams recheck affected results and reuse
  checks that still apply. Implementation verifiers account for checks run inside
  other commands.
- Claude Tier-1 now uses `fable` (`claude-fable-5-2`) at `high` baseline effort,
  in place of `opus` at `xhigh`. A Claude Code consultant's sceptic at short size
  runs one level below, at `medium`.

### Fixed

- Codex consultations keep their original deadlines through startup and retries,
  withhold answers that still need review and handle cancellation during launch.

## [0.13.1]

### Changed

- Codex Tier-1 uses `gpt-6.2-astra` and Tier-2 uses `gpt-6.2-sol`, both at `high` baseline effort.

## [0.13.0]

### Added -- `/ace:scope-consultant`, a consultation round as a workstream step

`/ace:scope-consultant` (`$ace:scope-consultant` on Codex), at `skills/scope-consultant/`, puts a
workstream's questions to a sibling repository, the target, and saves the answers as a step of
that workstream, with no file carried by hand between the two repositories.

- A round: the run takes its questions from an envelope, a scope review or a question file --
  an earlier round's `request.md` among them, read as a hand-written question list -- or from a
  prompt in the conversation, which finds or creates a workstream for it. It resolves the
  target, composes the request, sizes the round (none, short, standard or large), starts one
  consultant agent in the target, waits for it up to the round's hard deadline, validates its
  response and writes the consultation record, `{nn}-scope-consultant.md`, once, at its close.
  A round that stops writes no record, and a round is never resumed: a further round is a new
  step. A stop before the workstream is resolved creates nothing; a stop at the caller check
  that follows resolution can leave behind a workstream the run has just created.
- The round's raw output: the step's `raw/` folder holds the start files and the consultant
  agent's tool output, verbatim. The run writes `raw/.gitignore`, holding `*`, before anything
  else there.
- Requester permission: the run's version probe and its start share one command prefix, `node`
  running the skill's `scripts/start-consultant.mjs`. Where the requester's harness denies the
  probe, the stop names an allow rule for that shared prefix, or a mode that asks.
- The consultant agent in the target: a separate, non-interactive Claude Code or Codex CLI
  session that `skills/scope-consultant/scripts/start-consultant.mjs` starts with the target as
  its working directory, so the target's own instruction file loads while the rest of its agent
  configuration is excluded at the start. It runs a self-contained assignment copied into the
  round's records, invokes no skill, holds the round's research team, a sceptic included,
  at every size but none, and
  writes only in its subfolder of those records and, for a Codex consultant allowed an executed
  check, a scratch root outside both repositories. It writes nothing in the target; the target's
  state before and after the round is captured and reported. The run spawns no agents and owns
  the deadline.
- No hand-carry: the request restates only the questions, the premises the requester needs
  checked, the two roles, the requester facts outside the workstream and the output contract,
  and passes the rest by path; the response keeps a status per question, premise verdicts
  first, facts with their anchors apart from assessments, and open
  items with their owners. The record is published by hand, if wanted, with
  `/ace:report-publish`, its title from its `Title:`; that skill's `## Publication` append, one
  each time the record is published, is the only write to the record after its close.
- The stack profile: `.profile/stack.profile.md` at the top of a repository, written and kept by
  the owner, names the repository's related repositories; its form is
  `skills/scope-consultant/assets/stack-profile.md`. A round's target is `--target`, else the
  one sibling the profile names, else the owner's choice among several; with neither, the run
  stops.
- Both harnesses: either harness can consult from either. `--consultant-harness claude|codex`
  chooses the consultant agent's harness, defaulting to the requester's own. The round needs
  `node` and that harness installed.

What stays unverified:

- A Codex requester has run one short round, with a Codex consultant agent. Its start of the
  consultant agent ran outside the requester's sandbox on an approved escalation, there given
  by the session's automatic reviewer; whether every start needs one is not established. Beyond
  that round -- a standard or large round, a Claude Code consultant agent, a stop at the hard
  deadline -- a Codex requester's runtime is unverified: it is validated as packaging only, the
  Codex edition building and passing its check.
- No live round, on either harness, has reached its hard deadline: the deadline stop is
  shown on synthetic process trees only and its further round by reading the text, and on a
  Codex consultant agent the stop of processes left by the round's sandbox user has not been
  shown to engage.
- Two rules are verified by reading the text only, in no live round: the consultant agent's
  bound that keeps git-ignored settings, environment and credential files, and every credential
  value, out of a round's records; and the record's statement of what allowed the start of the
  consultant agent -- an allow rule, the sandbox, an automatic reviewer or the owner at a
  prompt.
- The requester side's cost per round: in the two trial rounds that compared sizes, it did not
  follow the request's size -- the short round's requester took about 400 s outside the
  consultant agent's run and 5.0 M tokens, the standard round's about 250 s and 4.6 M, mostly
  cache reads (an assessment from two rounds; the short round also created its workstream and
  called an advisor). The rule that has the run read the state record back after each write,
  rewriting any line that split, came after those rounds: the requester turns it adds per round
  are unmeasured.
- The executed-check route of a Codex consultant agent, as shipped -- the consultant agent
  exports the target's committed tree into the round's scratch root with `git archive` and `tar`
  and runs the allowed checks there -- has never run end to end, and it is the only route: a
  Claude Code consultant agent is allowed no executed check. Where the sandbox user cannot read
  the `node` runtime, as on the machine that proved the edition, a check that runs plain `node`
  most likely ends answered `cannot-settle`, which fails safe.
- A round's `raw/` holds the consultant agent's tool output verbatim, which may include any
  value the consultant agent read in the target, a credential among them. `raw/.gitignore`
  keeps it out of what a host repository tracking `.ace/` stages by default, but `git add -f`
  still stages it, and the harness keeps its own session records of the same output in the
  user profile.

### Removed -- BREAKING: the legacy consultation skill and its sibling-exchange protocol

`/ace:agent-consultant` and `$ace:agent-consultant` no longer resolve. The suite has one
consultation path, `/ace:scope-consultant`. Removed with the skill:

- `skills/agent-consultant/`, and the Codex build's replacements for it;
- the sibling-exchange protocol, `skills/agent-shared/sibling-exchange-protocol.md`, with its
  8-hex exchange id, the `Exchange:`, `Routed:` and `[Routed]` lines an envelope carried for it,
  and `.ace/reports/` as the place a consultation request and its answers were saved;
- `skills/agent-shared/report-conventions.md`, whose only reader was the protocol, and with it
  `skills/agent-shared/`;
- `/ace:report-publish`'s consultation arm: the `[CONSULT] ` title prefix, the
  `Consultation answers` and `Consultation request` skeleton-title guards, and its producer
  publish phase, whose only producer was the removed skill;
- the consultation-answers file as an input: `/ace:scope-implement` takes no input file, and no
  run finds answers by an exchange id or under `.ace/reports/` (answers are found through the
  step set, below).

The two shared files that survive move: `skills/agent-shared/interview.md` to
`skills/ws-shared/interview.md`, and `skills/agent-shared/verification-checks.md` to
`skills/shared/verification-checks.md`, a new folder that holds no skill. Each states the
skills that read it, and `interview.md` also the Codex build, which rewrites its copy.

The suite is fifteen skills. No alias, stub or redirect replaces the removed skill, and a printed
next step naming it, or an answers path, no longer runs. Records made on the legacy path --
requests and answers under `.ace/reports/`, and the `Exchange:`, `Routed:` and `[Routed]` lines
of existing envelopes -- stay where they are: no skill looks for or migrates them, and one given to a round by hand is read
as a plain question list.

The suite with the legacy consultation skill and its protocol is preserved at commit
[92521d1](https://github.com/ardallie/ace-in-my-space/tree/92521d1f43c84eaa5794f579838ad01f775f405f)
of this repository, the last 0.12.0 state.

### Changed

- Workstream conventions: `scope-consultant` is a step skill. Its runs take a step,
  `{nn}-scope-consultant`, resolving their workstream find-or-create, and its artefact, the
  consultation record, is a new kind, neither a report nor a delivery record, written once at
  its step's close at `Status: complete`; a bare id in it is its Source report's, and a round
  with no Source report numbers its questions as its own. A step has no
  run identifier. Of a run's records, only a probe's isolated location, a round's scratch root
  among them, may sit outside the workstream.
- Answers found through the step set: a run reads the answers to every report it reads as prior,
  baseline, brief or consumed input -- the consultation records whose `Source:` names that
  report. Per question, the higher-numbered round's answer wins, except that a round which did
  not reach the question never wins over one that did. No run reads the answers to a code
  review; the owner may give such a review to a round by hand. `/ace:scope-implement` holds a
  stage on an open `[blocking]` question a sibling owns until a round answers it.
- Round lines: an envelope holding an open sibling-owned question prints the round first,
  `/ace:scope-consultant --ws {ws}[ --target {name}] {nn}-scope-envelope.md`, then the repeat
  envelope, or the implementing run where every such question is `[deferrable]` with a fallback
  recorded. Sibling routing writes those questions' owner as `sibling ({role})` and composes no
  request: the round composes it. A scope review in either mode holding such a question prints
  its round before its other next steps, and no longer prints the questions themselves. Each
  line's `--target` is filled from the stack profile only where it names exactly one entry that
  every such question's role belongs to. A code review prints no round. A round's close prints,
  by its questions' outcome, the rounds other siblings owe, a further round for the questions
  it did not reach, and the Source report's own next steps.
- Decision-log header: a run that writes no report and consumes a round's answers records the
  choices they lead to with Source `{nn}-scope-consultant.md, direction`, naming the round by its
  step, and a Context naming each question answered. The template's `Seed:` reads `0.13.0`, so
  a workstream's differing header, seeded lower, is replaced, a copy kept, when its first entry
  is due.
- Codex derivation: `codex/` is regenerated; `codex/skills/scope-consultant/` is new,
  `codex/skills/ws-shared/interview.md` and `codex/skills/shared/verification-checks.md` follow
  the moved files, and the removed skill's and `agent-shared/`'s copies are gone. The two start
  references and the start runner reach the edition unconverted; the consultant-side reference,
  the assignment and request templates and `skills/ws-shared/orchestration.md`'s
  `## Ground rules` must come out of the conversion unchanged, and the build and
  `scripts/check-codex.mjs` fail when any differs from its source. `check-codex` exempts the
  three unconverted files, while they equal their sources, from its forbidden-form scan, and
  expects fifteen skills.
- README lists the fifteen skills, states `/ace:scope-consultant`'s host requirements and, in
  its harness differences, what of a Codex requester's runtime stays unverified, and no longer
  lists `.ace/reports/` among the suite's directories. The Claude and Codex manifests and both
  version fields of `.claude-plugin/marketplace.json` read 0.13.0.

## [0.12.0]

### Removed -- BREAKING: review mode, and `/ace:branch` renamed to `/ace:git-branch`

`/ace:branch` and `$ace:branch` no longer resolve. The skill is now `/ace:git-branch`
(`$ace:git-branch` on Codex), at `skills/git-branch/`, with two modes, `pr` and `rebase`, and
the same flags. Review mode is removed, with `skills/branch/references/review.md` and every
rule that existed only for it, `pr`'s `Absorbed:` and `Excluded from review:` handling
included: `/ace:git-branch review` is an unknown mode, which prints the usage and stops. No
alias, stub or redirect replaces the old name or the removed mode.

The skill's backups, in-progress marker and saved patches keep their names
(`branch-backup/<b>/...`, `<common>/branch-rewrite-in-progress/<b>` and
`<common>/branch-rewrite-saved-<timestamp>.patch`), so the leftover backups and markers of
earlier runs are still recognised: an interrupted earlier run still stops a new one, and the
recovery it prints restores a marker any earlier run left, review mode's included.

The suite with review mode and `/ace:branch` is preserved at commit
[c79e4bc](https://github.com/ardallie/ace-in-my-space/tree/c79e4bc923f14f17f16e13ce1c35ab4da7c1959b)
of this repository.

### Changed

- Code-review file selection: `/ace:scope-code-review` has its own classifier,
  `skills/scope-code-review/references/classifier.md`, read whole and written once for its
  subject -- the pinned tip, the subject's base, and attributes from the subject's tree with the
  base-side call -- where it read the classifier in branch's review reference in place, with
  five deltas and a never-read list. The gather states its grep alternation as required, since
  skill-text seed detection reads it. Selection is unchanged.
- Cross-skill locators: no skill or shared file locates a part of another skill's file by a
  heading, the word section, an in-place read, or a step, phase, gate or lead-in label; another
  skill's file is cited whole, `scripts/build-codex.mjs`'s generator strings included. The scope
  rules several skills shared move into the workstream conventions, each a defined test or form
  that binds only where a skill cites it: the delivery tie test, the owner-exit entry forms, and
  the diverged-branch route with its state-record line. `/ace:scope-report-triage` states its
  report-mode base, its live check and its settled matters itself, and the four "an edit here
  changes that triage too" notes are gone. Each rule keeps its effect. A file holding a restated
  cross-skill copy, or the `-triage` branch name, carries a short note near its top naming the
  other file and the rule, so the two copies are edited together.
- Cover rule: `workstream-conventions.md`'s Cover rule states what a rewrite of the delivery
  branch after a covering code review does to the cover, and judges it by tree. Where the
  reviewed commit is not on the delivery tip, or the last commit the records name after the
  review is not on it while the tip has that commit's tree, the delivery keeps the cover's state
  at that commit while the tip keeps its tree: covered, or pending the same targeted re-check.
  Any other tree ends the cover until a repeat review, and so does a compared commit the clone
  cannot read; elsewhere the commit-by-commit clause reads as before. The rule names no tool,
  mode or ref namespace. `/ace:scope-code-review` makes the repeat review full where a commit
  the Cover rule compares against can no longer be read. After an owner exit, a fix answer
  counts as closed only while a report-mode triage record carries it and the delivery tip has
  either, in its history, the triage commit that holds the fix or, where the tip is compared
  against the last commit the records name, that commit's tree; a fix whose push was withheld
  counts as closed only once it is pushed. The repeat-review sets of `/ace:scope-code-review`
  and the nothing-to-triage test of `/ace:scope-report-triage` read that closure the same way.
- `/ace:git-branch`: in a workstream, rebase runs before the code review and pr after the last
  report-mode triage, just before the pull request; the skill states what its push does to the
  cover, and asks that every backup made since the code review be kept until a run of the
  workstream prints the delivery complete. rebase's plan lists convergent edits, and it asks on
  a release-metadata conflict; inside a conflicted file it resolves only the conflicted hunks,
  and every other line it would change is a `Follow-ups:` entry in its report. pr prints its
  plan before the backup, groups a generator whose sources span concerns on its own, gives a
  path several concerns touch to the latest of them, naming the change it carries, carries a
  closed list of credit trailers, cites no old SHA or review ID in a message, keeps a version
  claim only where the commit holds a version file, and reports an `Old -> new` map. The push
  outcome check reads every porcelain flag, and the collision stop states its reference
  command, under which a leading directory HEAD tracks is not flagged.
- Codex edition: `codex/` is regenerated; `codex/skills/git-branch/` replaces
  `codex/skills/branch/`, and `codex/skills/scope-code-review/references/classifier.md` is new.
  The Claude and Codex manifests and both version fields of `.claude-plugin/marketplace.json`
  read 0.12.0.

## [0.11.0]

### Removed -- BREAKING: the planning skills and review outside a workstream

The workstream is now the suite's only planning and review path: `/ace:scope-envelope`,
`/ace:scope-implement` and `/ace:scope-review` scope, deliver and close the work, and
`/ace:scope-code-review` and `/ace:scope-report-triage` review and remediate it, all in a
workstream. The skills those paths supersede are removed outright:

- Planning: `agent-scope`, `agent-arch-review`, `agent-pre-planner`, `plan-start`,
  `plan-validate`, `plan-update`, `plan-read`, `plan-handoff`, `plan-implement` and
  `plan-route`. No skill records plans or session progress in GitHub issues.
- Code review and triage outside a workstream: `agent-code-review` and `report-triage`. A pull
  request reviewed outside a workstream has no skill.
- Shared files: `skills/plan-shared/` (`identifiers.md`, `pre-planner-detection.md` and
  `resolution-markers.md`), and `skills/agent-shared/analysis-conventions.md`,
  `input-conventions.md` and `team-mechanics.md`, whose only readers were the removed skills.
- Agent payloads: `agents/plan-drafter.md`, `agents/plan-revisor.md` and
  `agents/plan-validate.md`, with their `codex/agents/` twins. The plugin ships no `agents/`
  directory.

The suite is now fifteen skills and no agent payloads. No compatibility aliases are provided:
a removed skill's invocation resolves to nothing, and no stub or redirect replaces it. Reports
the removed skills wrote under `.ace/plans/`, `.ace/scope/`, `.ace/arch-review/` and
`.ace/reports/`, and the issues they published, stay where they are: the surviving skills read
them as plain files, and none migrates them.

The 0.4.2 suite, these skills included, is preserved at tag
[`v0.4.2-classic`](https://github.com/ardallie/ace-in-my-space/releases/tag/v0.4.2-classic) of
this repository, and as the plugin `ace-classic` in the archived repository
[`ardallie/ace-classic`](https://github.com/ardallie/ace-classic). It is a 0.4.2 snapshot,
without the changes of 0.5.0 to 0.10.0.

### Changed

- Codex derivation: `scripts/build-codex.mjs` builds the edition from `skills/` alone and
  writes no `codex/agents/`, and `scripts/check-codex.mjs` checks a tree without payloads,
  expects fifteen skills, reports any top-level `codex/` entry other than `skills/` as a stray,
  and rejects every `ace:{name}` agent address. Its OK line reads
  `OK: 15 skills, {n} derived files`.
- Accepted formats: the surviving skills no longer accept the formats of the removed skills.
  `/ace:report-publish` drops its `pre-planner`, `arch-review`, `code-review` and `plan` type
  arms and the skeleton-title guards of those formats; `/ace:agent-consultant` accepts a scope
  envelope or a scope review as a pack report, and no other kind; `/ace:scope-code-review` and
  `/ace:scope-report-triage` drop their clauses for old-layout `agent-code-review` files.
- Routes: `/ace:scope-code-review` states that a branch outside a workstream is not its
  subject and names no other review for it, and `/ace:branch`'s review mode names
  `/ace:scope-code-review --ws <ws>` on the rewritten branch as its next step.
  `/ace:pr-create` no longer adds a `Closes #<n>` line for a plan issue named in the
  conversation. `/ace:pr-create`, `/ace:pr-read`, `/ace:pr-response`, `/ace:run-retro`,
  `/ace:detect-harness` and its `models.md`, and `/ace:scope-implement` state their rules
  without the planning chain, plan issues or agent payloads.
- Shared files keep their paths and are pruned to their current readers: `interview.md` drops
  its report-update and save sections; `report-conventions.md` keeps its standard header
  fields less `Prior:`, which no current skill takes; `verification-checks.md` drops its
  `--prior` pre-build clauses, which no current skill takes; and the registries and consumer
  statements of `verification-checks.md`, `interview.md` and `sibling-exchange-protocol.md`
  name exactly the skills that cite them.
- `workstream-conventions.md`'s old-layout section, `/ace:scope-code-review`'s rejected
  invocation forms and `verification-checks.md`'s flag-naming paragraph state their rules
  without their history. The old-layout section and the layout bullet now recognise an
  old-layout workstream by its contents rather than by when it began: a workstream holding
  old-layout records (an old-layout report `report-scope-{kind}.md` or
  `report-scope-{kind}-{digits}.md`, an old-layout `handoff.md`, or a `workings/` folder
  `implementation*/`, `remediation*/`, `scope-envelope/`, `scope-code-review/` or
  `scope-review/`) is read in place. Its old-layout records are those reports, handoffs and
  folders, and its other root files and `workings/` folders outside the numbered layout, so
  its workstream index carries the pointer line to the section and the run that takes its
  first numbered step gives the section's open message. In a workstream holding none of
  those, no other root file or `workings/` folder, such as a `RESUME-PROMPT.md` or a
  `workings/brief/` or `workings/trial/` folder, is an old-layout record. The section also
  states that no run writes a new old-layout file in a workstream holding a numbered step,
  where it named only runs of plugin versions before the numbered layout.
- README lists the fifteen skills and states their Host requirements and Artefacts directories;
  the manifests' descriptions and the Codex default prompts describe shipped skills. The
  Claude and Codex manifests and both version fields of `.claude-plugin/marketplace.json` read
  0.11.0. The decision template's header and `Seed:` are unchanged.

## [0.10.0]

### Added -- a bounded code-review cycle and a review depth level

- Rounds and a budget: the hand-off loop's `[report-mode triage, code review]*` cycle is
  bounded by a round budget, then by the owner exit. Every code review whose subject was a
  branch carrying the delivery is a round -- a targeted re-check included, at any level and with
  any review set; a review of a named commit or folder is none, and so is a PR-mode triage,
  though the code review its pushed content needs is one. Round k is the k-th such report in
  step order after the baseline envelope's implementation handoff, derived from the step set at
  each reading and never stored; a remediation does not reset it. The budget is two repeat code
  reviews after the first, three rounds in all, by default. The owner sets another by stating it
  in `/ace:scope-code-review`'s trailing text: the review appends it as an owner-answer entry,
  keeps that trailing text verbatim in its state record, and the budget governs from that run
  on. Each review records its round and the budget on its run record's `Round:` line.
- Owner exit: a code review at round budget + 1 or later (round 3, by default) that still holds,
  at its save, an unheld `[high]` Correction or Risk or an open `[blocking]` question asks the
  owner in its interview: one `[blocking]` question per such finding -- fix it by the next
  triage, defer it with a revisit trigger, or ratify it as accepted risk -- and each open
  `[blocking]` question with its own options. Each owner exit question states that the budget is
  spent and which rounds ran, each with its level and review set; the finding, its `Fix:` and
  its `Check:`, saying whether that check is executed or needs judgement; that no adversarial
  check reaches a fix closed on the triage's record, the triage's own declaration and hunk
  attribution being its only judges; and that a fix applied with a deviation still gets the
  targeted re-check, a counted round. A declined, cancelled or failed question changes nothing:
  its findings still block, and the next triage and every later round ask it again. Only an
  actual owner answer lets a delivery with a blocking item reach the terminal. Each answer
  appends its own owner-answer entry; the Verdict line names them in an `(owner exit {D ids})`
  clause, and the terminal's printed line, where the cover rests on an owner exit, reads
  `the delivery is complete -- on the owner exit {D ids}`.
- One Cover rule, in the conventions' `## Hand-off loop`, decides when a code review covers the
  delivery, and every judge of cover and of the terminal reads it: the review's verdict is read
  with the accepted entries appended after it, and each commit after its reviewed commit must
  change no file or be a commit of a report-mode triage of it whose record carries each item
  the commit touches. A record carries an item only where it claims carry-over and shows the
  finding's `Fix:` applied without deviation -- defined once, beside the Cover rule, measured
  from the finding -- its `Check:` met, no `applied with design note`, and no defect found after
  the push recorded against it. Carry-over keeps the cover only of a review whose own Verdict
  line reads `ready`, and, of one whose own Verdict line reads `not ready`, only its owner exit's
  fix answers; a triage's fix of any other finding of a `not ready` review sends the delivery
  to a repeat review. Where the record carries all but named items, those items -- an
  uncarried item, a hunk no finding prescribes, or an owner exit fix answer the record marks
  already resolved where no report-mode triage record of that review carries it -- go to a
  targeted re-check, and the cover returns once it is `ready`. Any other content change -- the
  owner's own commits, a PR-mode triage's push, commits the owner made for a triage that
  withheld them, a commit of a triage whose record claims no carry-over or was written before
  that claim existed -- ends the cover until a repeat review.
- Closure review: a repeat review is a closure review by default. Its floor is every hunk since
  the prior's `Grounded at:`, read diff-first; every finding the prior left open, confirmed
  closed by re-testing its claim and each claim its `Fix:` makes about what it covers, over its
  whole Evidence chain, never by re-running the triage's `Check:` alone; every other prior id
  re-anchored by script through the hunks since, and re-examined only where a hunk meets its
  Evidence chain or an anchor cannot be mapped; the files those hunks and findings sit in; and
  both sceptic families. A full review stays the owner's opt-in, `full review` in the trailing
  text; it is full too where the prior's commit cannot be read. A targeted re-check is a run of
  the skill that takes a step and counts as a round; its set, derived from the triage records,
  is the items they do not carry, each unprescribed hunk, the hunks those items' commits
  changed, their Evidence chains and every line their `Fix:` claims to cover. A prior id closed
  on record cites the triage record and any owner-answer entry, and is not re-tested: in a
  closure review, an owner exit's fix answer its triage's record carries, a `ready` prior's
  carried fixes still being re-tested; in a targeted re-check, every item the triage records
  carry.
- Backlog from round 2: the first round is unchanged, every Correction and Risk remediated by
  default. From the delivery's second round on, only `[high]` Corrections and Risks are
  remediated by default; every `[low]` Correction and Risk, every Insight carrying `Fix:` and
  every Opportunity goes under `Backlog:`, held by one rolled-up direction `Defer:` per review,
  headed `Defer: {report file}, section Outside the remediation -- {short description}`, its
  Decision listing each id and its Consequences each id's revisit trigger, none of which can
  fire on this delivery's own commits or on its landing on the default branch. The owner takes
  an id up through the triage's trailing text; taking one up supersedes the entry, the new
  entry carrying the rest forward.
- `/ace:scope-code-review --depth high|medium` sets the review depth level: default `high`, at
  every run, a repeat review included; a missing or unknown value, `low` included, reports the
  valid values and stops; `--depth` after the subject or in the trailing text, and `--effort`
  anywhere, stop the run with the shape; trailing prose naming a level sets none. `high` moves
  no depth lever: it reads as deeply as the review did before, over the review set and with the
  obligations above. `medium` aims at a quicker, cheaper run on the same subject, with no saving
  promised, and moves only depth levers within a floor: a multi-agent team with every selected
  file owned, the sceptic on Tier-1's model and the revision reviewer; every Guarantee held;
  both sceptic families; an adversarial outcome for every `[high]`, contested or sceptic-flagged
  finding, by executed refutation for a `[high]`, its verifiers at their tier's baseline; and
  `high`'s settings on a triage's fix of a prior `[high]`. The levers it may move are
  promotions, per-agent effort (never the verifiers'), the calibration family's scope, `[low]`
  depth, a prior `[low]`'s closure, confirmation by anchor and inspection of a re-anchored V or
  prior `[low]` whose Evidence chain a hunk meets, the whole reads of the envelope, the closing
  review, the prior and the delivery records (`decisions.md` is still read whole), and the
  coverage family's timing. Each lever moved is disclosed: the report header's `Depth:` names
  the level and the levers moved, the Verdict line's level part what the run left out, and the
  run record's `Depth level:` each lever with why. The review set and its floors, the backlog
  rule, selection, `--checks` and the test run are the same at either level, and `--model` beats
  the level on the settings it names, disclosed. A `medium` verdict means to the loop what a
  `high` one means: its `ready` covers, and it counts as a round. No next step a Close prints
  names or offers a level. Where the route reports per-agent spend, the run record's Team lines
  carry it as reported, never estimated, the orchestrator's own excluded.
- Proof: when this entry was written, the stages' gates rested on reader traces --
  fresh-context readers given the text and a constructed situation -- on content checks, and on
  the build and its check; the changed skills had had no live run, and nothing in the suite
  checks Verdict-line or flag grammar mechanically. Their first live run is planned as this
  delivery's own code review, run on the delivered skills.
- Codex edition: the changed skills take the existing conversions, the generated-only
  `orchestration-codex.md` files are unchanged, and the folded `**Invocation input:**` line
  carries `--depth`. The edition is validated as packaging only: it builds and passes its
  check. Its runtime behaviour is unverified.

#### Workstreams begun under 0.9.0

A workstream begun under 0.9.0 is read as its records stand. Its earlier code reviews of the
delivery count as rounds, so its budget may already be spent and its next review may ask the
owner exit; an owner-set budget in `/ace:scope-code-review`'s trailing text replaces the
default. A 0.9.0 triage record carries no cover: it was written before the carry-over claim
existed, so its commits send the delivery to a repeat review. A Verdict line with no level
part reads as `high`, one ending `repeat review since {hash}` as a full-review-set repeat
review, and one with no review-set kind as `first`.

### Changed

- `workstream-conventions.md`'s `## Hand-off loop` gains the Round, Budget, Owner exit and
  "applied without deviation" bullets above, rewrites its Cover bullet, and its edges read the
  Cover rule in place of a `ready` verdict alone. A `ready` review's optional triage line now
  says its prescribed fixes keep the cover where its record carries them, an uncarried item or
  unprescribed hunk getting a targeted re-check, where 0.9.0's said a content change it commits
  needs the repeat review. A `not ready` review whose every listed id an owner exit fix answer
  sent to the triage, with no other finding in its remediation, prints the triage and no repeat
  review, and a `not ready` review comes to cover through owner answers alone where its triage
  commits nothing but its owner exit's fix answers -- where 0.9.0 routed every `not ready`
  verdict to the triage, then the repeat review. The report-mode triage edge prints, by the
  Cover rule, the `ready` lines, the targeted re-check, the repeat review, or the owner's
  settling of what still holds the review `not ready`. The disclosed limit narrows: a delivery
  that reaches the default branch by ancestry while no code review covers it can reach the
  terminal only if accepted entries appended after its current code review bring that review to
  cover; no later code review can. `## Reports over time` admits a prior id closed on a triage's
  record as a disposition.
- `/ace:scope-code-review`: K2 derives the round and the budget, K12 asks the owner exit in
  place of the fix-or-decline question from round budget + 1, K13's Close and the merged tip
  read the Cover rule, and `## Settled matters` admits the owner-set budget entry and the
  rolled-up `Defer:`. `## Repeat reviews and prior` names the closure review and the targeted
  re-check, retiring the repeat set of the files changed since the prior plus every file its
  findings cite, and a new `## Depth level` states the level. Guarantee 8 binds the verdict to
  the level too. Its template's Verdict line gains the owner exit clause, the level part and
  the review set's kind (`first`, `closure`, `re-check` or `full`); the header gains `Depth:`,
  the `## Scope` preamble states the first round's and the round-2-on obligations, `## Changes
  from prior` replaces `Carried unchanged:` with `Re-anchored:` and gains `Closed on record:`,
  and the run record gains `Round:`, `Depth level:` and a Team line's optional spend part.
- `/ace:scope-report-triage`: each applied outcome of a report-mode record states
  `fix: as prescribed` or `fix: deviated`, measured from the finding's `Fix:` and `Check:` as
  written, and `check met (executed: {path})`, `check met (judged: {path})` or
  `check unverified, owner {owner}`. In report mode `## Deviations` holds every hunk no applied
  finding's `Fix:` prescribes, a release-note amendment no `Fix:` names among them, and in
  either mode its last line states the record's claim: carry-over claimed, with its hunk
  attribution covering the run's net diff, or none claimed, naming the first case that applies.
  A report-mode record whose commits were made always claims carry-over where the code
  review's cover can rest on the record, attributing what it can; a record claims none only in
  PR mode, where its commits were withheld, or where the review's cover cannot rest on it, and
  one whose run made no commit has nothing to claim. It asks the code review's open owner exit
  questions before its first commit, and applies an owner exit's fix answers, never deferring
  one on its own say: a prescribed fix that fails its `Check:`, or that the run would reject,
  becomes an owner question, and a fix applied with a deviation goes to the targeted re-check.
  A defect it finds after its push is recorded against the ids or hunks it touches. It reads a
  rolled-up `Defer:`, and taking up one of its ids carries the rest forward. Its Close reads
  the Cover rule against its own record.
- The Claude and Codex manifests and both version fields of `.claude-plugin/marketplace.json`
  read 0.10.0. README's description of `/ace:scope-code-review` states the bounded cycle and
  the owner exit. The decision template's header and `Seed:` are unchanged.

## [0.9.0]

### Added -- triage and numbered steps in a workstream

- `/ace:scope-report-triage --ws {ws}`: remediates a workstream's current code review (report
  mode), or the review of a pull request tied to its delivery (PR mode, `pr <number|URL>`),
  inline, with no subagents. It requires `--ws`, resolves the workstream with the find-only
  variant and takes one input per run. It verifies each finding against HEAD, reads the scope,
  the decision log and the code review's held findings and Confirmed guards as settled, and
  takes to the owner any change to the scope, a goal, a gate clause or an accepted decision, and
  any setting aside of an unheld `[high]` Correction or Risk. Each actionable finding gets one
  outcome from a closed list, with its pointer. Before each commit (after it, in a disposable
  worktree, where the owner lets it proceed over a dirty checkout; uncommitted workstream
  records under `.ace/ws/` do not make it dirty) it runs `verification-checks.md`'s `cheap` tier
  and each applied finding's `Check:`; it commits its own files, named one by one and read
  literally, with `git commit --only`, so a change the owner staged stays out, pushes once, never
  forced and always naming its destination branch (a defect found after the push goes to the
  record's `Open:`, not fixed forward), and never amends, merges or commits
  workstream records. Report mode works on the delivery branch, by scope-implement's base rules,
  and never checks out, fast-forwards or pushes the default branch: a new branch it starts from
  the default branch's remote tip has no upstream. PR mode works on the pull request's head
  branch (same repository, open), tied to the delivery by content as the code review ties its
  subject. A local branch diverged from its remote gets a question -- stop, or work on a new
  `-triage` branch pushed to the remote branch -- and later runs read the delivery branch as that
  remote branch, pushed or not, asking before they commit over a diverged local. Either mode stops
  on a branch name it would put in a command that holds a character outside `A-Z a-z 0-9 . _ / -`
  or begins with `-`, and on a repository path it would put in one that holds `$`, a backtick, a
  double quote, a backslash or a control character, since quoting does not stop command
  substitution; PR mode, whose `/ace:pr-response` pastes the touched files unquoted, also stops,
  before its first edit, on a path it would change that holds `;`, `&`, `|`, `<`, `>`, `(`, `)`,
  `'`, `{`, `}` or a space. PR mode then answers the review by
  running `/ace:pr-response` and reading the posts back, which needs `gh`. Its artefact, the
  triage record, is a delivery record, rewritten after each commit,
  after the push, at its outcome table, before and after its posts and at its close, and it says
  what `Posted:` records if posts fail part-way or the read-back fails. It is user-invocable only
  (`disable-model-invocation: true`), as `/ace:scope-implement` is; on Codex, where it stays
  implicitly invocable, it confirms once, naming each effect, before its first commit, push or
  GitHub post when not explicitly requested.
  An old-layout `/ace:agent-code-review` file in the workstream's root is sent to
  `/ace:scope-code-review --ws {ws} leads from {file}`.
- Numbered steps: each run of a scope skill in a workstream takes a step -- a folder
  `workings/{nn}-{skill}/` holding its `state.md` and records, beside one root artefact
  `{nn}-{skill}.md`, numbered from `01` in the order runs open their steps -- in place of
  `report-{skill}.md` (`-2`, `-3`) and fixed folders such as `workings/implementation/`. A run
  claims its number by creating the folder; only a run, at its step's open, writes a name of
  that form. A run that stops at a read-only exit, before its open, takes no step and writes
  nothing. A run that finds an earlier step of its own skill still open asks the owner whether
  to proceed, wait or stop. Current, prior and delivered work are found from the numbers and the
  artefacts' headers, each of which now carries `Date:`, its input line, `Mode:` where the skill
  has modes, its status field and `Next:`, in one field order. Only scope-implement resumes a
  step.
- `index.md`, the workstream index: a derived view, regenerated whole from the step folders and
  the artefacts' headers by each run that takes a step (ws-create writes the first), never a
  record and never edited in part; where it disagrees with them, they win. A non-empty root
  `index.md` whose first non-blank line is not `# Workstream index` is the owner's, never
  overwritten, and while it stands no run writes an index in that workstream; an empty one, or
  one holding only blank lines, is rebuilt.
- `prompts/`: a new workstream's folder for owner- or agent-written prompts and briefs. No skill
  writes, moves or deletes anything in it, it is never indexed, and a brief there is named as a
  step's input (`prompts/brief.md`), never listed in `inputs.md`.
- One hand-off loop, stated once in the conventions, from envelope through implementation,
  closing review, code review, triage and the owner's pull request to merge: every next step a
  Close or read-only exit prints is one of its edges, in one form, and none is run. A covering
  `ready` code review no longer declares the work complete: the delivery is complete once its
  content also reaches the default branch, and one merged by fast-forward or merge commit before
  such a review cannot reach that terminal.
- One vocabulary and citation form: run, step, artefact, report (envelope, scope review and code
  review only), handoff, triage record and delivery record are each defined once. An id in
  another file is cited `{file}#{id}`, `{file}` being the path from the workstream root for a
  file inside it (`01-scope-envelope.md`, `prompts/brief.md`), else repo-relative. Handoffs and
  triage records mint no report ids of their own, and are cited by path.
- GitHub writes: a workstream still makes none but one -- in PR mode the triage's
  `/ace:pr-response` run posts a summary comment and threaded replies on the pull request it
  triaged, and the triage record keeps what was posted.
- Proof: the owner ran the numbered layout and a report-mode triage on the Claude edition in a
  scratch repository (envelope, implementation, code review, triage); the closing review rests
  on reader traces. PR mode ships without a live run before this release; its first live run is
  planned on this release's own pull request, once that has a review.
- Codex edition: the triage runs inline and carries no orchestration sentence, so it takes the
  generic conversion, with no generated-only file, outside the build's orchestration rewrite and
  wording guard. The edition is validated as packaging only: it builds and passes its check.
  Its runtime behaviour is unverified, and nothing claims it matches the Claude edition's.

#### Old-layout workstreams

A workstream begun before this release (`report-scope-{kind}.md`, `workings/implementation/`
and the like) is read in place: nothing in it is renamed, rewritten or back-filled (the decision
log aside: its entries are still appended, and its header may be replaced, below), and every
citation of its names stays valid. Its first numbered step is `01`, and its index begins there.
An unfinished old-layout run is never resumed: the next run reads its records as evidence and
opens a numbered step, saying so at its open. Once a workstream holds a numbered step, run no
earlier plugin version there: those versions write the old names, and no skill detects a breach.

### Changed

- `workstream-conventions.md` states the rules above, and `orchestration.md` names as its
  consumers the four scope skills that run agents; the caller check requires neither
  `index.md` nor `prompts/`.
- `/ace:ws-create`: a new workstream also gets an empty `prompts/` and a first `index.md`; a
  found one gains neither. An input inside a workstream matches it by location and is never
  listed in `inputs.md`; the inputs template says so.
- The decision template: its example cites numbered artefacts, its rules no longer say
  "interview step", its opening addresses every run in the workstream and any other work done
  there, and its `Seed:` is 0.9.0, `check-codex`'s pin updated to match. Where a workstream's
  header differs from the template's and its `Seed:` is absent or lower, the next 0.9.0
  `/ace:scope-implement` run there replaces it when its first decision entry is due, keeping a
  copy of the replaced text in its step folder: the one rewrite of an existing workstream file.
  The triage never replaces a header.
- `/ace:scope-implement`'s handoff moves from its folder's `handoff.md`
  (`workings/implementation/`, `workings/remediation/` and their `-2`, `-3`) to the workstream
  root as its step artefact, `{nn}-scope-implement.md`, gaining `Date:`, `Mode:` and
  `Workings:`; `state.md` and `gates.md` stay in its step folder, and the state record, no
  longer the handoff, says whether the decision-log header was kept or replaced. Its base,
  remediation and drift read the delivery-record set, triage records included, and its
  clean-tree rule leaves uncommitted workstream records under `.ace/ws/` aside. Its `Commits:`,
  which the triage record shares, lists every commit the run made, electives included, by hash,
  oldest first, never as a range, or reads `none -- commits withheld` when they are withheld,
  and `none -- pending` before the first commit; `Checks:` reads `pending` before the first
  checkpoint.
- `/ace:scope-code-review`: a `not ready` verdict routes to
  `/ace:scope-report-triage --ws {ws}`, then the repeat review, where it named
  `/ace:report-triage`, whose edits stayed uncommitted; a `ready` one covering the delivery
  prints, where the report leaves something to triage, an optional triage, then the owner's
  pull request and a PR-mode triage once that has a review (that the delivery is complete,
  instead, where it has already reached the default branch). Its plan record moves to its step
  folder, and its report gains `Next:` and names leads in its Scope, not on `Source:`. Its
  template no longer calls a `[low]` Correction or Risk elective: it is remediated by default,
  like every Correction and Risk, and need not change before merge.
- `/ace:scope-envelope` and `/ace:scope-review` save their reports as step artefacts and print
  their next steps from the loop; the report templates gain `Next:`. `/ace:scope-review` names
  the delivered branch as the conventions' delivery branch.
- README lists the triage, the new layout and three skills Claude cannot invoke implicitly;
  `check-codex` expects 27 skills; the build's code-review reference names the step folder.
- `/ace:pr-response` gains one line: it stops before its push-state gate fetches the head when
  the head-branch name holds a character outside `A-Z a-z 0-9 . _ / -` or begins with `-`.
  `/ace:report-triage`, the other `/ace:pr-*` skills and `verification-checks.md` are unchanged.

## [0.8.0]

### Added -- code review in a workstream

- `/ace:scope-code-review --ws {ws}`: reviews a workstream's delivery at code level before its
  pull request -- correctness, robustness, security, tests, maintainability, the seams between
  stages and skill text -- reading the envelope, the closing review, `decisions.md` and the
  delivery records as settled instead of re-arguing them. It requires `--ws` and resolves the
  workstream with the find-only variant. The subject -- the current branch by default, or a
  named `branch`, `commit` or `folder` -- is pinned by SHA and read as git objects, never the
  working tree; the default subject is tied to the delivery records by content (the delivered
  tree or the combined diff's patch-id), the branch name only corroborating, and a mismatch
  gets one routing question. It changes nothing in the user's checkout, branch, index or refs,
  except a fetch the owner allows.
- Selection applies `/ace:branch`'s role classifier, read in place; every subject file gets a
  plan-record row, selected or set aside with its reason, and instruction files in the selected
  set are detected and reviewed through a skill-text lens. Load is measured diff-first against
  a per-slice limit (12,000 lines, provisional); beyond it the run adds slices or asks, and
  nothing is truncated. The team is sized by ownership, not by a count: every selected file has
  one owner, every stage seam is a named duty, and every risk signal gets depth. A Tier-1
  sceptic challenges in two families: coverage, before any reviewer starts, and calibration,
  over the findings index. The `--checks` battery (default `cheap`) and a test run over the
  tests the selected set touches run once, before the reviewers, and their results go to every
  reviewer and verifier. Verification follows weight: every `[high]`, contested or
  sceptic-flagged finding gets an adversarial outcome, by executed refutation for `[high]`;
  every `[low]` and new Confirmed finding gets a scripted anchor check.
- The report, `report-scope-code-review.md` at the workstream root, grades Correction, Risk,
  Insight, Opportunity and Confirmed findings, the first four `[high]` or `[low]`, and derives
  its verdict mechanically: `ready` when no `[high]` Correction or Risk is left unheld by a logged
  entry and no blocking question is open, else `not ready`, bound to the checks tier that ran
  and the review set. A repeat review covers the files changed since its prior and those its
  findings cite, and accounts for every prior id. The skill is advisory: it changes no product
  code, publishes nothing, and appends to `decisions.md` only owner answers, `Defer:` entries
  for its own findings and its own direction-level choices about them. Close hands a
  `not ready` report to `/ace:report-triage` on the delivery branch, then to a repeat
  `/ace:scope-code-review --ws {ws}`.
- Cost: the Claude edition's trial measured about 4x current practice's cost
  (`/ace:branch review`, then `/ace:agent-code-review`, on the same tree) and about 4.5x its
  active time, on one delivery and on the text as trialled, before its last revisions, which
  add agent work.
- Codex edition: the skill takes the scope skills' direct-subagent replacement and a
  generated-only `orchestration-codex.md` of its own, covering result collection, follow-ups
  and fresh spawns, yielded commands, asynchronous questions and isolated writing probes;
  `check-codex` allow-lists it, and the build's wording guard covers the skill. The edition is
  validated as packaging only: it builds and passes its check. Its runtime behaviour is
  unverified, and nothing claims it matches the Claude edition's capability or cost.

### Changed

- `/ace:scope-implement`'s Close names `/ace:scope-code-review --ws {ws}` (adding
  `branch {branch}` when the checkout is not on the delivery's branch) where it named
  `/ace:agent-code-review origin/{branch}`; its condition is unchanged.
- `workstream-conventions.md`'s find-only variant names `scope-code-review`, and
  `verification-checks.md` lists it as a consumer: it takes the flag (default `cheap`), uses
  Tiers and Degradation, runs the battery once before the reviewers on the pinned state, and
  opts out of the `--prior` clauses.
- `/ace:agent-code-review` and `/ace:branch` are unchanged; the former remains the pre-PR
  review outside a workstream.
- `check-codex` expects 26 skills.

## [0.7.1]

### Changed -- a tier's effort is a baseline

- `/ace:detect-harness`'s consumer contract carries the suite's effort policy, its single
  source. Every tiered spawn passes an effort. The orchestrator selects it for each
  assignment, starting from the tier's baseline, and may pass any level the model supports.
  Raising or lowering the baseline is an expected outcome. Agents whose outputs are compared
  directly get equal efforts. A change of effort takes a fresh spawn, never a continuation.
  An explicit effort instruction binds. Where the workflow has a settings surface, the
  effort requested is recorded, and a departure from the baseline carries its reason; an
  override or cap is noted only where it is known, since the orchestrator cannot see it.
  The plan pipeline has no settings surface and records nothing. A `Tier-N` value is
  described as the tier's model and baseline effort; the block's format is unchanged. A
  cached block carries only baselines, so a spawn site reads the policy before spawning
  when the policy is not already in context. The invalid-arguments example now names an
  unsupported non-baseline effort only for a harness that rejects one.
- `--model`: a requested effort binds; an explicit model without one keeps the default-effort
  rule. A spawn that needs full-history inheritance omits both overrides, and it does not
  count as applying a tier. In the shared Codex clause, tiered spawns pass
  `fork_turns: "none"`; the positive-integer-string option is gone.
- `models.md`:
  - Tier-1 is defined by its work and its place in the order. It makes no capability claim
    and places no restriction on its effort, and each tier's effort is described as its
    baseline.
  - The Claude mapping moves Tier-1 from `fable` `medium` to `opus` `xhigh`.
  - The Claude section is re-verified on Claude Code 2.1.312. 0.7.0 stamped it 2.1.120,
    which predates the Agent tool's per-call `effort` (2.1.292), so that route cannot have
    been verified there. It records:
    - each mapped alias's effort levels, and the fallback for an unsupported level;
    - `CLAUDE_CODE_SUBAGENT_MODEL_FORCE`;
    - that `SendMessage` takes no model or effort;
    - the Workflow tool's per-agent effort;
    - that agent-team teammates take no documented per-spawn effort, so tiered spawns pass
      no `name`. The shared spawn sentence says so too: member names are report labels.

    Claims taken from the documentation rather than observed are stamped as documented,
    and one is stamped as inferred.
- `ws-shared/orchestration.md`:
  - Relative cost guidance replaces the fixed Tier-1-to-Tier-2 cost ratio.
  - The Tier-1 ceiling counts roles by their settings, not their tier label. A role counts
    when any of its agents runs Tier-1's model at Tier-1's baseline effort or higher;
    without tier resolution, the roles assigned Tier-1 count. `--model` still beats the
    ceiling.
  - The ceiling caps the effort policy's raises. A raise that would make a fourth role
    count toward the Tier-1 ceiling either stays at the baseline or is recorded as an
    override.
  - Efforts compare in the order `models.md` lists them, and an inherited or default
    effort counts at the tier's baseline.
  - A follow-up continues an agent only while its effort suits the work.
  - The allocation record carries each departure's reason, and any override or cap where
    it is known. A role whose assignments differ lists each level, comma-separated.
- Every tiered spawn site names both settings: the shared team spawn and the consultant's
  spawn, the agent-* skills' spawn instructions, plan-start Phases 5, 7 and 9,
  plan-validate Phase 2 and plan-update step 6. The validator and the revisor are tiered
  spawns too, and the validator's settings still do not follow `--model`.
- Report surfaces record effort:
  - the agent-* analyst, reviewer, panel and researcher lists, with a slot for the reason
    behind a departure and for an `inherited` or `default` effort;
  - their `Models:` lines;
  - the scope templates' `## Run record` team lines, which gain a departure-reason slot.
- The agent-* tier rationales no longer assume a cost ratio or a heavier tier:
  - the sceptic's Tier-2 default rests on the depth its work needs;
  - `/ace:agent-scope`'s mixture rule speaks of the tier order.
- `scripts/build-codex.mjs`: conversion anchors follow the reworded shared passages. A
  string anchor must now match exactly once. That change converts plan-start's second
  `patch hunks` mention in the Codex edition. The `### Claude` strip refuses a span that
  holds another heading.
- Codex team and consultant spawns derive each `task_name` from the member's report label
  with hyphens replaced by underscores; the runtime rejects hyphenated task names.
- `scripts/check-codex.mjs` forbids `CLAUDE_CODE_`, `maxEffortLevel` and `SendMessage` in
  the Codex edition.
- Codex Tier-3 moves from `gpt-6-luna` at `max` to `gpt-6.1-terra` at `high`.
  The Codex section is re-verified on the session's codex-cli 0.165.0 runtime:
  all three mapped models support `low`, `medium`, `high`, `xhigh`, `max` and `ultra`;
  tier overrides require `fork_turns: "none"` and explicit user, project or skill
  instructions; omitted or `"all"` forks inherit both settings. Continuation tools
  take no model or effort, so changing either requires a fresh spawn, even within a
  tier. The section also records default-setting precedence and the distinction
  between message payloads and selectable custom-agent definitions.
- Codex build replacements apply the shared effort policy across scope, team,
  consultant and plan spawns, preserve explicit-model default effort and unknown-tier
  fallbacks, and remove the unsupported positive-integer fork option. The generated
  mapping and output prose describe effort as a baseline.

## [0.7.0]

### Added -- implementation and remediation in a workstream

- `/ace:scope-implement --ws {ws}`: delivers the workstream's current scope report -- its
  envelope (implementation) or its closing review's remediation stages (remediation), the mode
  read from the workstream's state -- through design, implementation, integration and
  verification as a multi-agent run. It verifies every gate clause as behaviour on the delivered
  tree, its executed output kept whole in its step folder, appends its decisions to
  `decisions.md` at its header's timing, appending pending entries before any stop (when its
  first entry is due, replacing a header whose `Seed:` is absent or lower than the current
  seed's, a copy of the old header kept, and keeping and reporting any other differing
  header), commits and pushes checkpoints on a feature branch, runs and records a
  completeness check before each checkpoint and the handoff, keeps `state.md` and `gates.md`
  in its step folder, and writes a pointer-only `handoff.md` that names its brief and records
  the harness and orchestrator model of each session. Its agents stop and return any change
  that would alter the scope, a gate clause, a goal or an accepted decision. It resumes its own
  runs, reads other runs' records as evidence, and names the next step. It is user-invocable
  only (`disable-model-invocation: true`), as `/ace:branch` is; on Codex, where it stays
  implicitly invocable, it confirms before its first commit when not explicitly requested.

### Changed

- `skills/ws-shared/`: a find-only resolution variant (no ws-create); pushing a branch is not a
  GitHub write; the ground rules let an agent write what its assignment names; a shared
  `## Probes and external state` section in `orchestration.md`; substantive owner questions
  asked outside an interview keep run-interview's keep-current option; the decisions template
  gains a `Seed:` line.
- `verification-checks.md` lists `scope-implement` as a consumer (Tiers and Degradation, no
  flag), and its record grammar gains a `(full: no gate resolved)` suffix for a `full` run
  that falls back to `cheap`'s battery.
- `/ace:detect-harness` and `models.md`: on Claude, a tier's effort is passed as the Agent
  tool's per-call `effort`, where it was previously described as applying only through a
  definition's `effort:` frontmatter; `CLAUDE_CODE_EFFORT_LEVEL` and `maxEffortLevel` govern
  the per-call value too, and reports state the effort they leave. The shared team spawn and
  the consultant's spawn list `effort` beside `model`.
- `/ace:scope-envelope` E9 and `/ace:scope-review` R10 name `/ace:scope-implement`; scope-review
  R2 finds delivered work through a step handoff; scope-review's removal and external-state
  bullets and scope-envelope's E3 point to the shared section.
- `/ace:plan-implement`'s description points to `/ace:scope-implement` for a workstream's
  scope report.
- `sibling-exchange-protocol.md`: the registry exclusion also covers a skill that finds a
  response envelope at the protocol's save path.
- `/ace:scope-review`'s report template: the Summary no longer sets a sentence count, as the
  envelope template's already does not.
- Codex edition: spawns no longer pass `agent_type` (absent from the spawn schema verified on
  codex-cli 0.162.1); the scope skills' follow-ups use `collaboration.followup_task` and
  `collaboration.send_message` instead of a fresh spawn each time; `scope-implement` gets its own
  orchestration text and a generated-only `orchestration-codex.md`; `check-codex` compares
  source and Codex paths with an allow-list of generated-only files, fails on any top-level
  `codex/` entry other than `skills` and `agents` and reports a missing one, and forbids
  `agent_type` and Claude-only `On Claude` passages; `models.md` records the verified spawn
  surface.
- `check-codex` pins the decisions template's `Seed:` beside a hash of its header text, and
  fails when the header changes without a `Seed:` bump.
- `check-codex` expects 25 skills.

## [0.6.0]

### Added -- the branch skill

- `/ace:branch review|pr|rebase` rewrites the current feature branch for one purpose -- two
  review commits (material a reviewer can skip, then the code under review), logical
  pull-request commits, or a replay onto the latest default branch or a `--base` branch --
  then force-pushes it under a pinned `--force-with-lease`, keeping a local backup ref, an
  in-progress marker, and printed restore commands. It is the first skill with
  `disable-model-invocation: true`; on Codex it stays implicitly invocable, and its Consent
  rule confirms before changing a branch it was not explicitly asked to rewrite. Needs git
  2.25.1 or later.

### Changed

- `verification-checks.md` lists rebase mode's project-checks gate as a consumer.
- `check-codex` expects 24 skills and matches retired `ace-` identifiers as whole words.

## [0.5.1]

### Changed -- run feedback on the scope skills

- The `decisions.md` seed header is the workstream's lifecycle channel: every step reads the
  log first and records its at-bar decisions as it takes them; `Defer:` admits any source-form
  record; direction-level entries are replaced by effect; consultation answers and settlements
  have a recorded form; a bare report id inside an entry has one defined reading.
- `/ace:scope-envelope`: E9 always prints the downstream pointer to the report and the log, with
  a route for deferrable routed sets; the sibling never-read rule travels with Guarantee 8; E6
  reconciles each stage's `Detail:` with its gate; the Summary drops its sentence count.
- `/ace:scope-review`: one owner may hold both core lenses, and the conformance owner merges
  rows and rules on contested ones; R4 rows take a reviewing owner, a baseline anchor and
  observed evidence, and walk delivery-written direction entries as claims; a file-writing gate
  battery runs as an isolated writing probe with removal confirmed where it wrote; R2 reads the
  consultant answers of an open exchange; R10 points remediation at the report and the whole log;
  baseline ids carry their file.
- `skills/ws-shared/`: one folder per step, reached by pointer; the revision reviewer gets the
  option-list rules and checks proposed entries against owner answers.

## [0.5.0]

### Added -- workstreams and the scope skills

- `/ace:scope-envelope` opens a workstream for a large or loosely specified ambition: a
  multi-agent deliberation, sceptic always included, producing a scope envelope (direction,
  goals, assumptions, suggested stages with observable gates) beside the workstream's
  decision log.
- `/ace:scope-review` closes a workstream by reviewing delivered work against its envelope and
  decision log, or against scope documents: did goals land, were decisions honoured, was
  anything silently deferred, what remediation follows. Opt-in `--sweep` reviews an existing
  area.
- `/ace:ws-create` finds or creates a workstream, reusing the one its inputs already belong to,
  and prints its path.
- A workstream is `.ace/ws/{yyyyMMdd}-{slug}/`: `inputs.md`, an append-only `decisions.md`,
  `report-{skill}.md` (`-2`, `-3` for later runs), and `workings/`. The shared conventions,
  orchestration rules and seeds live in `skills/ws-shared/`.
- The legacy `/ace:agent-scope`, `/ace:agent-arch-review` and `/ace:agent-pre-planner` are
  unchanged.

### Changed

- `/ace:report-publish` publishes a scope-review report with the `[SCOPE REVIEW] ` prefix and
  refuses its skeleton `Scope review` H1.
- `/ace:agent-consultant` accepts a scope-review report as a pack report with open questions.
- `skills/detect-harness/models.md` notes that the `Workflow` tool takes a per-agent model and
  effort.
- The Codex build converts the scope skills' orchestration-tool sentence into direct subagent
  spawns.

## [0.4.2]

### Changed -- harness tier mappings

- Codex Tier-1 now uses `gpt-6-astra` at `high` effort instead of `medium`.
- Codex Tier-2 now uses `gpt-6.1-sol`; effort stays `high`.

## [0.4.1]

### Changed -- harness tier mappings

- Claude Tier-3 now references `claude-sonnet-5-5`; the spawn alias stays `sonnet`.

## [0.4.0]

### Changed -- `--publish` defaults to `no` for the analysis producers

`/ace:agent-arch-review`, `/ace:agent-pre-planner`, and `/ace:agent-scope` no longer publish
their saved report as a GitHub issue by default. The final summary prints the saved report path
and the ready-to-run `/ace:report-publish {report path}` line instead; pass `--publish yes` to
restore the previous behaviour. Every report producer now defaults to `--publish no`, so the
`/ace:agent-code-review` and `/ace:agent-consultant` rationales no longer describe their default
as a divergence. `/ace:plan-start` still publishes by default.

### Changed -- harness tier mappings

- Claude Tier-2 now references `claude-opus-5-5`; the spawn alias stays `opus`.
- Codex Tier-2 and Tier-3 move to `gpt-6-sol` and `gpt-6-luna`; efforts are unchanged.
- Rewrite `skills/detect-harness/models.md` for clarity. The Claude section now states the
  accepted `model` override values, the subagent model resolution order (including
  `CLAUDE_CODE_SUBAGENT_MODEL`), that a per-call override does not change a pinned definition's
  effort, and how to report model and effort sources. The Codex section now states the
  `fork_turns` values that accept overrides and the valid reasoning efforts per model.
- `detect-harness` now describes the `fork_turns` override value as a positive integer string.

### Changed -- Codex derivation

`scripts/build-codex.mjs` follows the revised `models.md` wording and drops a conversion rule
that the new text no longer needs.

## [0.3.1]

### Changed

- Refresh the harness tier mappings for the current Claude and Codex model lineup, including
  `gpt-6-astra` at Codex Tier-1 and `gpt-5.6-luna` at Tier-3.
- Clarify detect-harness resolution, caching, validation, explicit-model, and spawn contracts.
- Record explicit effort settings for the Claude planning agent definitions.

## [0.3.0]

### Removed -- BREAKING: the rules layer

The plugin no longer ships `rules/environment.md`, `rules/output-style.md`, or
`rules/principles.md`, nor their generated `codex/rules/` twins. The files carried host-project
preferences (language, greenfield, infrastructure, and documentation conventions) that belong in
the host repository's own rules, not in a project-agnostic toolkit. Host repositories supply their
own rules; no suite behaviour depends on them.

The option-list rules every interview surface follows now live in `skills/run-interview/SKILL.md`
as the canonical statement, and every citing skill and agent payload points there. POSIX path-form
instructions remain inline at each site that uses them.

### Changed -- Codex derivation

`scripts/build-codex.mjs` no longer copies or converts a rules tree. The Codex-specific interview
guidance it previously injected into `codex/rules/principles.md` is injected into
`codex/skills/run-interview/SKILL.md` instead. `scripts/check-codex.mjs` no longer counts or
inventories rules files.

## [0.2.0]

### Changed -- BREAKING: every skill and agent identifier loses its `ace-` prefix

The `ace` plugin namespace already supplies uniqueness, so repeating it inside each component
name was redundant. Every skill and plugin-agent name drops the `ace-` prefix. The plugin name,
the `ace-in-my-space` repository and marketplace name, the "Ace in my space" suite name, the
generated `.ace/` artefact root, and the `agent-shared/`, `plan-shared/`, and `rules/` shared
directories are all unchanged.

No compatibility aliases are provided. This is a pre-1.0 cleanup, and duplicate aliases would
pollute discovery and preserve the very convention this release removes.

#### Migrating an invocation

Claude Code:

```
/ace-plan-start        ->  /ace:plan-start
/ace:ace-plan-start    ->  /ace:plan-start
```

Codex CLI:

```
$ace:ace-plan-start    ->  $ace:plan-start
```

Claude plugin-agent addresses follow the same rule -- drop the inner prefix, keep the namespace:

```
ace:ace-plan-drafter   ->  ace:plan-drafter
ace:ace-plan-revisor   ->  ace:plan-revisor
ace:ace-plan-validate  ->  ace:plan-validate
```

Apply the same rule to any skill: strip the leading `ace-` from the name and keep the
plugin-qualified form. The full renamed set is:

| Old name                | New name              |
| ----------------------- | --------------------- |
| `ace-agent-arch-review` | `agent-arch-review`   |
| `ace-agent-code-review` | `agent-code-review`   |
| `ace-agent-consultant`  | `agent-consultant`    |
| `ace-agent-pre-planner` | `agent-pre-planner`   |
| `ace-agent-scope`       | `agent-scope`         |
| `ace-detect-harness`    | `detect-harness`      |
| `ace-plan-handoff`      | `plan-handoff`        |
| `ace-plan-implement`    | `plan-implement`      |
| `ace-plan-read`         | `plan-read`           |
| `ace-plan-route`        | `plan-route`          |
| `ace-plan-start`        | `plan-start`          |
| `ace-plan-update`       | `plan-update`         |
| `ace-plan-validate`     | `plan-validate`       |
| `ace-pr-create`         | `pr-create`           |
| `ace-pr-read`           | `pr-read`             |
| `ace-pr-response`       | `pr-response`         |
| `ace-report-publish`    | `report-publish`      |
| `ace-report-triage`     | `report-triage`       |
| `ace-run-interview`     | `run-interview`       |
| `ace-run-retro`         | `run-retro`           |
| `ace-plan-drafter`      | `plan-drafter`        |
| `ace-plan-revisor`      | `plan-revisor`        |
| `ace-plan-validate`     | `plan-validate`       |

`plan-validate` names both a skill and an agent payload; they remain distinct components under
the same inner name, addressed as `/ace:plan-validate` and `ace:plan-validate` respectively.

The bare, unqualified forms (`/ace-plan-start` and the like) no longer resolve and are not
documented. Always use the plugin-qualified form.

### Changed -- artefact filenames

Generated report, plan, scope, review, staged-file, and retrospective filenames drop the `ace-`
producer token; the `.ace/` root already identifies the suite. For example,
`.ace/reports/{yyyyMMdd}-{HHmm}-ace-agent-code-review-{suffix}.md` becomes
`.ace/reports/{yyyyMMdd}-{HHmm}-agent-code-review-{suffix}.md`. Artefacts already written under
`.ace/` are historical records and are not renamed.

### Changed -- Codex derivation

`scripts/build-codex.mjs` no longer assumes a brand prefix on an inner skill name. It derives the
skill inventory from `skills/*/SKILL.md`, converts a Claude `/ace:{skill}` reference to a Codex
`$ace:{skill}` reference by sigil alone, and rewrites payload-relative skill paths from that
inventory instead of a `../ace-*` prefix rule.

### Fixed -- silent conversion anchors in the Codex build

Content anchors in `scripts/build-codex.mjs` now fail the build when they stop matching, instead
of silently leaving Claude text in the generated Codex edition. Eight anchors that had already
stopped matching were removed; seven were superseded by an earlier pass producing equivalent
output, and one -- the `disable-model-invocation` review criterion in
`skills/agent-code-review/references/skill-package-review.md` -- never matched because of a line
wrap, so the Codex edition of that reference still names only the Claude-only frontmatter key and
not the Codex `policy.allow_implicit_invocation: false` counterpart. That content gap is
unchanged by this release.

### Changed -- checker coverage

`scripts/check-codex.mjs` now also asserts that all four version fields agree
(`.claude-plugin/plugin.json`, `.codex-plugin/plugin.json`, and both `metadata.version` and
`plugins[0].version` in `.claude-plugin/marketplace.json`), that no retired identifier or
double-prefixed invocation form survives in either tree, that no Claude `/ace:` invocation or
`ace:{agent}` address leaks into the Codex output, and that every Claude `/ace:{skill}` chain
edge, `ace:{agent}` address, and `${CLAUDE_PLUGIN_ROOT}` path in the source of truth resolves.

## [0.1.0]

Initial release: twenty skills, three subagent payloads, three rules files, and a generated
Codex edition, shipped as the `ace` plugin from the `ace-in-my-space` marketplace.
