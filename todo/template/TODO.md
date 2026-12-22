# TODO

Feuille de route de <projet>, dans l'ordre de construction de la [spécification](<chemin de la spécification>). Les numéros entre parenthèses renvoient à ses sections.

États : `[ ]` à faire ; `[~]` en cours (fait en partie, ou une vérification automatisable n'est pas encore passée) ; `[?]` à valider par une personne (tout ce qui est automatisable est passé, il reste un constat humain : ces actions sont dans [Actions à valider](Todo-a-valider.md)) ; `[!]` bloqué (attend une décision, un accès ou un matériel : la raison est dite) ; `[x]` réalisé et validé. Chaque action tient sur une ligne et dit de quoi elle dépend (« Dépend de : ») ; son identifiant mène à sa fiche, dans [`item/`](item/), qui porte le détail et les critères d'acceptation. Une action n'est cochée `[x]` qu'une fois ses critères remplis ; elle est alors déplacée dans [Actions réalisées](Todo-done.md), sauf si un point de sa fiche reste ouvert.

<!-- Filtres : seulement si le TODO est publié sur un site qui charge todo-filter.js et todo-filter.css ; sinon supprimer ce bloc. -->
<div id="todo-filters" class="todo-filters" role="group" aria-label="Filtrer les actions">
  <label><input id="todo-show-completed" type="checkbox"> Réalisées et validées</label>
  <label><input id="todo-show-progress" type="checkbox" checked> En cours</label>
  <label><input id="todo-show-pending" type="checkbox" checked> À faire</label>
  <label><input id="todo-show-blocked" type="checkbox" checked> Bloquées</label>
</div>

## Lots

Groupes d'actions cohérents, réalisés chacun par le sous-agent `todo` (une action = un commit poussé).

| Lot | Titre | Actions | Dépend de | État |
|-----|-------|---------|-----------|------|
| LOT-1 | <titre> | TODO-6may26-20:00-101, TODO-6may26-20:05-742 | aucun | [ ] |

## 0. Ménage du dépôt

Tout est réalisé : voir [Actions réalisées](Todo-done.md).

## 1. Décisions

- [!] **[TODO-6may26-19:00-333](item/TODO-6may26-19h00-333.md)**: <question à trancher> (<section>). Dépend de : aucune. Bloqué par : décision de l'utilisateur.

## 2. Étape 1 — <nom>

### <Sous-partie> (<section>)

- [ ] **[TODO-6may26-20:00-101](item/TODO-6may26-20h00-101.md)**: <action>. Dépend de : <TODO-… | aucune>.
- [~] **[TODO-6may26-20:05-742](item/TODO-6may26-20h05-742.md)**: <action en cours>. Dépend de : <…>.
