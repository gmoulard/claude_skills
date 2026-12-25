---
name: todo
description: Créer et tenir la feuille de route d'un dépôt (TODO.md) selon le modèle maison — une ligne par action dans TODO.md et une fiche par action dans docs/todo/item/, actions identifiées par un horodatage TODO-<jour><mois><année>-<hh:mm>-<aléa> (anciennes : TODO-x.y), états [ ] [~] [!] [x], « Dépend de : », critères d'acceptation, lots LOT-n confiés au sous-agent todo, actions validées déplacées dans Todo-done.md, demandes de l'utilisateur relevées dans Todo-ithem-for-todo.md. À utiliser pour créer un TODO, et dans le même changement que tout travail qui avance, bloque ou termine une action.
---

# Feuille de route (TODO)

Les chemins (TODO, actions réalisées, boîte de réception, fiches d'action, spécification) et l'usage des filtres sont dans la section « Paramètres des skills » du `CLAUDE.md` du dépôt. Valeurs par défaut : `docs/todo/TODO.md`, `docs/todo/Todo-done.md`, `docs/todo/Todo-ithem-for-todo.md` (les trois fichiers ensemble dans `docs/todo/`), une fiche par action dans `docs/todo/item/`, pas de filtres.

## Créer le TODO

Copier les fichiers de [`template/`](template/) dans le répertoire du TODO (par défaut `docs/todo/`) et remplir les `<…>` ; les liens vers la spécification et les autres documents partent de ce répertoire (`../02-regles-metier.md`, par exemple) :

- `TODO.md` : légende, puis une section numérotée par étape, dans l'ordre de construction de la spécification ; `## 0. Ménage du dépôt` et `## 1. Décisions` toujours présentes ;
- `Todo-done.md` : mêmes sections, actions réalisées et validées (`[x]`) ; en tête, le tableau « Lots réalisés » (lots dont toutes les actions sont `[x]`, retirés du tableau « Lots » du TODO) ;
- `Todo-a-valider.md` : mêmes sections, actions `[?]` faites, dont seul un constat humain reste ;
- `Todo-ithem-for-todo.md` : vide ; l'utilisateur y note ses demandes en vrac ;
- `item/` : une fiche par action, sur le modèle [`template/item.md`](template/item.md) (le modèle lui-même ne se copie pas) ;
- `todo-filter.js` et `todo-filter.css` : seulement si le TODO est publié sur un site (GitHub Pages) ; charger le script dans la mise en page (`<script src="…/todo-filter.js" defer></script>`), ajouter le CSS, et vérifier que le contenu Markdown rendu est dans un élément `.prose` (sinon adapter le sélecteur du script). Sans site, supprimer le bloc `<div id="todo-filters">` du TODO.

Dans le `CLAUDE.md` du dépôt : dire que le TODO se lit avant toute modification fonctionnelle et se met à jour dans le même changement, et ajouter les paramètres de ce skill.

## Format d'une action

Une action tient sur **une ligne** dans `TODO.md` ; son détail est dans **sa fiche** `item/<identifiant>.md`. Le TODO se parcourt d'un coup d'œil, et un agent ne lit que les fiches des actions qu'il traite.

```markdown
- [ ] **[TODO-6may26-22:12-583](item/TODO-6may26-22h12-583.md)**: <action> (<section de la spec>). Dépend de : TODO-6may26-20:00-101, TODO-1.3.
```

- **Identifiant** : une nouvelle action prend un horodatage `TODO-<jour><mois><année>-<hh:mm>-<aléa>` (exemple `TODO-6may26-22:12-583` : jour sans zéro, mois en trois lettres anglaises minuscules, année sur deux chiffres, heure UTC, aléa de 0 à 999), pris à la création avec `echo "$(LC_ALL=C date -u +%-d%b%y | tr A-Z a-z)-$(date -u +%H:%M)-$((RANDOM%1000))"`, pour qu'aucun conflit de numéro ne naisse entre sessions et agents qui travaillent en parallèle. L'identifiant ne porte plus la section : l'action se range sous la section de son sujet. Un identifiant n'est jamais réutilisé ni changé, même après déplacement ou abandon. Les actions déjà numérotées `TODO-<section>.<n>` gardent leur identifiant, sans conversion.
- **Nom de la fiche** : l'identifiant, avec `h` à la place de `:` (interdit dans un nom de fichier sous Windows) : `item/TODO-6may26-22h12-583.md` ; ancienne action : `item/TODO-4.88.md`.
- **Ligne du TODO** : état, identifiant en lien vers la fiche, intitulé court, section de la spécification, « Dépend de : » (`aucune` s'il n'y a rien), et pour `[!]` « Bloqué par : » quoi. Rien d'autre : pas de sous-lignes.
- **Fiche** ([modèle](template/item.md)) : intitulé, références (`RG-`, `Q-`, `D-`, sections de la spécification, citées par lien, jamais recopiées), objectif, périmètre (inclus, exclu), fichiers concernés s'ils sont connus, **critères d'acceptation** vérifiables, sous-points `[ ]`/`[x]`, tests attendus, décisions de l'utilisateur datées, compte rendu de réalisation et de validation. L'état n'est que dans la ligne du TODO, pour n'être écrit qu'à un endroit.
- **États** : `[ ]` à faire ; `[~]` en cours : travail fait en partie, ou fait mais une vérification automatisable n'est pas encore passée (la fiche dit ce qui reste) ; `[?]` à valider par une personne : tout ce qui est automatisable est passé (tests, analyse, vérifications de documents), il ne reste qu'un constat humain, décrit dans la section « Validation humaine attendue » de la fiche ; une action `[?]` **vit dans `Todo-a-valider.md`**, pas dans le TODO ; `[!]` bloqué (dire « Bloqué par : » quoi) ; `[x]` réalisé et validé.
- **Une action ouverte** a toujours sa fiche, avec des critères d'acceptation vérifiables.
- **Une action abandonnée** : barrée (`~~…~~`), cochée `[x]`, avec la date et la raison (« Retiré le AAAA-MM-JJ : … ») ; sa fiche est gardée.
- Une décision de l'utilisateur se note dans la fiche avec sa date (« Tranché le AAAA-MM-JJ : … ») et se reporte dans la spécification.
- Une fiche ne se supprime jamais : quand l'action passe dans `Todo-done.md`, sa ligne garde le lien vers la fiche.

## Lots

Un lot (`LOT-n`) est un groupe d'actions cohérent, réalisable d'un seul tenant par le sous-agent [`todo`](../agents/todo.md), dans un contexte séparé. Dans un lot, les actions se listent une à une (pas de « à », qui ne se lit plus avec des horodatages). Les lots sont listés dans un tableau « Lots » en tête du TODO, après la légende ; les sections et les actions ne bougent pas.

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
- **État** du lot : `[ ]` aucune action commencée ; `[~]` en cours ; `[?]` toutes les actions restantes attendent une validation humaine (`[?]` ou `[x]`) ; `[!]` tout ce qui reste attend l'utilisateur ; `[x]` toutes ses actions `[x]`.
- **Lot terminé** : quand toutes les actions d'un lot sont `[x]`, sa ligne est retirée du tableau « Lots » du TODO et ajoutée au tableau « Lots réalisés » en tête de `Todo-done.md` (mêmes colonnes sans « État »), dans le dernier commit de l'agent `todo` (c'est lui qui tient ce tableau, pas le `developpeur`). L'identifiant `LOT-n` n'est jamais réutilisé ; un lot absent du tableau « Lots » est réalisé, et une dépendance vers lui est satisfaite. Un lot `[?]` reste dans le TODO tant qu'un constat humain manque.
- **Lot de décisions** : le sous-agent ne tranche rien, il rend les questions ; la session principale les pose à l'utilisateur puis trace les décisions.
- **Agents** : l'agent `todo` ne développe pas, il orchestre : il lance un agent `developpeur` par action (une action = un commit poussé, un seul à la fois) ; chaque `developpeur` fait valider son travail par l'agent `testAndDoc` (tests, sécurité, documentation) avant de committer et tient le tableau « Lots ».
- **Dépôts et branches** : avant la première action, l'agent `todo` synchronise les dépôts, supprime les branches terminées (tout leur travail est dans la branche principale), traite les branches en cours (fusion, rattachement à une action ou question) et met le TODO à jour.
- **Génération** : à la fin du TODO, l'agent `todo` fait générer les applications web et mobile dont le composant a changé, par les workflows listés au paramètre « Génération des applications » du `CLAUDE.md` (jamais de soumission aux stores ni de déploiement).
- **Branches** : tout à la fin, l'agent `todo` supprime les branches distantes devenues inutiles (entièrement fusionnées dans la principale, sans pull request ouverte, ni protégées, ni de production, ni la branche en cours, ni celle d'une personne) ; jamais de tag, jamais `-D`.
- **Lancer** : « Réalise LOT-n avec l'agent todo » pour un lot ; « Réalise le TODO avec l'agent todo » (ou sans lot) pour enchaîner tous les lots réalisables jusqu'à ce qu'il n'y en ait plus ; un lot à la fois, de préférence, car tous modifient le TODO. Deux lots en parallèle seulement s'ils ne touchent pas les mêmes fichiers de spécification, chacun dans son propre worktree.
- Nouvelle action : l'ajouter au lot ouvert du même sujet, ou créer un lot.

## Faire avancer

1. Avant de travailler : lire `Todo-ithem-for-todo.md`. Chaque demande devient une action horodatée, ligne dans la bonne section et fiche dans `item/` (ou complète la fiche d'une action existante), puis est retirée de ce fichier.
2. Fonction réalisée : la dire dans la spécification, passer l'action en `[~]` ; la fiche dit ce qui est fait et ce qui reste à vérifier. Quand toutes les vérifications automatisables sont passées et qu'il ne reste qu'un constat humain : passer l'action en `[?]`, **déplacer sa ligne dans `Todo-a-valider.md`** à la même section (le TODO ne garde que `[ ]`, `[~]` et `[!]`) et remplir « Validation humaine attendue » dans la fiche (quoi constater, sur quel appareil, par qui). Quand la personne a constaté : `[x]` et la ligne passe dans `Todo-done.md`, à la même section. Si elle trouve un défaut : la ligne revient dans le TODO en `[~]`, à la même section.
3. Critères d'acceptation remplis (vérifiés, pas supposés ; ceux qui demandent un humain, constatés par lui) : cocher `[x]`, déplacer la ligne dans `Todo-done.md` à la même section (le lien vers la fiche reste), compléter le compte rendu de la fiche. Une action dont un sous-point de la fiche reste ouvert reste dans le TODO.
4. Section entièrement réalisée : la garder dans le TODO avec « Tout est réalisé : voir [Actions réalisées](Todo-done.md). »
5. Ne jamais cocher `[x]` une action dont un critère n'a pas été constaté : laisser `[~]` (ou `[?]` si seul un constat humain manque) et dire ce qui manque. Ne passer en `[?]` qu'après avoir lancé les vérifications automatisables : `[?]` ne veut pas dire « pas essayé ».

## Migrer un TODO existant

Pour un TODO dont les actions portent leurs critères et sous-points en sous-lignes : pour chaque action ouverte, créer sa fiche, y déplacer les sous-lignes (critères, sous-points, décisions datées), puis réduire la ligne du TODO au format ci-dessus avec le lien vers la fiche. Les actions déjà dans `Todo-done.md` gardent leur ligne, sans fiche. Un seul commit pour toute la migration.

## Vérifier

- Identifiants en double : `grep -ohE '\*\*\[?TODO-([0-9]+\.[0-9]+|[0-9]{1,2}[a-z]{3}[0-9]{2}-[0-9]{2}:[0-9]{2}-[0-9]{1,3})' <TODO> <a-valider> <done> | sort | uniq -d` (doit être vide).
- Chaque action ouverte, ou à valider (`[?]` de `<a-valider>`), a sa fiche et ses critères (doit être vide) :
  ```bash
  for id in $(grep -oE '^\s*- \[[ ~!]\] \*\*\[?TODO-[^]*]+' <TODO> | grep -oE 'TODO-.*') $(grep -oE '^\s*- \[\?\] \*\*\[?TODO-[^]*]+' <a-valider> | grep -oE 'TODO-.*'); do
    f="<répertoire du TODO>/item/$(echo "$id" | tr : h).md"
    grep -q "Critères d'acceptation" "$f" 2>/dev/null || echo "$id : fiche ou critères absents"
  done
  ```
- Chaque fiche de `item/` correspond à une action du TODO, de `Todo-a-valider.md` ou de `Todo-done.md`.
- Chaque action ouverte est dans exactement un lot du tableau « Lots » ; chaque lot du tableau « Lots » a au moins une action ouverte ou à valider ; un lot de « Lots réalisés » n'a que des actions de `Todo-done.md`.
- `Todo-ithem-for-todo.md` est vide en fin de travail.
