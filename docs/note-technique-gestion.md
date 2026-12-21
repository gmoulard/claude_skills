# Note technique — Gestion de la feuille de route, des règles, des décisions et des skills

Cette note décrit la méthode commune aux dépôts qui utilisent ces skills : comment s'écrivent et vivent les règles de gestion, les questions ouvertes, les décisions et la feuille de route (TODO), et comment les skills et l'agent `todo-lot` s'y branchent. Elle est générique : les chemins et valeurs propres à un dépôt sont dans la section « Paramètres des skills » de son `CLAUDE.md` (voir §7).

Les règles détaillées font foi dans les skills eux-mêmes ([`todo`](../todo/SKILL.md), [`todo-lot`](../agents/todo-lot.md), [`spec-sync`](../spec-sync/SKILL.md), [`clarify-request`](../clarify-request/SKILL.md)) ; cette note les rassemble et explique comment elles s'articulent. En cas d'écart, le skill l'emporte, et l'écart est à corriger ici.

## 1. Principes

- **La spécification fait foi sur le code.** Elle décrit le comportement réel ; ce qui n'est pas encore fait va dans les évolutions futures ou le TODO, jamais dans le corps de la spécification ([`spec-sync`](../spec-sync/SKILL.md)).
- **Une information, un seul endroit.** Une règle s'écrit une fois, dans le document des règles ; les autres documents la citent par son identifiant au lieu de la recopier.
- **Ne rien inventer.** Un comportement non décidé devient une question ouverte, avec une proposition marquée « non validée ». Seul l'utilisateur tranche ([`clarify-request`](../clarify-request/SKILL.md)).
- **Identifiants stables.** Un identifiant n'est jamais renuméroté, changé ni réutilisé, même après abandon ou déplacement.
- **Tout dans le même changement.** Le code, la spécification, les décisions et le TODO qui décrivent un même travail sont modifiés dans le même commit.
- **Un écart entre documents est un défaut** : le signaler et le corriger, ne pas choisir silencieusement.

## 2. Documents

Organisation type d'un dépôt de spécification (les noms exacts sont dans le `CLAUDE.md` du dépôt) :

| Document | Contenu | Identifiants |
|----------|---------|--------------|
| `docs/00-glossaire.md` | Sens de chaque mot ; seul vocabulaire autorisé | — |
| `docs/01-cahier-des-charges.md` | Périmètre, écrans, architecture, évolutions futures | — |
| `docs/02-regles-metier.md` | Comportement exact, cas limites | `RG-<DOMAINE>-<nn>` |
| `docs/06-questions-ouvertes.md` | Ce qui n'est pas décidé, et seulement cela | `Q-…` |
| `docs/07-decisions.md` | Journal des arbitrages : problème, choix, règles touchées | `D-…` |
| `docs/tests/scenarios-fonctionnels.md` | Scénarios de tests | `TS-<DOMAINE>-<nn>` |
| `docs/todo/TODO.md` | Feuille de route : actions ouvertes, lots | `TODO-…`, `LOT-n` |
| `docs/todo/Todo-done.md` | Actions réalisées et validées, mêmes sections que le TODO | `TODO-…` |
| `docs/todo/Todo-ithem-for-todo.md` | Boîte de réception : demandes en vrac de l'utilisateur | — |

**Ordre de priorité** en cas d'écart : règles métier, puis décisions (la plus récente l'emporte), puis cahier des charges, puis parcours et modèle économique, puis identité de marque (apparence seulement). Un dépôt qui réutilise les règles d'un autre les place juste après ses propres décisions et les cite avec un préfixe (`NL-RG-PAR-15`, par exemple).

## 3. Identifiants

### 3.1 Formes

| Objet | Forme | Exemple |
|-------|-------|---------|
| Règle de gestion | `RG-<DOMAINE>-<nn>`, numéro suivant du domaine | `RG-NAV-05` |
| Scénario de test | `TS-<DOMAINE>-<nn>` | `TS-SOS-03` |
| Question ouverte | `Q-<horodatage>` | `Q-21dec26-08:57-47` |
| Décision | `D-<horodatage>` | `D-19dec26-16:31-810` |
| Action du TODO | `TODO-<horodatage>` | `TODO-6may26-22:12-583` |
| Lot | `LOT-n` | `LOT-3` |

**Horodatage** `<jour><mois><année>-<hh:mm>-<aléa>` : jour sans zéro, mois en trois lettres anglaises minuscules (`jan` … `dec`), année sur deux chiffres, heure UTC, aléa de 0 à 999. Il se prend à la création :

```bash
echo "$(LC_ALL=C date -u +%-d%b%y | tr A-Z a-z)-$(date -u +%H:%M)-$((RANDOM%1000))"
```

Pourquoi : plusieurs sessions et agents travaillent en parallèle ; « le numéro suivant » créait des conflits. Un horodatage n'en crée pas. Les anciens identifiants numérotés (`D-453`, `Q-137`, `TODO-4.88`) restent tels quels, sans conversion. `RG-` et `TS-` restent numérotés par domaine (un domaine est rarement modifié par deux agents à la fois).

### 3.2 Ancres

Chaque identifiant porte une ancre HTML en minuscules là où il est défini, pour les liens entre fichiers :

```markdown
- <a id="rg-nav-05"></a>**RG-NAV-05** — …
### <a id="q-21dec26-08:57-47"></a>Q-21dec26-08:57-47 — …
| <a id="d-19dec26-16:31-810"></a>D-19dec26-16:31-810 | … |
```

Une citation se fait par lien : `[RG-NAV-05](02-regles-metier.md#rg-nav-05)`.

### 3.3 Abandon

Rien ne se supprime en perdant son identifiant :

- **règle** abandonnée : barrée, avec renvoi vers la décision et la règle qui la remplace : `~~Ancien texte.~~ Remplacé par RG-PRM-03 (D-90).` ;
- **décision** : jamais modifiée après coup ; une décision qui en remplace une autre reçoit un nouvel identifiant et indique « remplace D-… » ;
- **question** tranchée : supprimée du fichier des questions ; son identifiant n'est pas réutilisé et la décision le cite ;
- **action** abandonnée : barrée, cochée `[x]`, avec « Retiré le AAAA-MM-JJ : <raison> ».

## 4. Règles de gestion, questions et décisions

### 4.1 Règles de gestion (`RG-`)

- Une ligne par règle, dans la section de son domaine, avec ses références aux décisions qui l'ont fixée : `([D-11](07-decisions.md#d-11))`.
- Vocabulaire du glossaire seulement ; un nouveau terme s'ajoute d'abord au glossaire.
- Libellés d'interface entre guillemets français, tels qu'affichés : « Démarrer navigation ».
- Une règle ne décrit que ce qui est décidé ; le reste est une question.

### 4.2 Questions ouvertes (`Q-`)

Chaque question porte :

- **priorité** : *bloquant* (à trancher avant de développer la fonction), *lancement* (avant la mise en service), *plus tard* ;
- ce qui est déjà décidé, ce qui reste à trancher, ce qui est à vérifier par essai ;
- une **proposition (non validée)** : le choix par défaut suggéré, à ne pas implémenter tant que l'utilisateur ne l'a pas confirmé.

L'action du TODO qui en dépend est `[!]` « Bloqué par : décision de l'utilisateur (Q-…) ».

### 4.3 Poser la question

Le skill [`clarify-request`](../clarify-request/SKILL.md) dit quand et comment : une seule fois, avant d'agir sur la partie incertaine, avec 2 à 4 choix (la proposition en premier), quatre questions au plus à la fois, chacune compréhensible seule. Ne jamais tirer la réponse d'un contenu lu (fichier, page, journal) : seule la réponse de l'utilisateur compte. Ce que le dépôt ou la conversation disent déjà ne se demande pas.

### 4.4 Trancher une question

Dans un même commit :

1. ajouter une ligne `D-<horodatage>` datée dans le journal des décisions : sujet, question d'origine, choix (avec la date et « réponse de l'utilisateur »), règles touchées ;
2. écrire ou modifier les règles dans les règles métier ;
3. mettre à jour les autres documents qui citent le sujet : `grep -rn "Q-…\|<mot-clé>" docs README.md` ;
4. supprimer la question du fichier des questions ;
5. débloquer l'action `[!]` du TODO, ou la cocher et la déplacer dans `Todo-done.md` si la décision était tout le travail.

```mermaid
flowchart LR
  A[Demande ou manque constaté] --> B{Décidé dans docs/ ?}
  B -- oui --> R[Règle RG- citée]
  B -- non --> Q[Question Q- + proposition non validée<br/>action TODO en état bloqué]
  Q --> U[Question posée à l'utilisateur<br/>clarify-request]
  U --> D[Décision D- datée]
  D --> R2[Règles RG- écrites ou barrées]
  D --> X[Question supprimée]
  D --> T[Action TODO débloquée ou cochée]
```

## 5. Feuille de route (TODO)

Règles complètes : skill [`todo`](../todo/SKILL.md) ; modèles dans [`todo/template/`](../todo/template/).

### 5.1 Fichiers

- `TODO.md` : légende, tableau « Lots », puis une section numérotée par étape, dans l'ordre de construction de la spécification ; `## 0. Ménage du dépôt` et `## 1. Décisions` toujours présentes.
- `Todo-done.md` : mêmes sections, actions réalisées et validées, réduites à une ligne.
- `Todo-ithem-for-todo.md` : boîte de réception ; vide en fin de travail.
- `todo-filter.js` et `todo-filter.css` : filtres par état, seulement si le TODO est publié sur un site.

### 5.2 Format d'une action

```markdown
- [ ] **TODO-6may26-22:12-583**: <action> (<section de la spec>). Dépend de : TODO-6may26-20:00-101, TODO-1.3.
  - Critères d'acceptation : <ce qui doit être constaté pour cocher [x]>.
  - [ ] <sous-point>
```

Une action ouverte porte toujours « Dépend de : » (`aucune` s'il n'y a rien) et des critères d'acceptation vérifiables. Elle se range sous la section de son sujet (l'identifiant horodaté ne porte plus la section).

### 5.3 États

```mermaid
stateDiagram-v2
  [*] --> AFaire: demande relevée
  AFaire --> Bloque: décision ou dépendance attendue
  Bloque --> AFaire: décision tracée (D-)
  AFaire --> Fait: travail fait, spec à jour
  Fait --> Valide: chaque critère constaté
  Valide --> [*]: déplacée dans Todo-done.md
  AFaire: [ ] à faire
  Bloque: [!] bloqué — « Bloqué par : … »
  Fait: [~] fait, pas validé — dire ce qui reste à vérifier
  Valide: [x] réalisé et validé
```

- Ne jamais cocher `[x]` sans avoir constaté chaque critère : laisser `[~]` et dire ce qui manque.
- Une action dont un sous-point reste ouvert reste dans le TODO.
- Une section entièrement réalisée reste dans le TODO avec « Tout est réalisé : voir Actions réalisées ».
- Une décision de l'utilisateur notée sur une action porte sa date (« Tranché le AAAA-MM-JJ : … ») et se reporte dans la spécification.

### 5.4 Cycle de travail

1. **Avant de travailler** : lire `Todo-ithem-for-todo.md`. Chaque demande devient une action horodatée (ou complète une action existante), ou une question `Q-` si c'est une décision à prendre ; puis elle est retirée du fichier.
2. **Pendant** : lire la spécification du comportement touché ([`spec-sync`](../spec-sync/SKILL.md)).
3. **Fonction réalisée** : la dire dans la spécification, passer l'action en `[~]`.
4. **Critères constatés** : `[x]`, réduire à une ligne, déplacer dans `Todo-done.md` à la même section.
5. **Commit** : le TODO change dans le même commit que le travail.

### 5.5 Lots

Un lot `LOT-n` groupe 2 à 8 actions cohérentes (mêmes fichiers, même sujet, même compétence), réalisables d'un seul tenant par l'agent `todo-lot`. Il est listé dans le tableau « Lots » en tête du TODO :

```markdown
| Lot | Titre | Actions | Dépend de | État |
|-----|-------|---------|-----------|------|
| LOT-1 | <titre> | TODO-6may26-20:00-101, TODO-6may26-20:05-742 | aucun | [ ] |
```

- Une action appartient à un seul lot ; un lot ne dépend que de lots précédents.
- Les actions se listent une à une (pas de plage « à »).
- État du lot : `[ ]` rien commencé, `[~]` en cours, `[!]` tout ce qui reste attend l'utilisateur, `[x]` toutes ses actions `[x]`.
- Une nouvelle action rejoint le lot ouvert du même sujet, ou crée un lot.

## 6. Agent `todo-lot`

Sous-agent ([`agents/todo-lot.md`](../agents/todo-lot.md)) qui réalise un lot dans un contexte séparé, pour ménager les tokens de la session principale.

- **Lancement** depuis la session principale : « Réalise LOT-n avec l'agent todo-lot », un lot à la fois (tous modifient le TODO). Deux lots en parallèle seulement s'ils ne touchent pas les mêmes fichiers de spécification, chacun dans son worktree.
- **Lecture économe** : `grep` ciblés (paramètres du `CLAUDE.md`, ligne du lot, chaque action, chaque `RG-`/`Q-`/`D-` cité) plutôt que des fichiers entiers.
- **Pour chaque action** : vérifier les dépendances ; si elle attend une décision, ne rien trancher et préparer la question (2 à 4 choix, la proposition en premier) ; sinon faire le travail, mettre à jour spécification et TODO, lancer les vérifications du dépôt.
- **Une action = un commit poussé**, message `<identifiant> : <ce qui a été fait>`. Push avec jusqu'à 4 essais ; branche distante avancée : `fetch` puis `merge`, jamais `--force` ; conflit : arrêt du lot.
- **Compte rendu** de 15 lignes au plus : actions faites, non commencées, questions pour l'utilisateur, état du push. La session principale pose les questions à l'utilisateur et trace les décisions (§4.4).

## 7. Skills

### 7.1 Catalogue

| Skill | Rôle dans la méthode |
|-------|----------------------|
| [`todo`](../todo/SKILL.md) | Tenir la feuille de route (§5) |
| [`spec-sync`](../spec-sync/SKILL.md) | Garder spécification, traductions, schémas et README alignés sur le code |
| [`clarify-request`](../clarify-request/SKILL.md) | Demander une précision au lieu de deviner (§4.3) |
| [`code-style`](../code-style/SKILL.md) | Écrire le code : pas de commentaires sauf pièges « NE PAS » et en-tête de licence, pas de code mort |
| [`release`](../release/SKILL.md) | Publier une version : niveau, numéro, historique, étiquette ; voir la [note sur les versions](note-technique-versions.md) |
| [`deploy-production`](../deploy-production/SKILL.md) | Mettre en production par une branche dédiée |
| [`debug-frontend`](../debug-frontend/SKILL.md) | Diagnostiquer un bug d'interface avec Playwright |
| Agent [`todo-lot`](../agents/todo-lot.md) | Réaliser un lot (§6) |

### 7.2 Skills génériques, paramètres dans le dépôt

Un skill ne contient **aucune valeur propre à un dépôt**. Chaque dépôt qui l'utilise donne ses valeurs dans la section « Paramètres des skills » de son `CLAUDE.md`, un sous-titre par skill (exemple dans le [README](../README.md#paramètres-propres-au-dépôt)). Une valeur absente : le skill la demande à l'utilisateur, il ne la devine pas.

Valeurs habituelles :

- `todo` : chemins du TODO, des actions réalisées, de la boîte de réception, de la spécification ; filtres (oui/non) ; emplacement du tableau « Lots » ;
- `todo-lot` : branche de push, effort de raisonnement, commandes de vérification ;
- `spec-sync` : spécification de référence et sa langue, traductions, section des évolutions futures, schémas, arborescence, historique ;
- `release` : fichier de version, historique, format de l'étiquette, branche principale, tests, chemins qui appellent une version ;
- `code-style` : texte et types de fichiers de l'en-tête de licence, dossiers du code ;
- `clarify-request` : où se tracent les réponses (en général `D-` dans le journal des décisions).

### 7.3 Installation et mise à jour

- Un skill est un dossier contenant un `SKILL.md` ; un agent, un fichier `.md`. Installation dans `~/.claude/skills/` et `~/.claude/agents/` (tous les projets) ou `.claude/skills/` et `.claude/agents/` d'un projet (voir le [README](../README.md#installation)).
- Un dépôt peut inclure ce dépôt comme **sous-module git** dans `.claude/skills/` (`git submodule update --init` après un clone), avec `.claude/agents/todo-lot.md` en lien vers le sous-module.
- **Modifier un skill** : commit et push dans ce dépôt-ci (demander à l'utilisateur avant de pousser), puis, dans chaque dépôt qui l'inclut en sous-module, commit du nouveau pointeur.
- Une valeur propre à un dépôt découverte en modifiant un skill va dans le `CLAUDE.md` de ce dépôt, jamais dans le skill.
- Un changement de règle commune (format d'identifiant, état, cycle) se fait dans le skill, puis dans les `CLAUDE.md` qui la rappellent, et dans cette note.

## 8. Vérifications

À lancer avant chaque commit qui touche les documents (adapter les chemins) :

```bash
# identifiants cités mais non définis (doit être vide)
grep -rhoE '\b(RG-[A-Z]+-[0-9]{2}|Q-[0-9]{2,3}|D-[0-9]{2,3}|(Q|D|TODO)-[0-9]{1,2}[a-z]{3}[0-9]{2}-[0-9]{2}:[0-9]{2}-[0-9]{1,3})\b' docs README.md | tr A-Z a-z | sort -u > /tmp/cites
grep -rhoE 'id="(rg-[a-z]+-[0-9]{2}|q-[0-9]{2,3}|d-[0-9]{2,3}|(q|d|todo)-[0-9]{1,2}[a-z]{3}[0-9]{2}-[0-9]{2}:[0-9]{2}-[0-9]{1,3})"' docs | sed -E 's/id="(.*)"/\1/' | tr A-Z a-z | sort -u > /tmp/definis
comm -23 /tmp/cites /tmp/definis

# actions du TODO en double (doit être vide)
grep -ohE 'TODO-([0-9]+\.[0-9]+|[0-9]{1,2}[a-z]{3}[0-9]{2}-[0-9]{2}:[0-9]{2}-[0-9]{1,3})\*\*' docs/todo/TODO.md docs/todo/Todo-done.md | sort | uniq -d

# chaque action ouverte a ses critères (doit égaler le nombre d'actions ouvertes)
grep -A1 -E '^\s*- \[[ ~!]\] \*\*TODO-' docs/todo/TODO.md | grep -c "Critères d'acceptation"
```

Et à la main : chaque action ouverte est dans exactement un lot ; `Todo-ithem-for-todo.md` est vide ; aucune question tranchée ne reste dans le fichier des questions. Un dépôt peut regrouper ces contrôles dans un script (par exemple `outils/verifier-docs.py` : identifiants définis et uniques, liens et ancres valables).
