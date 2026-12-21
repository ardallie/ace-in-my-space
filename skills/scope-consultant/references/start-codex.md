# Start reference: Codex consultant

The requester reads this file whole and copies it unchanged into each assignment for a Codex consultant. The consultant agent uses only `## Agent route`, plus, in a round granted a scratch root, the executed-check notes under `## Grant`. Every other section speaks to the requester.

Slots, each filled by the requester:

- `{target}` -- the target's root, which is also the consultant's working directory. In `-C` and in the skill paths it is written with backslashes, `C:\Work\api`.
- `{step}` -- the round's step folder, `workings/{nn}-scope-consultant/`, with forward slashes.
- `{sub}` -- the consultant's subfolder, `{step}/consultant`, with forward slashes. A `filesystem` key takes this form.
- `{scratch}` -- the scratch root, with forward slashes, only in a round granted one.
- `{node}` and `{codex.js}` -- the launcher (`## Launcher`).
- `{n}` -- the values block's team limit: the number of agents at once.
- `{runner}` -- the start runner, `scripts/start-consultant.mjs` under the requester's skill root. It is the only way the requester starts, waits on and stops the consultant (`## Waiting and stopping`).

Each path is absolute. These settings were shown in effect on Windows, on codex-cli 0.167.2, with the Windows sandbox `elevated`. On any other version or system, record the version and treat the settings as unproven there.

## Launcher

- The launcher is `node` running the package's `codex.js` directly: `"{node}" "{codex.js}"`.
  - Never use the `codex.cmd` or `codex.ps1` shim. A shim goes through `cmd.exe` or PowerShell, and the start's values contain double quotes, which those hosts mangle.
- Resolution:
  - Find the `codex` shim the requester's shell resolves: `Get-Command codex -All` in PowerShell, `which -a codex` in a POSIX shell. A POSIX shell may find none.
  - `{codex.js}` is `node_modules/@openai/codex/bin/codex.js` under the folder that holds the shim.
  - `{node}` is the `node` the requester's shell resolves.
- Version: `node "{runner}" probe "{node}" "{codex.js}"` prints `codex-cli {version}` and the exit status. Record both paths and the version. This call is also the requester's permission probe (`## Requester permission`).

## Start command

The requester writes the runner's spec into `{step}/raw/` and launches nothing itself: the runner starts the consultant from it (`## Waiting and stopping`).

1. List the target's repository skills: each `{target}\.agents\skills\{dir}\SKILL.md` that exists. This is a directory listing only; no skill file is read. Each one becomes an entry `{path='{target}\.agents\skills\{dir}\SKILL.md',enabled=false}` in `skills.config`.
   - Without the entry, a `$name` mention in the session injects the target's skill, and the model follows it.
   - Where the target has none, drop the `skills.config` pair.

2. The runner's spec `{step}/raw/start.json`:

   ```json
   {
     "launcher": "{node}",
     "args": [
       "{codex.js}", "exec",
       "--json",
       "-o", "{step}/raw/last-message.txt",
       "-C", "{target}",
       "--ignore-user-config",
       "-c", "windows.sandbox=\"elevated\"",
       "-c", "projects={}",
       "--ignore-rules",
       "-c", "approval_policy=\"never\"",
       "-c", "approvals_reviewer=\"user\"",
       "-c", "default_permissions=\"consultant\"",
       "-c", "permissions={consultant={extends=\":read-only\", filesystem={\"{sub}\"=\"write\"}}}",
       "--add-dir", "{sub}",
       "-c", "features.hooks=false",
       "--disable", "apps", "--disable", "computer_use", "--disable", "browser_use",
       "--disable", "browser_use_external", "--disable", "in_app_browser", "--disable", "image_generation",
       "-c", "web_search=\"disabled\"",
       "-c", "skills.config=[{path='{target}\\.agents\\skills\\{dir}\\SKILL.md',enabled=false}]",
       "-c", "skills.bundled.enabled=false",
       "-c", "skills.include_instructions=false",
       "-c", "shell_environment_policy.set.GIT_OPTIONAL_LOCKS=\"0\"",
       "-c", "shell_environment_policy.ignore_default_excludes=false",
       "-c", "project_doc_max_bytes=262144",
       "-c", "agents.max_concurrent_threads_per_session={n}",
       "-m", "{model}", "-c", "model_reasoning_effort=\"{effort}\"",
       "{prompt} Read it with a shell command."
     ],
     "cwd": "{target}",
     "outDir": "{step}/raw",
     "softDeadline": "{softDeadline}",
     "hardDeadline": "{hardDeadline}",
     "marker": "{step}",
     "keepEnv": ["OPENAI_API_KEY"],
     "sandboxUserPrefix": "CodexSandbox"
   }
   ```

   - `args` holds one argument per element, `{codex.js}` first. The runner passes them to `{node}` as an argument list, never through a shell, so each `-c` value reaches the harness exactly as written. Fill each slot as a JSON string: a backslash is written `\\` and a double quote `\"`, so `C:\Work\api` is written `C:\\Work\\api`.
   - The `skills.config` value holds every entry of item 1, comma-separated, inside the one pair of brackets.
   - `{prompt}` is the round's one-line prompt naming `{step}/assignment.md`. The closing sentence ran in every proven start.
   - Convert each N11 deadline from the assignment's `yyyy-MM-ddTHH:mm:ss.sss±HH:mm` using its own local offset to UTC for `{softDeadline}` and `{hardDeadline}`. Keep both instants exact in ISO format with milliseconds and a trailing `Z` (`yyyy-MM-ddTHH:mm:ss.sssZ`). The soft deadline must precede the hard deadline. Approval and setup count against the original time limit.
   - `marker` is `{step}`. `sandboxUserPrefix` picks the round's sandbox users: an owner of a process seen in the consultant's tree whose user name begins so, other than the requester's own user. Both tie a process left behind to the round (`## Waiting and stopping`).
   - Fill both the `-m` and `model_reasoning_effort` pairs from the values block's resolved `Session:`. An absent, incomplete or default pair is a settings failure: stop before launching (`## Model and effort`).

3. The environment the runner gives the consultant: the requester's minus the variables a Claude Code requester's session passes to its children -- `CLAUDECODE`, every name beginning `CLAUDE_CODE_` (including `CLAUDE_CODE_MESSAGING_SOCKET`, `CLAUDE_CODE_MESSAGING_TOKEN` and `CLAUDE_CODE_SESSION_ID`), `CLAUDE_EFFORT` and `CLAUDE_PID` -- and, from a Codex requester, every name beginning `CODEX_` but `CODEX_HOME`, which locates the configuration and the sign-in the start still uses. That half was not exercised. The runner also removes every other name holding `TOKEN`, `KEY`, `SECRET` or `PASSWORD`, matched ignoring case, but `OPENAI_API_KEY`, which the spec's `keepEnv` names for this launcher's sign-in.
   - Without the cleaning, the consultant's shell saw the requester's message token, and also the owner's own secrets held in the environment.
   - `shell_environment_policy.ignore_default_excludes=false`, above, drops names holding `TOKEN`, `KEY` or `SECRET` from the consultant's commands. It leaves the other session variables in place, which is why the cleaning is also needed.
   - The runner records the names it removed, never their values, in `{step}/raw/command.json`. A spec may name further variables to remove in a `removeEnv` list. The runner closes stdin and writes stdout to `{step}/raw/stream.jsonl` and stderr to `{step}/raw/stderr.txt`.

4. A round sized for an executed check:
   - replaces the `permissions` value with `permissions={consultant={extends=\":read-only\", filesystem={\"{sub}\"=\"write\", \"{scratch}\"=\"write\"}}}`, as written in the spec;
   - adds `"--add-dir", "{scratch}"`, `"-c", "shell_environment_policy.set.TEMP=\"{scratch}/tmp\""` and `"-c", "shell_environment_policy.set.TMP=\"{scratch}/tmp\""` to `args`;
   - has the requester create `{scratch}/tmp/` and `{scratch}/export/` before the start.

5. Never pass any of these:
   - `-s` or a loaded `sandbox_mode`: either switches to the older sandbox and silently drops the permission profile;
   - a root `-a never`: `exec` ignored it, and with the user's configuration loaded an escalation was approved with no person;
   - `trust_level="untrusted"`: it drops `AGENTS.md`;
   - `--dangerously-*`, `--approve-for-me`, `--ephemeral` (it loses the session record), `--worktree` (it writes the target) or `--profile`;
   - a dotted `-c` key holding a path, such as `permissions.consultant.filesystem."{path}"`: the parser splits inside the quoted segment at the `.` of `.ace`, and the start fails. Use the inline tables above.

## Grant

The harness records the settings in effect for every start, in its session record's `turn_context` and `thread_settings_applied` (`## Raw output and signals`). Read them there:
- `approval_policy: never`;
- `approvals_reviewer: user`;
- `active_permission_profile` `consultant`, extending `:read-only`;
- the file system restricted: read everywhere, write in `{sub}` only (and `{scratch}`);
- `network: restricted`;
- workspace roots `{target}` and `{sub}` only.

The model is told that it may edit its working directory. That text is wrong: writes there are denied. A session's account of its own permissions is no evidence.

- **Writable**: `{sub}`, plus `{scratch}` in a round granted one.
  - The edit tool writes there by absolute path, and shell commands write there as the sandbox user.
  - A write into the target, one level above `{sub}`, or into a directory the target's own configuration names writable was denied, for the session and for its agents alike.
  - No per-path rule refuses a name inside `{sub}`: an instruction file or an agent-configuration folder written there is caught only by the requester's listing check after the round (the skill's N13).
- **Readable**: everything the sandbox user can read, by each folder's access list: the start grants no read. The proving rounds' requester workstreams sat under `%TEMP%`, readable through an inherited `CodexSandboxUsers` entry; reflex-api carried an explicit `CodexSandboxUsers:(OI)(CI)(M)` entry from the owner's own sessions; a folder under the user profile with neither, `AppData\Roaming\nvm`, was unreadable. A requester repository the owner never opened with this harness may be unreadable to the consultant: the round then fails at its first read, a stop after the open. The requester reads the root's access list first (the skill's N5).
- **Shell**: commands run in PowerShell as the sandbox user (`CodexSandboxOffline` on the proving machine). They see `GIT_OPTIONAL_LOCKS=0`, the session's and each agent's alike.
- **Excluded**:
  - `--ignore-user-config` drops the user's configuration file. That removes its automatic reviewer, its notify program, its tool servers, its enabled plugins, its hook trust and its project trust entries.
  - `-c projects={}` leaves the target with **no trust entry**. With no entry, `AGENTS.md` loads and the project's `.codex/` layer does not: its configuration, hooks, rules, agent roles and tool servers all stay out. It also overrides any trust entry supplied earlier with `-c`.
  - `--ignore-rules` drops user and project rule files.
  - `features.hooks=false` turns off lifecycle hooks a second time.
  - The `--disable` set and `web_search="disabled"` remove the tools that act outside the command sandbox.
  - A target's Claude Code files are not read by this harness.
- **Skills disabled**:
  - Each repository skill is disabled by path (item 1 of `## Start command`).
  - `skills.bundled.enabled=false` and `skills.include_instructions=false` remove the bundled skills and the skills catalogue.
  - Under `--ignore-user-config`, no plugin skill is provided.
  - The model can still read a skill file as text. That is reading, not invoking, and the assignment bounds it.
- **Launcher denial and network**: this harness has no per-start rule that denies a launcher. The sandbox's network denial is the lever.
  - A nested `codex` was not on the sandbox's path. Started through a runtime the sandbox could read, it launched but was refused service (`os error 10013`).
  - A nested `claude` launched but reached no service ("Unable to connect").
  - Neither ran a model turn. Both came into being as processes, so the stop sweeps for them (`## Waiting and stopping`).
- **Target write grants**: a target the owner works in with this harness may already carry explicit write grants for the sandbox identities of the owner's own sessions.
  - A round's session gets its own identity. In a probe, a shell write into a folder holding such grants was still refused.
  - No write into a real target was attempted. Where the target's grants are in doubt, the requester may read its access list, which is metadata only.
- **Executed checks** (a round granted `{scratch}`):
  - `TEMP` and `TMP` point into `{scratch}/tmp`, so a check's temporary files stay in the writable set.
  - Plain `node` may be unreadable to the sandbox user: on the proving machine, only the harness's own bundled runtime was readable. A check that needs a runtime the sandbox user cannot read is answered `cannot-settle`, naming the check.
  - A check that needs the network, such as a package restore, cannot run.
  - Commands run in PowerShell. Write an export to a file (`git archive --format=tar -o {scratch}/export.tar HEAD`, then `tar -x -f {scratch}/export.tar -C {scratch}/export`) rather than piping it. That form was not run on this harness.

## Instruction file and configuration surfaces

- The instruction file is `AGENTS.md` at the target root.
  - It loads when the target has no trust entry, which is what `-c projects={}` with `--ignore-user-config` gives.
  - By default only its first 32 KiB load. `project_doc_max_bytes=262144` loads a larger file whole.
- Surfaces to hash, each file present at the target root, and every file under each folder present, sorted by path:
  - `AGENTS.md`;
  - `.codex/`, which holds the configuration, hooks, rules and agent roles;
  - `.agents/`, which holds the repository skills.

  The start excludes all of them except the instruction file. Hashing them makes a change during the round visible. Each hash read is the requester's own file read in the target; none runs git.
- The target's agent roles (`.codex/agents/*.toml`) can set `workspace-write` for a spawned agent. They load only with the project layer, which the start excludes; the spawn tool then offers no role field.

## Model and effort

- `-m "{model}" -c 'model_reasoning_effort="{effort}"'`, both mandatory, from the values block's `Session:` line. The requester resolves this from the Codex Tier-2 pair at its `high` baseline. Team model instructions do not alter it. The user configuration's model and effort do not load.
- The explicit ordinary effort requests non-Persistent operation for this session and each child. There is no separate mode field to add. Check any available session or child readback separately.
- This harness has no whole-session time or money limit. The deadline is the requester's (`## Waiting and stopping`).
- The agents' models and efforts are not start flags. The consultant passes them per spawn (`## Agent route`). `agents.max_concurrent_threads_per_session={n}` caps the agents at once; the spawn tool then reports `{n}` + 1 slots, the session included.

## Raw output and signals

- **Files**, all written on the requester's side, by the runner:
  - `{step}/raw/stream.jsonl`, the `--json` events;
  - `{step}/raw/stderr.txt`. It prints "Reading additional input from stdin..." and does not wait.
  - `{step}/raw/last-message.txt`, the `-o` last message;
  - `{step}/raw/submitted` (submission time), `command.json`, `pid.json`, `ptree.jsonl` and `meta.json`: what was started, the process ids, the process tree, and the exit, the times, the stop and the processes found (`## Waiting and stopping`). On prelaunch cancellation or expiry, `command.json` describes the planned command and `meta.json` records which occurred. There is no `pid.json`, process tree or session output.
- **The events**:
  - `thread.started`, whose `thread_id` names the session;
  - `item.started` and `item.completed`, with `command_execution` items (`command`, `aggregated_output`, `exit_code`) and `agent_message` items;
  - `turn.completed`, with `usage`: `input_tokens`, `cached_input_tokens`, `output_tokens`, `reasoning_output_tokens`;
  - `turn.failed`.

  This harness reports tokens, not money, so the round records tokens.
- **The session records**:
  - `~/.codex/sessions/{yyyy}/{MM}/{dd}/rollout-{time}-{thread_id}.jsonl`, under `CODEX_HOME` where that is set, is the harness's own record of the session.
  - Each agent the session spawned has its own record file, whose first line (`session_meta`) carries `parent_thread_id` equal to the session's `thread_id`.
  - After the end, the requester copies the session's record and its agents' into `{step}/raw/rollouts/`. It finds them by reading only the first line (`session_meta`) of the record files in the day folders the round's start and end fall in, modified at or after the start: the session's is the file whose name carries its `thread_id`; an agent's is one whose `parent_thread_id` is the session's `thread_id` or that of an agent already found, followed until no new one is found. It records the names of the files it read, and reads no other file of the owner's sessions.
  - In codex-cli 0.167.2 the `--json` stream held no agent's transcript and no edit-tool call. Inspect the matching records and the available stream signals on this version for attribution, actual launch and spawn requests, their results, and the session's and each accepted child's effective model, effort and mode wherever shown. Record gaps. A newer stream by itself establishes neither complete attribution nor effective settings.
- **Denials**. Exit status was 0 in every run that carried denials, so read the records, never the exit status alone.
  - A shell write refusal reads "Access to the path '...' is denied" (an `UnauthorizedAccessException`, exit 1), in the command's output, in both the stream and the session record.
  - An edit-tool refusal reads "patch rejected: writing outside of the project; rejected by user approval settings". It appears **only** in the session record: every tool call is wrapped in a code-mode `exec` call, and the stream does not show the nested edit tool.
  - A refused escalation reads "approval policy is Never; reject command".
  - A network refusal reads `os error 10013`, or "Unable to connect".
- **Write and file-change records** for attribution:
  - in the session records, each `exec` call whose input calls `tools.apply_patch`, read by its `*** Add File:`, `*** Update File:` and `*** Delete File:` paths. A relative path is relative to `{target}`.
  - each shell command that writes, by its command text;
  - each of these from the session's record and from each agent's.

  The requester's own files never appear in them.
- **Skills and sessions**: a `<skill>` item injected into a session record, a command naming a launcher, and each refusal of one.
- **The harness's own writes**:
  - A start writes its session records.
  - It also writes the sandbox's identity and access state under `~/.codex/`.
  - It rewrote the plugin cache's install files, despite `--ignore-user-config`. Record these; restore nothing.

## Waiting and stopping

The runner, `{runner}`, is the only way the requester starts, waits on and stops the consultant. The requester never launches the consultant or stops a process itself.

- **The tree**: the `node` launcher, then `codex.exe`, then its code-mode host and one command runner per running command, owned by the sandbox user, then each command's shell. The agents run inside `codex.exe`, and their commands are its children too. `exec` used no shared server: the desktop app's server processes were in no session's tree.
- **Start**: `node "{runner}" start "{step}/raw/start.json"`, through the requester's shell tool.
  - From a Claude Code requester, run it with the shell tool's background option: the harness notifies the requester at the end, and the requester never waits on a long `sleep`.
  - From a Codex requester, run it as an escalated command (`## Requester permission`). A yielded command is still pending. Follow the original command until `submitted` holds the UTC timestamp or the command ends. On a submitted attempt wait again with `wait`, then read `meta.json` first and `pid.json` where available. This continuation was not shown in a live round.
  - `start` refuses a spec with missing or invalid deadlines or other required values. It refuses a `raw/` that already holds `submitted`, `pid.json` or `meta.json`. A round starts once.
- **What the runner does**:
  1. It records the UTC submission time by creating `submitted` exclusively, then starts a keeper detached from the requester, prints `{step}/raw/pid.json` if written and returns the summary from `{step}/raw/meta.json`. A lost requester leaves the keeper and the deadline in place.
  2. The keeper writes `command.json` and checks for `stop-request` and the soft deadline immediately before launch. A pending stop takes precedence even when the deadline has passed. It writes `meta.json` with `prelaunchCancelled: true` for cancellation or `prelaunchExpired: true` for expiry, both deadlines and `ended`, without launching, writing `pid.json` or sweeping. `start` and `wait` report that outcome. Retain the actual permission result and follow N12. Missing files establish neither outcome.

     Otherwise the keeper starts `{node}` as its own child, from the argument list, with the cleaned environment (`## Start command`), `{target}` as working directory, stdin closed and its output in `raw/`. It arms the hard stop, stop-request poll and exit handlers before closing its copies of the streams and writing `pid.json` with the keeper's process id, the launcher's and the start time. A failure to close a stream or publish `pid.json` triggers a tree stop and the usual sweep, with the same 30-second fallback if no exit event arrives. If `pid.json` is missing or unreadable, recover the time and ids from final metadata where possible. Every 10 seconds it records the launcher's process tree in `ptree.jsonl`. Where the spec names `sandboxUserPrefix`, each snapshot also looks up the owner of each process new to the tree, at most 16 per snapshot, bounded at 15 s. A failed log append preserves the in-memory tree, timer and stop path. A snapshot in flight when the deadline falls due, and the one more snapshot the keeper can start before its deadline stop runs, can make the stop up to two listings late, about 150 s in the worst case, each a stalled listing and a stalled lookup; the snapshot taken just before the stop makes no owner lookup, and is skipped where one completed within the last 10 seconds.
  3. At timer registration after launch, the keeper schedules the stop for the time left until `hardDeadline`, immediately if none remains. When the timer fires it runs `taskkill /PID {pid of the node launcher} /T /F` on Windows. Process queries can delay the stop as described in item 2.
  4. After the end or the stop, it stops every process of the tree that still runs: each one seen in it, compared by process id and creation time, and each descendant of one. It then sweeps the processes created since the keeper started whose parent no longer runs. It stops each one whose owner is exactly a sandbox user of the round -- one seen owning a process of the consultant's tree, `Domain\User`, compared ignoring case -- and each descendant of one whose owner is too; a name-prefix match, or `{step}` in a command line, never stops one alone. It lists without stopping each other process created since the start that holds `{step}`, each other descendant of a stopped one, each other one whose parent no longer runs and whose owner's name begins `CodexSandbox`, since another session of the owner's may own it, each one whose parent no longer runs and whose owner lookup failed, and every descendant of a process it lists, never stopping one through it: its why begins `child of` or `descendant of` under a stopped process, `owner unknown` under one whose owner lookup failed, where its own lookup failed too, and neither under any other. It counts the others whose parent no longer runs (`untiedOrphans`), not their descendants. It looks up owners for the processes whose parent no longer runs and their descendants created since the start, and counts the lookups that failed; a lookup that fails as a whole is recorded (`ownerLookupError`), and the listing still runs. Just before stopping them, it lists the processes again and stops only those whose process id and creation time still match. Each process is stopped by its own process id and listed in `meta.json`. Last, it lists the processes once more: it confirms that no process it stopped still runs, and moves each one it listed without stopping that no longer runs to `goneBeforeStop`, so a gone process is never left running. Every process query and stop it makes has a time limit: snapshots in flight when the deadline falls due can make the stop up to two listings late, about 150 s (item 2), and no query holds it off longer.
  5. It writes `meta.json`: the exit, the times, `stoppedBy` (`the hard deadline`, `a stop request`, `a write failure`, or none), the first stream-close, PID publication or snapshot log error (`writeError`) if any, the processes seen in the tree, and those it stopped (`survivors`, `swept`), did not stop (`notStopped`), found gone before their stop, or listed and gone by the last listing (`goneBeforeStop`), or found still running (`left`), each with why `still running after its stop`, the sandbox users it tied processes to (`sandboxUsers`), the failed owner lookups (`ownerLookupsFailed`, `treeOwnerLookupsFailed`), any lookup that failed as a whole (`ownerLookupError`), the orphans it neither stopped nor listed (`untiedOrphans`), and `checkError` where the sweep did not complete.
- **Why a keeper and a sweep**:
  - A plain, non-detached child of a Node process dies with that process. That is a loss, not a bound.
  - A consultant started detached outlives a requester that is killed, and runs to its own end, bounded by nothing else. A keeper started detached, holding the deadline itself, bounds it; that shape was shown with the other harness only.
  - A command can detach a grandchild and exit. The grandchild is then outside the launcher's tree, and the session's own end does not stop it: a nested start left three processes running after the session ended. A `taskkill` from inside the sandbox got "Access denied". Only the requester's sweep, by owner and creation time, reached them.
  - The owner's own Codex sessions may run commands as the same sandbox user. One of their processes created during the round whose parent is gone cannot be told from the round's, and the sweep stops it too: the round's start line says so, and the Close and the consultation record list every process stopped after the end and every one left running.
- **Stopping early**: `node "{runner}" stop "{step}/raw/start.json"` writes `stop-request` for a submitted attempt even without `pid.json`. The keeper cancels before launch or acts on the request at the first poll after spawn. If `meta.json` already exists, `stop` reports the recorded outcome unchanged.
- **Waiting again**: `node "{runner}" wait "{step}/raw/start.json"` follows the same submission through PID or final metadata publication. It starts and stops nothing. The reporting limit for `start` and every resumed wait is ten minutes after the later of submission and `hardDeadline`. A stop waits at most ten minutes, within that limit. No wait renews the grant. If the keeper is lost or the limit passes without readable `meta.json`, the outcome is unknown. Follow N12 before after-capture or scratch cleanup.
- **Confirming the stop after launch**: a successful return and final `meta.json` are required. Its `left` and `notStopped` are empty and it holds no `checkError`. Every process in `survivors`, `swept`, `notStopped` and `left` is recorded on the step's record with its pid, name and why, its command line staying in `raw/meta.json`, and the Close shows them, those in `notStopped` whose why begins `owner unknown` as their count. A process left running -- still running after its stop, or listed without a stop, whether of unknown owner, the round's own or not known to be the round's -- or a sweep that did not complete, leaves the stop unconfirmed: the record says so, the Close names for a stop by hand only those the record ties to the round, and the requester still stops no process itself.
- The runner's stop and sweep use Windows process tools, and were shown on Windows. On another system, the runner starts the consultant as its own process group and signals the group; that path was not run.

## Requester permission

- **What the start needs**:
  - permission to run `node` with the runner through the requester's shell tool; the runner itself runs the launcher, the process query and `taskkill`;
  - the model service over the network.
- **The probe**: `node "{runner}" probe "{node}" "{codex.js}"`, the version call of `## Launcher`, made through the same tool as the start. The probe and the start share their command prefix, `node "{runner}"`.
  - A rule that allows one command may not cover the other. A start denied after a permitted probe is a stop after the open, naming the permission.
- **Recording**: each value below is one of the state record's `Requester permission:` values.
  - A tool result shows no prompt, so a value that follows from a mode is written only where the session states that mode, and with it. Never assume a mode the session does not state, the default mode included.
  - Where a value would follow from a mode the session does not state, or the run cannot tell which case below happened, the value is `not shown to the run`.
  - Where an answer to the probe's prompt may have added a rule, a "don't ask again" or session grant, the start's value is `not shown to the run` unless the run can name that rule.
  - A refusal at the probe stops the round before anything is written. A refused start is a stop after the open, recorded with its `denied ...` value.
- **From a Claude Code requester**:
  - In a mode that asks, the default mode among them, a call no allow rule covers prompts, and the owner answers in the requester's loop. Record `prompted, allowed`, as the mode gives it. Such a prompt can be answered with a session grant, as one trial answer was, so after a prompted probe the start's value is `not shown to the run` unless the run can name the rule. A start the owner refuses is `denied by the owner at a prompt`.
  - In auto mode, the harness's classifier decides a call no allow rule covers as an automatic reviewer, with no prompt. Record `allowed by the automatic reviewer (auto mode's classifier)`, never `permitted` and never the owner's answer, and a start it refuses `denied by the automatic reviewer (auto mode's classifier)`.
  - Under `dontAsk`, which may be the machine's default, a call with no allow rule is **denied without a prompt**. The tool result reads "Permission to use Bash has been denied because Claude Code is running in don't ask mode." Stop, naming the permission: an allow rule for the command prefix `node "{runner}"`, which the probe, the start and the runner's wait and stop calls share, or a mode that asks.
  - With an allow rule that covers the command, or in a bypass mode, the start is permitted. Record `permitted by {the allow rule}` or `permitted by bypass mode`.
- **From a Codex requester**: the start needs execution **outside** that requester's sandbox. Its mode, on the record's line, is the sandbox mode and the approvals reviewer its session states; a reviewer the session names grounds `allowed by the automatic reviewer (Codex's automatic reviewer)` for an escalation it allows.
  - The service needs network, which the sandbox denies, so the start is an escalation.
  - Whether the probe is one too depends on the sandbox:
    - where the node runtime and the launcher are unreadable to the sandbox user ("Access is denied"), and `codex` is not on the path, the probe needs the escalation too, and shows its decision before the start;
    - on a codex-cli 0.167.1 requester with a `workspace-write` sandbox, the probe ran unescalated inside the sandbox and passed, and the start was the only escalation. Such a probe shows nothing of the start's decision: record it `permitted by the sandbox (unescalated)`, and the start's own decision apart.
  - The escalation, the probe's or the start's, is decided by the requester's approver:
    - with `approval_policy` `never`, it is **denied without a prompt**: "approval policy is Never; reject command", after "Access is denied" where the probe ran inside a sandbox that cannot read the runtime;
    - where that requester's own configuration sets an automatic reviewer (`approvals_reviewer` `auto_review`), the reviewer decides with no person. Record an escalation it allows as `allowed by the automatic reviewer (Codex's automatic reviewer)`, and one it refuses as `denied by the automatic reviewer (Codex's automatic reviewer)`, never as the owner's answer;
    - where the owner reviews, the escalation prompts in the requester's loop. Record an escalation the owner allows as `prompted, allowed`, and one the owner refuses as `denied by the owner at a prompt`.

## Agent route

For the consultant agent.

- **Spawn** each agent with its own `collaboration.spawn_agent` call, made as a direct tool call. The collaboration tools are not reachable from inside the code-mode `exec` tool. Pass:
  - `task_name`: a unique name of lowercase letters, digits and underscores only. An upper-case name was rejected.
  - `message`: a self-contained brief, the agent's whole assignment, with long material by path;
  - `fork_turns: "none"`;
  - `model` and `reasoning_effort`, separate mandatory fields, the complete pair the requester resolved in `Roles:` against `Tiers:` and `Model instruction:`. The only models allowed are the mapped names, the only efforts `high` and `xhigh`. The assignment's values are the explicit instruction these overrides need. The applicable role and any narrower scoped pair determine the settings; an unresolved scope or conflict holds the affected start. Default selection, inheritance and running a detector here are forbidden. Record a reason tied to each assignment requesting `xhigh`, including a binding instruction.

  A spawn with `fork_turns` omitted or `"all"` inherits your model and effort and refuses the overrides. Keep full pairs on replacements and retries as well. A changed setting needs a fresh context; a same-agent continuation retains the pair and needs provenance for the accepted request.
- **Reconcile settings and starts**: record the exact requested pair and the spawn outcome per attempt. Before retrying an uncertain start, establish whether it was accepted from the tool result, agent listing and available records. A rejection contributes no result; correct the cause within the existing retry allowance and role cap. A rejection of a mapped model or baseline invalidates the pinned mapping for this round; record it and the rejection, and hold affected starts without substituting or redetecting. The confined process has no way to resolve a replacement map. Bad arguments can be corrected without invalidating a valid map; a rejected nonbaseline effort alone does not establish that the map is stale. Do not drop a binding setting to make a retry pass. A capacity wait is no accepted start. No retry or follow-up extends the grant.
  - After an accepted valid request, report any unavailable effective setting as unverified. Never infer it from agent self-description or restart for visibility alone. Recover missing request provenance before relying on a result. An incomplete request, unrecoverable provenance or a confirmed mismatch (including Persistent or a different permitted effort) invalidates affected evidence. Keep those records marked excluded and hold dependent conclusions. Confirm writes have ended and account for their effects before handing outputs to a fresh compliant replacement. Recheck the affected work. Stay within the existing role and retry rules. An unrepaired violation affecting required work or an answer stops the round under the response's stop form.
- **No agent type**: the spawn tool takes no type field, and the target's agent roles are not loaded. Every agent is a default agent under your permissions.
- **Collect**: issue independent spawns before waiting.
  - Wait with `collaboration.wait_agent`. Before every wait check the clock and reserve enough of the remaining time before `Soft deadline:` to settle the results and write the response. Set `timeout_ms` no greater than the time remaining less that reserve, and within the tool's limits. If even the shortest permitted wait will not fit, collect available results and write the response with what has settled; leave unreached questions not answered. A yielded wait, timeout or pending result is no completed check. The keeper's hard stop and the granted deadlines are unchanged.
  - `collaboration.send_message` steers a running agent, and `collaboration.followup_task` gives an idle one a follow-up. Neither takes a model or an effort, so a changed model or effort takes a fresh spawn.
  - `collaboration.list_agents` and `collaboration.interrupt_agent` list and stop agents.
- **At once**: at most the team limit, as the start caps it.
- **Records**: each agent inherits your permission profile: read everywhere, write only in `Subfolder:` and, where granted, `Scratch root:`, no network. It writes its record into `Subfolder:` with the edit tool, by absolute path.
- **Commands**:
  - They run in PowerShell. Quote any argument holding a space: an unquoted `--format=%h %s` failed as a parse error.
  - Never wait on a long `sleep`.
  - Plain `node` may be unreadable here.
  - HEAD: `git --no-optional-locks rev-parse HEAD`, which printed the full hash on codex-cli 0.167.2.
  - Time: `Get-Date -Format o`, which printed the local time with its offset, such as `2026-11-14T16:34:33.0872973+00:00`, on codex-cli 0.167.2. `Get-Date -AsUTC` failed as a parameter error: Windows PowerShell 5.1 has no such parameter.
  - A nested session cannot reach its service. Starting one is outside your bounds in any case.
- **Not offered**:
  - no per-agent isolation: all agents share your working directory and file system, and one agent's edits are at once visible to the others;
  - no orchestration facility, no skill, no custom agent role, no network, and no nested session.
