const STORAGE_KEY = "gestionnaire-taches.v1";

const PRIORITY_LABELS = {
  high: "Haute",
  normal: "Normale",
  low: "Basse",
};

const state = {
  tasks: [],
  filter: "all",
  query: "",
  editingId: null,
};

const els = {
  today: document.querySelector("#today"),
  form: document.querySelector("#task-form"),
  title: document.querySelector("#task-title"),
  priority: document.querySelector("#task-priority"),
  formError: document.querySelector("#form-error"),
  list: document.querySelector("#task-list"),
  empty: document.querySelector("#empty"),
  progress: document.querySelector("#progress"),
  search: document.querySelector("#search"),
  clearDone: document.querySelector("#clear-done"),
  filters: document.querySelector(".filters"),
};

function uid() {
  return crypto.randomUUID();
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      state.tasks = seedTasks();
      save();
      return;
    }
    const parsed = JSON.parse(raw);
    state.tasks = Array.isArray(parsed) ? parsed : [];
  } catch {
    state.tasks = [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

function seedTasks() {
  const now = Date.now();
  return [
    {
      id: uid(),
      title: "Relire la spécification du projet",
      priority: "high",
      done: false,
      createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      id: uid(),
      title: "Préparer la démo GitHub Pages",
      priority: "normal",
      done: false,
      createdAt: new Date(now - 1000 * 60 * 40).toISOString(),
    },
    {
      id: uid(),
      title: "Choisir une idée d’application",
      priority: "low",
      done: true,
      createdAt: new Date(now - 1000 * 60 * 60 * 26).toISOString(),
    },
  ];
}

function visibleTasks() {
  const query = state.query.trim().toLowerCase();
  return state.tasks.filter((task) => {
    const matchesFilter =
      state.filter === "all" ||
      (state.filter === "active" && !task.done) ||
      (state.filter === "done" && task.done);
    const matchesQuery = task.title.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });
}

function counts() {
  return {
    all: state.tasks.length,
    active: state.tasks.filter((task) => !task.done).length,
    done: state.tasks.filter((task) => task.done).length,
  };
}

function formatDate(iso) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
}

function showFormError(message) {
  els.formError.hidden = !message;
  els.formError.textContent = message || "";
}

function addTask(title, priority) {
  const clean = title.trim().replace(/\s+/g, " ");
  if (!clean) {
    showFormError("Écrivez une tâche avant de l’ajouter.");
    els.title.focus();
    return;
  }
  state.tasks.unshift({
    id: uid(),
    title: clean,
    priority,
    done: false,
    createdAt: new Date().toISOString(),
  });
  save();
  showFormError("");
  els.form.reset();
  els.title.focus();
  render();
}

function toggleTask(id) {
  const task = state.tasks.find((item) => item.id === id);
  if (!task) return;
  task.done = !task.done;
  save();
  render();
}

function deleteTask(id) {
  state.tasks = state.tasks.filter((task) => task.id !== id);
  if (state.editingId === id) state.editingId = null;
  save();
  render();
}

function updateTitle(id, title) {
  const task = state.tasks.find((item) => item.id === id);
  const clean = title.trim().replace(/\s+/g, " ");
  if (!task) return;
  if (clean) task.title = clean;
  state.editingId = null;
  save();
  render();
}

function clearDone() {
  state.tasks = state.tasks.filter((task) => !task.done);
  save();
  render();
}

function renderProgress(stats) {
  const ratio = stats.all === 0 ? 0 : Math.round((stats.done / stats.all) * 100);
  const label =
    stats.all === 0
      ? "Aucune tâche pour le moment."
      : `${stats.done} sur ${stats.all} terminée${stats.done > 1 || stats.done === 0 ? "s" : ""}`;

  els.progress.replaceChildren();
  const text = document.createElement("p");
  text.textContent = label;
  const bar = document.createElement("div");
  bar.className = "bar";
  bar.setAttribute("role", "meter");
  bar.setAttribute("aria-label", "Progression");
  bar.setAttribute("aria-valuemin", "0");
  bar.setAttribute("aria-valuemax", "100");
  bar.setAttribute("aria-valuenow", String(ratio));
  const fill = document.createElement("span");
  fill.style.width = `${ratio}%`;
  bar.append(fill);
  els.progress.append(text, bar);
}

function renderTask(task) {
  const item = document.createElement("li");
  item.className = `task${task.done ? " done" : ""}`;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "check";
  checkbox.checked = task.done;
  checkbox.setAttribute("aria-label", `Marquer « ${task.title} » comme ${task.done ? "à faire" : "terminée"}`);
  checkbox.addEventListener("change", () => toggleTask(task.id));

  const wrap = document.createElement("div");
  wrap.className = "title-wrap";

  if (state.editingId === task.id) {
    const input = document.createElement("input");
    input.className = "title-input";
    input.value = task.title;
    input.maxLength = 140;
    input.setAttribute("aria-label", "Modifier la tâche");
    let cancelEdit = false;
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        updateTitle(task.id, input.value);
      }
      if (event.key === "Escape") {
        cancelEdit = true;
        state.editingId = null;
        render();
      }
    });
    input.addEventListener("blur", () => {
      if (cancelEdit || state.editingId !== task.id) return;
      updateTitle(task.id, input.value);
    });
    wrap.append(input);
    queueMicrotask(() => {
      input.focus();
      input.select();
    });
  } else {
    const title = document.createElement("button");
    title.type = "button";
    title.className = "title";
    title.textContent = task.title;
    title.addEventListener("click", () => {
      state.editingId = task.id;
      render();
    });
    wrap.append(title);
  }

  const meta = document.createElement("div");
  meta.className = "meta";
  const badge = document.createElement("span");
  badge.className = `badge ${task.priority}`;
  badge.textContent = PRIORITY_LABELS[task.priority] || PRIORITY_LABELS.normal;
  const date = document.createElement("span");
  date.textContent = formatDate(task.createdAt);
  meta.append(badge, date);
  wrap.append(meta);

  const actions = document.createElement("div");
  actions.className = "actions";

  const edit = document.createElement("button");
  edit.type = "button";
  edit.className = "icon";
  edit.textContent = "✎";
  edit.setAttribute("aria-label", `Modifier « ${task.title} »`);
  edit.addEventListener("click", () => {
    state.editingId = task.id;
    render();
  });

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "icon";
  remove.textContent = "×";
  remove.setAttribute("aria-label", `Supprimer « ${task.title} »`);
  remove.addEventListener("click", () => deleteTask(task.id));

  actions.append(edit, remove);
  item.append(checkbox, wrap, actions);
  return item;
}

function render() {
  const stats = counts();
  document.querySelectorAll("[data-count]").forEach((node) => {
    node.textContent = String(stats[node.dataset.count] ?? 0);
  });
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === state.filter));
  });

  renderProgress(stats);
  els.clearDone.disabled = stats.done === 0;

  const tasks = visibleTasks();
  els.list.replaceChildren(...tasks.map(renderTask));

  const hasQuery = state.query.trim().length > 0;
  let emptyMessage = "";
  if (tasks.length === 0 && state.tasks.length === 0) {
    emptyMessage = "La liste est vide. Ajoutez une première tâche ci-dessus.";
  } else if (tasks.length === 0 && hasQuery) {
    emptyMessage = "Aucune tâche ne correspond à cette recherche.";
  } else if (tasks.length === 0) {
    emptyMessage =
      state.filter === "done"
        ? "Aucune tâche terminée pour le moment."
        : "Tout est terminé. Belle journée.";
  }
  els.empty.hidden = !emptyMessage;
  els.empty.textContent = emptyMessage;
}

function bind() {
  els.today.textContent = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  els.form.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(els.title.value, els.priority.value);
  });

  els.filters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    state.filter = button.dataset.filter;
    render();
  });

  els.search.addEventListener("input", () => {
    state.query = els.search.value;
    render();
  });

  els.clearDone.addEventListener("click", clearDone);
}

load();
bind();
render();
