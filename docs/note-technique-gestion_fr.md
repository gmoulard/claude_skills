# Note technique — Gestion de la feuille de route, des règles, des décisions, des agents, des skills et des versions

> English translation: [`note-technique-gestion_en.md`](note-technique-gestion_en.md). Cette version française fait foi.

Cette note décrit la méthode commune aux dépôts qui utilisent ces skills : comment s'écrivent et vivent les règles de gestion, les questions ouvertes, les décisions et la feuille de route (TODO), comment les skills et les agents s'y branchent (TODO Manager, Developer `todo`, Quality & Security Reviewer, §6), et comment se numérotent, construisent et publient les versions (§8). Elle est générique : les chemins et valeurs propres à un dépôt sont dans la section « Paramètres des skills » de son `CLAUDE.md` (voir §7).

Les règles détaillées font foi dans les skills eux-mêmes ([`todo`](../todo/SKILL.md), [`todo`](../agents/todo.md), [`spec-sync`](../spec-sync/SKILL.md), [`clarify-request`](../clarify-request/SKILL.md), [`release`](../release/SKILL.md), [`deploy-production`](../deploy-production/SKILL.md)) ; cette note les rassemble et explique comment elles s'articulent. En cas d'écart, le skill l'emporte, et l'écart est à corriger ici.

## Sommaire

- [1. Principes](#1-principes)
- [2. Documents](#2-documents)
- [3. Identifiants](#3-identifiants)
  - [3.1 Formes](#31-formes)
  - [3.2 Ancres](#32-ancres)
  - [3.3 Abandon](#33-abandon)
- [4. Règles de gestion, questions et décisions](#4-règles-de-gestion-questions-et-décisions)
  - [4.1 Règles de gestion (`RG-`)](#41-règles-de-gestion-rg-)
  - [4.2 Questions ouvertes (`Q-`)](#42-questions-ouvertes-q-)
  - [4.3 Poser la question](#43-poser-la-question)
  - [4.4 Trancher une question](#44-trancher-une-question)
- [5. Feuille de route (TODO)](#5-feuille-de-route-todo)
  - [5.1 Fichiers](#51-fichiers)
  - [5.2 Format d'une action](#52-format-dune-action)
  - [5.3 États](#53-états)
  - [5.4 Cycle de travail](#54-cycle-de-travail)
  - [5.5 Lots](#55-lots)
  - [5.6 Lots et fiches d'action](#56-lots-et-fiches-daction)
- [6. Agents](#6-agents)
  - [6.1 TODO Manager](#61-todo-manager)
  - [6.2 Developer : agent `todo`](#62-developer--agent-todo)
  - [6.3 Quality & Security Reviewer](#63-quality--security-reviewer)
  - [6.4 Orchestration](#64-orchestration)
    - [6.4.1 Cycle d'un lot](#641-cycle-dun-lot)
    - [6.4.2 Exécution parallèle](#642-exécution-parallèle)
    - [6.4.3 Maîtrise des tokens](#643-maîtrise-des-tokens)
    - [6.4.4 Responsabilités](#644-responsabilités)
  - [6.5 Écarts avec les skills actuels](#65-écarts-avec-les-skills-actuels)
- [7. Skills](#7-skills)
  - [7.1 Catalogue](#71-catalogue)
  - [7.2 Skills génériques, paramètres dans le dépôt](#72-skills-génériques-paramètres-dans-le-dépôt)
  - [7.3 Installation et mise à jour](#73-installation-et-mise-à-jour)
- [8. Versions](#8-versions)
  - [8.1 Vocabulaire](#81-vocabulaire)
  - [8.2 Principes communs (déjà en place partout)](#82-principes-communs-déjà-en-place-partout)
  - [8.3 Pratiques actuelles par dépôt](#83-pratiques-actuelles-par-dépôt)
    - [8.3.1 Comparaison](#831-comparaison)
    - [8.3.2 Deux modèles](#832-deux-modèles)
  - [8.4 Cycle d'une version (état actuel)](#84-cycle-dune-version-état-actuel)
  - [8.5 Écarts et défauts constatés](#85-écarts-et-défauts-constatés)
  - [8.6 Pratique commune proposée (non validée)](#86-pratique-commune-proposée-non-validée)
    - [8.6.1 Choisir son modèle, le dire dans `CLAUDE.md`](#861-choisir-son-modèle-le-dire-dans-claudemd)
    - [8.6.2 Numéro de version attribué sans conflit](#862-numéro-de-version-attribué-sans-conflit)
    - [8.6.3 Build unique : nombre de commits de `main`](#863-build-unique--nombre-de-commits-de-main)
    - [8.6.4 Étiquettes](#864-étiquettes)
    - [8.6.5 Historique et README](#865-historique-et-readme)
    - [8.6.6 Affichage et traçabilité](#866-affichage-et-traçabilité)
    - [8.6.7 Passage en 1.0.0](#867-passage-en-100)
  - [8.7 Décisions à prendre](#87-décisions-à-prendre)
- [9. Vérifications](#9-vérifications)
  - [9.1 Documents](#91-documents)
  - [9.2 Versions](#92-versions)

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
| `docs/todo/TODO.md` | Feuille de route : une ligne par action ouverte, lots | `TODO-…`, `LOT-n` |
| `docs/todo/item/<identifiant>.md` | Fiche d'une action : détail, critères d'acceptation, compte rendu | `TODO-…` |
| `docs/todo/Todo-done.md` | Actions réalisées et validées, mêmes sections que le TODO | `TODO-…` |
| `docs/todo/Todo-a-valider.md` | Actions faites en attente d'un constat humain (`[?]`) | `TODO-…` |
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
- `item/<identifiant>.md` : une fiche par action (§5.2), gardée après réalisation ; `h` à la place de `:` dans le nom (`item/TODO-6may26-22h12-583.md`), le `:` étant interdit sous Windows.
- `Todo-done.md` : mêmes sections, actions réalisées et validées (`[x]`), une ligne chacune, lien vers la fiche ; en tête, le tableau « Lots réalisés » (§5.5).
- `Todo-a-valider.md` : mêmes sections, actions `[?]` faites dont seul un constat humain reste, une ligne chacune, lien vers la fiche.
- `Todo-ithem-for-todo.md` : boîte de réception ; vide en fin de travail.
- `todo-filter.js` et `todo-filter.css` : filtres par état, seulement si le TODO est publié sur un site.

### 5.2 Format d'une action

Une action tient sur **une ligne** dans le TODO ; son détail est dans **sa fiche** `item/<identifiant>.md`. Le TODO se lit d'un coup d'œil ; un agent ne lit que les fiches des actions qu'il traite.

```markdown
- [ ] **[TODO-6may26-22:12-583](item/TODO-6may26-22h12-583.md)**: <action> (<section de la spec>). Dépend de : TODO-6may26-20:00-101, TODO-1.3.
```

- **Ligne** : état, identifiant en lien vers la fiche, intitulé, section de la spécification, « Dépend de : » (`aucune` s'il n'y a rien), « Bloqué par : » pour `[!]`. Pas de sous-lignes.
- **Fiche** ([modèle](../todo/template/item.md)) : références (`RG-`, `Q-`, `D-`, sections, citées et jamais recopiées), lot, objectif, périmètre (inclus, exclu, fichiers), **critères d'acceptation** vérifiables, sous-points, tests attendus, décisions datées, compte rendu de réalisation et de validation. L'état n'est écrit que dans la ligne du TODO.
- Une action ouverte a toujours sa fiche. Une fiche ne se supprime jamais, même après abandon ou passage dans `Todo-done.md`.
- L'action se range sous la section de son sujet (l'identifiant horodaté ne porte plus la section).
- Un TODO à l'ancien format (critères en sous-lignes) se migre en un commit : une fiche par action ouverte, sous-lignes déplacées dans la fiche ; les actions déjà réalisées restent sans fiche (skill [`todo`](../todo/SKILL.md)).

### 5.3 États

```mermaid
stateDiagram-v2
  [*] --> AFaire: demande relevée
  AFaire --> Bloque: décision ou dépendance attendue
  Bloque --> AFaire: décision tracée (D-)
  AFaire --> EnCours: travail commencé
  EnCours --> AValider: vérifications automatisables passées
  AValider --> EnCours: défaut constaté par la personne (ligne retour dans le TODO)
  AValider --> Valide: chaque critère constaté
  Valide --> [*]: [x] dans Todo-done.md
  AFaire: [ ] à faire
  Bloque: [!] bloqué — « Bloqué par : … »
  EnCours: [~] en cours — la fiche dit ce qui reste
  AValider: [?] à valider par une personne — tests passés, constat humain attendu
  Valide: [x] réalisé et validé
```

- Ne jamais cocher `[x]` sans avoir constaté chaque critère : laisser `[~]` (ou `[?]` si seul un constat humain manque) et dire ce qui manque.
- `[?]` : toutes les vérifications automatisables (tests, analyse, vérifications de documents) sont passées ; ce qui reste est un constat humain (essai sur un vrai appareil, relecture, accord), décrit dans la section « Validation humaine attendue » de la fiche. On n'écrit `[?]` qu'après avoir lancé ces vérifications. Une action `[?]` est **déplacée dans `Todo-a-valider.md`**, à la même section : le TODO ne garde que `[ ]`, `[~]` et `[!]`. Quand la personne a constaté, `[x]` et la ligne passe dans `Todo-done.md` ; si elle trouve un défaut, la ligne retourne dans le TODO en `[~]`.
- Une action dont un sous-point de la fiche reste ouvert reste dans le TODO.
- Une section entièrement réalisée reste dans le TODO avec « Tout est réalisé : voir Actions réalisées ».
- Une décision de l'utilisateur notée dans la fiche porte sa date (« Tranché le AAAA-MM-JJ : … ») et se reporte dans la spécification.

### 5.4 Cycle de travail

1. **Avant de travailler** : lire `Todo-ithem-for-todo.md`. Chaque demande devient une action horodatée, ligne et fiche (ou complète la fiche d'une action existante), ou une question `Q-` si c'est une décision à prendre ; puis elle est retirée du fichier.
2. **Pendant** : lire la spécification du comportement touché ([`spec-sync`](../spec-sync/SKILL.md)).
3. **Fonction réalisée** : la dire dans la spécification, passer l'action en `[~]`, compléter le compte rendu de la fiche ; quand les vérifications automatisables sont passées et qu'il ne reste qu'un constat humain, passer en `[?]`, remplir « Validation humaine attendue » et déplacer la ligne dans `Todo-a-valider.md`.
4. **Critères constatés** : `[x]` ; la ligne est déplacée dans `Todo-done.md` à la même section (depuis le TODO, ou depuis `Todo-a-valider.md` pour une action `[?]`) ; la fiche reste. Si c'était la dernière action de son lot, l'agent `todo` déplace aussi le lot (§5.5).
5. **Commit** : le TODO change dans le même commit que le travail.

### 5.5 Lots

Un lot `LOT-n` groupe 2 à 8 actions cohérentes (mêmes fichiers, même sujet, même compétence), réalisables d'un seul tenant par l'agent `todo`. Il est listé dans le tableau « Lots » en tête du TODO :

```markdown
| Lot | Titre | Actions | Dépend de | État |
|-----|-------|---------|-----------|------|
| LOT-1 | <titre> | TODO-6may26-20:00-101, TODO-6may26-20:05-742 | aucun | [ ] |
```

- Une action appartient à un seul lot ; un lot ne dépend que de lots précédents.
- Les actions se listent une à une (pas de plage « à »).
- État du lot : `[ ]` rien commencé, `[~]` en cours, `[?]` tout ce qui reste attend une validation humaine, `[!]` tout ce qui reste attend l'utilisateur, `[x]` toutes ses actions `[x]`.
- **Lot terminé** : quand toutes ses actions sont `[x]`, sa ligne quitte le tableau « Lots » du TODO et passe dans le tableau « Lots réalisés » en tête de `Todo-done.md` (mêmes colonnes, sans « État »), dans le dernier commit de l'agent `todo` (c'est lui qui tient ce tableau, pas le `developpeur`). L'identifiant `LOT-n` n'est jamais réutilisé ; un lot absent du tableau « Lots » est réalisé, et une dépendance vers lui est satisfaite. Un lot `[?]` reste dans le TODO tant qu'un constat humain manque, comme ses actions restent dans `Todo-a-valider.md`.
- Une nouvelle action rejoint le lot ouvert du même sujet, ou crée un lot.

### 5.6 Lots et fiches d'action

Un lot n'a pas de fiche à lui : c'est une ligne du tableau « Lots ». Ce que l'agent doit savoir pour réaliser une action (objectif, références, périmètre, critères, tests) est dans la fiche de l'action (§5.2). L'agent qui réalise un lot lit donc la ligne du lot puis les seules fiches de ses actions, sans le TODO entier ni toute la spécification. Une ambiguïté non décidée devient une question `Q-` et bloque l'action concernée ; un changement de périmètre ou de critères se trace dans la spécification et dans la fiche.

## 6. Agents

La méthode répartit le travail entre trois rôles aux responsabilités distinctes. Seul le Developer existe aujourd'hui sous forme d'agent ([`todo`](../agents/todo.md)) ; le TODO Manager est tenu par la session principale avec le skill [`todo`](../todo/SKILL.md) ; le Quality & Security Reviewer et le cycle du §6.4 sont une **proposition non validée** (écarts au §6.5).

### 6.1 TODO Manager

Prépare, organise et orchestre le travail, sans écrire le code :

- dialogue avec l'utilisateur pour préciser le besoin ([`clarify-request`](../clarify-request/SKILL.md)) ;
- écrit les spécifications ; relève règles, questions ouvertes et décisions nécessaires (§4) ;
- affine les actions du TODO et écrit leurs fiches (§5.2), découpe en lots (§5.5) ;
- repère les dépendances entre lots et ce qui peut tourner en parallèle (§6.4.2) ;
- prépare les missions des Developers, suit leurs comptes rendus, met à jour le TODO et les documents.

Il n'invente pas de décision métier et ne tient pas une action pour validée sur la seule parole de son exécutant.

### 6.2 Developer : agent `todo`

Réalise un lot ([`agents/todo.md`](../agents/todo.md)) dans un contexte séparé, pour ménager les tokens de la session principale. Il lit la ligne du lot, les fiches de ses actions et seulement les documents utiles ; respecte spécification et règles ; fait les modifications du périmètre, les tests, la documentation ; signale écarts, ambiguïtés et décisions manquantes. Il ne modifie jamais la spécification en silence pour justifier son code et ne prononce pas la validation de son propre travail.

- **Agents** : `todo` orchestre (choix des lots, état du tableau « Lots », questions regroupées) et lance un agent `developpeur` par action (`agents/developpeur.md`), un seul à la fois, qui fait valider son travail par l'agent `testAndDoc` (`agents/testAndDoc.md` : tests, sécurité, documentation) avant de committer ; si le contexte de `todo` ne peut pas lancer de sous-agent, la session principale lance les `developpeur` elle-même.
- **Génération des applications** : à la fin du TODO, `todo` fait générer, si nécessaire, les applications web et mobile (workflow de construction par application, paramètre « Génération des applications » du `CLAUDE.md`) ; sans soumission aux stores ni déploiement.
- **Nettoyage des branches** : tout à la fin, `todo` supprime les branches distantes créées par un agent ou une session qui sont entièrement fusionnées dans la principale, sans pull request ouverte, hors branches protégées, de production (`production-*`) ou citées à garder dans le `CLAUDE.md`, et hors la branche en cours ; il note le dernier commit de chacune pour pouvoir la recréer.
- **Lancement** depuis la session principale : « Réalise LOT-n avec l'agent todo » pour un lot ; sans indication de lot, l'agent enchaîne tous les lots réalisables, dans l'ordre du tableau, jusqu'à ce qu'il n'y en ait plus (tous modifient le TODO, donc jamais en parallèle). Deux lots en parallèle seulement s'ils ne touchent pas les mêmes fichiers de spécification, chacun dans son worktree.
- **Lecture économe** : paramètres du `CLAUDE.md`, ligne du lot, fiche de chaque action, puis `grep` ciblés sur chaque `RG-`/`Q-`/`D-` cité, plutôt que des fichiers entiers.
- **Avant les actions** : synchroniser les dépôts, supprimer les branches terminées, traiter les branches en cours et mettre le TODO à jour ; les critères et les garde-fous sont dans l'[agent](../agents/todo.md).
- **Pour chaque action** : vérifier les dépendances ; si elle attend une décision, ne rien trancher et préparer la question (2 à 4 choix, la proposition en premier) ; sinon faire le travail, mettre à jour spécification, fiche et ligne du TODO, lancer les vérifications du dépôt.
- **Une action = un commit poussé**, message `<identifiant> : <ce qui a été fait>`. Push avec jusqu'à 4 essais ; branche distante avancée : `fetch` puis `merge`, jamais `--force` ; conflit : arrêt du lot.
- **Compte rendu** de 15 lignes au plus : actions faites, non commencées, questions pour l'utilisateur, état du push. La session principale pose les questions à l'utilisateur et trace les décisions (§4.4).

### 6.3 Quality & Security Reviewer

Contrôle, après le développement et indépendamment du Developer, le code, les tests et la documentation. Il ne se contente pas du compte rendu : il vérifie lui-même ce qu'il faut pour conclure.

| Domaine | Contrôles |
|---------|-----------|
| Conformité fonctionnelle | spécification, règles et décisions respectées ; critères d'acceptation ; cas limites |
| Qualité technique | architecture cohérente ; code lisible et maintenable ; gestion des erreurs ; conventions du projet ([`code-style`](../code-style/SKILL.md)) ; ni code mort ni complexité injustifiée |
| Tests | tests unitaires et d'intégration pertinents ; scénarios fonctionnels couverts ; cas d'échec ; pas de régression |
| Sécurité | authentification et autorisations ; données personnelles et sensibles ; secrets et clés ; API et communications ; validation des entrées ; dépendances vulnérables ; exposition de données |
| Documentation | conforme au code livré ([`spec-sync`](../spec-sync/SKILL.md)) ; README, schémas, API à jour ; aucun comportement annoncé mais absent ; décisions tracées |

**Rapport de validation**, écrit dans le compte rendu de la fiche de chaque action : contrôles faits, critères satisfaits, anomalies, risques de sécurité et leur gravité, corrections exigées, contrôles restants, conclusion **accepté**, **refusé** ou **accepté sous réserves**. Une vulnérabilité critique, une non-conformité majeure ou un critère non satisfait bloque la validation. Le Developer corrige, le Reviewer contrôle à nouveau. La validation technique n'autorise pas la mise en production ([`deploy-production`](../deploy-production/SKILL.md)) : l'utilisateur la décide.

### 6.4 Orchestration

#### 6.4.1 Cycle d'un lot

```mermaid
flowchart TD
  U[Besoin de l'utilisateur] --> M[TODO Manager : besoin formalisé<br/>spécification à jour]
  M --> L[Actions et fiches affinées, lots<br/>dépendances et parallélisme vérifiés]
  L --> D[Developer : code, tests, documentation<br/>action en état fait]
  D --> R{Reviewer : contrôles indépendants}
  R -- refusé ou réserves --> D
  R -- accepté --> V[Critères constatés : action validée<br/>TODO et fiches à jour, Todo-done.md]
  V --> S[Code, spécification, documentation et suivi<br/>synchronisés dans les commits]
```

#### 6.4.2 Exécution parallèle

Plusieurs Developers peuvent travailler en parallèle sur des lots indépendants. Avant de les lancer, le TODO Manager vérifie : aucune dépendance bloquante, modifications compatibles, pas de fichiers communs (sinon coordination explicite), interfaces entre composants cohérentes, résultats intégrables sans décision intermédiaire. Chaque lot parallèle tourne dans son worktree.

#### 6.4.3 Maîtrise des tokens

- Transmettre à chaque agent les fiches de ses actions et les seules références nécessaires ; pas de lecture systématique de toute la spécification ; recherches ciblées pour les règles et décisions citées.
- Comptes rendus réduits à ce qui sert à l'orchestrateur.
- Pas d'agents redondants ni d'agent pour une tâche trop petite ou trop dépendante d'une autre.
- Contrôle approfondi réservé aux travaux qui le justifient, sans jamais sauter la validation obligatoire.

Le nombre d'agents dépend de la nature du travail, du parallélisme possible, des risques et du coût de coordination : on cherche le meilleur rapport entre tokens, délai, qualité et fiabilité.

#### 6.4.4 Responsabilités

Le TODO Manager organise et suit ; le Developer réalise et fournit les preuves ; le Reviewer contrôle. L'utilisateur reste seul décisionnaire des choix métier non définis, des arbitrages et de la mise en production. Aucun agent ne tient une décision non validée pour une règle.

### 6.5 Écarts avec les skills actuels

| Proposition | État actuel | À faire une fois validée |
|-------------|-------------|--------------------------|
| `todo` passe en `[x]` quand les critères sont constatés | il peut cocher `[x]` lui-même | ne laisser que `[~]` ; `[x]` après le rapport du Reviewer |
| Agent Quality & Security Reviewer (§6.3) | aucun | nouvel agent `agents/` ; son rapport s'écrit dans la fiche d'une action `[?]` (l'état « en validation » existe : `[?]`, §5.3) |
| TODO Manager | session principale avec le skill `todo` | rester ainsi, ou en faire un agent |

## 7. Skills

### 7.1 Catalogue

| Skill | Rôle dans la méthode |
|-------|----------------------|
| [`todo`](../todo/SKILL.md) | Tenir la feuille de route (§5) |
| [`spec-sync`](../spec-sync/SKILL.md) | Garder spécification, traductions, schémas et README alignés sur le code |
| [`clarify-request`](../clarify-request/SKILL.md) | Demander une précision au lieu de deviner (§4.3) |
| [`code-style`](../code-style/SKILL.md) | Écrire le code : pas de commentaires sauf pièges « NE PAS » et en-tête de licence, pas de code mort |
| [`release`](../release/SKILL.md) | Publier une version : niveau, numéro, historique, étiquette (§8) |
| [`deploy-production`](../deploy-production/SKILL.md) | Mettre en production par une branche dédiée ; contrôle de la version servie (§8.6.6) |
| [`debug-frontend`](../debug-frontend/SKILL.md) | Diagnostiquer un bug d'interface avec Playwright |
| Agent [`todo`](../agents/todo.md) | Developer : réaliser un lot (§6.2) |

### 7.2 Skills génériques, paramètres dans le dépôt

Un skill ne contient **aucune valeur propre à un dépôt**. Chaque dépôt qui l'utilise donne ses valeurs dans la section « Paramètres des skills » de son `CLAUDE.md`, un sous-titre par skill (exemple dans le [README](../README.md#paramètres-propres-au-dépôt)). Une valeur absente : le skill la demande à l'utilisateur, il ne la devine pas.

Valeurs habituelles :

- `todo` : chemins du TODO, des actions réalisées, de la boîte de réception, des fiches d'action, de la spécification ; filtres (oui/non) ; emplacement du tableau « Lots » ;
- `todo` : branche de push, effort de raisonnement, commandes de vérification ;
- `spec-sync` : spécification de référence et sa langue, traductions, section des évolutions futures, schémas, arborescence, historique ;
- `release` : fichier de version, historique, format de l'étiquette, branche principale, tests, chemins qui appellent une version ;
- `code-style` : texte et types de fichiers de l'en-tête de licence, dossiers du code ;
- `clarify-request` : où se tracent les réponses (en général `D-` dans le journal des décisions).

### 7.3 Installation et mise à jour

- Un skill est un dossier contenant un `SKILL.md` ; un agent, un fichier `.md`. Installation dans `~/.claude/skills/` et `~/.claude/agents/` (tous les projets) ou `.claude/skills/` et `.claude/agents/` d'un projet (voir le [README](../README.md#installation)).
- Un dépôt peut inclure ce dépôt comme **sous-module git** dans `.claude/skills/` (`git submodule update --init` après un clone), avec `.claude/agents/todo.md` en lien vers le sous-module.
- **Modifier un skill** : commit et push dans ce dépôt-ci (demander à l'utilisateur avant de pousser), puis, dans chaque dépôt qui l'inclut en sous-module, commit du nouveau pointeur.
- Une valeur propre à un dépôt découverte en modifiant un skill va dans le `CLAUDE.md` de ce dépôt, jamais dans le skill.
- Un changement de règle commune (format d'identifiant, état, cycle) se fait dans le skill, puis dans les `CLAUDE.md` qui la rappellent, et dans cette note.

## 8. Versions

Comment les dépôts qui utilisent ces skills numérotent, construisent, publient et tracent leurs versions ; comparaison des pratiques de trois dépôts réels (pi-appliance, NautiLink, Roadlink), écarts relevés et pratique commune proposée.

Ce qui est décrit aux §8.1 à §8.4 est la pratique en place au 2026-12-22 (version continue partout). Ce qui est au §8.5 et au §8.6 est une **proposition non validée** : rien n'en est appliqué tant que l'utilisateur ne l'a pas tranché (§8.7).

Les règles détaillées font foi dans les skills ([`release`](../release/SKILL.md), [`deploy-production`](../deploy-production/SKILL.md)) et dans le document des versions de chaque dépôt. En cas d'écart, le skill ou le dépôt l'emporte, et l'écart est à corriger ici.

### 8.1 Vocabulaire

| Mot | Sens |
|-----|------|
| **Composant** | Partie livrée séparément, avec sa propre version : logiciel d'un serveur, application mobile, site, image de carte SD, contrat d'API. |
| **Version** | `MAJEUR.MINEUR.CORRECTIF` ([versionnage sémantique](https://semver.org/lang/fr/)), écrite dans un fichier du dépôt ; elle décrit un **contenu**. |
| **Build** | Entier croissant qui distingue deux constructions ; il décrit une **construction**. Sert aussi de `versionCode` Android et de `CFBundleVersion` iPhone. |
| **Commit** | SHA du commit construit, affiché sur 7 caractères. |
| **Étiquette** | Tag git posé sur le commit d'une version ou d'une construction publiée. |
| **Release** | Release GitHub : étiquette + fichiers construits (APK, IPA, image) + notes. |
| **Historique** | Liste datée des versions et de leur contenu : `CHANGELOG.md` ou matrice de compatibilité. |
| **Matrice de compatibilité** | Tableau daté des combinaisons de versions publiées ensemble (serveur, API, application, site). |

Une version identifie ce que voit l'utilisateur ; le triplet **version · build · commit** identifie sans ambiguïté ce qui tourne.

### 8.2 Principes communs (déjà en place partout)

- **Versionnage sémantique**, majeur à 0 tant que le produit n'est pas stable ; tant que le majeur vaut 0, une rupture peut passer par le mineur.
  - correctif : correction, nettoyage, sans changement de comportement attendu ;
  - mineur : fonction nouvelle ou comportement visible changé, compatible avec les autres composants ;
  - majeur : rupture de compatibilité (API, format de données, fichier).
  - Le niveau se juge du point de vue de l'utilisateur du service : un ajout technique invisible (statistiques, suivi, outillage) est un correctif.
- **Une version par composant**, dans un fichier texte du dépôt, lisible par un script (`VERSION`, `version:` de `pubspec.yaml`).
- **Tout dans le même commit** : fichier de version, historique, tableau « Versions » du `README.md` (et de sa traduction). Jamais d'historique complété après coup.
- **Documentation, tests, workflows seuls** : pas de version.
- **Étiquette jamais déplacée ni supprimée** une fois poussée ; une erreur se corrige par une nouvelle version.
- **Construction par l'intégration continue seulement** : la version publiée est celle qu'a construite un workflow, jamais un poste.
- **Version affichée** par le composant lui-même (pied de page, commande `version`, point d'accès de santé), avec build et commit ; « version locale » ou « build local » hors workflow.
- **En session cloud**, l'agent ne peut pas pousser d'étiquette : un workflow lancé à la main la pose (pi-appliance) ou la release crée la sienne (NautiLink, Roadlink).

### 8.3 Pratiques actuelles par dépôt

#### 8.3.1 Comparaison

| | pi-appliance | NautiLink | Roadlink |
|---|---|---|---|
| Composants | logiciel du Pi, image de carte SD, application mobile | serveur, contrat d'API, application mobile, site | application mobile, site ; serveur commun de NautiLink |
| Fichiers de version | `VERSION`, `mobile/pubspec.yaml` | `server/VERSION`, `info.version` de `openapi.yaml`, `app/pubspec.yaml`, `site/VERSION` | `app/pubspec.yaml`, `site/VERSION` |
| Quand une version | à chaque changement d'un composant déployé (version continue depuis le 2026-12-22) | à chaque changement d'un composant déployé | à chaque changement d'un composant (« une version par changement ») |
| Niveau choisi par | l'agent (majeur : accord de l'utilisateur) | l'agent | l'agent |
| Historique | `CHANGELOG.md` (une ligne par version, en bas) | matrice de `docs/09-versions.md` (une ligne par combinaison, en haut) | matrice de `docs/09-versions.md` |
| README « Versions » | version + modifications majeures, lien vers la release | version + modifications, chaîne « avant : … » | version + modifications, chaîne « avant : … » |
| Build | `MOBILE_NUMERO_DEPART` (1000) + numéro d'exécution du workflow (application) | `git rev-list --count HEAD` sur `main`, commun à l'APK, l'IPA, l'image et le site | `git rev-list --count HEAD`, commun à l'APK, l'AAB, l'IPA |
| Partie « +n » de `pubspec.yaml` | inutilisée (`+1`) | inutilisée (`+1`) | inutilisée (`+1`) |
| Étiquette | `vX.Y.Z` (logiciel du Pi), posée par le workflow « Tag » qui vérifie `VERSION` | `app-v<version>-<build>` par la release de l'application ; aucune pour serveur et site | `app-v<version>-<build>` |
| Release | une par version du logiciel du Pi, créée par le workflow « Image » | une par construction de `main` dont `app/` a changé (`release-necessaire.sh`) | idem NautiLink |
| Déploiement | console des Pi installés (mise à jour proposée), image reconstruite seulement sur demande | serveur : image `:latest` tirée par la production (mise à jour automatique) ; application : stores par lancement manuel | stores : envoi automatique (test interne, TestFlight) à chaque build de `main` |
| Retour arrière | republier l'étiquette précédente | étiquette d'image `<version>-<build>` dans le fichier compose | release précédente |
| Commits de version | un commit par changement, version incluse (depuis le 2026-12-22) | un commit par changement, version incluse | idem NautiLink |

#### 8.3.2 Un modèle : la version continue

Décision de l'utilisateur du 2026-12-22 : tous les dépôts suivent la **version continue**. Chaque commit qui change un composant déployé change sa version, dans ce même commit ; `main` est livré en continu. Le rythme est rapide (serveur NautiLink : 0.0.1 le 2026-11-25, 0.2.192 le 2026-12-21, environ 190 versions en un mois) ; la version identifie précisément ce qui tourne. Le niveau est un correctif par défaut sans question, un mineur pour une fonction visible, un majeur seulement après l'accord de l'utilisateur ([`release`](../release/SKILL.md)).

L'ancien modèle « version publiée » de pi-appliance (version posée à la demande de l'utilisateur, commits regroupés, étiquette `vX.Y.Z` par un workflow) est abandonné ; les workflows « Tag » et « Image » de pi-appliance restent des moyens de poser l'étiquette et de construire, sans plus être la condition d'une version.

### 8.4 Cycle d'une version

```mermaid
flowchart TD
  C[Commit qui change un composant déployé] --> V[Version du composant changée<br/>dans le même commit<br/>+ ligne d'historique + README]
  V --> B[Workflows sur main : build = nombre de commits<br/>construction, release si les chemins livrés ont changé]
  B --> D[Déploiement]
  D --> S[Affichage : V version · build · commit]
```

### 8.5 Écarts et défauts constatés

Relevés le 2026-12-21 dans les dépôts.

1. ~~**Skill `release` et version continue.**~~ Corrigé le 2026-12-22 : le skill `release` décrit la version continue, seul modèle des dépôts.
2. **Matrice de NautiLink désordonnée.** 300 lignes, 18 inversions de l'ordre des versions du serveur (par exemple 0.2.180 à 0.2.184 rangées sous 0.2.175, deux lignes 0.2.185). Cause : plusieurs sessions en parallèle prennent chacune « la version suivante » et ajoutent leur ligne en haut ; à la fusion, les lignes se mélangent. C'est le même conflit que celui des numéros `D-`/`Q-`/`TODO-`, réglé pour eux par l'horodatage.
3. **Même version, deux contenus.** Roadlink a deux releases `app-v0.3.1-163` et `app-v0.3.1-164` : la seconde ajoute un essai (`app/test/`), qui a déclenché une release. Sans gravité ici (aucun code livré n'a changé), mais `release-necessaire.sh` ne distingue pas le code livré des essais, et la règle de Roadlink « une construction ne porte jamais le numéro d'un contenu différent » n'est vérifiée par rien.
4. **Trois calculs du build.** Nombre de commits de `main` (NautiLink, Roadlink), `1000 + numéro d'exécution` (application de pi-appliance), et à l'origine le numéro d'exécution (D-128 de NautiLink, remplacé). Le nombre de commits est reproductible mais exige un clone complet et peut reculer si l'historique de `main` est réécrit ; le numéro d'exécution change à chaque relance d'une même construction.
5. **Partie « +n » de `pubspec.yaml`** : laissée à `+1` partout, alors que Flutter la lit comme build. Elle ment sur une construction locale.
6. **Étiquettes hétérogènes** : `vX.Y.Z` (un seul composant), `app-v<version>-<build>` (application), aucune pour le serveur et le site de NautiLink (le retour arrière passe par l'étiquette de l'image Docker), une étiquette isolée `application-mobile` dans pi-appliance.
7. **Tableau « Versions » des README** : la chaîne « avant : … » de NautiLink dépasse plusieurs milliers de caractères par cellule ; elle recopie l'historique, contraire à « une information, un seul endroit ».
8. **Deux formes d'historique** : `CHANGELOG.md` (pi-appliance, ordre chronologique, ajout en bas) et matrice (NautiLink, Roadlink, ajout en haut). Un lecteur qui passe d'un dépôt à l'autre ne sait pas où regarder.
9. **Contrat d'API versionné à part** (NautiLink, `info.version`) : bonne pratique, mais sa règle de changement n'est écrite que dans le dépôt, pas dans un skill.
10. **Sortie de la 0.x** : aucun critère écrit pour passer en 1.0.0 (première publication publique dans les stores, fin de la bêta, API figée ?).

### 8.6 Pratique commune proposée (non validée)

#### 8.6.1 Dire ses composants dans `CLAUDE.md`

Chaque dépôt liste ses composants dans « Paramètres des skills » (tous en version continue) :

```markdown
- **`release`** :
  - composants : serveur (`server/VERSION`), application (`app/pubspec.yaml`), site (`site/VERSION`) ;
  - historique : `docs/09-versions.md` (matrice) ;
  - build : nombre de commits de `main` ;
  - étiquettes : `<composant>-v<version>-<build>` posées par la release ;
  - branche principale : `main` ; tests : … ; chemins livrés : `server/`, `app/lib/`, `site/`.
```

Niveau : correctif par défaut sans question ; mineur quand une fonction visible apparaît, dit dans le message de commit ; majeur seulement après accord de l'utilisateur. Pas de regroupement de commits.

#### 8.6.2 Numéro de version attribué sans conflit

Le conflit de la matrice (§8.5, point 2) vient de sessions parallèles qui choisissent toutes le même numéro. Deux options :

- **A. Version vérifiée à l'intégration** : chaque session choisit `version actuelle de origin/main + 1` juste avant de pousser, après `git fetch` et `merge` ; un contrôle de l'intégration continue refuse un `main` dont la version n'est pas strictement supérieure à celle du commit parent, ou dont la matrice n'est pas triée. Simple, garde le numéro dans le commit.
- **B. Version posée par l'intégration** : les sessions ne touchent plus au fichier de version ; un workflow sur `main` incrémente le correctif, écrit la ligne d'historique (à partir des messages de commit) et pousse. Aucun conflit possible, mais un commit de robot après chaque push et l'historique écrit d'après les messages.

Proposition : **A**, plus proche de l'existant.

#### 8.6.3 Build unique : nombre de commits de `main`

- Build = `git rev-list --count HEAD` sur `main`, clone complet, le même pour tous les fichiers construits d'un même commit (APK, AAB, IPA, image, site).
- Jamais de réécriture de `main` (déjà la règle) : le build ne recule donc pas.
- Une construction d'une autre branche porte le build de `main` suivi de `-<branche courte>` dans le nom de ses artefacts, jamais publiée dans les stores.
- `pubspec.yaml` garde `+0` (« build local »), remplacé par `--build-number` à la construction.

#### 8.6.4 Étiquettes

- Un seul composant : `vX.Y.Z`.
- Plusieurs composants : `<composant>-vX.Y.Z-<build>` (`app-v0.6.72-1096`, `serveur-v0.2.192-1096`, `site-v0.0.46-1096`), posée par le workflow qui construit et publie le composant.
- Étiquette refusée si elle existe déjà ou si elle ne correspond pas au fichier de version (contrôle de pi-appliance, à généraliser).
- Release : seulement quand les **chemins livrés** ont changé (`app/lib/`, ressources, `pubspec.yaml`), pas les essais ni la documentation.

#### 8.6.5 Historique et README

- Un **seul** historique par dépôt, au même endroit : `docs/09-versions.md`, plus récent en haut, une ligne par version d'un composant, colonnes `Date | Composant | Version | Build | Compatible avec | Contenu` ; la matrice de compatibilité en découle. Un dépôt à un seul composant peut garder `CHANGELOG.md` au même format.
- Contenu d'une ligne : ce que voit l'utilisateur, en une ou deux phrases, avec les identifiants `D-`/`TODO-` qui la justifient.
- Tableau « Versions » du README : version actuelle et **la dernière modification seulement**, avec un lien vers l'historique ; plus de chaîne « avant : ».

#### 8.6.6 Affichage et traçabilité

- Partout le même pied de page : `V<version> · build <build> · commit <sha7>`, lien du commit vers GitHub.
- Serveur : `GET …/sante` renvoie `version`, `build`, `commit` ; commande `<binaire> version`.
- Le contrôle de déploiement ([`deploy-production`](../deploy-production/SKILL.md)) compare la version et le commit servis à ceux attendus.

#### 8.6.7 Passage en 1.0.0

À décider : par exemple à la première publication publique dans les stores (fin du test interne et de la bêta), ou à la première version de l'API dont on garantit la compatibilité.

### 8.7 Décisions à prendre

| Sujet | Choix proposé |
|-------|---------------|
| ~~Les deux modèles dans le skill `release`~~ | tranché le 2026-12-22 : version continue seule, version publiée supprimée (§8.3.2) |
| Attribution du numéro sans conflit | option A, contrôle à l'intégration (§8.6.2) |
| Build | nombre de commits de `main` partout, y compris l'application de pi-appliance (§8.6.3) |
| Format d'étiquette multi-composant | `<composant>-vX.Y.Z-<build>` (§8.6.4) |
| Un seul historique, README réduit à la dernière modification | oui (§8.6.5) |
| Critère de la 1.0.0 | à choisir (§8.6.7) |

Une fois tranchées, les décisions se reportent dans le skill `release` (et `deploy-production` pour le contrôle), dans les `CLAUDE.md` et `docs/09-versions.md` de chaque dépôt, puis dans cette note, qui passe ses §8.5 à §8.7 en pratique en place.

## 9. Vérifications

### 9.1 Documents

À lancer avant chaque commit qui touche les documents (adapter les chemins) :

```bash
# identifiants cités mais non définis (doit être vide)
grep -rhoE '\b(RG-[A-Z]+-[0-9]{2}|Q-[0-9]{2,3}|D-[0-9]{2,3}|(Q|D|TODO)-[0-9]{1,2}[a-z]{3}[0-9]{2}-[0-9]{2}:[0-9]{2}-[0-9]{1,3})\b' docs README.md | tr A-Z a-z | sort -u > /tmp/cites
grep -rhoE 'id="(rg-[a-z]+-[0-9]{2}|q-[0-9]{2,3}|d-[0-9]{2,3}|(q|d|todo)-[0-9]{1,2}[a-z]{3}[0-9]{2}-[0-9]{2}:[0-9]{2}-[0-9]{1,3})"' docs | sed -E 's/id="(.*)"/\1/' | tr A-Z a-z | sort -u > /tmp/definis
comm -23 /tmp/cites /tmp/definis

# actions du TODO en double (doit être vide)
grep -ohE '\*\*\[?TODO-([0-9]+\.[0-9]+|[0-9]{1,2}[a-z]{3}[0-9]{2}-[0-9]{2}:[0-9]{2}-[0-9]{1,3})' docs/todo/TODO.md docs/todo/Todo-a-valider.md docs/todo/Todo-done.md | sort | uniq -d

# chaque action ouverte (TODO) ou à valider (`[?]` de Todo-a-valider.md) a sa fiche avec ses critères (doit être vide)
for id in $(cat docs/todo/TODO.md | grep -oE '^\s*- \[[ ~!]\] \*\*\[?TODO-[^]*]+' | grep -oE 'TODO-.*') $(grep -oE '^\s*- \[\?\] \*\*\[?TODO-[^]*]+' docs/todo/Todo-a-valider.md | grep -oE 'TODO-.*'); do
  grep -q "Critères d'acceptation" "docs/todo/item/$(echo "$id" | tr : h).md" 2>/dev/null || echo "$id"
done
```

Et à la main : chaque action ouverte est dans exactement un lot ; `Todo-ithem-for-todo.md` est vide ; aucune question tranchée ne reste dans le fichier des questions. Un dépôt peut regrouper ces contrôles dans un script (par exemple `outils/verifier-docs.py` : identifiants définis et uniques, liens et ancres valables).


### 9.2 Versions

À lancer avant chaque commit qui change une version (adapter les chemins) :

```bash
# la version d'un composant ne recule pas par rapport à main (doit afficher ok)
v_main=$(git show origin/main:server/VERSION); v=$(cat server/VERSION)
[ "$(printf '%s\n%s\n' "$v_main" "$v" | sort -V | tail -1)" = "$v" ] && [ "$v" != "$v_main" ] && echo ok

# version déjà étiquetée (doit être vide)
git ls-remote --tags origin "refs/tags/v$(cat VERSION)"

# historique trié : versions du serveur décroissantes de haut en bas (doit afficher 0)
awk -F'|' '/^\| 20[0-9-]+ \|/{gsub(/ /,"",$3); split($3,v,"."); n=v[1]*1e6+v[2]*1e3+v[3];
  if (p!="" && n>p) c++; p=n} END{print c+0}' docs/09-versions.md
```

Et à la main : le fichier de version, l'historique et le README changent dans le même commit ; le pied de page de la construction publiée montre la version, le build et le commit attendus.
