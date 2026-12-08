"use strict";
const STATUSES = ["Received", "In review", "Documents needed", "Approved", "Ready for collection"];
const APPLICATIONS = Object.freeze([
  ["Market stall permit (demo)", "Received"],
  ["Business name registration (demo)", "In review"],
  ["Birth record copy (demo)", "Documents needed"],
  ["Market stall permit (demo)", "Approved"],
  ["Business name registration (demo)", "Ready for collection"]
].map(([service, status], i) => Object.freeze({ reference: "NGM-DEMO-000" + (i + 1), service, applicant: "Applicant " + String.fromCharCode(65 + i), phone: "+252 XX XXX XXXX", status })));
function lookup(ref) {
  const key = typeof ref === "string" ? ref.trim().toUpperCase() : "";
  return APPLICATIONS.find(app => app.reference === key) || null;
}
function nextStatus(app) {
  return ({ Received: "In review", "In review": "Approved", "Documents needed": "In review", Approved: "Ready for collection" })[app.status] || null;
}
function smsFor(app) {
  const messages = {
    Received: "Application received.",
    "In review": "Your application is in review.",
    "Documents needed": "Documents needed. Contact Demo Service Office for details.",
    Approved: "Your application is approved.",
    "Ready for collection": "Ready for collection. Please visit Demo Service Office."
  };
  return app.reference + ": " + messages[app.status] + (app.status === "Documents needed" || app.status === "Ready for collection" ? "" : " Demo Service Office.");
}
if (typeof document !== "undefined") {
  const byId = id => document.getElementById(id);
  let state = APPLICATIONS.map(app => ({ ...app, history: app.status === "Documents needed" ? ["Received", "In review", "Documents needed"] : ["Received", "In review", "Approved", "Ready for collection"].slice(0, ["Received", "In review", "Approved", "Ready for collection"].indexOf(app.status) + 1) }));
  let selected = null;
  function element(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function renderCitizen() {
    const result = byId("citizen-result");
    result.replaceChildren();
    if (!selected) return;
    const app = state.find(item => item.reference === selected);
    result.append(element("h3", app.service), element("p", app.reference + " | " + app.applicant + " | " + app.phone), element("p", "Current status: " + app.status));
    const timeline = element("ol", "", "status-timeline");
    app.history.forEach((status, i) => {
      const current = i === app.history.length - 1;
      const item = element("li", (current ? "Current: " : "Past: ") + status);
      if (current) item.setAttribute("aria-current", "step");
      timeline.append(item);
    });
    let upcoming = nextStatus(app);
    while (upcoming) {
      timeline.append(element("li", "Upcoming: " + upcoming));
      upcoming = nextStatus({ status: upcoming });
    }
    result.append(timeline, element("p", "Documents needed is an optional step that returns to In review.", "price-note"));
    const box = element("div", "", "status-sms");
    const sms = smsFor(app);
    box.append(element("h4", "SMS you would receive"), element("p", sms), element("p", sms.length + " / 160 characters. Preview only."));
    box.querySelector("small").lang = "so";
    result.append(box);
  }
  function search(ref) {
    const app = lookup(ref);
    selected = app ? app.reference : null;
    byId("reference").setAttribute("aria-invalid", String(!app));
    byId("lookup-error").textContent = app ? "" : "Reference not found. Use one of the five demo reference buttons below the search field.";
    renderCitizen();
  }
  function announce(message) {
    byId("staff-message").textContent = message;
    byId("log-empty").hidden = true;
    byId("activity-log").prepend(element("li", message));
  }
  function change(app, status) {
    app.status = status;
    app.history.push(status);
    announce(app.reference + " changed to " + status + ". SMS preview to " + app.phone + ": " + smsFor(app) + " (" + smsFor(app).length + "/160 characters). No SMS sent.");
    renderStaff();
    renderCitizen();
  }
  function renderStaff() {
    const rows = byId("staff-rows");
    const focused = document.activeElement;
    const focusKey = focused && focused.dataset.actionKey;
    rows.replaceChildren();
    state.forEach(app => {
      const row = element("tr");
      const ref = element("th", app.reference);
      ref.scope = "row";
      row.append(ref, element("td", app.service + "; " + app.applicant + "; " + app.phone), element("td", app.status));
      const actions = element("td");
      const next = nextStatus(app);
      [["next", next ? "Move to next status: " + next : "Ready for collection: complete", next], ["documents", "Request documents", ["Received", "In review"].includes(app.status) ? "Documents needed" : null]].forEach(([key, label, status]) => {
        const button = element("button", label, "btn");
        button.type = "button";
        button.dataset.actionKey = app.reference + key;
        button.setAttribute("aria-label", label + " for " + app.reference);
        button.disabled = !status;
        button.addEventListener("click", () => change(app, status));
        actions.append(button);
      });
      row.append(actions);
      rows.append(row);
    });
    if (focusKey) {
      const button = Array.from(rows.querySelectorAll("button")).find(item => item.dataset.actionKey === focusKey);
      if (button && !button.disabled) button.focus();
      else byId("reset-demo").focus();
    }
  }
  const tabs = [byId("citizen-tab"), byId("staff-tab")];
  function activate(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      byId(tab.getAttribute("aria-controls")).hidden = i !== index;
    });
    tabs[index].focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => activate(i));
    tab.addEventListener("keydown", event => {
      const keys = { ArrowRight: (i + 1) % 2, ArrowLeft: (i + 1) % 2, Home: 0, End: 1 };
      if (Object.hasOwn(keys, event.key)) { event.preventDefault(); activate(keys[event.key]); }
    });
  });
  APPLICATIONS.forEach(app => {
    const button = element("button", app.reference, "btn");
    button.type = "button";
    button.addEventListener("click", () => { byId("reference").value = app.reference; search(app.reference); });
    byId("demo-references").append(button);
  });
  byId("lookup-form").addEventListener("submit", event => { event.preventDefault(); search(byId("reference").value); });
  const initialState = state.map(app => ({ ...app, history: [...app.history] }));
  byId("reset-demo").addEventListener("click", () => {
    state = initialState.map(app => ({ ...app, history: [...app.history] }));
    announce("Demo reset to its original fictional applications. No SMS sent.");
    renderStaff();
    renderCitizen();
  });
  renderStaff();
  byId("demo-controls").hidden = false;
}
if (typeof module !== "undefined") module.exports = { lookup, nextStatus, smsFor, APPLICATIONS };
