let users = [];
let tasks = [];

function loadData() {
  const savedUsers = localStorage.getItem("users");
  const savedTasks = localStorage.getItem("tasks");

  users = savedUsers ? JSON.parse(savedUsers) : [];
  tasks = savedTasks ? JSON.parse(savedTasks) : [];
}

function saveData() {
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

const userNameInput = document.getElementById("userNameInput");
const addUserBtn = document.getElementById("addUserBtn");
const userListDisplay = document.getElementById("userListDisplay");
const userSelect = document.getElementById("userSelect");
const userFilterSelect = document.getElementById("userFilterSelect");

function addUser() {
  const name = userNameInput.value.trim();

  if (name === "") {
    alert("User name cannot be empty!");
    return;
  }

  const nameRegex = /^[A-Za-z][A-Za-z0-9\s]*$/;
  if (!nameRegex.test(name)) {
        alert("Only letters and spaces are allowed, and the name must start with a letter!");    return;
  }

  const newUser = {
    id: Date.now(),
    name: name
  };

  users.push(newUser);
  saveData();
  renderUsers();

  userNameInput.value = "";

  console.log("User added:", newUser);
  console.log("All users:", users);
}

function renderUsers() {
  userListDisplay.innerHTML = "";
  users.forEach(user => {
    const span = document.createElement("span");
    span.textContent = user.name + "  ";
    userListDisplay.appendChild(span);
  });

  userSelect.innerHTML = '<option value="">-- Select User --</option>';
  users.forEach(user => {
    const option = document.createElement("option");
    option.value = user.id;
    option.textContent = user.name;
    userSelect.appendChild(option);
  });

  userFilterSelect.innerHTML = '<option value="all">All Users</option>';
  users.forEach(user => {
    const option = document.createElement("option");
    option.value = user.id;
    option.textContent = user.name;
    userFilterSelect.appendChild(option);
  });
}

addUserBtn.addEventListener("click", addUser);

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");

function addTask() {
  const text = taskInput.value.trim();
  const selectedUserId = userSelect.value;

  if (text === "") {
    alert("Task cannot be empty!");
    return;
  }

  if (selectedUserId === "") {
    alert("Please select a user for this task!");
    return;
  }

  const newTask = {
    id: Date.now(),
    text: text,
    userId: Number(selectedUserId),
    completed: false
  };

  tasks.push(newTask);
  saveData();
  renderTasks();

  console.log("Task added:", newTask);
  console.log("All tasks:", tasks);

  taskInput.value = "";
}

addTaskBtn.addEventListener("click", addTask);

const taskListEl = document.getElementById("taskList");
let currentStatusFilter = "all";
let currentUserFilter = "all";

function renderTasks() {
  taskListEl.innerHTML = "";

  let filteredTasks = tasks.filter(task => {
    if (currentStatusFilter === "completed") return task.completed === true;
    if (currentStatusFilter === "pending") return task.completed === false;
    return true;
  });

  filteredTasks = filteredTasks.filter(task => {
    if (currentUserFilter === "all") return true;
    return task.userId === Number(currentUserFilter);
  });

  filteredTasks.forEach(task => {
    const user = users.find(u => u.id === task.userId);
    const userName = user ? user.name : "Unknown";

    const li = document.createElement("li");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => {
      toggleComplete(task.id);
    });

    const span = document.createElement("span");
    span.textContent = ` ${task.text} (${userName}) `;
    if (task.completed) {
      span.style.textDecoration = "line-through";
      span.style.color = "gray";
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => {
      deleteTask(task.id);
    });

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);

    taskListEl.appendChild(li);
  });

  updateStats();
}

function toggleComplete(taskId) {
  const task = tasks.find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    saveData();
    renderTasks();
  }
}

function deleteTask(taskId) {
  tasks = tasks.filter(t => t.id !== taskId);
  saveData();
  renderTasks();
}

const totalCountEl = document.getElementById("totalCount");
const completedCountEl = document.getElementById("completedCount");
const pendingCountEl = document.getElementById("pendingCount");
const userStatsEl = document.getElementById("userStats");

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed === true).length;
  const pending = tasks.filter(t => t.completed === false).length;

  totalCountEl.textContent = total;
  completedCountEl.textContent = completed;
  pendingCountEl.textContent = pending;

  userStatsEl.innerHTML = "";
  users.forEach(user => {
    const userTasks = tasks.filter(t => t.userId === user.id);
    const userCompleted = userTasks.filter(t => t.completed === true).length;
    const userPending = userTasks.filter(t => t.completed === false).length;

    const p = document.createElement("p");
    p.textContent = `${user.name}: ${userTasks.length} total, ${userCompleted} completed, ${userPending} pending`;
    userStatsEl.appendChild(p);
  });
}

const statusFilterBtns = document.querySelectorAll(".statusFilterBtn");
statusFilterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    currentStatusFilter = btn.dataset.filter;

    statusFilterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    renderTasks();
  });
});

userFilterSelect.addEventListener("change", () => {
  currentUserFilter = userFilterSelect.value;
  renderTasks();
});

loadData();
renderUsers();
renderTasks();