const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const filters = document.querySelectorAll(".filter");
let tasks = JSON.parse(localStorage.getItem("taskflow-tasks") || "[]");
let currentFilter = "all";

function saveTasks() {
  localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
}
function renderTasks() {
  taskList.innerHTML = "";
  const visibleTasks = tasks.filter(task => currentFilter === "all" ||
    (currentFilter === "active" && !task.completed) ||
    (currentFilter === "completed" && task.completed));
  visibleTasks.forEach(task => {
    const li = document.createElement("li");
    li.className = `task ${task.completed ? "completed" : ""}`;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox"; checkbox.className = "check";
    checkbox.checked = task.completed; checkbox.setAttribute("aria-label", "Mark task complete");
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked; saveTasks(); renderTasks();
    });
    const text = document.createElement("span");
    text.className = "task-text"; text.textContent = task.text;
    const actions = document.createElement("div"); actions.className = "task-actions";
    const edit = document.createElement("button"); edit.textContent = "Edit"; edit.type = "button";
    edit.addEventListener("click", () => {
      const updated = prompt("Edit your task:", task.text);
      if (updated !== null && updated.trim()) { task.text = updated.trim(); saveTasks(); renderTasks(); }
    });
    const remove = document.createElement("button"); remove.textContent = "Delete";
    remove.className = "delete"; remove.type = "button";
    remove.addEventListener("click", () => {
      tasks = tasks.filter(item => item.id !== task.id); saveTasks(); renderTasks();
    });
    actions.append(edit, remove); li.append(checkbox, text, actions); taskList.append(li);
  });
  emptyState.classList.toggle("hidden", visibleTasks.length !== 0);
  document.getElementById("totalCount").textContent = tasks.length;
  document.getElementById("doneCount").textContent = tasks.filter(t => t.completed).length;
  document.getElementById("leftCount").textContent = tasks.filter(t => !t.completed).length;
}
taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.unshift({ id: Date.now(), text, completed: false });
  taskInput.value = ""; saveTasks(); renderTasks(); taskInput.focus();
});
filters.forEach(button => button.addEventListener("click", () => {
  filters.forEach(item => item.classList.remove("active"));
  button.classList.add("active"); currentFilter = button.dataset.filter; renderTasks();
}));
document.getElementById("clearDone").addEventListener("click", () => {
  tasks = tasks.filter(task => !task.completed); saveTasks(); renderTasks();
});
renderTasks();
