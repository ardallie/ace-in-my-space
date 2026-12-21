# Ace in my space

A suite of agent skills for scoping, delivering, and reviewing work in a workstream, with
pull-request work, cross-repository consultation, report publication, and harness
detection. It ships as a single plugin named `ace`, distributed from the
`ace-in-my-space` marketplace (this repository).

Fifteen skills. The skills invoke one another by name, so they are packaged and versioned
together rather than split per workflow.

## Installation

### Claude Code

```
/plugin marketplace add ardallie/ace-in-my-space
/plugin install ace@ace-in-my-space
```

The same two steps from a shell:

```
claude plugin marketplace add ardallie/ace-in-my-space
claude plugin install ace@ace-in-my-space
```

`claude plugin install` takes `--scope user` (default), `project`, or `local`. For local
development, point the marketplace at a checkout instead of the GitHub slug:

```
claude plugin marketplace add /path/to/ace-in-my-space
```

Every skill registers under `/ace:{name}` -- for example `/ace:scope-envelope`. The `ace`
plugin namespace supplies uniqueness, so the inner names carry no suite prefix of their
own. Always use the plugin-qualified form; the suite's own chains do.

### Codex CLI

The Codex edition ships from this repository as a native Codex plugin. Add the Git
marketplace, then install `ace`:

```
codex plugin marketplace add ardallie/ace-in-my-space
codex plugin add ace@ace-in-my-space
```

Invoke skills with `$` mentions such as `$ace:scope-envelope`. If you already have
Ace installed, see [Updating Ace in Codex CLI](#updating-ace-in-codex-cli).

For local development, point the marketplace at a checkout and install from the same
marketplace name:

```
codex plugin marketplace add /path/to/ace-in-my-space
codex plugin add ace@ace-in-my-space
```

### Choosing the main Codex session

You control the session that runs ACE. For a long task you can use GPT-6.3 Astra with
Persistent mode. It can use more tokens. It gives the run no extra permissions and ACE
still stops at the requested skill's hand-off.

1. In the [CLI](https://learn.chatgpt.com/docs/developer-commands?surface=cli#set-the-active-model-with-model),
   check `/status`. If needed, choose GPT-6.3 Astra with `/model` and confirm it with
   `/status`. The model name alone doesn't tell you whether Persistent is on.
2. Type `/persistent` in the command menu **without pressing Enter**. In a
   [supported CLI](https://github.com/openai/codex/blob/rust-v0.179.0/codex-rs/tui/src/chatwidget/model_command.rs#L162-L226)
   the description names the action. **Disable** means it's already on. Dismiss the menu.
   Only for **Enable** should you run the command once. Select Astra if prompted, then
   recheck the model and preview the action again. Look for **Disable**.
3. If the option is missing, denied or unclear, say that activation is unconfirmed.
   Don't toggle again to find out. Where Codex can start agents, normal delegation,
   steering, verification and hand-off still work without Persistent. Neither mode
   guarantees uninterrupted execution or automatic resumption.

The [desktop app](https://learn.chatgpt.com/docs/long-running-work?surface=app#app-use-persistent-mode)
has its own control. Enable Persistent mode in Settings → General, choose GPT-6.3 Astra
and use the infinity button if needed. Check that the picker shows **Persistent**.
Headless [`codex exec`](https://learn.chatgpt.com/docs/developer-commands?surface=cli#codex-exec)
takes launch options such as `--model` and `-c model_reasoning_effort=high`.
The [Responses API beta](https://developers.openai.com/api/docs/guides/persistent-reasoning#using-persistent-reasoning)
has a separate contract. It sets `reasoning.experimental.persistent.deadline` to
`"24h"`, includes the hosted `clock` tool and omits ordinary reasoning effort.

ACE's `--model` and [tier mapping](skills/detect-harness/models.md#codex) apply to
delegated work. Every fresh Codex agent gets a model **and** an effort. Naming a
model alone always requests `high`. Tiered work also starts at `high`. Each use of
`xhigh` needs a recorded reason. Persistent stays with the main session. A code
review's `--depth medium` changes the review plan and never requests medium agent
effort.

## Commands

The command list below uses the Claude edition's slash form. Under Codex, replace the
leading `/` with `$`: `/ace:scope-envelope` becomes `$ace:scope-envelope`, `/ace:pr-read`
becomes `$ace:pr-read`, and so on. The skill name after the namespace is the same in both
editions.

### Multi-agent analysis and delivery

- `/ace:scope-envelope` -- opens a workstream with a scope envelope (direction, goals,
  stages) and its decision log
- `/ace:scope-review` -- closes a workstream by reviewing delivered work against its scope
  (opt-in `--sweep` for an existing area)
- `/ace:scope-implement` -- delivers a workstream's scope envelope, or its closing review's
  remediation stages, as a multi-agent run that commits and pushes a feature branch and
  leaves its handoff, `{nn}-scope-implement.md`, in the workstream root
- `/ace:scope-code-review` -- reviews a workstream's delivery at code level before its pull
  request, reading the scope and decision log as settled and the delivery records for what
  was delivered (requires `--ws`); advisory, ending in a merge verdict, a `not ready`
  verdict routing to `/ace:scope-report-triage` and then, as the Cover rule in the
  conventions' `## Hand-off loop` decides, a repeat review -- a closure review of what
  changed and what the prior left open -- or a targeted re-check of what a triage's record
  does not carry, or no review where owner answers settle every blocking item and the triage
  commits nothing but its owner exit's fix answers, carried on its record and kept on the
  delivery tip; its cycle is
  bounded by a round budget, then by the owner exit: from the delivery's third round by
  default (the owner can set another budget), a review still holding an unheld `[high]`
  Correction or Risk asks the owner to fix, defer or ratify each one, and only an owner
  answer lets a delivery with a blocking item complete; not the closing review
- `/ace:scope-report-triage` -- remediates a workstream's current code review, or a pull
  request's review tied to its delivery, in a scope-report-triage run in that workstream,
  inline: verifies each finding against HEAD, commits and pushes the fixes to the delivery
  branch or the pull request's head, and in PR mode answers the review through
  `/ace:pr-response` (requires `--ws`; explicit-only on Claude); not for a review outside
  a workstream
- `/ace:scope-consultant` -- puts a workstream's questions to a sibling repository: starts
  one confined consultant agent in the target, waits for it and saves its answers as a step
  of the workstream, with no file carried by hand; the target comes from `--target` or
  `.profile/stack.profile.md`

### Pull requests

- `/ace:git-branch` -- rewrites the current branch for a pull request or a rebase onto the
  default branch, then force-pushes it under a pinned lease, keeping a local backup
- `/ace:pr-create` -- creates a pull request from the branch's commits
- `/ace:pr-read` -- reads pull requests and all three of their comment surfaces into the
  session
- `/ace:pr-response` -- responds to PR review comments with a summary and threaded replies

### Reports

- `/ace:report-publish` -- publishes a report markdown file as a GitHub issue

### Utilities

- `/ace:detect-harness` -- detects the agent harness and prints the capability-tier
  mapping (each tier's model and baseline effort) the other skills resolve spawn settings
  against, and states the effort policy for tiered spawns
- `/ace:run-interview` -- presents open questions interactively under the option-list
  rules
- `/ace:run-retro` -- writes a retrospective report on a finished run
- `/ace:ws-create` -- finds or creates a workstream directory

## Rules

The plugin ships no rules files and adopts none of the host's as its own. Host repositories
supply their own rules -- language, style, and design conventions -- and no suite behaviour
depends on them. The one cross-cutting behavioural rule the suite carries, the option-list
rules every interview surface follows, lives in `skills/run-interview/SKILL.md`.

## Codex derivation

The Claude tree (`skills/`) is the source of truth. Regenerate and check the
committed Codex edition after changing it:

```
node scripts/build-codex.mjs
node scripts/check-codex.mjs
```

The conversion reduces skill frontmatter to `name` and `description`, moves argument
hints into the body, qualifies internal skill mentions, converts plugin-root paths to
relative references, and adapts questions and subagent spawns. It also writes two files
with no source counterpart:
`codex/skills/scope-implement/orchestration-codex.md`, the Codex spawn and coordination
mechanics that skill points to, and `codex/skills/scope-code-review/orchestration-codex.md`,
the Codex mechanics that skill points to -- collecting results into its records, follow-ups
and fresh spawns, yielded commands, asynchronous questions and isolated writing probes;
`check-codex` allow-lists both.

`scope-consultant`'s two start references and its start runner,
`skills/scope-consultant/scripts/start-consultant.mjs`, reach the edition unconverted, since
each names a harness's own commands. Its consultant-side reference, its assignment and
request templates, and `skills/ws-shared/orchestration.md`'s `## Ground rules`, all of whose
text reaches a round's consultant agent, are converted like every file and must come out
unchanged. The build and `check-codex` fail when any of them differs from its source, and
`check-codex` exempts only those three files, while they equal their sources, from its
forbidden-form scan.

`check-codex` checks the edition's structure and forbidden forms, and the Claude source's
retired identifiers, `/ace:` targets and plugin-root paths. It also checks the ordered
Codex models and baseline efforts in both editions against `CODEX_TIERS` in
`scripts/check-codex.mjs`. Update that list alongside the source map when changing tiers.

Other edits under `codex/` can pass the checker and disappear on the next build.
After rebuilding, use `git status --porcelain codex` to confirm that the source edits
explain every generated change.

## Harness differences

- Claude invokes skills with slash commands; Codex invokes installed skills as
  `$ace:{name}`. Codex chains are model-mediated instructions that name both the
  qualified skill and its sibling `SKILL.md`; Claude chains use the slash-command
  surface.
- Claude's per-spawn worktree isolation field has no Codex collaboration equivalent.
  On Codex, a `scope-review` or `scope-code-review` probe that writes files takes a
  disposable copy of the pinned commit in a verified temporary location outside the
  checkout, leaving the shared repository tree untouched.
- A Codex requester of `$ace:scope-consultant` has run one short round, with a Codex
  consultant agent. Its start of the consultant agent ran outside the requester's sandbox on
  an approved escalation, there given by the session's automatic reviewer; whether every
  start needs one is not established. Beyond that round -- a standard or large round, a
  Claude Code consultant agent, a stop at the hard deadline -- a Codex requester's runtime
  is unverified: it is validated as packaging only, the Codex edition building and passing
  its check.
- Claude uses `AskUserQuestion`. Codex uses `request_user_input` when Plan mode exposes
  it and asks the same ordered options in plain text in Default mode. The structured
  Codex surface accepts at most three questions and two or three options per question,
  so larger interviews are batched; both paths retain keep-current behaviour and one
  first-position `(Recommended)` option. The Codex references of `scope-implement` and
  `scope-code-review` ask through `request_user_input_async` in Default mode where it is
  exposed.
- Claude substitutes `${CLAUDE_PLUGIN_ROOT}` in skill content. Codex resolves supporting
  files relative to the active `SKILL.md`; `${PLUGIN_ROOT}` is not used because it is a
  hook-command variable only.
- Claude frontmatter carries `argument-hint` and `disable-model-invocation`. Codex folds
  the hint into the skill body and relies on the default
  `policy.allow_implicit_invocation: true`, so no `agents/openai.yaml` is emitted. For
  `git-branch`, `scope-implement` and `scope-report-triage`, the three skills Claude cannot
  invoke implicitly, this differs: all three stay implicitly invocable on Codex.
  `$ace:git-branch` is held back by its description and its Consent rule, which confirms before
  changing any branch when the skill was not explicitly requested; `$ace:scope-implement` by
  its description, its required `--ws`, and a consent rule that confirms before the first
  commit when the skill was not explicitly requested; `$ace:scope-report-triage` by its
  description, its required `--ws`, and a rule that confirms once, naming each effect,
  before its first commit, push or GitHub post when the skill was not explicitly requested.
- The Codex harness detector publishes only the Codex `(model, reasoning_effort)` tier
  mapping. The Claude edition retains its Claude-model mapping.

## Host requirements

The suite assumes the host session provides:

- an authenticated `gh` CLI -- the PR and report skills create GitHub issues, pull
  requests, and comments through it, and a skill given an issue or pull request as input
  reads it with `gh`
- `git` -- branch, diff, and commit resolution
- a POSIX shell -- the skills' embedded command snippets are written for one (Git Bash on
  Windows)

These are hard requirements, not optional integrations: `/ace:report-publish` and every
`/ace:pr-*` skill stop without them; `/ace:scope-report-triage` needs `gh` in PR mode.
`/ace:git-branch` also needs git 2.25.1 or later; for it `gh` is optional.
`/ace:scope-consultant` also needs `node` and the consultant agent's harness -- Claude Code
or Codex CLI -- installed, and stops before its round without them.

## Artefacts

The suite writes its reports into an `.ace/` tree at the root of whatever repository it
runs in:

- `.ace/retro/` -- retrospectives
- `.ace/ws/{yyyyMMdd}-{slug}/` -- a workstream. A new one holds in its root `inputs.md`,
  `decisions.md` (the decision log), `index.md` (the workstream index: a derived view,
  regenerated whole and never a record, that every reader reads first; the step folders and
  artefacts' headers win over it), `prompts/` (owner- or agent-written prompts and briefs,
  never indexed, nothing in it written by a skill), and one artefact `{nn}-{skill}.md` per
  step (`{nn}` is the step number, at least two digits from `01`, in launch order); and
  under `workings/` one folder `workings/{nn}-{skill}/` per step, holding its `state.md`
  and other records. A workstream holding old-layout records (an old-layout report
  `report-scope-{kind}.md` or `report-scope-{kind}-{digits}.md`, an old-layout `handoff.md`,
  or a `workings/` folder `implementation*/`, `remediation*/`, `scope-envelope/`,
  `scope-code-review/` or `scope-review/`) is read in place, never renamed or back-filled.
  The rules are `skills/ws-shared/workstream-conventions.md`'s.

A retrospective's filename is `{yyyyMMdd}-{HHmm}-{run-slug}.md`. The `.ace/` root
is a convention, not a configuration surface; add it to the host repository's `.gitignore`
if the artefacts should not be committed.

## Updating

### Updating Ace in Claude Code

```
claude plugin marketplace update ace-in-my-space
claude plugin update ace
```

### Updating Ace in Codex CLI

If you installed Ace from GitHub, refresh the
[Git marketplace](https://developers.openai.com/plugins/build/plugins#add-a-marketplace-from-the-cli)
to pick up the latest release.

```
codex plugin marketplace upgrade ace-in-my-space
```

Start a new Codex session. If it still uses the previous version of Ace, reinstall
the plugin from the refreshed marketplace.

```
codex plugin remove ace@ace-in-my-space
codex plugin add ace@ace-in-my-space
```

For a local checkout, skip the marketplace upgrade. Update the version in
`.codex-plugin/plugin.json` (changing the SemVer build metadata is enough), then
run the same remove and add commands.

## Versioning

Semantic versioning from `0.1.0`. The Claude and Codex manifests carry the same version
from the same repository release, and `.claude-plugin/marketplace.json` carries it in both
its `metadata.version` and its plugin entry -- `node scripts/check-codex.mjs` fails if the
four disagree.

`skills/ws-shared/decisions-template.md` carries a `Seed:` line naming the version whose
release last changed its header text. A release that changes that text sets the line to its
own version; `node scripts/check-codex.mjs` pins the line beside a hash of the header text
and fails when either changes without the other being updated. `/ace:scope-implement`
replaces a workstream's differing header only when the workstream's `Seed:` is absent or
lower, compared as semantic versions; a workstream seeded before the line existed counts as
older, so its differing header, owner-edited or not, is replaced (a copy kept) when its
first entry is due.

See `CHANGELOG.md` for release notes, including the `0.2.0` invocation migration, the
`0.11.0` skill removals and the `0.13.0` removal of the legacy consultation path.

## Licence

MIT. See `LICENSE`.
