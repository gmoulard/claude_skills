# Skills Claude

Skills pour [Claude Code](https://claude.com/claude-code), écrits en français et génériques : rien de propre à un dépôt dans les skills eux-mêmes.

## Notes techniques

- [`docs/note-technique-gestion_fr.md`](docs/note-technique-gestion_fr.md) ([English](docs/note-technique-gestion_en.md)) : règles de gestion de la feuille de route (TODO, lots), des règles de gestion (`RG-`), des questions (`Q-`) et des décisions (`D-`), identifiants horodatés, agents (TODO Manager, Developer `todo`, Quality & Security Reviewer, orchestration), fiche par action dans `docs/todo/item/`, fonctionnement des skills (paramètres dans le `CLAUDE.md` du dépôt, sous-module, mise à jour), et gestion des versions (versionnage sémantique, build, étiquettes, releases, historique, matrice de compatibilité ; pratiques comparées de pi-appliance, NautiLink et Roadlink, écarts relevés et pratique commune proposée).

## Skills

| Skill | Description |
|-------|-------------|
| [`code-style`](code-style/SKILL.md) | Règles d'écriture du code pour un dépôt en « vibe coding » (code écrit et relu par des agents) : pas de commentaires sauf les pièges « NE PAS » et l'en-tête de licence, pas de code mort, recherche avant suppression, marqueurs de conflit, robustesse, pièges d'édition. |
| [`spec-sync`](spec-sync/SKILL.md) | Garder la spécification fonctionnelle, ses traductions, ses schémas d'architecture et le README alignés sur le code. |
| [`debug-frontend`](debug-frontend/SKILL.md) | Reproduire et diagnostiquer un bug d'interface web (JS, HTML, CSS) avec Playwright et Chromium headless, en production ou sur une version locale servie en statique. |
| [`release`](release/SKILL.md) | Version continue : à chaque commit qui change un composant déployé, changer sa version dans le même commit (correctif par défaut, mineur pour une fonction visible, majeur après accord), compléter l'historique et le README ; étiquette seulement si le dépôt en pose |
| [`deploy-production`](deploy-production/SKILL.md) | Mettre en production en poussant la branche principale vers une branche de production dédiée, suivre le déploiement et le vérifier ; aussi republier une ancienne version. |
| [`todo`](todo/SKILL.md) | Créer et tenir la feuille de route `TODO.md` selon le modèle maison (une ligne par action dans `TODO.md`, une fiche par action dans `docs/todo/item/`, actions `TODO-<jour><mois><année>-<hh:mm>-<aléa>` (anciennes : `TODO-x.y`), états `[ ]` `[~]` `[!]` `[x]`, dépendances, critères d'acceptation, lots `LOT-n` pour l'agent `todo`, `Todo-done.md`, boîte de réception) ; modèles et filtres du site dans [`todo/template/`](todo/template/). |
| [`clarify-request`](clarify-request/SKILL.md) | Demander des précisions quand une demande peut se lire de deux façons, répond peut-être à une question précédente, manque d'une valeur ou porte sur une action difficile à défaire ; ne pas demander ce que le dépôt ou la conversation disent déjà. |

## Agents

Sous-agents pour Claude Code, dans [`agents/`](agents/). Un sous-agent travaille dans son propre contexte et ne renvoie qu'un compte rendu court à la session principale : il ménage ses tokens.

| Agent | Description |
|-------|-------------|
| [`todo`](agents/todo.md) | Avant les actions, synchronise les dépôts, supprime les branches terminées, traite les branches en cours et met le TODO à jour. Orchestre les lots du TODO (`LOT-n`, groupe d'actions cohérent défini par le skill [`todo`](todo/SKILL.md)) : une action = un commit poussé ; rend les questions qui attendent une décision de l'utilisateur. Lancement : « Réalise LOT-3 avec l'agent todo » (un lot) ou « Réalise le TODO avec l'agent todo » (tous les lots réalisables, à la suite). |
| [`developpeur`](agents/developpeur.md) | Réalise **une** action du TODO (travail, validation par `testAndDoc`, vérifications, un commit, un push) ; lancé par l'agent `todo`, une action à la fois. |
| [`testAndDoc`](agents/testAndDoc.md) | Valide le travail du `developpeur` : relit le changement, met en place les tests, valide la sécurité, met à jour la documentation ; ne committe pas, rend un rapport. |

## Paramètres propres au dépôt

Chaque skill lit ses valeurs propres au dépôt (fichier de version, branches, commandes de tests, adresse de production, sélecteurs, etc.) dans une section « Paramètres des skills » du `CLAUDE.md` du dépôt qui l'utilise. Un sous-titre par skill, par exemple :

```markdown
## Paramètres des skills

- **`release`** :
  - fichier de version : `app/version.py` (`VERSION = "x.y.z"`) ;
  - branche principale : `main` ;
  - tests : `python -m unittest discover -s tests`.
- **`todo`** :
  - TODO : `docs/todo/TODO.md` ; actions réalisées : `docs/todo/Todo-done.md` ; boîte de réception : `docs/todo/Todo-ithem-for-todo.md` ; fiches d'action : `docs/todo/item/` ;
  - spécification : `docs/specification.md` ;
  - filtres : oui (site GitHub Pages, `docs/_layouts/default.html`).
- **`deploy-production`** :
  - branche de production : `production` ;
  - workflow : « Deploy » (`.github/workflows/deploy.yml`).
```

Une valeur absente : le skill la demande à l'utilisateur plutôt que de la deviner.

## Installation

Un skill est un dossier contenant un `SKILL.md`. Le placer :

- dans `~/.claude/skills/` pour tous les projets ;
- dans `.claude/skills/` d'un projet pour ce seul projet (versionné avec lui).

Copie :

```bash
git clone git@github.com:gmoulard/claude_skills.git
cp -r claude_skills/release ~/.claude/skills/
```

Lien symbolique, pour suivre les mises à jour avec un simple `git pull` :

```bash
ln -s "$PWD/claude_skills/release" ~/.claude/skills/release
```

Sous Windows (PowerShell, mode développeur ou administrateur) :

```powershell
New-Item -ItemType SymbolicLink -Path "$HOME\.claude\skills\release" -Target "$PWD\claude_skills\release"
```

Les agents s'installent de la même façon, fichier par fichier, dans `~/.claude/agents/` (tous les projets) ou `.claude/agents/` (un projet) :

```bash
ln -s "$PWD/claude_skills/agents/todo.md" ~/.claude/agents/todo.md
ln -s "$PWD/claude_skills/agents/developpeur.md" ~/.claude/agents/developpeur.md
ln -s "$PWD/claude_skills/agents/testAndDoc.md" ~/.claude/agents/testAndDoc.md
```

Les skills et agents installés apparaissent dans Claude Code au démarrage suivant de la session.
