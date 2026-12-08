"use strict";

function parseCsv(text) {
  text = String(text).replace(/^\uFEFF/, "");
  function read(delimiter) {
    const rows = []; let row = [], cell = "", quoted = false, closed = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === '"') {
        if (quoted && text[i + 1] === '"') { cell += '"'; i++; }
        else if (quoted) { quoted = false; closed = true; }
        else if (!cell) quoted = true;
        else throw new Error("Unexpected quote in CSV.");
      } else if (!quoted && c === delimiter) { row.push(cell); cell = ""; closed = false; }
      else if (!quoted && (c === "\n" || c === "\r")) {
        row.push(cell); if (row.some(v => v.trim())) rows.push(row);
        row = []; cell = ""; closed = false; if (c === "\r" && text[i + 1] === "\n") i++;
      } else if (closed) throw new Error("Unexpected text after a closing quote.");
      else cell += c;
    }
    if (quoted) throw new Error("Unclosed quoted CSV field.");
    row.push(cell); if (row.some(v => v.trim())) rows.push(row);
    return rows;
  }
  const candidates = [",", ";", "\t"].map(d => { try { return read(d); } catch (_) { return null; } });
  const rows = candidates.filter(Boolean).sort((a, b) => (b[0]?.length || 0) - (a[0]?.length || 0))[0];
  if (!rows || rows.length < 2) throw new Error("Enter a header and at least one data row.");
  if (rows[0].length < 2 || rows.some(r => r.length !== rows[0].length)) throw new Error("CSV rows must have the same number of columns.");
  return { headers: rows[0], rows: rows.slice(1) };
}

function parseAmount(value) {
  // shortcut: ambiguous single separators with three trailing digits mean thousands; use explicit two-decimal exports for other conventions.
  // currency codes and symbols are only stripped at the ends, so "1e3" is rejected instead of read as 13
  let s = String(value).trim().replace(/^[\p{L}\p{Sc}\s]+|[\p{L}\p{Sc}\s]+$/gu, "").replace(/\s/g, "");
  let negative = false;
  if (/^\(.*\)$/.test(s)) { negative = true; s = s.slice(1, -1); }
  if (s.startsWith("-")) { if (negative) throw new Error("Invalid amount."); negative = true; s = s.slice(1); }
  if (!/^\d[\d.,]*$/.test(s)) throw new Error("Invalid amount.");
  const comma = s.lastIndexOf(","), dot = s.lastIndexOf(".");
  const last = Math.max(comma, dot);
  let decimal = "";
  if (comma >= 0 && dot >= 0) decimal = s[last];
  else if (last >= 0 && s.length - last - 1 !== 3) decimal = s[last];
  if (decimal) {
    const pos = s.lastIndexOf(decimal);
    const whole = s.slice(0, pos).replace(/[.,]/g, ""), fraction = s.slice(pos + 1);
    if (!/^\d{1,2}$/.test(fraction)) throw new Error("Use at most two decimal places.");
    s = whole + fraction.padEnd(2, "0");
  } else s = s.replace(/[.,]/g, "") + "00";
  const cents = Number(s) * (negative ? -1 : 1);
  if (!Number.isSafeInteger(cents)) throw new Error("Amount is too large.");
  return cents;
}

function reconcile(statement, ledger) {
  const result = { matched: [], mismatch: [], statementOnly: [], ledgerOnly: [] };
  const groups = new Map();
  [statement, ledger].forEach((rows, side) => rows.forEach(row => {
    const reference = String(row.reference).trim().toUpperCase();
    if (!reference || !Number.isSafeInteger(row.amount)) throw new Error("Every row needs a reference and an amount in cents.");
    if (!groups.has(reference)) groups.set(reference, [[], []]);
    groups.get(reference)[side].push({ ...row, reference });
  }));
  groups.forEach(([left, right]) => {
    const remaining = [];
    left.forEach(s => {
      const i = right.findIndex(l => l.amount === s.amount);
      if (i >= 0) result.matched.push({ statement: s, ledger: right.splice(i, 1)[0] });
      else remaining.push(s);
    });
    while (remaining.length && right.length) result.mismatch.push({ statement: remaining.shift(), ledger: right.shift() });
    remaining.forEach(s => result.statementOnly.push({ statement: s }));
    right.forEach(l => result.ledgerOnly.push({ ledger: l }));
  });
  return result;
}

function csvCell(value) {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r\n]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

const sampleStatement = "Reference,Amount,Date\nDEMO-A01,10.00,2026-01-01\nDEMO-A02,20.00,2026-01-02\nDEMO-A03,30.00,2026-01-03\nDEMO-A04,40.00,2026-01-04\nDEMO-A05,50.00,2026-01-05\nDEMO-A06,60.00,2026-01-06\nDEMO-DUP,15.00,2026-01-07\nDEMO-DUP,25.00,2026-01-08\nDEMO-A09,90.00,2026-01-09\nDEMO-S10,100.00,2026-01-10";
const sampleLedger = "Reference,Amount,Date\nDEMO-A01,10.00,2026-01-01\nDEMO-A02,20.00,2026-01-02\nDEMO-A03,30.00,2026-01-03\nDEMO-A04,40.00,2026-01-04\nDEMO-A05,50.00,2026-01-05\nDEMO-A06,65.00,2026-01-06\nDEMO-DUP,25.00,2026-01-07\nDEMO-DUP,15.00,2026-01-08\nDEMO-A09,90.00,2026-01-09\nDEMO-L10,110.00,2026-01-10";

if (typeof document !== "undefined") {
  const byId = id => document.getElementById(id);
  const sides = ["statement", "ledger"], parsed = {};
  const categories = { matched: "Matched", mismatch: "Amount mismatch", statementOnly: "Only in statement", ledgerOnly: "Only in ledger" };
  const headers = ["Category", "Reference", "Statement row", "Statement date", "Statement amount", "Ledger row", "Ledger date", "Ledger amount", "Difference"];
  let results = null;
  function el(tag, text) { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; return node; }
  function invalidate() { results = null; byId("results").replaceChildren(); byId("download").disabled = true; }
  function reset() { invalidate(); sides.forEach(side => { delete parsed[side]; byId(side + "-map").replaceChildren(); }); byId("match").disabled = true; byId("message").textContent = "Parse the data to map columns."; }
  sides.forEach(side => {
    byId(side + "-text").addEventListener("input", reset);
    let revision = 0;
    byId(side + "-file").addEventListener("change", async event => {
      const file = event.target.files[0], current = ++revision;
      if (!file) return;
      try { const text = await file.text(); if (current !== revision) return; byId(side + "-text").value = text; reset(); }
      catch (_) { reset(); byId("message").textContent = "Could not read the file. Try pasting CSV instead."; }
    });
  });
  byId("sample").addEventListener("click", () => { byId("statement-text").value = sampleStatement; byId("ledger-text").value = sampleLedger; reset(); });
  byId("parse").addEventListener("click", () => {
    reset();
    try {
      sides.forEach(side => {
        const data = parseCsv(byId(side + "-text").value); parsed[side] = data;
        [["reference", /^(ref(erence)?|id|txn|transaction)([ _-]?(id|ref(erence)?))?$/i], ["amount", /^(amount|amt|value|lacag)$/i], ["date", /date/i]].forEach(([name, pattern]) => {
          const id = side + "-" + name, label = el("label", name === "date" ? "Date column (optional)" : name === "amount" ? "Amount column" : "Reference column"); label.htmlFor = id;
          const select = el("select"); select.id = id;
          const empty = el("option", name === "date" ? "No date" : "Choose a column"); empty.value = ""; select.append(empty);
          data.headers.forEach((header, i) => { const option = el("option", header + " (" + (i + 1) + ")"); option.value = String(i); select.append(option); });
          const guess = data.headers.findIndex(h => pattern.test(h.trim())); select.value = guess >= 0 ? String(guess) : "";
          select.addEventListener("change", invalidate); byId(side + "-map").append(label, select);
        });
      });
      byId("match").disabled = false; byId("message").textContent = "Columns ready. Review the mapping, then match rows.";
    } catch (error) { byId("message").textContent = error.message; }
  });
  function cells(category, pair) {
    const s = pair.statement, l = pair.ledger, money = row => row ? (row.amount / 100).toFixed(2) : "";
    return [categories[category], (s || l).reference, s?.row ?? "", s?.date ?? "", money(s), l?.row ?? "", l?.date ?? "", money(l), s && l ? ((s.amount - l.amount) / 100).toFixed(2) : ""];
  }
  byId("match").addEventListener("click", () => {
    invalidate();
    try {
      const values = sides.map(side => {
        const ref = byId(side + "-reference").value, amt = byId(side + "-amount").value, date = byId(side + "-date").value;
        if (ref === "" || amt === "" || ref === amt) throw new Error("Choose separate reference and amount columns for " + side + ".");
        return parsed[side].rows.map((row, i) => {
          try {
            if (!row[ref].trim()) throw new Error("Reference is blank.");
            return { reference: row[ref], amount: parseAmount(row[amt]), date: date === "" ? "" : row[date], row: i + 2 };
          } catch (e) { throw new Error(side + " row " + (i + 2) + ": " + e.message); }
        });
      });
      results = reconcile(...values);
      byId("message").textContent = Object.keys(categories).map(key => categories[key] + ": " + results[key].length).join(". ");
      Object.keys(categories).forEach(key => {
        const wrapper = el("div"); wrapper.className = "reconcile-scroll"; wrapper.tabIndex = 0; wrapper.setAttribute("role", "region"); wrapper.setAttribute("aria-label", categories[key] + ", scrollable table");
        const table = el("table"); table.className = "spec"; table.append(el("caption", categories[key] + " (" + results[key].length + ")"));
        const thead = el("thead"), heading = el("tr"); headers.slice(1).forEach(text => { const th = el("th", text); th.scope = "col"; heading.append(th); }); thead.append(heading); table.append(thead);
        const body = el("tbody"); results[key].forEach(pair => { const tr = el("tr"); cells(key, pair).slice(1).forEach((text, i) => { const cell = el(i === 0 ? "th" : "td", text); if (i === 0) cell.scope = "row"; tr.append(cell); }); body.append(tr); });
        table.append(body); wrapper.append(table); byId("results").append(wrapper);
      });
      byId("download").disabled = false;
    } catch (error) { byId("message").textContent = error.message; }
  });
  byId("download").addEventListener("click", () => {
    if (!results) return;
    const rows = [headers]; ["mismatch", "statementOnly", "ledgerOnly"].forEach(key => results[key].forEach(pair => rows.push(cells(key, pair))));
    const blob = new Blob([rows.map(row => row.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob), link = el("a"); link.href = url; link.download = "reconcile-exceptions.csv"; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

if (typeof module !== "undefined") module.exports = { parseCsv, parseAmount, reconcile };
