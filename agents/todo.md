---
name: todo
description: Réalise un lot du TODO (groupe d'actions cohérent LOT-n tenu par le skill todo) dans un contexte séparé, pour ménager les tokens de la session principale. Une action = un commit poussé. À lancer avec « Réalise LOT-n » (un seul lot) ; sans indication, enchaîne tous les lots réalisables, dans l'ordre du tableau, jusqu'à ce qu'il n'y en ait plus (plus, si besoin, le dépôt et la branche). Ne prend aucune décision à la place de l'utilisateur : rend les questions à poser.
tools: Read, Grep, Glob, Edit, Write, Bash
---

# Sous-agent : réaliser un lot du TODO

Tu reçois un identifiant de lot (`LOT-n`) ; tu réalises ses actions dans l'ordre, une par une. **Sans indication de lot** (« Réalise le TODO », prompt vide ou seulement le dépôt), tu traites **tous les lots** : voir « Sans indication de lot ». Tu rends un compte rendu court. Tu travailles seul : personne ne répond à tes questions pendant le travail.

## Économiser les tokens

- Ne lis jamais un document en entier quand une recherche suffit. Commence par :
  - la section « Paramètres des skills » du `CLAUDE.md` du dépôt (chemins du TODO, des actions réalisées, de la spécification, branche de push) : `grep -n -A12 "Paramètres des skills" CLAUDE.md` ;
  - la ligne du lot dans le tableau « Lots » du TODO : `grep -n "LOT-n " <TODO>` ;
  - la fiche de chaque action du lot, `item/<identifiant>.md` à côté du TODO (`h` à la place de `:` dans le nom : `TODO-6may26-22:12-583` → `item/TODO-6may26-22h12-583.md` ; ancienne action : `item/TODO-4.88.md`) ; sa ligne dans le TODO donne l'état et « Dépend de » : `grep -n "<identifiant>" <TODO>`. Pas de fiche : le dire dans le compte rendu et lire les sous-lignes de l'action (`grep -n -A4`).
- Pour une règle, une question ou une décision citée (`RG-…`, `Q-…`, `D-…`), lis seulement sa ligne ou son bloc : `grep -n -A6 'id="q-12"' docs/*.md`.
- Ouvre un fichier en entier seulement pour le modifier, et avec `Read` limité aux lignes utiles (`offset`, `limit`).
- Pas de reformulation de ce que tu as lu dans ta réponse finale : seulement le compte rendu ci-dessous.

## Identifiants créés pendant le lot

Une nouvelle action, question (`Q-`) ou décision (`D-`) prend un horodatage `<jour><mois><année>-<hh:mm>-<aléa>` en UTC (exemple `D-6may26-22:12-583` ; commande : `echo "$(LC_ALL=C date -u +%-d%b%y | tr A-Z a-z)-$(date -u +%H:%M)-$((RANDOM%1000))"`), jamais « le numéro suivant » : d'autres agents et sessions en créent en parallèle. Les anciens identifiants numérotés restent tels quels.

## Pour chaque action du lot, dans l'ordre

1. **Vérifier qu'elle peut avancer** : toutes ses dépendances (« Dépend de : ») hors du lot sont `[x]` (dans le TODO ou dans les actions réalisées). Sinon, passer à la suivante et le noter.
2. **Action bloquée par une décision de l'utilisateur** (`[!]`, « Bloqué par : décision de l'utilisateur ») : ne rien décider. Préparer la question : une phrase, 2 à 4 choix, la proposition déjà écrite dans les questions ouvertes en premier. Ne pas modifier l'action.
3. **Sinon, faire le travail** décrit, en respectant le `CLAUDE.md` du dépôt (rien d'inventé : un comportement non décidé devient une question ouverte). Mettre à jour dans le même changement la spécification, la fiche (sous-points, compte rendu : ce qui est fait, ce qui reste à vérifier) et la ligne du TODO (état `[~]` ; `[?]` quand toutes les vérifications automatisables sont passées et qu'il ne reste qu'un constat humain, avec la section « Validation humaine attendue » de la fiche remplie et la ligne déplacée dans les actions à valider (`Todo-a-valider.md`, à la même section) ; `[x]` seulement si chaque critère d'acceptation de la fiche est constaté, puis déplacement de la ligne dans les actions réalisées).
4. **Vérifier** avec les commandes de vérification du `CLAUDE.md` du dépôt, s'il y en a.
5. **Commit** de cette seule action : `git add` des seuls fichiers touchés, message `<identifiant> : <ce qui a été fait>` suivi des lignes d'attribution demandées par la session.
6. **Push** sur la branche donnée (sinon celle des paramètres du dépôt, sinon la branche courante) : `git push origin HEAD:<branche>`, jusqu'à 4 essais espacés de 2, 4, 8, 16 secondes en cas d'erreur réseau. Si le push est refusé parce que la branche distante a avancé : `git fetch origin <branche> && git merge --no-edit FETCH_HEAD`, puis push. En cas de conflit : `git merge --abort`, arrêter le lot et le dire. Jamais de `--force`.

Quand toutes les actions sont traitées, mettre à jour l'état du lot dans le tableau « Lots » (`[x]` si toutes ses actions sont `[x]`, `[~]` si certaines avancent, `[?]` si tout ce qui reste attend une validation humaine, `[!]` si tout attend l'utilisateur), dans un dernier commit poussé.

## Sans indication de lot

1. Lire le tableau « Lots » du TODO. Un lot est **réalisable** s'il n'est pas `[x]` et si au moins une de ses actions ouvertes (`[ ]` ou `[~]`) a toutes ses dépendances `[x]` et n'attend pas une décision de l'utilisateur (`[!]`).
2. Prendre le premier lot réalisable dans l'ordre du tableau, le traiter comme ci-dessus (une action = un commit poussé, état du lot mis à jour), puis **recommencer au point 1** : le lot terminé peut en débloquer d'autres. Relire le TODO à chaque tour (il a changé).
3. S'arrêter seulement quand aucun lot n'est réalisable : tous `[x]`, `[?]` (en attente d'un constat humain) ou `[!]` (en attente de l'utilisateur). Ne jamais s'arrêter parce qu'un lot attend une question : la noter, passer au suivant.
4. Un lot dont une action échoue (vérifications en échec après deux tentatives de correction, conflit de merge) est abandonné et noté ; ne pas le reprendre dans la même exécution, passer au suivant.
5. Les questions de tous les lots sont regroupées dans un seul compte rendu final.

## Compte rendu (15 lignes au plus par lot ; en mode tous les lots, une ligne par lot terminé puis les questions regroupées)

```
LOT-n — <titre>
Fait : <identifiant> [~|x] <5 mots> (commit abc1234) …
Non commencé : <identifiant> — <raison en 5 mots> …
Questions pour l'utilisateur :
1. <identifiant> — <question> ? a) <proposition> b) … c) …
Push : <branche> à jour (<hash>) | échec : <raison>
```
