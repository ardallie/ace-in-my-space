import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
// Files held equal to their sources in the Codex edition: the lists check-codex.mjs shares,
// defined once in codex-held.mjs, which states what each holds.
import { invariantFiles, invariantSections, verbatimFiles } from "./codex-held.mjs";

const repositoryRoot = resolve(import.meta.dirname, "..");
const outputRoot = resolve(repositoryRoot, "codex");

const assertInsideRepository = (candidate) => {
  const rel = relative(repositoryRoot, candidate);
  if (!rel || rel.startsWith(`..${sep}`) || rel === "..") {
    throw new Error(`Refusing to replace unsafe output path: ${candidate}`);
  }
};

const assertConversionSource = (text, before, label) => {
  const found = before instanceof RegExp
    ? new RegExp(before.source, before.flags.replace("g", "")).test(text)
    : text.includes(before);
  if (!found) {
    throw new Error(`Expected conversion source was not found (${label}).`);
  }
};

// Guarded counterparts of String.prototype.replace / replaceAll. A conversion anchor that no
// longer matches its source must fail the build, not silently leave the Claude text in place.
const replaceRequired = (text, before, after, label) => {
  assertConversionSource(text, before, label);
  // replace() rewrites only the first match, so a string anchor that recurs would leave its
  // later copies in Claude form; it must match exactly once.
  if (typeof before === "string") {
    const count = text.split(before).length - 1;
    if (count !== 1) {
      throw new Error(`Expected conversion source to match exactly once, found ${count} (${label}).`);
    }
  }
  return text.replace(before, after);
};

const decodeYamlScalar = (value) => {
  const trimmed = value.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
};

const convertFrontmatter = (text) => {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) {
    throw new Error("Skill has no YAML frontmatter.");
  }

  const fields = new Map();
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([a-z-]+):\s*(.*)$/);
    if (field) fields.set(field[1], field[2]);
  }

  const name = fields.get("name");
  const description = fields.get("description");
  if (!name || !description) {
    throw new Error("Skill frontmatter must contain name and description.");
  }

  let body = text.slice(match[0].length);
  const argumentHint = fields.get("argument-hint");
  if (argumentHint) {
    const hint = decodeYamlScalar(argumentHint);
    const heading = body.match(/^# .+\r?\n/);
    const invocationLine = `\n**Invocation input:** \`${hint}\`\n`;
    body = heading
      ? `${heading[0]}${invocationLine}${body.slice(heading[0].length)}`
      : `**Invocation input:** \`${hint}\`\n\n${body}`;
  }

  return `---\nname: ${name}\ndescription: ${description}\n---\n${body}`;
};

// Skill identities come from the directories that own a SKILL.md. Nothing in this generator
// may assume a brand prefix on an inner name: the `ace` plugin namespace supplies uniqueness.
const assertSkillInventory = (skillsRoot) => {
  const names = readdirSync(skillsRoot)
    .filter((entry) => existsSync(join(skillsRoot, entry, "SKILL.md")))
    .sort();
  if (!names.length) throw new Error("No skills discovered under skills/.");
  const prefixed = names.filter((name) => name.startsWith("ace-"));
  if (prefixed.length) {
    throw new Error(`Skill names must not repeat the plugin namespace: ${prefixed.join(", ")}`);
  }
};

assertSkillInventory(join(repositoryRoot, "skills"));

const convertCommandsAndPaths = (text) => {
  // Claude invokes a plugin skill as `/ace:{skill}`; Codex mentions the same skill as
  // `$ace:{skill}`. Only the sigil differs, so the conversion is structural -- it never needs
  // to know an inner skill name.
  let converted = text.replace(/\r\n/g, "\n").replaceAll("/ace:", "$ace:");

  converted = converted
    .replaceAll("${CLAUDE_PLUGIN_ROOT}/skills/", "../")
    .replaceAll("AskUserQuestion", "request_user_input")
    .replaceAll("`Agent` tool", "`collaboration.spawn_agent`")
    .replaceAll("`Agent`", "`collaboration.spawn_agent`")
    .replaceAll("Agent tool", "`collaboration.spawn_agent`")
    .replaceAll("subagent_type", "agent_type")
    .replaceAll("via the Write tool", "with `apply_patch`")
    .replaceAll("via the Read tool", "with `exec_command` file inspection")
    .replaceAll("Read tool", "`exec_command` file inspection")
    .replaceAll("Write tool", "`apply_patch`")
    .replaceAll("Read/Write/Edit", "exec_command/apply_patch")
    .replaceAll("Read/Glob/Grep", "exec_command/rg")
    .replaceAll("Read, Glob, Grep, and read-only Bash", "`exec_command` with `rg --files`, `rg`, and read-only shell commands")
    .replaceAll("Read, Edit, Glob, Grep, Bash", "`exec_command`, `rg`, and `apply_patch`")
    .replaceAll("Read, Glob, Grep, Bash, Write", "`exec_command`, `rg`, and `apply_patch`");

  return converted;
};

const convertQuestions = (text) => text
  .replaceAll(
    "Use the `request_user_input` tool",
    "Use `request_user_input` when it is available in Plan mode; otherwise ask the same question in concise plain text",
  )
  .replaceAll(
    "use the `request_user_input` tool",
    "use `request_user_input` when it is available in Plan mode, otherwise ask the same question in concise plain text",
  )
  .replaceAll(
    "via `request_user_input`",
    "through `request_user_input` when it is available in Plan mode, otherwise through the same concise plain-text question",
  )
  .replaceAll(
    "run one `request_user_input`",
    "present one question through `request_user_input` when it is available in Plan mode, otherwise as the same concise plain-text question",
  )
  .replaceAll(
    "run a `request_user_input` interview",
    "run an interview through `request_user_input` when it is available in Plan mode, otherwise through the same concise plain-text questions",
  )
  .replaceAll(
    "use `request_user_input` to clarify",
    "use `request_user_input` when it is available in Plan mode, otherwise ask the same concise plain-text question, to clarify",
  )
  .replaceAll(
    "Use `request_user_input` before proceeding",
    "Use `request_user_input` when it is available in Plan mode, otherwise ask the same concise plain-text question, before proceeding",
  )
  .replaceAll(
    "via the `request_user_input` tool",
    "through `request_user_input` when it is available in Plan mode, otherwise through the same concise plain-text question",
  )
  .replaceAll(
    "the `request_user_input` tool itself fails",
    "an available `request_user_input` call and its plain-text fallback both fail",
  )
  .replaceAll(
    "the gate's `request_user_input` fails as a tool",
    "the gate's available `request_user_input` call and plain-text fallback both fail",
  )
  .replaceAll(
    "the Phase 8 `request_user_input` fails as a tool",
    "the Phase 8 available `request_user_input` call and plain-text fallback both fail",
  )
  .replaceAll(
    "an `request_user_input`",
    "a `request_user_input`",
  );

const convertToolLanguage = (text) => text
  .replaceAll("apply Edit calls", "apply `apply_patch` edits")
  .replaceAll("Each Edit's `old_string`", "Each patch's old text")
  .replaceAll("a single Edit", "a single patch hunk")
  .replaceAll("multiple Edit calls", "multiple patch hunks")
  .replaceAll("Apply Edits", "Apply patch hunks")
  .replaceAll("post-Edit state", "post-patch state")
  .replaceAll("Edit calls", "patch hunks")
  .replaceAll("Edit call", "patch application")
  .replaceAll("the Edit error", "the patch error")
  .replaceAll("Edits apply incrementally", "patch hunks apply incrementally")
  .replaceAll("perform no Edit calls", "apply no patch hunks")
  .replaceAll("does not call Write", "does not replace the file wholesale")
  .replaceAll("Do not call Write.", "Do not replace the file wholesale.")
  .replaceAll("Use Read once on v1, then Edit", "Inspect v1 once, then use `apply_patch`")
  .replaceAll("Use Read once on `report_path`", "Inspect `report_path` once")
  .replaceAll("subsequent updates use Edit only", "subsequent updates use `apply_patch` only")
  .replaceAll("Write-once fallback", "single whole-file-write fallback")
  .replaceAll("Edit-in-place", "`apply_patch`-in-place")
  .replaceAll("no Edit", "no patch")
  .replaceAll("applies Edits", "applies patch hunks")
  .replaceAll("Edit failure", "patch failure")
  .replaceAll("Edit-failure", "patch-failure")
  .replaceAll("one additional Read", "one additional file inspection")
  .replaceAll("Use Read, Edit,", "Use `exec_command`, `apply_patch`,")
  .replaceAll("For each finding resolved from context or by interview, Edit the report file in place", "For each finding resolved from context or by interview, use `apply_patch` to edit the report file in place")
  .replaceAll("via a second Edit", "via a second patch hunk")
  .replaceAll("anchored Edit", "anchored `apply_patch` edit")
  .replaceAll("and Edit the corresponding", "and use `apply_patch` to edit the corresponding")
  .replaceAll("in-place Edits", "in-place `apply_patch` edits")
  .replaceAll("multiple Edits", "multiple patch hunks")
  .replaceAll("Edit only the body", "Use `apply_patch` only on the body")
  .replaceAll("foreground Bash timeout", "foreground command timeout")
  .replaceAll("an offset Read", "a bounded inspection")
  .replaceAll("in Bash", "through `exec_command`")
  .replaceAll("`acceptEdits` permission mode does not enforce a per-path restriction at the platform level", "The built-in Codex agent role does not enforce a per-path write restriction")
  .replaceAll("`acceptEdits` does not enforce a per-path restriction at the platform level", "The built-in Codex agent role does not enforce a per-path write restriction")
  .replaceAll("`acceptEdits`", "the built-in Codex agent role")
  .replaceAll("The The built-in Codex", "The built-in Codex")
  .replaceAll("an patch failure", "a patch failure")
  .replaceAll("Write once", "replace the file once")
  .replaceAll("Glob, Grep", "`rg --files`, `rg`")
  .replaceAll("read-only Bash", "read-only shell commands through `exec_command`")
  .replaceAll("via Bash", "through `exec_command`");

const convertText = (text) => convertToolLanguage(convertQuestions(convertCommandsAndPaths(text)));

const walkFiles = (directory) => {
  const files = [];
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) files.push(...walkFiles(path));
    else files.push(path);
  }
  return files;
};

assertInsideRepository(outputRoot);
if (existsSync(outputRoot)) rmSync(outputRoot, { recursive: true, force: true });
mkdirSync(outputRoot, { recursive: true });

cpSync(join(repositoryRoot, "skills"), join(outputRoot, "skills"), { recursive: true });

for (const path of walkFiles(join(outputRoot, "skills"))) {
  const rel = relative(outputRoot, path).split(sep).join("/");
  // Already copied byte for byte above.
  if (verbatimFiles.includes(rel)) continue;
  let text = readFileSync(path, "utf8");
  if (path.endsWith(`${sep}SKILL.md`)) text = convertFrontmatter(text);
  text = convertText(text);
  writeFileSync(path, text, "utf8");
}

// Keep the source edition's settings, fallback paths and depth controls out of
// the direct Codex route. Guard each change after normal command/path conversion.
const adaptSkill = (rel, edits) => {
  const path = join(outputRoot, "skills", rel);
  let text = readFileSync(path, "utf8");
  for (const [before, after, label] of edits) {
    text = replaceRequired(text, before, after, `${rel} ${label}`);
  }
  writeFileSync(path, text, "utf8");
};

// All four direct routes share collection and recovery. Keep this outside Ground rules,
// which the separate consultation route copies verbatim into its assignment.
const coordination = [
  "## Coordinating assignments",
  "",
  "- Start ready independent assignments together, in waves as slots open. Honour the skill's prerequisites, role limits and isolation rules. For each fresh start, including confirmation, call `collaboration.spawn_agent` directly with the complete request in `../detect-harness/SKILL.md`. Keep a single writer per output, including records, caches and generated files. Protect readers' inputs until they finish or give them an isolated copy where permitted.",
  "- Put applicable access, tool and command limits in the task itself, even for the read-only inventory. Carry them into retries and corrections. Ask agents to flag any departure with their result. Identify the root of each input and output. Resolve workstream-relative references such as `prompts/` under the chosen workstream. Pass verified paths to later owners.",
  "- In `state.md` and the existing assignment records, link each task and attempt to its owner and handle, requested settings, write scope, current inputs and decisions, proof due and who needs it. Update at material changes. Point to command handles, returns and evidence where they already live. Before the step opens keep this in session only.",
  "- Use `collaboration.send_message` to steer a running owner. It cannot wake an idle agent. Use `collaboration.followup_task` for a clarification, gap or correction on that assignment when the settings still fit, including after the agent finishes. Check which request the return actually answers. Start fresh for different settings, an unrecoverable assignment or independent verification, challenge or review.",
  "- Collect each update once. `collaboration.wait_agent` can return on one update, user input or timeout. `collaboration.list_agents` exposes only the latest state. Continue independent work or wait for the next result. Avoid polling files for progress. Collect a yielded `exec_command` by handle with `write_stdin` through exit. Never restart merely because a wait ended.",
  "- A message, interrupt, timeout or idle status releases no file. Match the start and handle to the records. Confirm the writer has finished, collect exits and check observed commands and effects against the grant. Disclose deviations and reconcile affected evidence before reliance or explicit transfer. If acceptance or outstanding writes remain uncertain, hold overlapping work. Never discard someone else's changes.",
  "- On steering, hold affected work and its consumers. Follow the skill's decision and consent rules. Only an actual owner answer can change an owner decision. A pending question grants nothing. On withdrawal, stop affected actions and account for existing effects. Trace changed inputs through dependent conclusions, including shared configuration. Keep independent evidence and mark obsolete returns excluded, even a late pass. Recheck the affected chain on its current inputs.",
  "- After compaction recover the same step, pins, assignments, decisions, pending questions, handles and actual outputs from the records and live state. Re-resolve a lost tier cache separately. Reconcile uncertain starts, results and ownership before repeating anything. Compaction alone starts no new step or confirmation. A later invocation follows the skill's normal opening and resume rules.",
  "- Before releasing a dependency, check the matching attempt's inputs, result, changes, command output and exit as applicable, and the required independent outcomes. Share evidence by path and reuse valid checks. Account for every required result before the skill's decision point. If one is unavailable, use the skill's disclosure rule only where it permits proceeding. Otherwise stop and explain the gap. Close at the requested skill's hand-off.",
].join("\n");

adaptSkill("ws-shared/orchestration.md", [
  ["## Guarantees\n", `${coordination}\n\n## Guarantees\n`, "assignment lifecycle"],
  ["The SKILL.md's orchestration sentence names the route: the orchestration facility it names, or direct subagents.",
    "Use direct subagents. Keep the skill's own checks before confirmation and its order of work.", "route"],
  ["Facility agents run in the background; everything put to the user",
    "Everything put to the user", "question owner"],
  ["resolve tiers with detect-harness, then spawn one Tier-3 support agent",
    "resolve tiers and applicable overrides with detect-harness, then spawn one Tier-3 support agent", "confirmation"],
  [/If the orchestration facility cannot spawn it, retry with direct subagents.*never run solo\./,
    "Apply the detector's recovery rules even here. If delegation or the required settings remain unavailable, explain why the guarantees cannot be met and stop. Never run solo.", "confirmation failure"],
  [/It counts roles by their settings,.*?(?= Soft cap about)/,
    "Reserve slots before dispatch. Count each distinct team role once if any of its agents is started with or shown to use Tier-1's mapped model at `high` or `xhigh`, including promotions and verifiers. Keep that charge through retries, reassignments, waves and a resumed step. A fourth such role needs a different allocation even at `high`, unless an explicit override forces the excess. Disclose unexpected excess, apply the detector's mismatch rule and replan remaining starts.", "role count"],
  [/^- Apply each role's tier model,.*Add no tier-pinned agent definitions\.$/m,
    "- Read `../detect-harness/SKILL.md` before the first start and apply its complete-pair, recovery and reporting rules throughout. Add no tier-pinned agent definitions.", "settings"],
  ["It beats every default, the Tier-1 ceiling included.",
    "Apply it within the detector's permitted range. Disclose any excess over the ceiling it requires. A change to Tier-1 settings alone authorises no extra promotions.", "override"],
  ["effort requested (`inherited` or `default` where so; where a role's assignments differ, each level comma-separated)",
    "effort requested (list differing levels comma-separated)", "requested effort"],
  ["the template's `## Run record` holds it.",
    "use the template's `## Run record` or the implementation state. Keep attempt details and applied settings separately in state. Mark missing readback unknown. Read older `inherited`, `default` and lower efforts as history only.", "record"],
]);

for (const skill of ["scope-envelope", "scope-review", "scope-code-review"]) {
  adaptSkill(`${skill}/assets/report-template.md`, [
    ["Route: {orchestration facility | direct subagents}", "Route: direct subagents", "direct route"],
    ["{resolved model} -- effort {level | inherited | default}",
      "{requested model(s)} -- effort {high | xhigh | both comma-separated}", "team settings"],
    ["Not verified: {what could not run, and the ids it leaves open or marked (unverified) | none}",
      "Not verified: {what could not run, and the ids it leaves open or marked (unverified) | none}[ -- child settings unknown: {roles and fields}]", "readback"],
  ]);
}

adaptSkill("scope-code-review/SKILL.md", [
  ["verifiers run at their tier's baseline effort unless one takes a promoted slot,",
    "apart from a permitted explicit override (`## Depth level`), verifiers run at their tier's baseline effort unless one takes a promoted slot,", "verifier baseline"],
  [/^  - per-agent effort below what .*never the verifiers;$/m,
    "  - reduce a discretionary `xhigh` to `high` for the sceptic, specialists or revision reviewer, subject to the floor above. Keep the sceptic on Tier-1's model. Never reduce a verifier's effort or a binding setting.", "medium effort"],
  [/ On a route with no per-agent effort control,.*only the other levers move\./,
    " No depth permits a child effort outside `high` and `xhigh`.", "depth range"],
  ["beats the level on every setting it names", "beats the level on every permitted setting it names", "depth override"],
]);
adaptSkill("scope-code-review/assets/report-template.md", [
  ["[ -- no per-agent effort control on this route: the effort lever[ and promotions] do not apply]", "", "depth disclosure"],
]);

// Each skill requests delegation itself. Its local directions supplement the shared rule.
const orchestrationSentence = "Use the `Workflow` tool to run the agents where it is available; otherwise spawn subagents directly.";
const directRoute = "Spawn the agents directly as subagents (route: direct subagents). Follow `../ws-shared/orchestration.md`, including `## Coordinating assignments`.";
for (const [skill, directions] of [
  ["scope-envelope", "Use E4–E7 to reconcile independent outcomes in the ledger before the fresh revision. No writing probes."],
  ["scope-review", "Keep R3–R8 in force. In a closing review, prepare the commitment list before the team starts and settle every row before synthesis."],
  ["scope-implement", "Coordinate design, implementation, integration and verification. Read `../scope-implement/orchestration-codex.md` before the first spawn."],
  ["scope-code-review", "Apply K1 before tier resolution. Read `../scope-code-review/orchestration-codex.md` before the first spawn."],
]) {
  adaptSkill(`${skill}/SKILL.md`, [
    [orchestrationSentence, `${directRoute} ${directions}`, "orchestration-tool sentence"],
  ]);
}

// Only these two routes have generated-only references and the asynchronous question fallback.
const writeRoute = (skill, lines) => {
  const text = [
    "# Codex orchestration",
    "",
    "Use `../ws-shared/orchestration.md` for dispatch, steering and acceptance. All agents share one checkout, sandbox and approval policy. There is no per-agent isolation or file lock.",
    "",
    ...lines,
    "- Where `request_user_input` is unavailable (Default mode), ask through `request_user_input_async` where it is exposed, before plain text. It returns at once and the answer arrives later as a new user message. Only work that depends on the answer waits for it.",
  ].join("\n");
  writeFileSync(join(outputRoot, "skills", skill, "orchestration-codex.md"), text + "\n", "utf8");
};

writeRoute("scope-implement", [
  "- Use `state.md` for work in progress. Keep `gates.md` for the outcomes and settlements in `## Records`. The pre-check only determines what needs building.",
  "- When the owner revises a requirement, record the answer as taken under the decision log rules, including any supersession. Link affected gates without editing the brief. Revisit the proof for those gates and their consumers after the last relevant change, including integration and regeneration.",
  "- When handing work to a verifier or integrator, record the hand-off in `state.md` or the assignment record and pass it in the brief. Include accepted checks (command, output path and exit status), the exact source and test versions and other relevant inputs, and what still needs independent proof. Have behaviour verifiers cite the evidence they use, inspect source and test coverage and run their own probes.",
  "- Pass this rule to everyone running checks. Compare the checks actually executed across roles and checkpoints, including those inside wrappers. Reuse passing results on matching inputs. Repeat only for a distinct obligation, doubtful evidence, changed or uncertain inputs (including hook effects) or failure recovery. Record why each repeat was needed and what it resolves.",
  "- Keep blinded instruction traces and independent challenges. Pause writers for orchestrator-only checkpoints. Apply `## Delivery`'s completeness checks before each checkpoint and the hand-off. Preserve the Git, live verification and partial-stop rules.",
  "- At final integration cover both `cheap` and `full`. Run a command common to both once on identical inputs and cite its result for each tier. Respect gates that depend on the index or HEAD. Compare staged and committed contents with the checked tree. A commit alone never triggers another battery.",
]);
writeRoute("scope-code-review", [
  "- Keep the pinned subject and completed plan fixed except for K6's adopted coverage amendments. Track returns and later settings changes in `state.md` and agent records. Report the actual allocation. Use the skill's routing and stops if work no longer fits the plan.",
  "- Follow K6–K7. Only the medium coverage lever lets coverage overlap wave one. It leaves the battery and mapped-test prerequisites in place. Run added tests before their wave. Pass the shared rule on yielded commands to the test-run owner. Serialise writes to any shared copy. Use the disposable-copy branch of the isolation rule for every writing probe.",
  "- Reconcile the index, calibration, outcomes and read manifests across all waves under K8–K9. Preserve the independent revision and final anchor check before save.",
]);
for (const dir of ["scope-code-review", "scope-consultant", "scope-envelope", "scope-implement", "scope-review", "ws-create", "ws-shared"]) {
  for (const path of walkFiles(join(outputRoot, "skills", dir))) {
    if (/workflow/i.test(readFileSync(path, "utf8"))) {
      throw new Error(`Orchestration-tool wording survived conversion: ${relative(repositoryRoot, path)}`);
    }
  }
}

const interviewSkillPath = join(outputRoot, "skills", "run-interview", "SKILL.md");
let interviewSkill = readFileSync(interviewSkillPath, "utf8");
interviewSkill = replaceRequired(
  interviewSkill,
  /^description:.*$/m,
  "description: 'Presents open questions interactively through the Codex question surface; every option list includes keep-current behaviour and marks exactly one option Recommended.'",
  "run-interview description",
);
interviewSkill = replaceRequired(
  interviewSkill,
  "Every option list must follow these rules. This skill is the canonical statement of the option-list rules; they apply to every interview surface -- `request_user_input`, ad-hoc prompts in commands, skills, and subagents -- not only to flows that route through `$ace:run-interview`:",
  "Use `request_user_input` when it is exposed in Plan mode. It accepts at most three questions per call and two or three mutually exclusive options per question; put the single `(Recommended)` option first and include keep-current behaviour as one of the options. When the tool is unavailable in Default mode, ask the same question in concise plain text with the same ordered options, the same `(Recommended)` marker, and an explicit invitation for a free-form alternative. Tool availability changes presentation only, never the decision shape.\n\nEvery option list must follow these rules. This skill is the canonical statement of the option-list rules; they apply to every Codex interview surface -- `request_user_input`, its plain-text fallback, and ad-hoc prompts in skills and subagents -- not only to flows that route through `$ace:run-interview`:",
  "run-interview option-list rules pointer",
);
interviewSkill = replaceRequired(
  interviewSkill,
  "- Mark exactly one option `(recommended)`, or state explicitly that no recommendation is given.",
  "- Put the single option labelled `(Recommended)` first, or state explicitly that no recommendation is given.",
  "run-interview recommended-option ordering",
);
writeFileSync(interviewSkillPath, interviewSkill, "utf8");

const sharedInterviewPath = join(outputRoot, "skills", "ws-shared", "interview.md");
let sharedInterview = readFileSync(sharedInterviewPath, "utf8");
sharedInterview = replaceRequired(
  sharedInterview,
  "Use `request_user_input` when it is available in Plan mode; otherwise ask the same question in concise plain text to present open questions interactively.",
  "Use `request_user_input` when it is available in Plan mode; otherwise ask the same questions in concise plain text.",
  "shared interview question surface",
);
sharedInterview = replaceRequired(
  sharedInterview,
  "provide 2-4\nanswer options",
  "provide 2-3\nanswer options",
  "shared interview option count",
);
sharedInterview = replaceRequired(
  sharedInterview,
  "If there are more questions than the tool supports per call",
  "If there are more than three questions",
  "shared interview batching threshold",
);
writeFileSync(sharedInterviewPath, sharedInterview, "utf8");

const detectPath = join(outputRoot, "skills", "detect-harness", "SKILL.md");
let detect = readFileSync(detectPath, "utf8");
// Keep common instructions and the Codex contract. Don't silently strip a new section
// between the two contracts or accept a duplicate boundary.
const lines = detect.split("\n");
// Keep line numbers for the cut, but ignore examples, including copies of the boundaries.
let closingFence;
const prose = lines.map((line) => {
  if (closingFence) {
    if (closingFence.test(line)) closingFence = null;
    return "";
  }
  const fence = line.match(/^ {0,3}(`{3,}(?=[^`]*$)|~{3,})/)?.[1];
  if (!fence) return line;
  closingFence = new RegExp(`^ {0,3}${fence[0]}{${fence.length},}[ \\t]*$`);
  return "";
});
const claudeConsumer = "### Claude consumers";
const codexConsumer = "### Codex consumers";
const start = prose.indexOf(claudeConsumer);
const end = prose.indexOf(codexConsumer);
// Count ATX headings and Setext underlines following text, excluding standalone rules.
const headings = prose.slice(start + 1, end).filter((line, i, section) =>
  /^ {0,3}#{1,6}(?:[ \t]|$)/.test(line) || (i > 0 && section[i - 1].trim() && /^ {0,3}(?:=+|-+)[ \t]*$/.test(line)));
if (start < 0 || end <= start || start !== prose.lastIndexOf(claudeConsumer) || end !== prose.lastIndexOf(codexConsumer)
    || headings.join("\n") !== "#### Effort policy\n#### Workflow `--model` arguments") {
  throw new Error("Expected adjacent Claude and Codex consumer sections in detect-harness.");
}
detect = [...lines.slice(0, start), ...lines.slice(end)].join("\n");
for (const [before, after, label] of [
  [/^description:.*$/m, "description: \"Prints the Codex agent model and reasoning-effort mapping for the suite's three capability tiers, read from models.md beside this skill. Invoke before selecting delegate settings when no valid cached resolution is present; see the cache check for reuse and invalidation rules.\"", "detect-harness description"],
  [/On Claude:\n\n```\n[\s\S]*?```\n\n(?=On Codex:)/, "", "detect-harness Claude output block strip"],
  ["Match Claude Code to `### Claude` and Codex to `### Codex`.", "Match Codex to `### Codex`.", "detect-harness Claude section match strip"],
  ["using `claude` or `codex`", "using `codex`", "detect-harness success label"],
  ["Each Claude entry must provide one non-empty spawn\n   alias and one non-empty effort value; parenthesized reference IDs are not spawn\n   values. Each Codex entry", "Each entry", "detect-harness Claude entry rule strip"],
]) {
  detect = replaceRequired(detect, before, after, label);
}
writeFileSync(detectPath, detect, "utf8");

const modelsPath = join(outputRoot, "skills", "detect-harness", "models.md");
let models = readFileSync(modelsPath, "utf8");
// The strip below removes everything from `### Claude` to `### Codex`; a section inserted
// between them would vanish silently, so refuse any further heading inside that span.
const claudeBlock = models.match(/\n### Claude\n([\s\S]*?)(?=\n### Codex\n)/);
if (claudeBlock && /^#{1,3} /m.test(claudeBlock[1])) {
  throw new Error("Expected `### Claude` to sit directly before `### Codex`, with no heading between them (models Claude tier block strip).");
}
for (const [before, after, label] of [
  ["Data file for `$ace:detect-harness` (`../detect-harness/SKILL.md`),", "Data file for `$ace:detect-harness` (`SKILL.md`),", "models data-file self reference"],
  ["\nOn each harness a tier maps to a model and a baseline effort: on Claude a model alias and an\neffort level, on Codex a model and a reasoning effort.", " Each\ntier maps to a model and a baseline reasoning effort.", "models per-harness tier preamble"],
  [/\n### Claude\n[\s\S]*?(?=\n### Codex\n)/, "", "models Claude tier block strip"],
]) {
  models = replaceRequired(models, before, after, label);
}
writeFileSync(modelsPath, models, "utf8");

// Every file held equal must reach the edition equal to its source. Line endings aside: the
// conversion normalises CRLF, so on an LF checkout this is byte equality.
const sameText = (a, b) => a.replace(/\r\n/g, "\n") === b.replace(/\r\n/g, "\n");
// The lines after the one line equal to `heading`, up to the next line starting `## `.
const sectionOf = (text, heading) => {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const starts = lines.flatMap((line, index) => (line === heading ? [index] : []));
  if (starts.length !== 1) throw new Error(`Expected exactly one ${heading} heading, found ${starts.length}.`);
  const rest = lines.slice(starts[0] + 1);
  const end = rest.findIndex((line) => line.startsWith("## "));
  return (end < 0 ? rest : rest.slice(0, end)).join("\n");
};
const heldDiffers = (label) => new Error(`Codex edition differs from its source in a file held equal to it: ${label}`);
for (const rel of [...verbatimFiles, ...invariantFiles]) {
  const source = join(repositoryRoot, ...rel.split("/"));
  if (!existsSync(source)) throw new Error(`Held-equal source missing: ${rel}`);
  if (!sameText(readFileSync(source, "utf8"), readFileSync(join(outputRoot, ...rel.split("/")), "utf8"))) throw heldDiffers(rel);
}
for (const [rel, heading] of invariantSections) {
  const source = readFileSync(join(repositoryRoot, ...rel.split("/")), "utf8");
  const edition = readFileSync(join(outputRoot, ...rel.split("/")), "utf8");
  if (sectionOf(source, heading) !== sectionOf(edition, heading)) throw heldDiffers(`${rel} ${heading}`);
}

const generatedFiles = walkFiles(outputRoot).length;
console.log(`Generated ${generatedFiles} Codex edition files under ${outputRoot}.`);
