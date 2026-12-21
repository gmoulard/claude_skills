5.6 Fiches de lots individuelles

La feuille de route TODO reste le référentiel global du travail à réaliser. Chaque lot dispose également d'une fiche technique indépendante, qui constitue son contrat d'exécution.

Objectifs :

- Éviter de transmettre l'intégralité de la TODO et de la spécification à chaque agent.
- Limiter le contexte et la consommation de tokens.
- Permettre l'exécution parallèle de lots indépendants.
- Garantir une définition précise du travail attendu.
- Conserver une traçabilité stable entre spécification, TODO, développement, tests et validation.

5.6.1 Organisation des fichiers

La TODO centrale contient :

- L'identifiant et le titre de chaque lot.
- Les actions associées.
- Les dépendances entre lots.
- L'état d'avancement.
- Le chemin vers la fiche détaillée du lot.

Les fiches détaillées sont conservées dans un répertoire dédié, par exemple :

"docs/todo/lots/LOT-1.md"

Le chemin exact peut être défini dans les paramètres du dépôt.

5.6.2 Contenu d'une fiche de lot

Chaque fiche contient :

- Identifiant stable du lot.
- Objectif fonctionnel.
- Références aux spécifications et règles de gestion applicables.
- Actions TODO concernées.
- Périmètre précis du développement.
- Éléments inclus et exclus.
- Dépendances et prérequis.
- Fichiers ou composants concernés, si connus.
- Critères d'acceptation vérifiables.
- Scénarios de tests attendus.
- Exigences de documentation.
- Exigences de sécurité applicables.
- État du lot.
- Compte rendu de réalisation.
- Compte rendu de validation.

La fiche ne recopie pas les règles métier existantes : elle les référence par leurs identifiants.

5.6.3 Création et évolution des fiches

Le TODO Manager est responsable de la création et de l'affinage des fiches de lots.

Une fiche doit être suffisamment précise pour permettre à un Developer de réaliser le travail sans inventer de comportement métier.

Toute ambiguïté fonctionnelle non décidée devient une question ouverte "Q-" et bloque la partie concernée du lot.

Une modification du périmètre ou des critères d'acceptation doit être tracée dans la spécification et dans la fiche.

Les identifiants ne sont jamais réutilisés.

6. Agents de la méthodologie

La méthodologie repose sur trois agents spécialisés, aux responsabilités distinctes.

6.1 Agent TODO Manager

Le TODO Manager est responsable de la préparation, de l'organisation et de l'orchestration du travail.

Il intervient notamment pour :

- Dialoguer avec l'utilisateur afin de préciser le besoin.
- Élaborer les spécifications fonctionnelles et techniques.
- Identifier les règles métier, les questions ouvertes et les décisions nécessaires.
- Affiner les actions de la TODO.
- Découper le travail en lots cohérents et réalisables.
- Créer et maintenir les fiches de lots individuelles.
- Identifier les dépendances entre lots.
- Déterminer les possibilités d'exécution parallèle.
- Préparer les missions destinées aux Developers.
- Suivre l'avancement des lots et leurs comptes rendus.
- Actualiser la TODO et les documents associés.

Le TODO Manager ne doit pas inventer une décision métier ni considérer une tâche comme validée sur la seule déclaration de son exécutant.

Il est le responsable de l'orchestration, mais pas de l'exécution technique du code.

6.2 Agent Developer

Le Developer est responsable de la réalisation technique d'un lot.

Il reçoit une fiche de lot précise et consulte uniquement les documents complémentaires nécessaires à sa réalisation.

Il doit :

- Respecter les spécifications et les règles de gestion existantes.
- Analyser le code et l'architecture concernés.
- Réaliser les modifications prévues dans le périmètre du lot.
- Écrire et exécuter les tests nécessaires.
- Corriger les anomalies rencontrées.
- Mettre à jour la documentation technique et fonctionnelle concernée.
- Signaler les écarts, ambiguïtés et décisions manquantes.
- Fournir un compte rendu de réalisation.
- Mettre à jour les éléments de suivi prévus par la méthodologie.

Le Developer ne doit pas modifier silencieusement les spécifications pour justifier son implémentation.

Il ne prononce pas la validation indépendante de son propre travail.

6.3 Agent Quality & Security Reviewer

Le Quality & Security Reviewer est responsable du contrôle indépendant du travail réalisé.

Il intervient après le développement et examine les modifications, les tests et la documentation.

Ses contrôles portent sur :

Conformité fonctionnelle

- Respect des spécifications.
- Respect des règles de gestion et décisions.
- Respect des critères d'acceptation.
- Couverture des cas limites.

Qualité technique

- Cohérence de l'architecture.
- Maintenabilité et lisibilité du code.
- Gestion des erreurs.
- Respect des conventions du projet.
- Absence de code mort ou de complexité injustifiée.

Tests

- Pertinence des tests unitaires et d'intégration.
- Couverture des scénarios fonctionnels.
- Gestion des situations d'échec.
- Absence de régression détectée.

Sécurité

- Authentification et contrôle des autorisations.
- Protection des données personnelles et sensibles.
- Gestion des secrets et des clés.
- Sécurité des API et communications.
- Validation des entrées.
- Vulnérabilités des dépendances.
- Risques d'exposition de données ou d'accès non autorisé.

Documentation

- Conformité de la documentation au code réellement livré.
- Mise à jour des spécifications concernées.
- Cohérence des README, schémas, API et documents techniques.
- Absence de comportement annoncé mais non implémenté.
- Traçabilité des décisions et des changements.

Le Reviewer est indépendant du Developer. Il ne se contente pas du compte rendu de ce dernier et vérifie les éléments nécessaires à sa propre conclusion.

Il produit un rapport de validation comprenant :

- Les contrôles réalisés.
- Les critères satisfaits.
- Les anomalies détectées.
- Les risques de sécurité et leur niveau de gravité.
- Les corrections exigées.
- Les contrôles restant à effectuer.
- Une conclusion : accepté, refusé ou accepté sous réserves.

Une vulnérabilité critique, une non-conformité majeure ou un critère d'acceptation non satisfait bloque la validation du lot.

Le Developer réalise les corrections demandées. Le Reviewer contrôle ensuite leur résolution.

La validation technique ne vaut pas autorisation automatique de déploiement en production.

7. Orchestration des agents et exécution des lots

La TODO constitue le référentiel central et le point d'entrée de l'orchestration.

Le TODO Manager prépare les lots. Les Developers les réalisent. Le Quality & Security Reviewer contrôle indépendamment les résultats.

7.1 Cycle d'un lot

1. L'utilisateur exprime un besoin.
2. Le TODO Manager analyse et formalise le besoin.
3. Les spécifications sont mises à jour.
4. Le TODO Manager affine les actions et constitue un ou plusieurs lots.
5. Les fiches de lots sont créées.
6. Les dépendances et possibilités de parallélisation sont vérifiées.
7. Les Developers reçoivent leurs missions et réalisent le code.
8. Les tests et la documentation sont mis à jour.
9. Le Quality & Security Reviewer réalise les contrôles indépendants.
10. Les anomalies éventuelles sont corrigées puis contrôlées à nouveau.
11. Les critères d'acceptation sont vérifiés.
12. La TODO et les fiches de lots sont mises à jour.
13. Le travail validé est déplacé dans "Todo-done.md".
14. Le code, les spécifications, la documentation et le suivi sont synchronisés dans les commits prévus par la méthodologie.

7.2 Exécution parallèle

Plusieurs Developers peuvent travailler en parallèle sur des lots indépendants.

Avant tout lancement parallèle, le TODO Manager doit vérifier :

- L'absence de dépendance bloquante.
- La compatibilité des modifications attendues.
- Les risques de conflits de fichiers.
- La cohérence des interfaces entre composants.
- La possibilité d'intégrer les résultats sans décision intermédiaire.

Deux agents ne doivent pas modifier simultanément les mêmes fichiers sans mécanisme explicite de coordination.

7.3 Maîtrise des tokens

L'orchestration doit chercher à limiter les coûts de contexte et de coordination.

Principes :

- Transmettre à chaque agent la fiche de lot et les références strictement nécessaires.
- Éviter la lecture systématique de toute la spécification.
- Utiliser des recherches ciblées pour les règles et décisions référencées.
- Limiter les comptes rendus aux informations utiles à l'orchestrateur.
- Éviter les agents redondants.
- Ne pas multiplier les agents pour des tâches trop petites ou fortement dépendantes.
- Réserver les contrôles indépendants approfondis aux travaux qui le justifient, tout en conservant les exigences de validation obligatoires.

Le nombre d'agents est déterminé par la nature du travail, les possibilités de parallélisation, les risques et le coût de coordination.

La méthodologie vise le meilleur rapport entre consommation de tokens, délai de réalisation, qualité et fiabilité du résultat.

7.4 Responsabilités et validation

Le TODO Manager organise et suit le travail.

Le Developer réalise le code et fournit les preuves de réalisation.

Le Quality & Security Reviewer contrôle indépendamment le résultat.

L'utilisateur reste seul décisionnaire des choix métier non définis, des arbitrages et des autorisations de mise en production qui lui sont réservées.

Aucun agent ne doit considérer une décision non validée comme une règle définitive.