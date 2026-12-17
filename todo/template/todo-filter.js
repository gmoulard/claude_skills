// Repris de pi-appliance <https://github.com/gmoulard/pi-appliance> (docs/todo-filter.js).
// Copyright (c) 2026 Guillaume Moulard.
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU Affero General Public License as published
// by the Free Software Foundation, version 3.

// Filtres de la feuille de route (TODO.md). Quatre états :
// « [ ] » et « [x] » deviennent des cases à cocher (Markdown de GitHub),
// « [~] » (en cours ou à vérifier) et « [!] » (bloqué) restent du texte au
// début de la ligne : ils sont remplacés ici par une pastille.
(() => {
  const filters = {
    done: document.getElementById("todo-show-completed"),
    progress: document.getElementById("todo-show-progress"),
    todo: document.getElementById("todo-show-pending"),
    blocked: document.getElementById("todo-show-blocked"),
  };
  if (!filters.done || !filters.todo) return;

  const markers = {
    "[~]": { state: "progress", label: "En cours ou à vérifier", symbol: "~" },
    "[!]": { state: "blocked", label: "Bloquée", symbol: "!" },
  };

  function stateOf(item) {
    const checkbox = Array.from(item.children).find(
      (child) => child instanceof HTMLInputElement && child.type === "checkbox",
    );
    if (checkbox) return checkbox.checked ? "done" : "todo";
    // Premier texte de la ligne (avant une éventuelle sous-liste).
    const first = item.firstChild;
    if (!first || first.nodeType !== Node.TEXT_NODE) return null;
    const text = first.textContent.replace(/^\s+/, "");
    const marker = markers[text.slice(0, 3)];
    if (!marker) return null;
    first.textContent = text.slice(3);
    const badge = document.createElement("span");
    badge.className = `todo-state todo-state-${marker.state}`;
    badge.textContent = marker.symbol;
    badge.title = marker.label;
    badge.setAttribute("aria-label", marker.label);
    badge.setAttribute("role", "img");
    item.insertBefore(badge, first);
    item.classList.add("task-list-item");
    return marker.state;
  }

  const items = Array.from(document.querySelectorAll(".prose li"))
    .map((item) => {
      const state = stateOf(item);
      return state ? { item, state } : null;
    })
    .filter(Boolean);
  for (const { item, state } of items) item.classList.add("todo-item", `todo-item-${state}`);

  // Nombre d'actions numérotées (TODO-x.y) par état, affiché dans chaque filtre.
  const counts = { done: 0, progress: 0, todo: 0, blocked: 0 };
  for (const { item, state } of items) {
    const strong = item.querySelector(":scope > strong");
    if (strong && /^TODO-\d+\.\d+$/.test(strong.textContent.trim())) counts[state] += 1;
  }
  for (const [state, input] of Object.entries(filters)) {
    if (!input || !input.parentElement) continue;
    const count = document.createElement("span");
    count.className = "todo-count";
    count.textContent = String(counts[state]);
    input.parentElement.append(" ", count);
  }

  // Frise en résumé : une étape par titre de niveau 2 qui contient des
  // actions numérotées, avec sa barre d'avancement (part des actions réalisées).
  function isAction(item) {
    const strong = item.querySelector(":scope > strong");
    return Boolean(strong && /^TODO-\d+\.\d+$/.test(strong.textContent.trim()));
  }
  const prose = document.querySelector(".prose");
  const steps = [];
  if (prose) {
    let current = null;
    for (const node of prose.querySelectorAll("h2, li")) {
      if (node.tagName === "H2") {
        current = { heading: node, done: 0, progress: 0, todo: 0, blocked: 0 };
        steps.push(current);
      } else if (current) {
        const entry = items.find((it) => it.item === node);
        if (entry && isAction(node)) current[entry.state] += 1;
      }
    }
  }
  const timeline = document.createElement("ol");
  timeline.className = "todo-timeline";
  timeline.setAttribute("aria-label", "Avancement par étape");
  for (const step of steps) {
    const total = step.done + step.progress + step.todo + step.blocked;
    if (!total) continue;
    const percent = Math.round((100 * step.done) / total);
    const tone = step.blocked ? "blocked" : percent === 100 ? "done"
      : step.done || step.progress ? "progress" : "todo";
    const li = document.createElement("li");
    li.className = `todo-step todo-step-${tone}`;
    const title = document.createElement("a");
    title.className = "todo-step-title";
    title.textContent = step.heading.textContent.trim();
    if (step.heading.id) title.href = `#${step.heading.id}`;
    const value = document.createElement("span");
    value.className = "todo-step-value";
    value.textContent = `${percent} %`;
    const bar = document.createElement("span");
    bar.className = "todo-step-bar";
    bar.setAttribute("role", "img");
    bar.setAttribute("aria-label", `${percent} % réalisé`);
    const fill = document.createElement("span");
    fill.style.width = `${percent}%`;
    bar.append(fill);
    const parts = [
      [step.done, "réalisée", "réalisées"],
      [step.progress, "à vérifier", "à vérifier"],
      [step.todo, "à faire", "à faire"],
      [step.blocked, "bloquée", "bloquées"],
    ].filter(([n]) => n).map(([n, one, many]) => `${n} ${n > 1 ? many : one}`);
    const detail = document.createElement("span");
    detail.className = "todo-step-detail";
    detail.textContent = parts.join(" · ");
    li.append(title, value, bar, detail);
    timeline.append(li);
  }
  if (timeline.children.length) {
    const anchor = document.getElementById("todo-filters");
    anchor.parentElement.insertBefore(timeline, anchor);
  }

  function shown(state) {
    const input = filters[state];
    return input ? input.checked : true;
  }

  function updateVisibility() {
    for (let index = items.length - 1; index >= 0; index -= 1) {
      const { item, state } = items[index];
      const visibleByStatus = shown(state);
      const hasVisibleDescendant = Array.from(item.querySelectorAll("li"))
        .some((child) => child.dataset.todoVisible === "true");
      const visible = visibleByStatus || hasVisibleDescendant;
      item.hidden = !visible;
      item.dataset.todoVisible = String(visible);
      item.classList.toggle("todo-context", !visibleByStatus && hasVisibleDescendant);
    }
  }

  for (const input of Object.values(filters)) {
    if (input) input.addEventListener("change", updateVisibility);
  }
  updateVisibility();
})();
