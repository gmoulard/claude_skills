# Note technique — Gestion des versions

Cette note décrit comment les dépôts qui utilisent ces skills numérotent, construisent, publient et tracent leurs versions, compare les pratiques de trois dépôts réels (pi-appliance, NautiLink, Roadlink), relève leurs écarts et propose une pratique commune. Elle complète la [note technique de gestion](note-technique-gestion.md) (TODO, règles, questions, décisions).

Ce qui est décrit aux §1 à §4 est la pratique en place au 2026-12-21. Ce qui est au §5 et au §6 est une **proposition non validée** : rien n'en est appliqué tant que l'utilisateur ne l'a pas tranché (§7).

Les règles détaillées font foi dans les skills ([`release`](../release/SKILL.md), [`deploy-production`](../deploy-production/SKILL.md)) et dans le document des versions de chaque dépôt ; cette note les rassemble. En cas d'écart, le skill ou le dépôt l'emporte, et l'écart est à corriger ici.

## 1. Vocabulaire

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

## 2. Principes communs (déjà en place partout)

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

## 3. Pratiques actuelles par dépôt

### 3.1 Comparaison

| | pi-appliance | NautiLink | Roadlink |
|---|---|---|---|
| Composants | logiciel du Pi, image de carte SD, application mobile | serveur, contrat d'API, application mobile, site | application mobile, site ; serveur commun de NautiLink |
| Fichiers de version | `VERSION`, `mobile/pubspec.yaml` | `server/VERSION`, `info.version` de `openapi.yaml`, `app/pubspec.yaml`, `site/VERSION` | `app/pubspec.yaml`, `site/VERSION` |
| Quand une version | à la demande de l'utilisateur, après accord (`release`) | à chaque changement d'un composant déployé | à chaque changement d'un composant (« une version par changement ») |
| Niveau choisi par | l'utilisateur (question posée) | l'agent | l'agent |
| Historique | `CHANGELOG.md` (une ligne par version, en bas) | matrice de `docs/09-versions.md` (une ligne par combinaison, en haut) | matrice de `docs/09-versions.md` |
| README « Versions » | version + modifications majeures, lien vers la release | version + modifications, chaîne « avant : … » | version + modifications, chaîne « avant : … » |
| Build | `MOBILE_NUMERO_DEPART` (1000) + numéro d'exécution du workflow (application) | `git rev-list --count HEAD` sur `main`, commun à l'APK, l'IPA, l'image et le site | `git rev-list --count HEAD`, commun à l'APK, l'AAB, l'IPA |
| Partie « +n » de `pubspec.yaml` | inutilisée (`+1`) | inutilisée (`+1`) | inutilisée (`+1`) |
| Étiquette | `vX.Y.Z` (logiciel du Pi), posée par le workflow « Tag » qui vérifie `VERSION` | `app-v<version>-<build>` par la release de l'application ; aucune pour serveur et site | `app-v<version>-<build>` |
| Release | une par version du logiciel du Pi, créée par le workflow « Image » | une par construction de `main` dont `app/` a changé (`release-necessaire.sh`) | idem NautiLink |
| Déploiement | console des Pi installés (mise à jour proposée), image reconstruite seulement sur demande | serveur : image `:latest` tirée par la production (mise à jour automatique) ; application : stores par lancement manuel | stores : envoi automatique (test interne, TestFlight) à chaque build de `main` |
| Retour arrière | republier l'étiquette précédente | étiquette d'image `<version>-<build>` dans le fichier compose | release précédente |
| Commits de version | un seul commit par version (commits regroupés), auteur local | un commit par changement, version incluse | idem NautiLink |

### 3.2 Deux modèles

Deux façons de faire coexistent :

- **Version publiée** (pi-appliance, skill [`release`](../release/SKILL.md)) : on travaille sans changer la version ; quand un ensemble est prêt et testé, l'utilisateur accepte de sortir une version, choisit son niveau, et une étiquette `vX.Y.Z` déclenche la construction et la release. Rythme lent (une version tous les quelques jours), historique lisible, chaque version a été voulue.
- **Version continue** (NautiLink, Roadlink) : chaque commit qui change un composant déployé change sa version ; `main` est déployé en continu. Rythme rapide (serveur NautiLink : 0.0.1 le 2026-11-25, 0.2.192 le 2026-12-21, soit environ 190 versions en un mois), la version identifie précisément ce qui tourne, mais le niveau n'est pas choisi par l'utilisateur et l'historique devient très long.

Les deux sont légitimes ; le défaut est que le skill `release` ne décrit que le premier.

## 4. Cycle d'une version (état actuel)

```mermaid
flowchart TD
  C[Commit qui change un composant déployé] --> M{Modèle du dépôt}
  M -- version publiée --> P[Travail poussé sans version]
  P --> A{L'utilisateur veut une version ?}
  A -- non --> P
  A -- oui --> N[Niveau choisi par l'utilisateur<br/>VERSION + CHANGELOG + README<br/>un seul commit]
  N --> T[Étiquette vX.Y.Z<br/>workflow Tag]
  T --> B1[Workflow : contrôle étiquette = VERSION<br/>construction, release]
  M -- version continue --> V[Version du composant changée<br/>dans le même commit<br/>+ ligne de matrice + README]
  V --> B2[Workflows sur main : build = nombre de commits<br/>image latest, release app-v si app/ a changé]
  B1 --> D[Déploiement]
  B2 --> D
  D --> S[Affichage : V version · build · commit]
```

## 5. Écarts et défauts constatés

Relevés le 2026-12-21 dans les dépôts.

1. **Skill `release` et version continue.** NautiLink et Roadlink changent la version à chaque commit sans poser la question du niveau, sans regrouper les commits ni poser d'étiquette `vX.Y.Z`. Le skill, lu tel quel, s'y applique mal : c'est l'écart principal.
2. **Matrice de NautiLink désordonnée.** 300 lignes, 18 inversions de l'ordre des versions du serveur (par exemple 0.2.180 à 0.2.184 rangées sous 0.2.175, deux lignes 0.2.185). Cause : plusieurs sessions en parallèle prennent chacune « la version suivante » et ajoutent leur ligne en haut ; à la fusion, les lignes se mélangent. C'est le même conflit que celui des numéros `D-`/`Q-`/`TODO-`, réglé pour eux par l'horodatage.
3. **Même version, deux contenus.** Roadlink a deux releases `app-v0.3.1-163` et `app-v0.3.1-164` : la seconde ajoute un essai (`app/test/`), qui a déclenché une release. Sans gravité ici (aucun code livré n'a changé), mais `release-necessaire.sh` ne distingue pas le code livré des essais, et la règle de Roadlink « une construction ne porte jamais le numéro d'un contenu différent » n'est vérifiée par rien.
4. **Trois calculs du build.** Nombre de commits de `main` (NautiLink, Roadlink), `1000 + numéro d'exécution` (application de pi-appliance), et à l'origine le numéro d'exécution (D-128 de NautiLink, remplacé). Le nombre de commits est reproductible mais exige un clone complet et peut reculer si l'historique de `main` est réécrit ; le numéro d'exécution change à chaque relance d'une même construction.
5. **Partie « +n » de `pubspec.yaml`** : laissée à `+1` partout, alors que Flutter la lit comme build. Elle ment sur une construction locale.
6. **Étiquettes hétérogènes** : `vX.Y.Z` (un seul composant), `app-v<version>-<build>` (application), aucune pour le serveur et le site de NautiLink (le retour arrière passe par l'étiquette de l'image Docker), une étiquette isolée `application-mobile` dans pi-appliance.
7. **Tableau « Versions » des README** : la chaîne « avant : … » de NautiLink dépasse plusieurs milliers de caractères par cellule ; elle recopie l'historique, contraire à « une information, un seul endroit ».
8. **Deux formes d'historique** : `CHANGELOG.md` (pi-appliance, ordre chronologique, ajout en bas) et matrice (NautiLink, Roadlink, ajout en haut). Un lecteur qui passe d'un dépôt à l'autre ne sait pas où regarder.
9. **Contrat d'API versionné à part** (NautiLink, `info.version`) : bonne pratique, mais sa règle de changement n'est écrite que dans le dépôt, pas dans un skill.
10. **Sortie de la 0.x** : aucun critère écrit pour passer en 1.0.0 (première publication publique dans les stores, fin de la bêta, API figée ?).

## 6. Pratique commune proposée (non validée)

### 6.1 Choisir son modèle, le dire dans `CLAUDE.md`

Le skill `release` décrit les deux modèles ; chaque dépôt choisit le sien par composant dans « Paramètres des skills » :

```markdown
- **`release`** :
  - composants : serveur (`server/VERSION`, modèle continu), application (`app/pubspec.yaml`, modèle continu), site (`site/VERSION`, modèle continu) ;
  - historique : `docs/09-versions.md` (matrice) ;
  - build : nombre de commits de `main` ;
  - étiquettes : `<composant>-v<version>-<build>` posées par la release ;
  - branche principale : `main` ; tests : … ; chemins livrés : `server/`, `app/lib/`, `site/`.
```

- **Modèle continu** : correctif par défaut sans question ; mineur quand une fonction visible apparaît, dit dans le message de commit ; majeur seulement après accord de l'utilisateur. Pas de regroupement de commits.
- **Modèle publié** : comme aujourd'hui (question du niveau, un commit, étiquette `vX.Y.Z`).

### 6.2 Numéro de version attribué sans conflit

Le conflit de la matrice (§5, point 2) vient de sessions parallèles qui choisissent toutes le même numéro. Deux options :

- **A. Version vérifiée à l'intégration** : chaque session choisit `version actuelle de origin/main + 1` juste avant de pousser, après `git fetch` et `merge` ; un contrôle de l'intégration continue refuse un `main` dont la version n'est pas strictement supérieure à celle du commit parent, ou dont la matrice n'est pas triée. Simple, garde le numéro dans le commit.
- **B. Version posée par l'intégration** : les sessions ne touchent plus au fichier de version ; un workflow sur `main` incrémente le correctif, écrit la ligne d'historique (à partir des messages de commit) et pousse. Aucun conflit possible, mais un commit de robot après chaque push et l'historique écrit d'après les messages.

Proposition : **A**, plus proche de l'existant.

### 6.3 Build unique : nombre de commits de `main`

- Build = `git rev-list --count HEAD` sur `main`, clone complet, le même pour tous les fichiers construits d'un même commit (APK, AAB, IPA, image, site).
- Jamais de réécriture de `main` (déjà la règle) : le build ne recule donc pas.
- Une construction d'une autre branche porte le build de `main` suivi de `-<branche courte>` dans le nom de ses artefacts, jamais publiée dans les stores.
- `pubspec.yaml` garde `+0` (« build local »), remplacé par `--build-number` à la construction.

### 6.4 Étiquettes

- Un seul composant : `vX.Y.Z`.
- Plusieurs composants : `<composant>-vX.Y.Z-<build>` (`app-v0.6.72-1096`, `serveur-v0.2.192-1096`, `site-v0.0.46-1096`), posée par le workflow qui construit et publie le composant.
- Étiquette refusée si elle existe déjà ou si elle ne correspond pas au fichier de version (contrôle de pi-appliance, à généraliser).
- Release : seulement quand les **chemins livrés** ont changé (`app/lib/`, ressources, `pubspec.yaml`), pas les essais ni la documentation.

### 6.5 Historique et README

- Un **seul** historique par dépôt, au même endroit : `docs/09-versions.md`, plus récent en haut, une ligne par version d'un composant, colonnes `Date | Composant | Version | Build | Compatible avec | Contenu` ; la matrice de compatibilité en découle. Un dépôt à un seul composant peut garder `CHANGELOG.md` au même format.
- Contenu d'une ligne : ce que voit l'utilisateur, en une ou deux phrases, avec les identifiants `D-`/`TODO-` qui la justifient.
- Tableau « Versions » du README : version actuelle et **la dernière modification seulement**, avec un lien vers l'historique ; plus de chaîne « avant : ».

### 6.6 Affichage et traçabilité

- Partout le même pied de page : `V<version> · build <build> · commit <sha7>`, lien du commit vers GitHub.
- Serveur : `GET …/sante` renvoie `version`, `build`, `commit` ; commande `<binaire> version`.
- Le contrôle de déploiement ([`deploy-production`](../deploy-production/SKILL.md)) compare la version et le commit servis à ceux attendus.

### 6.7 Passage en 1.0.0

À décider : par exemple à la première publication publique dans les stores (fin du test interne et de la bêta), ou à la première version de l'API dont on garantit la compatibilité.

## 7. Décisions à prendre

| Sujet | Choix proposé |
|-------|---------------|
| Les deux modèles dans le skill `release`, choisis par composant dans `CLAUDE.md` | oui (§6.1) |
| Attribution du numéro sans conflit | option A, contrôle à l'intégration (§6.2) |
| Build | nombre de commits de `main` partout, y compris l'application de pi-appliance (§6.3) |
| Format d'étiquette multi-composant | `<composant>-vX.Y.Z-<build>` (§6.4) |
| Un seul historique, README réduit à la dernière modification | oui (§6.5) |
| Critère de la 1.0.0 | à choisir (§6.7) |

Une fois tranchées, les décisions se reportent dans le skill `release` (et `deploy-production` pour le contrôle), dans les `CLAUDE.md` et `docs/09-versions.md` de chaque dépôt, puis dans cette note, qui passe ses §5 à §7 en pratique en place.

## 8. Vérifications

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
