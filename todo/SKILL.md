---
name: todo
description: Créer et tenir la feuille de route d'un dépôt (TODO.md) selon le modèle maison — une ligne par action dans le TODO et une fiche par action (item/<identifiant>.md), actions identifiées par un horodatage TODO-<jour><mois><année>-<hh:mm>-<aléa> (anciennes : TODO-x.y), états [ ] [~] [!] [x], « Dépend de : », critères d'acceptation dans la fiche, lots LOT-n confiés au sous-agent todo-lot, actions validées déplacées dans Todo-done.md, demandes de l'utilisateur relevées dans Todo-ithem-for-todo.md. À utiliser pour créer un TODO, et dans le même changement que tout travail qui avance, bloque ou termine une action.
---

# Feuille de route (TODO)

Les chemins (TODO, actions réalisées, boîte de réception, fiches d'action, spécification) et l'usage des filtres sont dans la section « Paramètres des skills » du `CLAUDE.md` du dépôt. Valeurs par défaut : `docs/todo/TODO.md`, `docs/todo/Todo-done.md`, `docs/todo/Todo-ithem-for-todo.md` (les trois fichiers ensemble dans `docs/todo/`), fiches dans `docs/todo/item/`, pas de filtres. La méthode complète est dans la [note technique de gestion](../docs/note-technique-gestion.md) (§5).

## Créer le TODO

Copier les fichiers de [`template/`](template/) dans le répertoire du TODO (par défaut `docs/todo/`) et remplir les `<…>` ; les liens vers la spécification et les autres documents partent de ce répertoire (`../02-regles-metier.md`, par exemple) :

- `TODO.md` : légende, puis une section numérotée par étape, dans l'ordre de construction de la spécification ; `## 0. Ménage du dépôt` et `## 1. Décisions` toujours présentes ;
- `Todo-done.md` : mêmes sections, actions déjà réalisées et validées ;
- `Todo-ithem-for-todo.md` : vide ; l'utilisateur y note ses demandes en vrac ;
- `item/` : une fiche par action ouverte, créée à partir de [`template/item.md`](template/item.md) ;
- `todo-filter.js` et `todo-filter.css` : seulement si le TODO est publié sur un site (GitHub Pages) ; charger le script dans la mise en page (`<script src="…/todo-filter.js" defer></script>`), ajouter le CSS, et vérifier que le contenu Markdown rendu est dans un élément `.prose` (sinon adapter le sélecteur du script). Sans site, supprimer le bloc `<div id="todo-filters">` du TODO.

Dans le `CLAUDE.md` du dépôt : dire que le TODO se lit avant toute modification fonctionnelle et se met à jour dans le même changement, et ajouter les paramètres de ce skill.

## Format d'une action

Une action tient sur **une ligne** dans le TODO, sans sous-lignes ; son détail est dans **sa fiche** `item/<identifiant>.md` (`h` à la place de `:` dans le nom du fichier, le `:` étant interdit sous Windows : `item/TODO-6may26-22h12-583.md`). Le TODO se lit d'un coup d'œil ; un agent ne lit que les fiches des actions qu'il traite.

```markdown
- [ ] **[TODO-6may26-22:12-583](item/TODO-6may26-22h12-583.md)**: <action> (<section de la spec>). Dépend de : TODO-6may26-20:00-101, TODO-1.3.
```

- **Ligne** : état, identifiant en lien vers la fiche, intitulé, section de la spécification, « Dépend de : » (`aucune` s'il n'y a rien) et, pour `[!]`, « Bloqué par : ».
- **Fiche** (modèle : [`template/item.md`](template/item.md)) : références (`RG-`, `Q-`, `D-`, sections, citées et jamais recopiées), lot, objectif, périmètre (inclus, exclu, fichiers), **critères d'acceptation** vérifiables, sous-points, tests attendus, décisions datées, compte rendu de réalisation et de validation. L'état n'est écrit que dans la ligne du TODO.
- Une action ouverte a toujours sa fiche. Une fiche ne se supprime jamais, même après abandon ou passage dans `Todo-done.md`. Une action déjà réalisée (`Todo-done.md`) tient sur une ligne et n'a pas besoin de fiche.
- Un TODO à l'ancien format (critères et sous-points en sous-lignes) se migre en un commit : une fiche par action ouverte (sous-lignes déplacées dans la fiche), une ligne par action dans le TODO ; les actions déjà réalisées restent sans fiche.

- **Identifiant** : une nouvelle action prend un horodatage `TODO-<jour><mois><année>-<hh:mm>-<aléa>` (exemple `TODO-6may26-22:12-583` : jour sans zéro, mois en trois lettres anglaises minuscules, année sur deux chiffres, heure UTC, aléa de 0 à 999), pris à la création avec `echo "$(LC_ALL=C date -u +%-d%b%y | tr A-Z a-z)-$(date -u +%H:%M)-$((RANDOM%1000))"`, pour qu'aucun conflit de numéro ne naisse entre sessions et agents qui travaillent en parallèle. L'identifiant ne porte plus la section : l'action se range sous la section de son sujet. Un identifiant n'est jamais réutilisé ni changé, même après déplacement ou abandon. Les actions déjà numérotées `TODO-<section>.<n>` gardent leur identifiant, sans conversion.
- **États** : `[ ]` à faire ; `[~]` fait mais pas encore validé (dire ce qui reste à vérifier) ; `[!]` bloqué (dire « Bloqué par : » quoi) ; `[x]` réalisé et validé.
- **Une action ouverte** porte toujours « Dépend de : » (`aucune` s'il n'y a rien) dans sa ligne, et ses critères d'acceptation, vérifiables, dans sa fiche.
- **Une action abandonnée** : barrée (`~~…~~`), cochée `[x]`, avec la date et la raison (« Retiré le AAAA-MM-JJ : … »).
- Une décision de l'utilisateur se note dans la fiche avec sa date (« Tranché le AAAA-MM-JJ : … ») et se reporte dans la spécification.

## Lots

Un lot (`LOT-n`) est un groupe d'actions cohérent, réalisable d'un seul tenant par le sous-agent [`todo-lot`](../agents/todo-lot.md), dans un contexte séparé. Dans un lot, les actions se listent une à une (pas de « à », qui ne se lit plus avec des horodatages). Les lots sont listés dans un tableau « Lots » en tête du TODO, après la légende ; les sections et les actions ne bougent pas.

```markdown
## Lots

| Lot | Titre | Actions | Dépend de | État |
|-----|-------|---------|-----------|------|
| LOT-1 | <titre> | TODO-6may26-20:00-101, TODO-6may26-20:05-742 | aucun | [ ] |
| LOT-2 | <titre> | TODO-6may26-21:00-318, TODO-6may26-21:05-955, TODO-4.4 | LOT-1 | [ ] |
```

- **Cohérent** : mêmes fichiers, même sujet, même compétence (décisions, étude, serveur, écran…). Une action appartient à un seul lot.
- **Taille** : 2 à 8 actions. Au-delà, couper : un contexte qui grossit coûte plus de tokens qu'un nouveau lot.
- **Ordre** : un lot ne dépend que de lots précédents ; « Dépend de » liste les lots, pas les actions.
- **État** du lot : `[ ]` aucune action commencée ; `[~]` en cours ; `[!]` tout ce qui reste attend l'utilisateur ; `[x]` toutes ses actions `[x]`.
- **Lot de décisions** : le sous-agent ne tranche rien, il rend les questions ; la session principale les pose à l'utilisateur puis trace les décisions.
- **Lancer** : un lot à la fois, de préférence, car tous modifient le TODO. Deux lots en parallèle seulement s'ils ne touchent pas les mêmes fichiers de spécification, chacun dans son propre worktree.
- Nouvelle action : l'ajouter au lot ouvert du même sujet, ou créer un lot.

## Faire avancer

1. Avant de travailler : lire `Todo-ithem-for-todo.md`. Chaque demande devient une action horodatée (ligne et fiche), ou complète la fiche d'une action existante, dans la bonne section, ou une question `Q-` si c'est une décision à prendre ; puis elle est retirée de ce fichier.
2. Fonction réalisée : la dire dans la spécification, passer l'action en `[~]` dans le TODO et écrire dans la fiche ce qui est fait et ce qui reste à vérifier (compte rendu).
3. Critères d'acceptation remplis (vérifiés, pas supposés) : cocher `[x]`, déplacer la ligne dans `Todo-done.md` à la même section (le lien vers la fiche reste ; la fiche aussi). Une action dont un sous-point de la fiche reste ouvert reste dans le TODO.
4. Section entièrement réalisée : la garder dans le TODO avec « Tout est réalisé : voir [Actions réalisées](Todo-done.md). »
5. Ne jamais cocher `[x]` une action dont un critère n'a pas été constaté : laisser `[~]` et dire ce qui manque.

## Vérifier

- Identifiants en double : `grep -ohE '\*\*\[?TODO-([0-9]+\.[0-9]+|[0-9]{1,2}[a-z]{3}[0-9]{2}-[0-9]{2}:[0-9]{2}-[0-9]{1,3})' <TODO> <done> | sort | uniq -d` (doit être vide).
- Chaque action ouverte a sa fiche avec ses critères :

  ```bash
  for id in $(grep -oE '^\s*- \[[ ~!]\] \*\*(<a id="[^"]*"></a>)?\[?TODO-[^]*]+' docs/todo/TODO.md | grep -oE 'TODO-.*'); do
    grep -q "Critères d'acceptation" "docs/todo/item/$(echo "$id" | tr : h).md" 2>/dev/null || echo "$id"
  done
  ```
- Chaque action ouverte est dans exactement un lot.
- `Todo-ithem-for-todo.md` est vide en fin de travail.
