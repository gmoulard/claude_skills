---
name: release
description: Version continue — chaque commit qui change un composant déployé change sa version dans le même commit (correctif par défaut sans question, mineur pour une fonction visible, majeur seulement après accord de l'utilisateur), complète l'historique des versions et le tableau « Versions » du README ; étiquette seulement si le dépôt en pose. À utiliser dès qu'un commit touche un composant déployé, ou quand l'utilisateur demande une version, une étiquette ou une release.
---

# Version continue

Un seul modèle : **la version change à chaque commit qui change un composant déployé**, dans ce même commit. Il n'y a pas de « sortie de version » à part, pas de regroupement de commits : `main` est livré en continu, et la version identifie ce qui tourne ([note technique de gestion](../docs/note-technique-gestion_fr.md), §8).

Les paramètres propres au dépôt (composants et fichiers de version, fichiers d'historique, tableau « Versions » du README, format d'étiquette, branche principale, commande de tests, chemins livrés) sont dans la section « Paramètres des skills » du `CLAUDE.md` du dépôt. Les lire avant de commencer ; s'il en manque un, le demander à l'utilisateur plutôt que de le deviner.

## 1. Faut-il changer une version ?

Regarder ce que le commit change (`git diff --stat`) :

- Fichiers d'un composant déployé (chemins livrés) : oui, étape 2.
- Documentation seule, outillage annexe, tests, workflows : pas de version.
- Plusieurs composants touchés : une version par composant touché.

## 2. Niveau

Le niveau se juge du point de vue de l'utilisateur du service ; une évolution technique invisible (statistiques, suivi, outillage) est un correctif.

- **Correctif** (x.y.**Z**) : correction, nettoyage, petit ajustement. Niveau par défaut, **sans question**.
- **Mineur** (x.**Y**.0) : fonction nouvelle ou comportement visible changé, compatible avec les autres composants. Sans question, mais dit dans le message du commit.
- **Majeur** (**X**.0.0) : rupture de compatibilité (API, format de données, fichier). **Seulement après l'accord de l'utilisateur** : poser la question (AskUserQuestion). Tant que le majeur vaut 0, une rupture peut passer par le mineur.

## 3. Dans le même commit

1. **Numéro** : partir de la version de `origin/<branche>` (`git fetch` d'abord) plus un cran, jamais de la version locale : des sessions en parallèle ne doivent pas prendre le même numéro. La version ne recule jamais et n'est jamais déjà étiquetée.
2. **Fichier de version** du composant.
3. **Historique** : une ligne, à la place et au format décidés par le dépôt, avec la date, le composant, la version et ce que voit l'utilisateur en une ou deux phrases (identifiants `D-`/`TODO-` qui le justifient). Jamais complété après coup. Écrire d'après le diff réel, pas de mémoire.
4. **Tableau « Versions » du README** (et de sa traduction) : version actuelle et dernière modification seulement, avec un lien vers l'historique.
5. **Tests** du dépôt : ne pas committer si un test échoue.
6. Message du commit : `<identifiant ou sujet> : <changement>` ; le niveau mineur ou majeur y est dit.

Pas de regroupement de commits : un commit par changement, version incluse. Ne jamais réécrire ce qui est déjà poussé.

## 4. Étiquette et construction

- La construction et la publication (image, APK, IPA, release) sont faites par l'intégration continue, jamais depuis un poste. Le build est celui que le dépôt définit (en général le nombre de commits de `main`).
- Étiquette : seulement si le dépôt en pose (format dans son `CLAUDE.md`), posée par le workflow de construction ou, à défaut, à la main : `git tag -a <étiquette> -m "<message>"` puis `git push origin <étiquette>`, après avoir vérifié qu'elle correspond au fichier de version. Une étiquette poussée n'est jamais déplacée ni supprimée : une erreur se corrige par une nouvelle version.
- En session cloud, le proxy git peut refuser les étiquettes : le dire, et donner la commande à lancer depuis la machine de l'utilisateur ou utiliser le workflow du dépôt qui pose l'étiquette.

## 5. Après le push

- Vérifier que le commit est sur la branche distante (`git ls-remote origin refs/heads/<branche>`).
- Suivre l'intégration continue sur ce commit. Politique d'échec :
  - erreur réseau passagère (HTTP 5xx, dépendance, registre indisponible) : relancer le job **une seule fois** ;
  - toute autre erreur : lire le journal, le rapporter, ne pas relancer en boucle, ne jamais reposer ni déplacer une étiquette.
- Si la production se déploie à part (skill `deploy-production`), le proposer, ne jamais le faire sans demande explicite.

## 6. Rapport

- composant, version, niveau, commit, étiquette éventuelle ;
- résultat des tests locaux et de l'intégration continue ;
- **ce qui n'a pas été vérifié** (angles morts du dépôt dans `CLAUDE.md`, plus tout ce qui n'a pas pu être fait dans cette session).
