import { countAttendees } from "./attendance-count-v1.mjs";

const loginForm = document.querySelector("#login");
const dashboard = document.querySelector("#dashboard");
const entryForm = document.querySelector("#entry");
const list = document.querySelector("#responses");
const status = document.querySelector("#status");

const responses = new Map();
function updateCount() {
  const { guests, companions, total } = countAttendees(responses.values());
  document.querySelector("#attendee-count").textContent = total;
  document.querySelector("#attendee-breakdown").textContent = "Külalisi " + guests + " · Kaaslasi " + companions;
}

async function api(path, method = "GET", data) {
  const response = await fetch("/api/admin/" + path, {
    method, credentials: "same-origin", cache: "no-store",
    ...(method === "GET" ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(data || {}) })
  });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401 && path !== "session") showLogin();
    throw new Error(result.error || "Päring ebaõnnestus.");
  }
  return result;
}
function showLogin() {
  dashboard.hidden = true;
  loginForm.hidden = false;
  responses.clear();
  updateCount();
  list.replaceChildren();
  entryForm.reset();
}
function edit(row, card) {
  const form = document.querySelector("#edit-template").content.firstElementChild.cloneNode(true);
  form.elements.name.value = row.name;
  form.elements.companionName.value = row.companionName || "";
  form.elements.attendance.value = row.attendance;
  const message = form.querySelector(".edit-status");
  form.querySelector(".cancel-edit").addEventListener("click", () => {
    renderRow(row, card);
    card.querySelector("button").focus();
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const save = form.querySelector('[type="submit"]');
    if (save.disabled) return;
    const data = Object.fromEntries(new FormData(form));
    data.id = row.id;
    const cancel = form.querySelector(".cancel-edit");
    save.disabled = cancel.disabled = true;
    message.textContent = "Salvestan…";
    try {
      const result = await api("responses", "PATCH", data);
      const updated = { ...row, name: data.name.trim(), companionName: data.companionName.trim(), attendance: data.attendance };
      responses.set(row.id, updated);
      updateCount();
      renderRow(updated, card);
      card.querySelector("button").focus();
      status.textContent = result.synced ? "Muudatus salvestatud." : "Muudatus salvestatud. GitHubi koopia uueneb hiljem.";
    } catch (error) { message.textContent = error.message; }
    finally { save.disabled = cancel.disabled = false; }
  });
  card.replaceChildren(form);
  form.elements.name.focus({ preventScroll: true });
}
function button(label, action) {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = label;
  el.addEventListener("click", action);
  return el;
}
function renderRow(row, card = document.createElement("article")) {
  card.className = "response";
  const title = document.createElement("h3");
  title.textContent = row.name;
  const details = document.createElement("p");
  details.textContent = (row.attendance === "yes" ? "Tuleb peole" : "Ei saa tulla") +
    (row.companionName ? " · Kaaslane: " + row.companionName : "");
  const actions = document.createElement("div");
  actions.className = "actions";
  actions.append(button("Muuda", () => edit(row, card)), button("Kustuta", async () => {
    if (!confirm("Kas kustutada " + row.name + " vastus?")) return;
    try {
      const result = await api("responses", "DELETE", { id: row.id });
      responses.delete(row.id);
      updateCount();
      card.remove();
      showEmpty();
      status.textContent = result.synced ? "Vastus kustutatud." : "Vastus kustutatud. GitHubi koopia uueneb hiljem.";
    } catch (error) { status.textContent = error.message; }
  }));
  card.replaceChildren(title, details, actions);
  return card;
}
function showEmpty() {
  const old = list.querySelector(".empty");
  if (old) old.remove();
  if (!list.querySelector(".response")) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "Vastuseid veel ei ole.";
    list.append(empty);
  }
}
async function refresh() {
  const result = await api("responses");
  loginForm.hidden = true;
  dashboard.hidden = false;
  responses.clear();
  for (const row of result.responses) responses.set(row.id, row);
  updateCount();
  list.replaceChildren(...result.responses.map(row => renderRow(row)));
  showEmpty();
}
loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  try {
    await api("session", "POST", { username: loginForm.elements.username.value, password: loginForm.elements.password.value });
    loginForm.reset();
    await refresh();
    status.textContent = "";
  } catch (error) { status.textContent = error.message; }
});
entryForm.addEventListener("submit", async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(entryForm));
  const save = entryForm.querySelector('[type="submit"]');
  save.disabled = true;
  try {
    const result = await api("responses", "POST", data);
    entryForm.reset();
    responses.set(result.entry.id, result.entry);
    updateCount();
    list.append(renderRow(result.entry));
    showEmpty();
    status.textContent = result.synced ? "Külaline lisatud." : "Külaline lisatud. GitHubi koopia uueneb hiljem.";
  } catch (error) { status.textContent = error.message; }
  finally { save.disabled = false; }
});
document.querySelector("#logout").addEventListener("click", async () => {
  try { await api("session", "DELETE"); showLogin(); status.textContent = "Oled välja logitud."; }
  catch (error) { status.textContent = error.message; }
});
api("session").then(result => result.authenticated ? refresh() : showLogin()).catch(error => { status.textContent = error.message; });
