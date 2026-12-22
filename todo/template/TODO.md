# TODO

Feuille de route de <projet>, dans l'ordre de construction de la [spécification](<chemin de la spécification>). Les numéros entre parenthèses renvoient à ses sections.

États : `[ ]` à faire ; `[~]` en cours ou à vérifier (fait, mais pas encore validé) ; `[!]` bloqué (attend une décision, un accès ou un matériel : la raison est dite) ; `[x]` réalisé et validé. Une action ouverte tient sur une ligne et dit de quoi elle dépend (« Dépend de : ») ; son détail et ses critères d'acceptation sont dans sa fiche (`item/<identifiant>.md`, `h` à la place de `:`). Elle n'est cochée `[x]` qu'une fois ses critères remplis. Une fois validée, elle est déplacée dans [Actions réalisées](Todo-done.md), sauf si un des points de sa fiche reste ouvert.

<!-- Filtres : seulement si le TODO est publié sur un site qui charge todo-filter.js et todo-filter.css ; sinon supprimer ce bloc. -->
<div id="todo-filters" class="todo-filters" role="group" aria-label="Filtrer les actions">
  <label><input id="todo-show-completed" type="checkbox"> Réalisées et validées</label>
  <label><input id="todo-show-progress" type="checkbox" checked> En cours ou à vérifier</label>
  <label><input id="todo-show-pending" type="checkbox" checked> À faire</label>
  <label><input id="todo-show-blocked" type="checkbox" checked> Bloquées</label>
</div>

## Lots

Groupes d'actions cohérents, réalisés chacun par le sous-agent `todo-lot` (une action = un commit poussé).

| Lot | Titre | Actions | Dépend de | État |
|-----|-------|---------|-----------|------|
| LOT-1 | <titre> | TODO-6may26-20:00-101, TODO-6may26-20:05-742 | aucun | [ ] |

## 0. Ménage du dépôt

Tout est réalisé : voir [Actions réalisées](Todo-done.md).

## 1. Décisions

- [!] **[TODO-6may26-19:00-333](item/TODO-6may26-19h00-333.md)**: <question à trancher> (<section>). Dépend de : aucune. Bloqué par : décision de l'utilisateur (Q-…).

## 2. Étape 1 — <nom>

### <Sous-partie> (<section>)

- [ ] **[TODO-6may26-20:00-101](item/TODO-6may26-20h00-101.md)**: <action>. Dépend de : <TODO-x.y | aucune>.
- [~] **[TODO-6may26-20:05-742](item/TODO-6may26-20h05-742.md)**: <action réalisée, pas encore validée>. Dépend de : <…>.
