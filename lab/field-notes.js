"use strict";
const STORAGE_KEY = "ngma-field-notes-demo";
const TYPES = ["Borehole", "Shallow well", "Rainwater tank", "Piped kiosk"];
const QUALITIES = ["Clear", "Cloudy", "Bad smell", "Not checked"];
function validateRecord(raw) {
  raw = raw && typeof raw === "object" ? raw : {};
  const errors = {};
  const date = typeof raw.date === "string" ? raw.date : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) errors.date = "Enter a valid date.";
  const siteCode = typeof raw.siteCode === "string" ? raw.siteCode.trim() : "";
  if (!/^[A-Za-z0-9-]{1,64}$/.test(siteCode)) errors.siteCode = "Enter 1 to 64 letters, digits or hyphens.";
  if (!TYPES.includes(raw.waterType)) errors.waterType = "Choose a water point type.";
  if (!["Yes", "No"].includes(raw.working)) errors.working = "Choose Yes or No.";
  const households = typeof raw.households === "number" || typeof raw.households === "string" && raw.households.trim() !== "" ? Number(raw.households) : NaN;
  if (!Number.isInteger(households) || households < 0 || households > 100000) errors.households = "Enter a whole number from 0 to 100000.";
  if (!QUALITIES.includes(raw.quality)) errors.quality = "Choose a water quality note.";
  const notes = typeof raw.notes === "string" ? raw.notes : "";
  if (notes.length > 300 || raw.notes != null && typeof raw.notes !== "string") errors.notes = "Use no more than 300 characters.";
  return { valid: Object.keys(errors).length === 0, errors, record: {date, siteCode, waterType: raw.waterType, working: raw.working, households, quality: raw.quality, notes} };
}
function recordsToCsv(records) {
  const columns = ["id", "createdAt", "date", "siteCode", "waterType", "working", "households", "quality", "notes"];
  const cell = value => {
    let text = String(value == null ? "" : value);
    if (/^[=+\-@\t\r\n]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  };
  return "\uFEFF" + [columns.map(cell).join(","), ...records.map(record => columns.map(key => cell(record[key])).join(","))].join("\r\n");
}
function loadRecords(storage) {
  try {
    const text = storage.getItem(STORAGE_KEY);
    if (text === null) return {records: [], error: ""};
    let raw;
    try { raw = JSON.parse(text); } catch (error) { return {records: [], error: "Saved data could not be read. Malformed JSON was ignored."}; }
    if (!Array.isArray(raw)) return {records: [], error: "Saved data was not a record list and was ignored."};
    const ids = new Set();
    const records = [];
    for (const item of raw) {
      const checked = validateRecord(item);
      if (!checked.valid || typeof item.id !== "string" || !/^[A-Za-z0-9-]{1,100}$/.test(item.id) || typeof item.createdAt !== "string" || !Number.isFinite(Date.parse(item.createdAt)) || ids.has(item.id)) continue;
      ids.add(item.id);
      records.push({...checked.record, id: item.id, createdAt: new Date(item.createdAt).toISOString()});
    }
    records.sort((a,b) => b.createdAt.localeCompare(a.createdAt));
    return {records: records.slice(0,500), error: records.length !== raw.length || records.length > 500 ? "Invalid, duplicate or excess saved records were ignored." : ""};
  } catch (error) { return {records: [], error: "Browser storage is unavailable. Records could not be loaded."}; }
}
function saveRecords(storage, records) {
  try {
    if (!Array.isArray(records) || records.length > 500) return {ok:false, error:"The limit is 500 records. Export and delete records before saving more."};
    storage.setItem(STORAGE_KEY, JSON.stringify(records));
    return {ok:true, error:""};
  } catch (error) { return {ok:false, error:"Browser storage is unavailable or full. Changes were not saved. Export your records before leaving."}; }
}
// shortcut: No service worker, add an offline page cache for reliable offline reopening in the real app.
if (typeof document !== "undefined") {
  const form = document.getElementById("field-form");
  const get = id => document.getElementById(id);
  let storage;
  try { storage = window.localStorage; } catch (error) { storage = null; }
  const loaded = loadRecords(storage);
  let records = loaded.records;
  const message = text => { get("status").textContent = text; };
  message(loaded.error);
  const today = new Date();
  get("date").value = [today.getFullYear(), String(today.getMonth()+1).padStart(2,"0"), String(today.getDate()).padStart(2,"0")].join("-");
  const connection = () => { get("connection").textContent = navigator.onLine ? "Online. Saving locally in this browser." : "Offline. Saving locally in this browser."; };
  window.addEventListener("online", connection);
  window.addEventListener("offline", connection);
  connection();
  get("notes").addEventListener("input", () => { get("counter").textContent = get("notes").value.length + " / 300 characters"; });
  function persist(update, text) {
    // re-read first: another tab may have saved since this page loaded, and a blind write would erase it
    const next = update(loadRecords(storage).records);
    const result = saveRecords(storage, next);
    if (!result.ok) { message(result.error); return false; }
    records = next;
    render();
    message(text);
    return true;
  }
  function render() {
    get("records").replaceChildren();
    get("count").textContent = "(" + records.length + ")";
    get("empty").hidden = records.length > 0;
    get("export").disabled = records.length === 0;
    get("delete-all").disabled = records.length === 0;
    for (const record of records) {
      const row = document.createElement("tr");
      for (const key of ["date", "siteCode", "waterType", "working", "households", "quality", "notes"]) {
        const cell = document.createElement("td");
        cell.textContent = String(record[key]);
        row.appendChild(cell);
      }
      const cell = document.createElement("td");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn";
      button.textContent = "Delete";
      button.setAttribute("aria-label", "Delete record " + record.siteCode + " on " + record.date);
      button.addEventListener("click", () => {
        if (persist(current => current.filter(item => item.id !== record.id), "Record deleted.")) (records.length ? get("delete-all") : get("siteCode")).focus();
      });
      cell.appendChild(button);
      row.appendChild(cell);
      get("records").appendChild(row);
    }
  }
  form.addEventListener("submit", event => {
    event.preventDefault();
    const checked = validateRecord(Object.fromEntries(new FormData(form)));
    for (const key of ["date", "siteCode", "waterType", "working", "households", "quality", "notes"]) {
      get(key + "-error").textContent = checked.errors[key] || "";
      const inputs = key === "working" ? form.querySelectorAll('[name="working"]') : [get(key)];
      inputs.forEach(input => input.setAttribute("aria-invalid", checked.errors[key] ? "true" : "false"));
    }
    if (!checked.valid) {
      message("Please correct the marked fields.");
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }
    if (records.length >= 500) { message("The limit is 500 records. Export and delete records before saving more."); return; }
    const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
    if (persist(current => [{...checked.record, id, createdAt:new Date().toISOString()}, ...current], "Record saved in this browser. Export often.")) {
      // keep date and type for the next site, clear what is specific to this record
      for (const key of ["siteCode", "households", "notes"]) get(key).value = "";
      get("counter").textContent = "0 / 300 characters";
      get("siteCode").focus();
    }
  });
  get("export").addEventListener("click", () => {
    try {
      const url = URL.createObjectURL(new Blob([recordsToCsv(records)], {type:"text/csv;charset=utf-8"}));
      const link = document.createElement("a");
      link.href = url;
      link.download = "ngma-field-notes.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      message("CSV download requested. Check that the file was saved.");
    } catch (error) { message("CSV download could not start. Keep this page open and try again."); }
  });
  get("delete-all").addEventListener("click", () => { get("confirm-delete").hidden = false; get("confirm-no").focus(); });
  get("confirm-no").addEventListener("click", () => { get("confirm-delete").hidden = true; get("delete-all").focus(); });
  get("confirm-yes").addEventListener("click", () => {
    if (persist(() => [], "All demo records deleted.")) { get("confirm-delete").hidden = true; get("siteCode").focus(); }
  });
  render();
}
if (typeof module !== "undefined") module.exports = { validateRecord, recordsToCsv, loadRecords, saveRecords };
