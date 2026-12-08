const form = document.querySelector("#taskForm");
const input = document.querySelector("#taskInput");
const list = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");
const totalCount = document.querySelector("#totalCount");
const doneCount = document.querySelector("#doneCount");
const leftCount = document.querySelector("#leftCount");
const clearDone = document.querySelector("#clearDone");
const filterButtons = document.querySelectorAll(".filter");

let tasks = [];
let currentFilter = "all";

try {
  tasks = JSON.parse(localStorage.getItem("dailytask-items") || "[]");
  if (!Array.isArray(tasks)) tasks = [];
} catch {
  tasks = [];
}

const toFa = (number) => number.toLocaleString("fa-IR");

document.querySelector("#today").textContent =
  new Intl.DateTimeFormat("fa-IR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

function saveTasks() {
  localStorage.setItem("dailytask-items", JSON.stringify(tasks));
}

function updateSummary() {
  const done = tasks.filter(task => task.done).length;
  totalCount.textContent = toFa(tasks.length);
  doneCount.textContent = toFa(done);
  leftCount.textContent = toFa(tasks.length - done);
}

function renderTasks() {
  list.innerHTML = "";
  const visibleTasks = tasks.filter(task => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  emptyState.hidden = visibleTasks.length > 0;
  emptyState.textContent = tasks.length === 0
    ? "هنوز کاری اضافه نکردی. اولین کارت رو ثبت کن! 🌱"
    : "در این بخش کاری وجود ندارد.";

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item${task.done ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `تغییر وضعیت ${task.text}`);
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const remove = document.createElement("button");
    remove.className = "delete-button";
    remove.type = "button";
    remove.textContent = "حذف";
    remove.setAttribute("aria-label", `حذف ${task.text}`);
    remove.addEventListener("click", () => {
      tasks = tasks.filter(entry => entry.id !== task.id);
      saveTasks();
      renderTasks();
    });

    item.append(checkbox, text, remove);
    list.append(item);
  });

  updateSummary();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.unshift({ id: `${Date.now()}-${Math.random()}`, text, done: false });
  input.value = "";
  saveTasks();
  renderTasks();
  input.focus();
});

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.toggle("active", item === button));
    renderTasks();
  });
});

clearDone.addEventListener("click", () => {
  tasks = tasks.filter(task => !task.done);
  saveTasks();
  renderTasks();
});

renderTasks();
