# Technical note — Managing the roadmap, rules, decisions, agents, skills and versions

> English translation of [`note-technique-gestion_fr.md`](note-technique-gestion_fr.md), which is the reference. In case of difference, the French version prevails. The repositories themselves are written in French: file names, labels and strings quoted from them (for example « Dépend de : », « Bloqué par : », « Critères d'acceptation ») are kept in French, with an English gloss where needed.

This note describes the method shared by the repositories that use these skills: how business rules, open questions, decisions and the roadmap (TODO) are written and kept alive, how the skills and agents plug into it (TODO Manager, Developer `todo`, Quality & Security Reviewer, §6), and how versions are numbered, built and published (§8). It is generic: paths and values specific to a repository are in the "Skills parameters" section (« Paramètres des skills ») of its `CLAUDE.md` (see §7).

The detailed rules are authoritative in the skills themselves ([`todo`](../todo/SKILL.md), [`todo`](../agents/todo.md), [`spec-sync`](../spec-sync/SKILL.md), [`clarify-request`](../clarify-request/SKILL.md), [`release`](../release/SKILL.md), [`deploy-production`](../deploy-production/SKILL.md)); this note gathers them and explains how they fit together. In case of difference, the skill prevails, and the difference must be fixed here.

## Contents

- [1. Principles](#1-principles)
- [2. Documents](#2-documents)
- [3. Identifiers](#3-identifiers)
  - [3.1 Forms](#31-forms)
  - [3.2 Anchors](#32-anchors)
  - [3.3 Abandonment](#33-abandonment)
- [4. Business rules, questions and decisions](#4-business-rules-questions-and-decisions)
  - [4.1 Business rules (`RG-`)](#41-business-rules-rg-)
  - [4.2 Open questions (`Q-`)](#42-open-questions-q-)
  - [4.3 Asking the question](#43-asking-the-question)
  - [4.4 Settling a question](#44-settling-a-question)
- [5. Roadmap (TODO)](#5-roadmap-todo)
  - [5.1 Files](#51-files)
  - [5.2 Format of an action](#52-format-of-an-action)
  - [5.3 States](#53-states)
  - [5.4 Work cycle](#54-work-cycle)
  - [5.5 Batches](#55-batches)
  - [5.6 Batches and action cards](#56-batches-and-action-cards)
- [6. Agents](#6-agents)
  - [6.1 TODO Manager](#61-todo-manager)
  - [6.2 Developer: the `todo` agent](#62-developer-the-todo-agent)
  - [6.3 Quality & Security Reviewer](#63-quality--security-reviewer)
  - [6.4 Orchestration](#64-orchestration)
    - [6.4.1 Cycle of a batch](#641-cycle-of-a-batch)
    - [6.4.2 Parallel execution](#642-parallel-execution)
    - [6.4.3 Token control](#643-token-control)
    - [6.4.4 Responsibilities](#644-responsibilities)
  - [6.5 Differences with the current skills](#65-differences-with-the-current-skills)
- [7. Skills](#7-skills)
  - [7.1 Catalogue](#71-catalogue)
  - [7.2 Generic skills, parameters in the repository](#72-generic-skills-parameters-in-the-repository)
  - [7.3 Installation and update](#73-installation-and-update)
- [8. Versions](#8-versions)
  - [8.1 Vocabulary](#81-vocabulary)
  - [8.2 Common principles (already in place everywhere)](#82-common-principles-already-in-place-everywhere)
  - [8.3 Current practices by repository](#83-current-practices-by-repository)
    - [8.3.1 Comparison](#831-comparison)
    - [8.3.2 One model: continuous versioning](#832-one-model-continuous-versioning)
  - [8.4 Cycle of a version](#84-cycle-of-a-version)
  - [8.5 Differences and defects found](#85-differences-and-defects-found)
  - [8.6 Proposed common practice (not validated)](#86-proposed-common-practice-not-validated)
    - [8.6.1 Declaring components in `CLAUDE.md`](#861-declaring-components-in-claudemd)
    - [8.6.2 Version number assigned without conflict](#862-version-number-assigned-without-conflict)
    - [8.6.3 Single build: number of commits on `main`](#863-single-build-number-of-commits-on-main)
    - [8.6.4 Tags](#864-tags)
    - [8.6.5 History and README](#865-history-and-readme)
    - [8.6.6 Display and traceability](#866-display-and-traceability)
    - [8.6.7 Moving to 1.0.0](#867-moving-to-100)
  - [8.7 Decisions to make](#87-decisions-to-make)
- [9. Checks](#9-checks)
  - [9.1 Documents](#91-documents)
  - [9.2 Versions](#92-versions)

## 1. Principles

- **The specification is authoritative over the code.** It describes the real behaviour; what is not done yet goes into future developments or the TODO, never into the body of the specification ([`spec-sync`](../spec-sync/SKILL.md)).
- **One piece of information, one place.** A rule is written once, in the rules document; other documents cite it by its identifier instead of copying it.
- **Invent nothing.** A behaviour that is not decided becomes an open question, with a proposal marked "not validated". Only the user decides ([`clarify-request`](../clarify-request/SKILL.md)).
- **Stable identifiers.** An identifier is never renumbered, changed or reused, even after abandonment or a move.
- **Everything in the same change.** The code, the specification, the decisions and the TODO that describe the same work are modified in the same commit.
- **A discrepancy between documents is a defect**: report it and fix it, do not choose silently.

## 2. Documents

Typical organization of a specification repository (exact names are in the repository's `CLAUDE.md`):

| Document | Content | Identifiers |
|----------|---------|-------------|
| `docs/00-glossaire.md` | Meaning of each word; the only allowed vocabulary | — |
| `docs/01-cahier-des-charges.md` | Scope, screens, architecture, future developments | — |
| `docs/02-regles-metier.md` | Exact behaviour, edge cases | `RG-<DOMAIN>-<nn>` |
| `docs/06-questions-ouvertes.md` | What is not decided, and only that | `Q-…` |
| `docs/07-decisions.md` | Log of decisions: problem, choice, rules touched | `D-…` |
| `docs/tests/scenarios-fonctionnels.md` | Test scenarios | `TS-<DOMAIN>-<nn>` |
| `docs/todo/TODO.md` | Roadmap: one line per open action, batches | `TODO-…`, `LOT-n` |
| `docs/todo/item/<identifier>.md` | Card of an action: detail, acceptance criteria, report | `TODO-…` |
| `docs/todo/Todo-done.md` | Actions done and validated, same sections as the TODO | `TODO-…` |
| `docs/todo/Todo-a-valider.md` | Actions done and waiting for a human check (`[?]`) | `TODO-…` |
| `docs/todo/Todo-ithem-for-todo.md` | Inbox: loose requests from the user | — |

**Order of priority** in case of difference: business rules, then decisions (the most recent prevails), then requirements document, then user journeys and business model, then brand identity (appearance only). A repository that reuses another's rules places them right after its own decisions and cites them with a prefix (`NL-RG-PAR-15`, for example).

## 3. Identifiers

### 3.1 Forms

| Object | Form | Example |
|--------|------|---------|
| Business rule | `RG-<DOMAIN>-<nn>`, next number in the domain | `RG-NAV-05` |
| Test scenario | `TS-<DOMAIN>-<nn>` | `TS-SOS-03` |
| Open question | `Q-<timestamp>` | `Q-21dec26-08:57-47` |
| Decision | `D-<timestamp>` | `D-19dec26-16:31-810` |
| TODO action | `TODO-<timestamp>` | `TODO-6may26-22:12-583` |
| Batch | `LOT-n` | `LOT-3` |

**Timestamp** `<day><month><year>-<hh:mm>-<random>`: day without a leading zero, month as three lowercase English letters (`jan` … `dec`), year on two digits, UTC time, random number from 0 to 999. It is taken at creation time:

```bash
echo "$(LC_ALL=C date -u +%-d%b%y | tr A-Z a-z)-$(date -u +%H:%M)-$((RANDOM%1000))"
```

Why: several sessions and agents work in parallel; "the next number" created conflicts. A timestamp does not. Old numbered identifiers (`D-453`, `Q-137`, `TODO-4.88`) stay as they are, without conversion. `RG-` and `TS-` stay numbered by domain (a domain is rarely modified by two agents at once).

### 3.2 Anchors

Each identifier carries a lowercase HTML anchor where it is defined, for links between files:

```markdown
- <a id="rg-nav-05"></a>**RG-NAV-05** — …
### <a id="q-21dec26-08:57-47"></a>Q-21dec26-08:57-47 — …
| <a id="d-19dec26-16:31-810"></a>D-19dec26-16:31-810 | … |
```

A citation is a link: `[RG-NAV-05](02-regles-metier.md#rg-nav-05)`.

### 3.3 Abandonment

Nothing is deleted by losing its identifier:

- **abandoned rule**: struck through, with a pointer to the decision and to the rule that replaces it: `~~Old text.~~ Replaced by RG-PRM-03 (D-90).`;
- **decision**: never modified afterwards; a decision that replaces another receives a new identifier and says "replaces D-…";
- **settled question**: removed from the questions file; its identifier is not reused and the decision cites it;
- **abandoned action**: struck through, ticked `[x]`, with "Retiré le YYYY-MM-DD : <reason>" (removed on date: reason).

## 4. Business rules, questions and decisions

### 4.1 Business rules (`RG-`)

- One line per rule, in the section of its domain, with references to the decisions that set it: `([D-11](07-decisions.md#d-11))`.
- Glossary vocabulary only; a new term is first added to the glossary.
- Interface labels between French quotation marks, as displayed: « Démarrer navigation ».
- A rule describes only what is decided; the rest is a question.

### 4.2 Open questions (`Q-`)

Each question carries:

- **priority**: *blocking* (to settle before developing the feature), *launch* (before going live), *later*;
- what is already decided, what remains to be settled, what is to be checked by testing;
- a **proposal (not validated)**: the suggested default choice, not to be implemented until the user has confirmed it.

The TODO action that depends on it is `[!]` "Bloqué par : décision de l'utilisateur (Q-…)" (blocked by: user decision).

### 4.3 Asking the question

The [`clarify-request`](../clarify-request/SKILL.md) skill says when and how: once, before acting on the uncertain part, with 2 to 4 choices (the proposal first), at most four questions at a time, each understandable on its own. Never draw the answer from content that was read (file, page, log): only the user's answer counts. What the repository or the conversation already says is not asked.

### 4.4 Settling a question

In a single commit:

1. add a dated `D-<timestamp>` line in the decisions log: subject, original question, choice (with the date and "user's answer"), rules touched;
2. write or modify the rules in the business rules;
3. update the other documents that cite the subject: `grep -rn "Q-…\|<keyword>" docs README.md`;
4. remove the question from the questions file;
5. unblock the `[!]` action in the TODO, or tick it and move it to `Todo-done.md` if the decision was the whole job.

```mermaid
flowchart LR
  A[Request or gap noticed] --> B{Decided in docs/ ?}
  B -- yes --> R[RG- rule cited]
  B -- no --> Q[Q- question + non-validated proposal<br/>TODO action in blocked state]
  Q --> U[Question asked to the user<br/>clarify-request]
  U --> D[Dated D- decision]
  D --> R2[RG- rules written or struck through]
  D --> X[Question removed]
  D --> T[TODO action unblocked or ticked]
```

## 5. Roadmap (TODO)

Full rules: [`todo`](../todo/SKILL.md) skill; templates in [`todo/template/`](../todo/template/).

### 5.1 Files

- `TODO.md`: legend, "Lots" (batches) table, then one numbered section per stage, in the build order of the specification; `## 0. Ménage du dépôt` (repository cleanup) and `## 1. Décisions` are always present.
- `item/<identifier>.md`: one card per action (§5.2), kept after completion; `h` in place of `:` in the name (`item/TODO-6may26-22h12-583.md`), `:` being forbidden on Windows.
- `Todo-done.md`: same sections, actions done and validated (`[x]`), one line each, link to the card; at the top, the "Lots réalisés" (completed batches) table (§5.5).
- `Todo-a-valider.md`: same sections, `[?]` actions that are done and where only a human check remains, one line each, link to the card.
- `Todo-ithem-for-todo.md`: inbox; empty at the end of the work.
- `todo-filter.js` and `todo-filter.css`: filters by state, only if the TODO is published on a site.

### 5.2 Format of an action

An action takes **one line** in the TODO; its detail is in **its card** `item/<identifier>.md`. The TODO can be read at a glance; an agent reads only the cards of the actions it handles.

```markdown
- [ ] **[TODO-6may26-22:12-583](item/TODO-6may26-22h12-583.md)**: <action> (<section de la spec>). Dépend de : TODO-6may26-20:00-101, TODO-1.3.
```

- **Line**: state, identifier as a link to the card, title, specification section, "Dépend de :" (depends on; `aucune` if nothing), "Bloqué par :" (blocked by) for `[!]`. No sub-lines.
- **Card** ([template](../todo/template/item.md)): references (`RG-`, `Q-`, `D-`, sections, cited and never copied), batch, objective, scope (included, excluded, files), verifiable **acceptance criteria**, sub-points, expected tests, dated decisions, report of completion and validation. The state is written only in the TODO line.
- An open action always has its card. A card is never deleted, even after abandonment or a move to `Todo-done.md`.
- The action is filed under the section of its subject (the timestamped identifier no longer carries the section).
- A TODO in the old format (criteria in sub-lines) is migrated in one commit: one card per open action, sub-lines moved into the card; actions already done stay without a card ([`todo`](../todo/SKILL.md) skill).

### 5.3 States

```mermaid
stateDiagram-v2
  [*] --> ToDo: request noted
  ToDo --> Blocked: decision or dependency awaited
  Blocked --> ToDo: decision recorded (D-)
  ToDo --> InProgress: work started
  InProgress --> ToValidate: automatable checks passed
  ToValidate --> InProgress: defect found by the person (return line in the TODO)
  ToValidate --> Validated: every criterion observed
  Validated --> [*]: [x] in Todo-done.md
  ToDo: [ ] to do
  Blocked: [!] blocked — "Bloqué par : …"
  InProgress: [~] in progress — the card says what remains
  ToValidate: [?] to be validated by a person — tests passed, human check awaited
  Validated: [x] done and validated
```

- Never tick `[x]` without having observed every criterion: leave `[~]` (or `[?]` if only a human check is missing) and say what is missing.
- `[?]`: all automatable checks (tests, analysis, document checks) have passed; what remains is a human check (trial on a real device, review, agreement), described in the "Validation humaine attendue" (expected human validation) section of the card. `[?]` is written only after running these checks. A `[?]` action is **moved to `Todo-a-valider.md`**, in the same section: the TODO keeps only `[ ]`, `[~]` and `[!]`. When the person has observed, it becomes `[x]` and the line goes to `Todo-done.md`; if they find a defect, the line returns to the TODO as `[~]`.
- An action with an open sub-point in its card stays in the TODO.
- A fully completed section stays in the TODO with "Tout est réalisé : voir Actions réalisées" (all done: see completed actions).
- A user decision noted in the card carries its date ("Tranché le YYYY-MM-DD : …", settled on) and is carried over into the specification.

### 5.4 Work cycle

1. **Before working**: read `Todo-ithem-for-todo.md`. Each request becomes a timestamped action, line and card (or completes the card of an existing action), or a `Q-` question if it is a decision to make; then it is removed from the file.
2. **During**: read the specification of the affected behaviour ([`spec-sync`](../spec-sync/SKILL.md)).
3. **Feature done**: say so in the specification, move the action to `[~]`, complete the card's report; when the automatable checks have passed and only a human check remains, move to `[?]`, fill in "Validation humaine attendue" and move the line to `Todo-a-valider.md`.
4. **Criteria observed**: `[x]`; the line is moved to `Todo-done.md` in the same section (from the TODO, or from `Todo-a-valider.md` for a `[?]` action); the card stays. If it was the last action of its batch, the `todo` agent moves the batch too (§5.5).
5. **Commit**: the TODO changes in the same commit as the work.

### 5.5 Batches

A `LOT-n` batch groups 2 to 8 coherent actions (same files, same subject, same skill) that the `todo` agent can carry out in one go. It is listed in the "Lots" table at the top of the TODO:

```markdown
| Lot | Titre | Actions | Dépend de | État |
|-----|-------|---------|-----------|------|
| LOT-1 | <titre> | TODO-6may26-20:00-101, TODO-6may26-20:05-742 | aucun | [ ] |
```

- An action belongs to a single batch; a batch depends only on earlier batches.
- Actions are listed one by one (no "to" ranges).
- Batch state: `[ ]` nothing started, `[~]` in progress, `[?]` everything left waits for a human validation, `[!]` everything left waits for the user, `[x]` all its actions are `[x]`.
- **Completed batch**: when all its actions are `[x]`, its line leaves the "Lots" table of the TODO and moves to the "Lots réalisés" table at the top of `Todo-done.md` (same columns, without "État"), in the `todo` agent's last commit (it is the one that maintains this table, not the `developpeur`). A `LOT-n` identifier is never reused; a batch absent from the "Lots" table is done, and a dependency on it is satisfied. A `[?]` batch stays in the TODO while a human check is missing, just as its actions stay in `Todo-a-valider.md`.
- A new action joins the open batch of the same subject, or creates a batch.

### 5.6 Batches and action cards

A batch has no card of its own: it is a line of the "Lots" table. What the agent must know to carry out an action (objective, references, scope, criteria, tests) is in the action's card (§5.2). The agent that carries out a batch therefore reads the batch line and then only the cards of its actions, without the whole TODO or the whole specification. An undecided ambiguity becomes a `Q-` question and blocks the action concerned; a change of scope or criteria is recorded in the specification and in the card.

## 6. Agents

The method divides the work between three roles with distinct responsibilities. Only the Developer exists today as an agent ([`todo`](../agents/todo.md)); the TODO Manager is held by the main session with the [`todo`](../todo/SKILL.md) skill; the Quality & Security Reviewer and the cycle of §6.4 are a **non-validated proposal** (differences in §6.5).

### 6.1 TODO Manager

Prepares, organizes and orchestrates the work, without writing code:

- dialogues with the user to clarify the need ([`clarify-request`](../clarify-request/SKILL.md));
- writes the specifications; notes the necessary rules, open questions and decisions (§4);
- refines the TODO actions and writes their cards (§5.2), splits them into batches (§5.5);
- spots dependencies between batches and what can run in parallel (§6.4.2);
- prepares the Developers' missions, follows their reports, updates the TODO and the documents.

It does not invent business decisions and does not consider an action validated on the mere word of its executor.

### 6.2 Developer: the `todo` agent

Carries out a batch ([`agents/todo.md`](../agents/todo.md)) in a separate context, to spare the main session's tokens. It reads the batch line, the cards of its actions and only the useful documents; respects the specification and rules; makes the modifications in scope, the tests, the documentation; reports discrepancies, ambiguities and missing decisions. It never modifies the specification silently to justify its code and does not pronounce the validation of its own work.

- **Agents**: `todo` orchestrates (choice of batches, state of the "Lots" table, grouped questions) and launches one `developpeur` agent per action (`agents/developpeur.md`), one at a time, which has its work validated by the `testAndDoc` agent (`agents/testAndDoc.md`: tests, security, documentation) before committing; if `todo`'s context cannot launch a sub-agent, the main session launches the `developpeur` agents itself.
- **Application generation**: at the end of the TODO, `todo` has the web and mobile applications generated if needed (build workflow per application, "Génération des applications" parameter of `CLAUDE.md`); without store submission or deployment.
- **Launch** from the main session: "Réalise LOT-n avec l'agent todo" (do LOT-n with the todo agent) for one batch; with no batch given, the agent chains all feasible batches, in the order of the table, until none is left (all modify the TODO, so never in parallel). Two batches in parallel only if they do not touch the same specification files, each in its own worktree.
- **Economical reading**: `CLAUDE.md` parameters, batch line, card of each action, then targeted `grep`s on each cited `RG-`/`Q-`/`D-`, rather than whole files.
- **Before the actions**: synchronize the repositories, delete finished branches, handle branches still in progress and update the TODO; the criteria and safeguards are in the [agent](../agents/todo.md) (in French).
- **For each action**: check dependencies; if it waits for a decision, settle nothing and prepare the question (2 to 4 choices, the proposal first); otherwise do the work, update the specification, card and TODO line, run the repository's checks.
- **One action = one pushed commit**, message `<identifier> : <what was done>`. Push with up to 4 attempts; remote branch ahead: `fetch` then `merge`, never `--force`; conflict: stop the batch.
- **Report** of at most 15 lines: actions done, not started, questions for the user, push state. The main session asks the user the questions and records the decisions (§4.4).

### 6.3 Quality & Security Reviewer

Checks, after development and independently from the Developer, the code, the tests and the documentation. It does not settle for the report: it verifies by itself what is needed to conclude.

| Domain | Checks |
|--------|--------|
| Functional conformity | specification, rules and decisions respected; acceptance criteria; edge cases |
| Technical quality | coherent architecture; readable and maintainable code; error handling; project conventions ([`code-style`](../code-style/SKILL.md)); no dead code or unjustified complexity |
| Tests | relevant unit and integration tests; functional scenarios covered; failure cases; no regression |
| Security | authentication and authorizations; personal and sensitive data; secrets and keys; APIs and communications; input validation; vulnerable dependencies; data exposure |
| Documentation | consistent with the delivered code ([`spec-sync`](../spec-sync/SKILL.md)); README, diagrams, API up to date; no announced behaviour that is absent; decisions recorded |

**Validation report**, written in the report of each action's card: checks made, criteria satisfied, anomalies, security risks and their severity, required corrections, remaining checks, conclusion **accepted**, **rejected** or **accepted with reservations**. A critical vulnerability, a major non-conformity or an unsatisfied criterion blocks the validation. The Developer corrects, the Reviewer checks again. Technical validation does not authorize going to production ([`deploy-production`](../deploy-production/SKILL.md)): the user decides it.

### 6.4 Orchestration

#### 6.4.1 Cycle of a batch

```mermaid
flowchart TD
  U[User's need] --> M[TODO Manager: need formalized<br/>specification up to date]
  M --> L[Actions and cards refined, batches<br/>dependencies and parallelism checked]
  L --> D[Developer: code, tests, documentation<br/>action in done state]
  D --> R{Reviewer: independent checks}
  R -- rejected or reservations --> D
  R -- accepted --> V[Criteria observed: action validated<br/>TODO and cards up to date, Todo-done.md]
  V --> S[Code, specification, documentation and tracking<br/>synchronized in the commits]
```

#### 6.4.2 Parallel execution

Several Developers can work in parallel on independent batches. Before launching them, the TODO Manager checks: no blocking dependency, compatible modifications, no shared files (otherwise explicit coordination), consistent interfaces between components, results that can be integrated without an intermediate decision. Each parallel batch runs in its own worktree.

#### 6.4.3 Token control

- Give each agent the cards of its actions and only the necessary references; no systematic reading of the whole specification; targeted searches for the cited rules and decisions.
- Reports reduced to what serves the orchestrator.
- No redundant agents, and no agent for a task that is too small or too dependent on another.
- In-depth checking reserved for work that justifies it, without ever skipping the mandatory validation.

The number of agents depends on the nature of the work, the possible parallelism, the risks and the cost of coordination: the aim is the best balance between tokens, delay, quality and reliability.

#### 6.4.4 Responsibilities

The TODO Manager organizes and follows; the Developer carries out and provides the evidence; the Reviewer checks. The user remains the only decision-maker for undefined business choices, trade-offs and going to production. No agent treats a non-validated decision as a rule.

### 6.5 Differences with the current skills

| Proposal | Current state | To do once validated |
|----------|---------------|----------------------|
| `todo` moves to `[x]` when the criteria are observed | it can tick `[x]` itself | leave only `[~]`; `[x]` after the Reviewer's report |
| Quality & Security Reviewer agent (§6.3) | none | new agent in `agents/`; its report is written in the card of a `[?]` action (the "in validation" state exists: `[?]`, §5.3) |
| TODO Manager | main session with the `todo` skill | stay so, or make it an agent |

## 7. Skills

### 7.1 Catalogue

| Skill | Role in the method |
|-------|--------------------|
| [`todo`](../todo/SKILL.md) | Keep the roadmap (§5) |
| [`spec-sync`](../spec-sync/SKILL.md) | Keep specification, translations, diagrams and README aligned with the code |
| [`clarify-request`](../clarify-request/SKILL.md) | Ask for clarification instead of guessing (§4.3) |
| [`code-style`](../code-style/SKILL.md) | Write the code: no comments except "NE PAS" traps and the licence header, no dead code |
| [`release`](../release/SKILL.md) | Publish a version: level, number, history, tag (§8) |
| [`deploy-production`](../deploy-production/SKILL.md) | Go to production through a dedicated branch; check of the served version (§8.6.6) |
| [`debug-frontend`](../debug-frontend/SKILL.md) | Diagnose an interface bug with Playwright |
| Agent [`todo`](../agents/todo.md) | Developer: carry out a batch (§6.2) |

### 7.2 Generic skills, parameters in the repository

A skill contains **no value specific to a repository**. Each repository that uses it gives its values in the "Skills parameters" section (« Paramètres des skills ») of its `CLAUDE.md`, one sub-heading per skill (example in the [README](../README.md#paramètres-propres-au-dépôt)). A missing value: the skill asks the user, it does not guess.

Usual values:

- `todo`: paths of the TODO, of completed actions, of the inbox, of the action cards, of the specification; filters (yes/no); location of the "Lots" table;
- `todo`: push branch, reasoning effort, verification commands;
- `spec-sync`: reference specification and its language, translations, section of future developments, diagrams, tree, history;
- `release`: version file, history, tag format, main branch, tests, paths that call for a version;
- `code-style`: text and file types of the licence header, code folders;
- `clarify-request`: where answers are recorded (usually `D-` in the decisions log).

### 7.3 Installation and update

- A skill is a folder containing a `SKILL.md`; an agent, a `.md` file. Installation in `~/.claude/skills/` and `~/.claude/agents/` (all projects) or `.claude/skills/` and `.claude/agents/` of a project (see the [README](../README.md#installation)).
- A repository can include this repository as a **git submodule** in `.claude/skills/` (`git submodule update --init` after a clone), with `.claude/agents/todo.md` as a link to the submodule.
- **Modifying a skill**: commit and push in this repository (ask the user before pushing), then, in each repository that includes it as a submodule, commit the new pointer.
- A value specific to a repository discovered while modifying a skill goes in that repository's `CLAUDE.md`, never in the skill.
- A change of common rule (identifier format, state, cycle) is made in the skill, then in the `CLAUDE.md` files that recall it, and in this note.

## 8. Versions

How the repositories that use these skills number, build, publish and trace their versions; comparison of the practices of three real repositories (pi-appliance, NautiLink, Roadlink), differences found and proposed common practice.

What §8.1 to §8.4 describe is the practice in place on 2026-12-22 (continuous versioning everywhere). What is in §8.5 and §8.6 is a **non-validated proposal**: none of it is applied until the user has decided (§8.7).

The detailed rules are authoritative in the skills ([`release`](../release/SKILL.md), [`deploy-production`](../deploy-production/SKILL.md)) and in each repository's versions document. In case of difference, the skill or the repository prevails, and the difference must be fixed here.

### 8.1 Vocabulary

| Word | Meaning |
|------|---------|
| **Component** | Part delivered separately, with its own version: a server's software, mobile application, site, SD card image, API contract. |
| **Version** | `MAJOR.MINOR.PATCH` ([semantic versioning](https://semver.org/)), written in a file of the repository; it describes a **content**. |
| **Build** | Increasing integer that tells two constructions apart; it describes a **construction**. Also used as Android `versionCode` and iPhone `CFBundleVersion`. |
| **Commit** | SHA of the built commit, shown on 7 characters. |
| **Tag** | Git tag placed on the commit of a published version or construction. |
| **Release** | GitHub release: tag + built files (APK, IPA, image) + notes. |
| **History** | Dated list of versions and their content: `CHANGELOG.md` or compatibility matrix. |
| **Compatibility matrix** | Dated table of the combinations of versions published together (server, API, application, site). |

A version identifies what the user sees; the **version · build · commit** triplet identifies without ambiguity what is running.

### 8.2 Common principles (already in place everywhere)

- **Semantic versioning**, major at 0 while the product is not stable; while major is 0, a breaking change can go through the minor.
  - patch: fix, cleanup, no expected change of behaviour;
  - minor: new feature or visible change of behaviour, compatible with the other components;
  - major: break of compatibility (API, data format, file).
  - The level is judged from the point of view of the service's user: an invisible technical addition (statistics, tracking, tooling) is a patch.
- **One version per component**, in a text file of the repository, readable by a script (`VERSION`, `version:` of `pubspec.yaml`).
- **Everything in the same commit**: version file, history, "Versions" table of `README.md` (and of its translation). History is never completed after the fact.
- **Documentation, tests, workflows alone**: no version.
- **Tag never moved or deleted** once pushed; a mistake is fixed by a new version.
- **Built by continuous integration only**: the published version is the one a workflow built, never a workstation.
- **Version displayed** by the component itself (footer, `version` command, health endpoint), with build and commit; "local version" or "local build" outside a workflow.
- **In a cloud session**, the agent cannot push a tag: a manually launched workflow places it (pi-appliance) or the release creates its own (NautiLink, Roadlink).

### 8.3 Current practices by repository

#### 8.3.1 Comparison

| | pi-appliance | NautiLink | Roadlink |
|---|---|---|---|
| Components | Pi software, SD card image, mobile application | server, API contract, mobile application, site | mobile application, site; NautiLink's shared server |
| Version files | `VERSION`, `mobile/pubspec.yaml` | `server/VERSION`, `info.version` of `openapi.yaml`, `app/pubspec.yaml`, `site/VERSION` | `app/pubspec.yaml`, `site/VERSION` |
| When a version | at every change of a deployed component (continuous versioning since 2026-12-22) | at every change of a deployed component | at every change of a component ("one version per change") |
| Level chosen by | the agent (major: user's agreement) | the agent | the agent |
| History | `CHANGELOG.md` (one line per version, at the bottom) | matrix of `docs/09-versions.md` (one line per combination, at the top) | matrix of `docs/09-versions.md` |
| README "Versions" | version + major changes, link to the release | version + changes, "avant : …" (before) chain | version + changes, "avant : …" chain |
| Build | `MOBILE_NUMERO_DEPART` (1000) + workflow run number (application) | `git rev-list --count HEAD` on `main`, common to the APK, IPA, image and site | `git rev-list --count HEAD`, common to the APK, AAB, IPA |
| "+n" part of `pubspec.yaml` | unused (`+1`) | unused (`+1`) | unused (`+1`) |
| Tag | `vX.Y.Z` (Pi software), placed by the "Tag" workflow which checks `VERSION` | `app-v<version>-<build>` by the application's release; none for server and site | `app-v<version>-<build>` |
| Release | one per version of the Pi software, created by the "Image" workflow | one per build of `main` whose `app/` changed (`release-necessaire.sh`) | same as NautiLink |
| Deployment | console of installed Pis (update offered), image rebuilt only on request | server: `:latest` image pulled by production (automatic update); application: stores by manual launch | stores: automatic upload (internal testing, TestFlight) at each build of `main` |
| Rollback | republish the previous tag | image tag `<version>-<build>` in the compose file | previous release |
| Version commits | one commit per change, version included (since 2026-12-22) | one commit per change, version included | same as NautiLink |

#### 8.3.2 One model: continuous versioning

User's decision of 2026-12-22: all repositories follow **continuous versioning**. Every commit that changes a deployed component changes its version, in that same commit; `main` is delivered continuously. The pace is fast (NautiLink server: 0.0.1 on 2026-11-25, 0.2.192 on 2026-12-21, about 190 versions in a month); the version precisely identifies what is running. The level is a patch by default without asking, a minor for a visible feature, a major only after the user's agreement ([`release`](../release/SKILL.md)).

pi-appliance's former "published version" model (version set at the user's request, grouped commits, `vX.Y.Z` tag by a workflow) is abandoned; pi-appliance's "Tag" and "Image" workflows remain ways to place the tag and to build, no longer the condition of a version.

### 8.4 Cycle of a version

```mermaid
flowchart TD
  C[Commit that changes a deployed component] --> V[Component version changed<br/>in the same commit<br/>+ history line + README]
  V --> B[Workflows on main: build = number of commits<br/>construction, release if delivered paths changed]
  B --> D[Deployment]
  D --> S[Display: V version · build · commit]
```

### 8.5 Differences and defects found

Noted on 2026-12-21 in the repositories.

1. ~~**`release` skill and continuous versioning.**~~ Fixed on 2026-12-22: the `release` skill describes continuous versioning, the only model of the repositories.
2. **NautiLink's matrix out of order.** 300 lines, 18 inversions of the order of server versions (for example 0.2.180 to 0.2.184 filed under 0.2.175, two 0.2.185 lines). Cause: several parallel sessions each take "the next version" and add their line at the top; at merge, the lines get mixed. It is the same conflict as the `D-`/`Q-`/`TODO-` numbers, settled for them by the timestamp.
3. **Same version, two contents.** Roadlink has two releases `app-v0.3.1-163` and `app-v0.3.1-164`: the second adds a test (`app/test/`), which triggered a release. Harmless here (no delivered code changed), but `release-necessaire.sh` does not distinguish delivered code from tests, and Roadlink's rule "a build never carries the number of a different content" is checked by nothing.
4. **Three build calculations.** Number of commits on `main` (NautiLink, Roadlink), `1000 + run number` (pi-appliance's application), and originally the run number (NautiLink's D-128, replaced). The number of commits is reproducible but requires a full clone and can go backwards if `main`'s history is rewritten; the run number changes at each re-run of the same build.
5. **"+n" part of `pubspec.yaml`**: left at `+1` everywhere, whereas Flutter reads it as the build. It lies on a local build.
6. **Heterogeneous tags**: `vX.Y.Z` (a single component), `app-v<version>-<build>` (application), none for NautiLink's server and site (rollback goes through the Docker image tag), an isolated `application-mobile` tag in pi-appliance.
7. **READMEs' "Versions" table**: NautiLink's "avant : …" chain exceeds several thousand characters per cell; it copies the history, against "one piece of information, one place".
8. **Two forms of history**: `CHANGELOG.md` (pi-appliance, chronological order, append at the bottom) and matrix (NautiLink, Roadlink, add at the top). A reader moving from one repository to another does not know where to look.
9. **API contract versioned separately** (NautiLink, `info.version`): good practice, but its change rule is written only in the repository, not in a skill.
10. **Leaving 0.x**: no written criterion to move to 1.0.0 (first public store release, end of the beta, frozen API?).

### 8.6 Proposed common practice (not validated)

#### 8.6.1 Declaring components in `CLAUDE.md`

Each repository lists its components in "Skills parameters" (all in continuous versioning):

```markdown
- **`release`** :
  - composants : serveur (`server/VERSION`), application (`app/pubspec.yaml`), site (`site/VERSION`) ;
  - historique : `docs/09-versions.md` (matrice) ;
  - build : nombre de commits de `main` ;
  - étiquettes : `<composant>-v<version>-<build>` posées par la release ;
  - branche principale : `main` ; tests : … ; chemins livrés : `server/`, `app/lib/`, `site/`.
```

Level: patch by default without asking; minor when a visible feature appears, said in the commit message; major only after the user's agreement. No grouping of commits.

#### 8.6.2 Version number assigned without conflict

The matrix conflict (§8.5, point 2) comes from parallel sessions that all choose the same number. Two options:

- **A. Version checked at integration**: each session chooses `current version of origin/main + 1` just before pushing, after `git fetch` and `merge`; a continuous integration check refuses a `main` whose version is not strictly greater than that of the parent commit, or whose matrix is not sorted. Simple, keeps the number in the commit.
- **B. Version set by integration**: sessions no longer touch the version file; a workflow on `main` increments the patch, writes the history line (from the commit messages) and pushes. No conflict possible, but a robot commit after every push and a history written from messages.

Proposal: **A**, closer to what exists.

#### 8.6.3 Single build: number of commits on `main`

- Build = `git rev-list --count HEAD` on `main`, full clone, the same for all built files of a given commit (APK, AAB, IPA, image, site).
- Never rewrite `main` (already the rule): the build therefore does not go backwards.
- A build of another branch carries `main`'s build followed by `-<short branch>` in the name of its artifacts, never published to the stores.
- `pubspec.yaml` keeps `+0` ("local build"), replaced by `--build-number` at build time.

#### 8.6.4 Tags

- A single component: `vX.Y.Z`.
- Several components: `<component>-vX.Y.Z-<build>` (`app-v0.6.72-1096`, `serveur-v0.2.192-1096`, `site-v0.0.46-1096`), placed by the workflow that builds and publishes the component.
- Tag refused if it already exists or if it does not match the version file (pi-appliance's check, to be generalized).
- Release: only when the **delivered paths** have changed (`app/lib/`, resources, `pubspec.yaml`), not tests or documentation.

#### 8.6.5 History and README

- A **single** history per repository, in the same place: `docs/09-versions.md`, most recent at the top, one line per version of a component, columns `Date | Component | Version | Build | Compatible with | Content`; the compatibility matrix follows from it. A single-component repository can keep `CHANGELOG.md` in the same format.
- Content of a line: what the user sees, in one or two sentences, with the `D-`/`TODO-` identifiers that justify it.
- README "Versions" table: current version and **only the last change**, with a link to the history; no more "avant : …" chain.

#### 8.6.6 Display and traceability

- Everywhere the same footer: `V<version> · build <build> · commit <sha7>`, commit linked to GitHub.
- Server: `GET …/sante` (health) returns `version`, `build`, `commit`; `<binary> version` command.
- The deployment check ([`deploy-production`](../deploy-production/SKILL.md)) compares the served version and commit with the expected ones.

#### 8.6.7 Moving to 1.0.0

To be decided: for example at the first public release in the stores (end of internal testing and of the beta), or at the first version of the API whose compatibility is guaranteed.

### 8.7 Decisions to make

| Subject | Proposed choice |
|---------|-----------------|
| ~~The two models in the `release` skill~~ | settled on 2026-12-22: continuous versioning only, published version removed (§8.3.2) |
| Assigning the number without conflict | option A, check at integration (§8.6.2) |
| Build | number of commits on `main` everywhere, including pi-appliance's application (§8.6.3) |
| Multi-component tag format | `<component>-vX.Y.Z-<build>` (§8.6.4) |
| A single history, README reduced to the last change | yes (§8.6.5) |
| Criterion for 1.0.0 | to be chosen (§8.6.7) |

Once settled, the decisions are carried over into the `release` skill (and `deploy-production` for the check), into each repository's `CLAUDE.md` and `docs/09-versions.md`, then into this note, which turns its §8.5 to §8.7 into practice in place.

## 9. Checks

### 9.1 Documents

To run before every commit that touches the documents (adapt the paths):

```bash
# identifiers cited but not defined (must be empty)
grep -rhoE '\b(RG-[A-Z]+-[0-9]{2}|Q-[0-9]{2,3}|D-[0-9]{2,3}|(Q|D|TODO)-[0-9]{1,2}[a-z]{3}[0-9]{2}-[0-9]{2}:[0-9]{2}-[0-9]{1,3})\b' docs README.md | tr A-Z a-z | sort -u > /tmp/cites
grep -rhoE 'id="(rg-[a-z]+-[0-9]{2}|q-[0-9]{2,3}|d-[0-9]{2,3}|(q|d|todo)-[0-9]{1,2}[a-z]{3}[0-9]{2}-[0-9]{2}:[0-9]{2}-[0-9]{1,3})"' docs | sed -E 's/id="(.*)"/\1/' | tr A-Z a-z | sort -u > /tmp/definis
comm -23 /tmp/cites /tmp/definis

# duplicate TODO actions (must be empty)
grep -ohE '\*\*\[?TODO-([0-9]+\.[0-9]+|[0-9]{1,2}[a-z]{3}[0-9]{2}-[0-9]{2}:[0-9]{2}-[0-9]{1,3})' docs/todo/TODO.md docs/todo/Todo-a-valider.md docs/todo/Todo-done.md | sort | uniq -d

# every open action (TODO) or action to validate (`[?]` of Todo-a-valider.md) has its card with its criteria (must be empty)
for id in $(cat docs/todo/TODO.md | grep -oE '^\s*- \[[ ~!]\] \*\*\[?TODO-[^]*]+' | grep -oE 'TODO-.*') $(grep -oE '^\s*- \[\?\] \*\*\[?TODO-[^]*]+' docs/todo/Todo-a-valider.md | grep -oE 'TODO-.*'); do
  grep -q "Critères d'acceptation" "docs/todo/item/$(echo "$id" | tr : h).md" 2>/dev/null || echo "$id"
done
```

And by hand: every open action is in exactly one batch; `Todo-ithem-for-todo.md` is empty; no settled question remains in the questions file. A repository can group these checks in a script (for example `outils/verifier-docs.py`: identifiers defined and unique, valid links and anchors).

### 9.2 Versions

To run before every commit that changes a version (adapt the paths):

```bash
# a component's version does not go backwards compared with main (must print ok)
v_main=$(git show origin/main:server/VERSION); v=$(cat server/VERSION)
[ "$(printf '%s\n%s\n' "$v_main" "$v" | sort -V | tail -1)" = "$v" ] && [ "$v" != "$v_main" ] && echo ok

# version already tagged (must be empty)
git ls-remote --tags origin "refs/tags/v$(cat VERSION)"

# sorted history: server versions decreasing from top to bottom (must print 0)
awk -F'|' '/^\| 20[0-9-]+ \|/{gsub(/ /,"",$3); split($3,v,"."); n=v[1]*1e6+v[2]*1e3+v[3];
  if (p!="" && n>p) c++; p=n} END{print c+0}' docs/09-versions.md
```

And by hand: the version file, the history and the README change in the same commit; the footer of the published build shows the expected version, build and commit.
