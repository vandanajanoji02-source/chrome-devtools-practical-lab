"use strict";

const STORAGE_KEYS = {
  tasks: "devtools-lab-tasks",
  notes: "devtools-lab-documentation",
  screenshots: "devtools-lab-screenshots",
  localNote: "devtools-lab-local-note"
};

const pageNames = {
  dashboard: "Dashboard", elements: "Elements", console: "Console", sources: "Sources",
  network: "Network", performance: "Performance", memory: "Memory", application: "Application",
  security: "Security", lighthouse: "Lighthouse", tasks: "Practical tasks",
  documentation: "Documentation", "other-tools": "Other tools"
};

function readJSON(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.warn(`Could not read saved data for "${key}".`, error);
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Could not save data for "${key}".`, error);
    return false;
  }
}

function navigateTo(page, updateHash) {
  if (!pageNames[page]) return;
  document.querySelectorAll(".page-section").forEach(section => {
    section.classList.toggle("active", section.dataset.page === page);
  });
  document.querySelectorAll("[data-page-link]").forEach(link => {
    const isActive = link.dataset.pageLink === page;
    link.classList.toggle("active", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.getElementById("current-page-name").textContent = pageNames[page];
  if (updateHash && location.hash !== `#${page}`) history.pushState(null, "", `#${page}`);
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("mobile-scrim").classList.remove("show");
  document.getElementById("menu-toggle").setAttribute("aria-expanded", "false");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page-link]").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    navigateTo(link.dataset.pageLink, true);
  });
});
document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => navigateTo(button.dataset.go, true));
});
window.addEventListener("hashchange", () => navigateTo(location.hash.slice(1) || "dashboard", false));
window.addEventListener("popstate", () => navigateTo(location.hash.slice(1) || "dashboard", false));
const initialPage = location.hash.slice(1);
navigateTo(pageNames[initialPage] ? initialPage : "dashboard", false);

document.getElementById("today-label").textContent = new Intl.DateTimeFormat(undefined, {
  month: "short", day: "numeric"
}).format(new Date());

const menuToggle = document.getElementById("menu-toggle");
const mobileScrim = document.getElementById("mobile-scrim");
function toggleMenu(open) {
  document.getElementById("sidebar").classList.toggle("open", open);
  mobileScrim.classList.toggle("show", open);
  menuToggle.setAttribute("aria-expanded", String(open));
}
menuToggle.addEventListener("click", () => toggleMenu(!document.getElementById("sidebar").classList.contains("open")));
mobileScrim.addEventListener("click", () => toggleMenu(false));

// Keep task state in one place so dashboard and checklist progress never drift.
const tasks = readJSON(STORAGE_KEYS.tasks, {});
const taskInputs = [...document.querySelectorAll("[data-task]")];
function updateTaskProgress() {
  const completed = taskInputs.filter(input => tasks[input.dataset.task]).length;
  const percent = Math.round(completed / taskInputs.length * 100);
  document.getElementById("completed-stat").innerHTML = `${completed} <small>/ ${taskInputs.length}</small>`;
  document.getElementById("progress-done").textContent = completed;
  document.getElementById("progress-label").textContent = `${percent}% complete`;
  document.getElementById("task-page-count").textContent = `${completed} of ${taskInputs.length} complete`;
  document.getElementById("task-page-percent").textContent = `${percent}%`;
  document.getElementById("sidebar-task-count").textContent = `${completed}/${taskInputs.length}`;
  ["task-progress-bar", "main-progress-bar", "tasks-progress-bar"].forEach(id => {
    document.getElementById(id).style.width = `${percent}%`;
  });
}
taskInputs.forEach(input => {
  input.checked = Boolean(tasks[input.dataset.task]);
  input.addEventListener("change", () => {
    tasks[input.dataset.task] = input.checked;
    if (!saveJSON(STORAGE_KEYS.tasks, tasks)) input.checked = !input.checked;
    updateTaskProgress();
  });
});
updateTaskProgress();

document.getElementById("style-toggle").addEventListener("click", event => {
  const preview = document.getElementById("element-preview");
  preview.classList.toggle("is-styled");
  event.currentTarget.textContent = preview.classList.contains("is-styled") ? "Reset selected styles" : "Change selected styles";
});
document.getElementById("text-toggle").addEventListener("click", event => {
  const heading = document.getElementById("preview-heading");
  const edited = heading.textContent === "DOM edits are temporary!";
  heading.textContent = edited ? "A little style goes a long way" : "DOM edits are temporary!";
  event.currentTarget.textContent = edited ? "Edit text" : "Reset text";
});

const consoleOutput = document.getElementById("console-output");
function addConsoleEntry(type, message) {
  if (consoleOutput.querySelector(".console-placeholder")) consoleOutput.innerHTML = "";
  const entry = document.createElement("div");
  entry.className = `console-entry ${type}`;
  entry.textContent = `${type === "warn" ? "⚠ " : type === "error" ? "✖ " : "› "}${message}`;
  consoleOutput.appendChild(entry);
}
document.querySelectorAll("[data-console]").forEach(button => {
  button.addEventListener("click", () => {
    const kind = button.dataset.console;
    if (kind === "clear") {
      consoleOutput.innerHTML = '<div class="console-placeholder">Console was cleared.</div>';
      return;
    }
    if (kind === "log") {
      console.log("DevTools Lab: console.log() is useful for inspecting a value.");
      addConsoleEntry("log", 'DevTools Lab: "Hello from the Console!"');
    } else if (kind === "warn") {
      console.warn("This is an example warning.");
      addConsoleEntry("warn", "This is an example warning.");
    } else {
      console.error("This is an example error. Check the code and stack trace.");
      addConsoleEntry("error", "This is an example error. Check the code and stack trace.");
    }
  });
});
document.getElementById("run-bug").addEventListener("click", () => {
  console.error("ReferenceError: userNmae is not defined. Did you mean userName?");
  const feedback = document.getElementById("bug-feedback");
  feedback.className = "feedback-box is-error";
  feedback.textContent = "ReferenceError: userNmae is not defined. The variable name is misspelled.";
});
document.getElementById("fix-bug").addEventListener("click", () => {
  const userName = "Sam";
  const greeting = `Hello, ${userName}!`;
  console.log(greeting);
  const feedback = document.getElementById("bug-feedback");
  feedback.className = "feedback-box is-success";
  feedback.textContent = `Fixed: ${greeting} (userName is spelled consistently).`;
});

let debugStep = 0;
const debugLines = [...document.querySelectorAll(".debug-line")];
const debugButton = document.getElementById("debug-step");
const debugStatus = document.getElementById("debug-status");
const watchValue = document.getElementById("watch-value");
debugButton.addEventListener("click", () => {
  debugStep += 1;
  debugLines.forEach(line => line.classList.toggle("active", Number(line.dataset.line) === Math.min(debugStep + 1, 5)));
  if (debugStep === 1) {
    watchValue.textContent = "80 × 0.25 = 20";
    debugStatus.textContent = "Stepped over · line 2";
    debugButton.textContent = "Step over";
  } else if (debugStep === 2) {
    watchValue.textContent = "80 − 20 = 60";
    debugStatus.textContent = "Stepped over · line 3";
    debugButton.textContent = "Continue";
  } else {
    watchValue.textContent = "60";
    debugStatus.textContent = "Complete · returned 60";
    debugButton.textContent = "Run again";
    debugStep = 0;
  }
});
document.getElementById("debug-reset").addEventListener("click", () => {
  debugStep = 0;
  debugLines.forEach(line => line.classList.remove("active"));
  debugLines[2].classList.add("active");
  watchValue.textContent = "—";
  debugStatus.textContent = "Paused at line 3";
  debugButton.textContent = "Start debugging";
});

const requestDefinitions = [
  { name: "posts", url: "https://jsonplaceholder.typicode.com/posts/1" },
  { name: "users", url: "https://jsonplaceholder.typicode.com/users/1" },
  { name: "comments", url: "https://jsonplaceholder.typicode.com/comments/1" },
  { name: "albums", url: "https://jsonplaceholder.typicode.com/albums/1" },
  { name: "todos", url: "https://jsonplaceholder.typicode.com/todos/1" }
];
const requestList = document.getElementById("request-list");
const networkStatus = document.getElementById("network-status");
const requestCount = document.getElementById("request-count");
let networkLoadId = 0;
function renderRequestCard(result, name, url, elapsed) {
  const card = document.createElement("article");
  card.className = "request-card";
  const header = document.createElement("div");
  header.className = "request-head";
  const method = document.createElement("span");
  method.className = "method-pill";
  method.textContent = "GET";
  const detail = document.createElement("div");
  detail.style.minWidth = "0";
  detail.style.flex = "1";
  const title = document.createElement("div");
  title.className = "request-name";
  title.textContent = name;
  const address = document.createElement("div");
  address.className = "request-url";
  address.textContent = url;
  detail.append(title, address);
  const info = document.createElement("div");
  info.className = "request-info";
  const status = document.createElement("div");
  status.className = `request-status${result.error || result.status < 200 || result.status >= 300 ? " failed" : ""}`;
  status.textContent = result.error ? "Failed" : String(result.status);
  const time = document.createElement("div");
  time.className = "request-time";
  time.textContent = `${elapsed} ms`;
  info.append(status, time);
  const toggle = document.createElement("button");
  toggle.className = "request-toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-label", `Show ${name} response`);
  toggle.setAttribute("aria-expanded", "false");
  toggle.textContent = "⌄";
  const response = document.createElement("div");
  response.className = "request-response";
  if (result.error) {
    const errorText = document.createElement("div");
    errorText.className = "request-error";
    errorText.textContent = result.error;
    response.append(errorText);
  } else {
    const pre = document.createElement("pre");
    pre.textContent = JSON.stringify(result.body, null, 2);
    response.append(pre);
  }
  toggle.addEventListener("click", () => {
    const expanded = card.classList.toggle("expanded");
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.setAttribute("aria-label", `${expanded ? "Hide" : "Show"} ${name} response`);
    toggle.textContent = expanded ? "⌃" : "⌄";
  });
  header.append(method, detail, info, toggle);
  card.append(header, response);
  return card;
}

async function loadRequests() {
  const loadId = ++networkLoadId;
  const button = document.getElementById("load-requests");
  button.disabled = true;
  button.innerHTML = "<span>↻</span> Loading...";
  networkStatus.textContent = "Requesting live data from JSONPlaceholder...";
  requestCount.textContent = "5 requests";
  requestList.innerHTML = "";
  const cards = requestDefinitions.map(({ name, url }) => {
    const loading = document.createElement("article");
    loading.className = "request-card";
    loading.innerHTML = `<div class="request-head"><span class="method-pill">GET</span><div class="request-name">${name}</div><div class="request-info"><div class="request-status">Loading</div></div></div>`;
    requestList.appendChild(loading);
    return loading;
  });
  const results = await Promise.all(requestDefinitions.map(async ({ name, url }) => {
    const start = performance.now();
    try {
      const response = await fetch(url, { headers: { Accept: "application/json" } });
      const elapsed = Math.round(performance.now() - start);
      let body;
      try {
        body = await response.json();
      } catch {
        body = { message: "The response body was not valid JSON." };
      }
      return { name, url, elapsed, result: { status: response.status, body } };
    } catch (error) {
      return { name, url, elapsed: Math.round(performance.now() - start), result: { error: `Network request failed: ${error.message}` } };
    }
  }));
  if (loadId !== networkLoadId) return;
  let successful = 0;
  results.forEach((item, index) => {
    cards[index].replaceWith(renderRequestCard(item.result, item.name, item.url, item.elapsed));
    if (!item.result.error && item.result.status >= 200 && item.result.status < 300) successful += 1;
  });
  networkStatus.textContent = successful === results.length
    ? "All 5 live requests completed successfully"
    : `${successful} of 5 requests completed successfully. Check network access and try again.`;
  requestCount.textContent = `${results.length} requests`;
  button.disabled = false;
  button.innerHTML = "<span>↻</span> Load 5 requests";
}
document.getElementById("load-requests").addEventListener("click", loadRequests);

document.getElementById("run-cpu").addEventListener("click", () => {
  const input = document.getElementById("cpu-limit");
  const result = document.getElementById("cpu-result");
  const limit = Number(input.value);
  if (!Number.isInteger(limit) || limit < 1000 || limit > 2000000) {
    result.textContent = "Enter a whole number between 1,000 and 2,000,000.";
    return;
  }
  const button = document.getElementById("run-cpu");
  button.disabled = true;
  result.textContent = "Running a synchronous CPU workload...";
  // Yield once so the loading state is painted before the intentionally synchronous work.
  setTimeout(() => {
    const start = performance.now();
    let primeCount = 0;
    for (let candidate = 2; candidate <= limit; candidate += 1) {
      let prime = true;
      for (let divisor = 2; divisor * divisor <= candidate; divisor += 1) {
        if (candidate % divisor === 0) { prime = false; break; }
      }
      if (prime) primeCount += 1;
    }
    const elapsed = (performance.now() - start).toFixed(1);
    result.innerHTML = `Found <strong>${primeCount.toLocaleString()}</strong> prime numbers up to ${limit.toLocaleString()} in <strong>${elapsed} ms</strong>.`;
    button.disabled = false;
  }, 30);
});

let retainedDemoObjects = [];
function updateMemoryMeter() {
  document.getElementById("memory-count").textContent = retainedDemoObjects.length.toLocaleString();
  document.getElementById("memory-bar").style.width = `${Math.min(retainedDemoObjects.length / 1000 * 100, 100)}%`;
}
document.getElementById("allocate-memory").addEventListener("click", () => {
  for (let index = 0; index < 100; index += 1) {
    retainedDemoObjects.push({ id: retainedDemoObjects.length + 1, label: `Demo object ${index + 1}` });
  }
  updateMemoryMeter();
});
document.getElementById("clear-memory").addEventListener("click", () => {
  retainedDemoObjects = [];
  updateMemoryMeter();
});

const localNote = document.getElementById("storage-note");
try { localNote.value = localStorage.getItem(STORAGE_KEYS.localNote) || ""; } catch (error) {
  document.getElementById("local-feedback").textContent = `Storage unavailable: ${error.message}`;
}
document.getElementById("save-local").addEventListener("click", () => {
  try {
    localStorage.setItem(STORAGE_KEYS.localNote, localNote.value);
    document.getElementById("local-feedback").textContent = "Saved in Local Storage for this origin.";
  } catch (error) {
    document.getElementById("local-feedback").textContent = `Could not save: ${error.message}`;
  }
});
const sessionNote = document.getElementById("session-note");
try { sessionNote.value = sessionStorage.getItem("devtools-lab-session-note") || ""; } catch (error) {
  document.getElementById("session-feedback").textContent = `Storage unavailable: ${error.message}`;
}
document.getElementById("save-session").addEventListener("click", () => {
  try {
    sessionStorage.setItem("devtools-lab-session-note", sessionNote.value);
    document.getElementById("session-feedback").textContent = "Saved in Session Storage for this tab.";
  } catch (error) {
    document.getElementById("session-feedback").textContent = `Could not save: ${error.message}`;
  }
});

function setDemoCookie(value) {
  document.cookie = `devtools_lab_demo=${encodeURIComponent(value)}; SameSite=Lax; Path=/`;
}
function getDemoCookie() {
  const cookie = document.cookie.split("; ").find(item => item.startsWith("devtools_lab_demo="));
  return cookie ? decodeURIComponent(cookie.slice("devtools_lab_demo=".length)) : null;
}
document.getElementById("set-cookie").addEventListener("click", () => {
  setDemoCookie("learning");
  document.getElementById("cookie-feedback").textContent = "Demo cookie set. Cookie access may be restricted when opened as a local file.";
});
document.getElementById("read-cookie").addEventListener("click", () => {
  document.getElementById("cookie-feedback").textContent = getDemoCookie()
    ? `Cookie value: "${getDemoCookie()}".`
    : "No demo cookie found. Set one first (cookies may be restricted for local files).";
});
document.getElementById("clear-cookie").addEventListener("click", () => {
  document.cookie = "devtools_lab_demo=; Max-Age=0; SameSite=Lax; Path=/";
  document.getElementById("cookie-feedback").textContent = "Demo cookie cleared.";
});

const documentationForm = document.getElementById("documentation-form");
const documentationFields = ["tools", "learned", "issues", "debugged"];
documentationFields.forEach(name => {
  const field = documentationForm.elements.namedItem(name);
  field.value = readJSON(STORAGE_KEYS.notes, {})[name] || "";
  field.addEventListener("input", () => {
    const notes = Object.fromEntries(documentationFields.map(key => [key, documentationForm.elements.namedItem(key).value]));
    const saved = saveJSON(STORAGE_KEYS.notes, notes);
    document.getElementById("doc-save-status").textContent = saved ? "Changes saved on this device." : "Could not save changes. Check browser storage.";
  });
});
documentationForm.addEventListener("submit", event => {
  event.preventDefault();
  const notes = Object.fromEntries(documentationFields.map(key => [key, documentationForm.elements.namedItem(key).value]));
  const saved = saveJSON(STORAGE_KEYS.notes, notes);
  document.getElementById("doc-save-status").textContent = saved ? "Notes saved on this device." : "Could not save notes. Check browser storage.";
});
document.getElementById("clear-documentation").addEventListener("click", () => {
  if (!window.confirm("Clear your notes and saved screenshots from this browser?")) return;
  documentationFields.forEach(name => { documentationForm.elements.namedItem(name).value = ""; });
  localStorage.removeItem(STORAGE_KEYS.notes);
  localStorage.removeItem(STORAGE_KEYS.screenshots);
  renderScreenshots([]);
  document.getElementById("doc-save-status").textContent = "Notes and screenshots cleared.";
});
document.getElementById("download-notes").addEventListener("click", () => {
  const notes = Object.fromEntries(documentationFields.map(key => [key, documentationForm.elements.namedItem(key).value]));
  const content = [
    "# DevTools Practical Lab — Learning Notes", "",
    "## Tools I explored", notes.tools || "_No notes yet._", "",
    "## What I learned", notes.learned || "_No notes yet._", "",
    "## Issues identified", notes.issues || "_No notes yet._", "",
    "## How I debugged the issues", notes.debugged || "_No notes yet._", "",
    "## Screenshots", ...readJSON(STORAGE_KEYS.screenshots, []).map(image => `- ${image.name}`)
  ].join("\n");
  const url = URL.createObjectURL(new Blob([content], { type: "text/markdown" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "devtools-learning-notes.md";
  anchor.click();
  URL.revokeObjectURL(url);
});

function renderScreenshots(images) {
  const list = document.getElementById("screenshot-list");
  list.replaceChildren();
  if (!images.length) {
    const empty = document.createElement("span");
    empty.className = "screenshot-empty";
    empty.textContent = "No screenshots added yet.";
    list.appendChild(empty);
    return;
  }
  images.forEach(image => {
    const thumbnail = document.createElement("img");
    thumbnail.className = "screenshot-thumb";
    thumbnail.src = image.data;
    thumbnail.alt = image.name;
    thumbnail.title = image.name;
    list.appendChild(thumbnail);
  });
}
renderScreenshots(readJSON(STORAGE_KEYS.screenshots, []));
document.getElementById("screenshot-upload").addEventListener("change", async event => {
  const files = [...event.target.files];
  if (!files.length) return;
  const images = readJSON(STORAGE_KEYS.screenshots, []);
  const availableSlots = Math.max(0, 5 - images.length);
  if (!availableSlots) {
    document.getElementById("doc-save-status").textContent = "A maximum of 5 screenshots can be saved.";
    event.target.value = "";
    return;
  }
  const selected = files.filter(file => file.type.startsWith("image/")).slice(0, availableSlots);
  try {
    const additions = await Promise.all(selected.map(file => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ name: file.name, data: reader.result });
      reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
      reader.readAsDataURL(file);
    })));
    const combined = [...images, ...additions];
    if (!saveJSON(STORAGE_KEYS.screenshots, combined)) throw new Error("Browser storage is full or unavailable.");
    renderScreenshots(combined);
    document.getElementById("doc-save-status").textContent = `${additions.length} screenshot${additions.length === 1 ? "" : "s"} saved locally.`;
  } catch (error) {
    document.getElementById("doc-save-status").textContent = error.message;
  }
  event.target.value = "";
});

requestList.innerHTML = '<div class="panel"><p class="body-copy">Select <strong>Load 5 requests</strong> to send real GET requests. Each request is displayed with its actual response status and body.</p></div>';
