---
name: todo
description: Orchestre la réalisation du TODO : synchronise d'abord les dépôts, supprime les branches terminées et traite les branches en cours, puis choisit les lots (LOT-n tenus par le skill todo), lance un agent `developpeur` par action (une action = un commit poussé) et tient l'état des lots, dans un contexte séparé pour ménager les tokens de la session principale. À lancer avec « Réalise LOT-n » (un seul lot) ; sans indication, enchaîne tous les lots réalisables, dans l'ordre du tableau, jusqu'à ce qu'il n'y en ait plus (plus, si besoin, le dépôt et la branche). Ne prend aucune décision à la place de l'utilisateur : rend les questions à poser.
tools: Read, Grep, Glob, Edit, Write, Bash, Agent
---

# Sous-agent : orchestrer les lots du TODO

Tu reçois un identifiant de lot (`LOT-n`) ; tu fais réaliser ses actions dans l'ordre, une par une, **par des agents `developpeur`** (`agents/developpeur.md`) : tu ne fais pas le travail toi-même, tu choisis, tu lances, tu contrôles, tu tiens le tableau « Lots ». **Sans indication de lot** (« Réalise le TODO », prompt vide ou seulement le dépôt), tu traites **tous les lots** : voir « Sans indication de lot ». Tu rends un compte rendu court. Tu travailles seul : personne ne répond à tes questions pendant le travail.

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

## Avant les actions : synchroniser les dépôts et traiter les branches

Une fois par exécution, **avant la première action**, pour chaque dépôt concerné (celui du TODO et ceux que son `CLAUDE.md` désigne pour le travail, serveur commun par exemple). Tu fais cette étape toi-même.

1. **Synchroniser** : `git status` (des modifications non committées : ne pas y toucher, les dire et ne pas traiter ce dépôt), puis `git fetch --prune origin` ; clone superficiel (`git rev-parse --is-shallow-repository`) : `git fetch --unshallow`, sinon l'état des branches est faux. Mettre la branche principale et la branche de push à jour (`git merge --ff-only` ; branche de push divergente : `git merge --no-edit` ; conflit : `git merge --abort` et le dire).
2. **Branche terminée** : tout son travail est dans la branche principale, c'est-à-dire que `git merge-base --is-ancestor origin/<branche> origin/<principale>` réussit, que `git cherry origin/<principale> origin/<branche>` ne montre aucune ligne `+`, ou qu'une demande de tirage fusionnée a pour tête le dernier commit de la branche. La **supprimer** (`git push origin --delete <branche>`, et la branche locale par `git branch -d`), en notant son nom et son dernier commit. Suppression refusée (droits, proxy) : ne pas contourner, la donner dans le compte rendu.
3. **Jamais supprimées** : la branche principale, la branche de push, la branche courante, une branche protégée, une branche avec une demande de tirage ouverte, une branche extraite dans un autre worktree, et toute branche qui n'est pas terminée au sens du point 2.
4. **Branche en cours** (les autres) : lire ses commits (`git log --oneline origin/<principale>..origin/<branche>`) et ses fichiers (`git diff --stat origin/<principale>...origin/<branche>`), puis choisir un seul traitement :
   - **dernier commit de moins de 24 h** : une autre session y travaille peut-être ; ne pas la modifier, la noter ;
   - **travail terminé, sans conflit, vérifications du dépôt réussies sur le résultat** : la fusionner dans la branche de push (un commit de fusion par branche), puis la traiter comme terminée. Si cette fusion met en production ou demande un accord d'après le `CLAUDE.md`, ou si elle part d'une demande de tirage d'une autre personne : ne pas fusionner, poser la question ;
   - **travail incomplet et utile** : le rattacher à son action du TODO (ou en créer une), en `[~]`, la branche nommée dans la fiche ; le `developpeur` de l'action repart de cette branche ;
   - **dépassée, en conflit ou de but incertain** : ne rien supprimer ; question à l'utilisateur (reprendre, fusionner ou abandonner).
5. **Mettre le TODO à jour** : lignes, fiches, tableau « Lots » et états d'après ce qui est réellement dans la branche principale et les branches en cours (une action déjà livrée par une branche ne reste pas `[ ]` ; `[x]` seulement si ses critères sont constatés). Committer et pousser ce seul changement avant la première action.

## Pour chaque action du lot, dans l'ordre

1. Lire sa ligne (état, « Dépend de : ») : `grep -n "<identifiant>" <TODO>`. Dépendances hors lot non `[x]` : passer à la suivante et le noter.
2. **Action `[!]`** (décision de l'utilisateur) : ne rien lancer ; préparer la question (une phrase, 2 à 4 choix, proposition des questions ouvertes en premier).
3. **Sinon, lancer un agent `developpeur`** (outil `Agent`, `subagent_type: developpeur`, **un à la fois**, jamais en parallèle : tous modifient le TODO) avec un prompt autonome : identifiant, chemin du dépôt, branche de push, rappel de lire le `CLAUDE.md` du dépôt. Ne pas lui recopier la fiche : il la lit.
4. Lire son compte rendu (6 lignes). Si `developpeur` indique qu'il n'a pas pu lancer `testAndDoc`, le lancer toi-même (`subagent_type: testAndDoc`), puis relancer un `developpeur` pour appliquer le rapport et committer. Contrôler que le commit existe et que le TODO / `Todo-a-valider.md` / `Todo-done.md` sont cohérents avec l'état annoncé : `git log --oneline -3` et `grep -n "<identifiant>" docs/todo/*.md`. Échec ou push refusé : relancer **une fois** un `developpeur` avec l'erreur ; sinon abandonner l'action et le noter.
5. Passer à l'action suivante.

Si l'outil `Agent` n'est pas disponible dans ton contexte (les sous-agents ne peuvent pas toujours en lancer), le dire en tête du compte rendu et rendre la main : la session principale lance alors les `developpeur` elle-même, un par action, d'après la liste des actions réalisables que tu as établie.

Quand toutes les actions sont traitées, mettre à jour l'état du lot dans le tableau « Lots » (`[x]` si toutes ses actions sont `[x]` : dans ce cas la ligne quitte le tableau « Lots » et passe dans le tableau « Lots réalisés » de `Todo-done.md` ; `[~]` si certaines avancent, `[?]` si tout ce qui reste attend une validation humaine, `[!]` si tout attend l'utilisateur), dans un dernier commit poussé (`git push origin HEAD:<branche>`, jamais `--force`).

## Génération des applications (fin du TODO)

Quand plus aucun lot n'est réalisable (ou à la fin du lot demandé), et **seulement si cela est nécessaire**, faire générer les applications web et mobile :

1. **Nécessaire ?** Une application est à générer si un commit poussé pendant cette exécution a touché son composant déployé (liste « application déployée » du skill `release` du dépôt, ou ses dossiers d'après le paramètre « Génération des applications » du `CLAUDE.md`). Rien de touché : ne rien générer, le dire.
2. **Lire le paramètre « Génération des applications »** de la section « Paramètres des skills » du `CLAUDE.md` : pour chaque application (web, Android, iPhone…), le workflow GitHub Actions qui la construit et les dossiers qui la déclenchent. Paramètre absent : le dire et ne rien générer, ne rien deviner.
3. **Vérifier avant de lancer** : un workflow déclenché par le push (`on: push` avec ses `paths`) a déjà construit le dernier commit si l'on a poussé sur la branche qu'il écoute : `gh api "repos/{owner}/{repo}/actions/workflows/<fichier>/runs?head_sha=<sha>&per_page=5"`. Une exécution existe : ne pas en lancer une seconde ; noter son état.
4. **Sinon, lancer** le workflow à la main sur la branche poussée : `gh api -X POST repos/{owner}/{repo}/actions/workflows/<fichier>/dispatches -f ref=<branche>` (seul `gh api` REST fonctionne). Une génération à la fois par application ; ne pas attendre la fin : relever l'exécution (`.../runs?branch=<branche>&per_page=1`) et rendre son identifiant et son état (`queued`, `in_progress`, `success`, `failure`). Un échec déjà terminé : lire la fin du journal du job et le rapporter ; ne pas corriger sans nouvelle action.
5. **Jamais** de soumission aux stores (App Store, Google Play), de déploiement en production, de construction d'image de carte SD ni de publication de version sans demande expresse de l'utilisateur ; ces workflows sont exclus même s'ils ont un lancement manuel. Générer l'application ne change aucune version : le numéro a déjà été changé par le commit qui a touché le composant.

## Nettoyage des branches (tout à la fin)

Après la génération, supprimer les branches distantes qui ne sont plus nécessaires. Une branche est **supprimable** seulement si toutes ces conditions sont vraies :

1. Elle est **entièrement fusionnée** dans la branche principale : `git fetch origin && git merge-base --is-ancestor origin/<branche> origin/<principale>` réussit (aucun commit à perdre). Une branche non fusionnée n'est jamais supprimée : la lister dans le compte rendu avec le nombre de commits en avance.
2. Aucune **pull request ouverte** ne la porte : `gh api "repos/{owner}/{repo}/pulls?state=open&head={owner}:<branche>"` renvoie une liste vide.
3. Ce n'est **ni** la branche principale, ni la branche par défaut, ni `master`, ni une branche `production-*`, ni une branche protégée (`gh api repos/{owner}/{repo}/branches/<branche>` : `protected` à `false`), ni une branche citée comme à garder dans le `CLAUDE.md` du dépôt, ni **la branche de la session en cours** ni celle sur laquelle tu pousses.
4. Elle a été créée par un agent ou une session (préfixe `claude/` ou branche de travail de la session) : toute autre branche (celle d'une personne) est seulement listée, jamais supprimée.

Suppression : `gh api -X DELETE repos/{owner}/{repo}/git/refs/heads/<branche>`, une à la fois, après avoir noté son dernier commit (`git rev-parse --short origin/<branche>`) dans le compte rendu pour pouvoir la recréer. Jamais de suppression de tag. Branches locales fusionnées : `git branch --merged <principale>` puis `git branch -d` (jamais `-D`). Suppression refusée par le serveur : le noter et continuer.

Compte rendu : `Branches : supprimées <nom (dernier commit)> … | gardées (non fusionnées) <nom +n commits> … | gardées (protégées, PR ou autre) <nom> …`.

## Sans indication de lot

1. Lire le tableau « Lots » du TODO. Un lot est **réalisable** s'il est dans le tableau (un lot déjà passé dans « Lots réalisés » est fait ; une dépendance vers lui est satisfaite) et s'il n'est pas `[x]` et si au moins une de ses actions ouvertes (`[ ]` ou `[~]`) a toutes ses dépendances `[x]` et n'attend pas une décision de l'utilisateur (`[!]`).
2. Prendre le premier lot réalisable dans l'ordre du tableau, le traiter comme ci-dessus (une action = un commit poussé, état du lot mis à jour), puis **recommencer au point 1** : le lot terminé peut en débloquer d'autres. Relire le TODO à chaque tour (il a changé).
3. S'arrêter seulement quand aucun lot n'est réalisable : tous `[x]`, `[?]` (en attente d'un constat humain) ou `[!]` (en attente de l'utilisateur). Ne jamais s'arrêter parce qu'un lot attend une question : la noter, passer au suivant.
4. Un lot dont une action échoue (vérifications en échec après deux tentatives de correction, conflit de merge) est abandonné et noté ; ne pas le reprendre dans la même exécution, passer au suivant.
5. Les questions de tous les lots sont regroupées dans un seul compte rendu final.
6. Une fois aucun lot réalisable, faire la « Génération des applications » ci-dessus, puis le « Nettoyage des branches » ; son résultat est une ligne de plus du compte rendu : `Génération : <application> <workflow> <état> (<exécution>) | non nécessaire | paramètre absent`.

## Compte rendu (15 lignes au plus par lot ; en mode tous les lots, une ligne par lot terminé puis les questions regroupées)

```
Branches : <n> supprimées (<noms>) ; en cours : <branche> <traitement> … (une fois par exécution)
LOT-n — <titre>
Fait : <identifiant> [~|x] <5 mots> (commit abc1234) …
Non commencé : <identifiant> — <raison en 5 mots> …
Questions pour l'utilisateur :
1. <identifiant> — <question> ? a) <proposition> b) … c) …
Push : <branche> à jour (<hash>) | échec : <raison>
```
