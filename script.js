const API_BASE = "";

function togglePasswordVisibility(fieldId) {
  const field = document.getElementById(fieldId);

  if (!field) {
    return;
  }

  const isPassword = field.type === "password";
  field.type = isPassword ? "text" : "password";
}

function showView(viewId) {
  ["registerView", "loginView", "taskView"].forEach((id) => {
    const view = document.getElementById(id);

    if (!view) {
      return;
    }

    view.classList.toggle("hidden", id !== viewId);
  });
}

function setMessage(elementId, message, isError = false) {
  const element = document.getElementById(elementId);

  if (!element) {
    return;
  }

  element.textContent = message;
  element.className = isError ? "error" : "success";
}

async function readApiResponse(response) {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    return { raw: text };
  }
}

function getAuthToken() {
  return localStorage.getItem("taskAppToken");
}

function clearTaskList() {
  const taskList = document.getElementById("taskList");

  if (taskList) {
    taskList.innerHTML = "";
  }
}

function setInitialView() {
  const token = getAuthToken();

  if (token) {
    showView("taskView");
    loadTasks();
    return;
  }

  if (document.getElementById("loginView") && !document.getElementById("registerView").classList.contains("hidden")) {
    showView("registerView");
    return;
  }

  showView("registerView");
}

function renderTasks(tasks) {
  const taskList = document.getElementById("taskList");

  if (!taskList) {
    return;
  }

  taskList.innerHTML = "";

  if (!Array.isArray(tasks) || tasks.length === 0) {
    taskList.innerHTML = '<li class="task-empty">No tasks yet.</li>';
    return;
  }

  tasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = "task-item";
    item.textContent = task.task;
    taskList.appendChild(item);
  });
}

async function loadTasks() {
  const token = getAuthToken();

  if (!token) {
    setMessage("taskMsg", "Log in to view your tasks.", true);
    clearTaskList();
    return;
  }

  try {
    const response = await fetch(`${API_BASE}get_task.php`, {
      method: "GET",
      headers: {
        Authorization: token
      }
    });

    const result = await readApiResponse(response);

    if (Array.isArray(result)) {
      renderTasks(result);
      setMessage("taskMsg", `Loaded ${result.length} task${result.length === 1 ? "" : "s"}.`);
      return;
    }

    if (result.status === "unauthorized") {
      setMessage("taskMsg", "Session expired. Please log in again.", true);
      clearTaskList();
      localStorage.removeItem("taskAppToken");
      return;
    }

    setMessage("taskMsg", "Unable to load tasks.", true);
  } catch (error) {
    setMessage("taskMsg", "Task load request failed.", true);
  }
}

async function addTask() {
  const token = getAuthToken();
  const taskInput = document.getElementById("taskInput");
  const task = taskInput ? taskInput.value.trim() : "";

  if (!token) {
    setMessage("taskMsg", "Log in to add tasks.", true);
    return;
  }

  if (!task) {
    setMessage("taskMsg", "Enter a task first.", true);
    return;
  }

  try {
    const response = await fetch(`${API_BASE}add_task.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token
      },
      body: JSON.stringify({ task })
    });

    const result = await readApiResponse(response);

    if (result.status === "task added") {
      if (taskInput) {
        taskInput.value = "";
      }

      setMessage("taskMsg", "Task added successfully.");
      await loadTasks();
    } else if (result.status === "unauthorized") {
      setMessage("taskMsg", "Session expired. Please log in again.", true);
      localStorage.removeItem("taskAppToken");
      clearTaskList();
    } else {
      setMessage("taskMsg", "Unable to add task.", true);
    }
  } catch (error) {
    setMessage("taskMsg", "Task add request failed.", true);
  }
}

async function registerUser() {
  const username = document.getElementById("regUsername").value.trim();
  const password = document.getElementById("regPassword").value;

  if (!username || !password) {
    setMessage("registerMsg", "Please enter a username and password.", true);
    return;
  }

  try {
    const response = await fetch(`${API_BASE}register.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
      },
      body: new URLSearchParams({ username, password })
    });

    const result = await readApiResponse(response);

    if (result.status === "success") {
      setMessage("registerMsg", "Registration successful.");
      document.getElementById("regPassword").value = "";
      showView("loginView");
    } else {
      setMessage("registerMsg", result.message || "Registration failed.", true);
    }
  } catch (error) {
    setMessage("registerMsg", "Registration request failed.", true);
  }
}

async function loginUser() {
  const username = document.getElementById("loginUsername").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!username || !password) {
    setMessage("loginMsg", "Please enter a username and password.", true);
    return;
  }

  try {
    const response = await fetch(`${API_BASE}login.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    });

    const result = await readApiResponse(response);

    if (result.status === "success") {
      localStorage.setItem("taskAppToken", result.token);
      setMessage("loginMsg", "Login successful.");
      document.getElementById("loginPassword").value = "";
      showView("taskView");
      await loadTasks();
    } else {
      setMessage("loginMsg", "Invalid username or password.", true);
    }
  } catch (error) {
    setMessage("loginMsg", "Login request failed.", true);
  }
}

async function logoutUser() {
  const token = localStorage.getItem("taskAppToken");

  if (!token) {
    setMessage("logoutMsg", "No active session found.", true);
    return;
  }

  try {
    const response = await fetch(`${API_BASE}logout.php`, {
      method: "POST",
      headers: {
        Authorization: token
      }
    });

    const result = await readApiResponse(response);

    if (result.status === "success") {
      localStorage.removeItem("taskAppToken");
      showView("loginView");
      clearTaskList();
      setMessage("taskMsg", "Log in to view your tasks.", true);
    } else {
      setMessage("logoutMsg", "Logout failed.", true);
    }
  } catch (error) {
    setMessage("logoutMsg", "Logout request failed.", true);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setInitialView();
});