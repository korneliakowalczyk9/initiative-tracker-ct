// Data consistency QA for the Initiative Tracker prototype.
// Usage: open index.html, then paste this file into the DevTools console.
// It checks the `initiatives` data and the rendered table, and prints a report.
(function runDataChecks() {
  const STATUSES = ["On Track", "On Hold", "Closed", "QA"];
  const OVERALL = ["Sent", "To Be Done", "Cleared"];
  const DATE_FORMAT = /^\d{2}\.\d{2}\.\d{2}$/;
  const DAY = 86400000;

  const toTime = (value) => {
    const [d, m, y] = value.split(".").map(Number);
    return Date.UTC(2000 + y, m - 1, d);
  };
  const isRealDate = (value) => {
    if (!DATE_FORMAT.test(value)) return false;
    const [d, m, y] = value.split(".").map(Number);
    const date = new Date(toTime(value));
    return date.getUTCDate() === d && date.getUTCMonth() === m - 1 && date.getUTCFullYear() === 2000 + y;
  };

  const results = [];
  const check = (rule, row, pass, detail) => results.push({ rule, row, pass, detail: pass ? "" : detail });
  const now = toTime(today);
  const ids = new Set();

  initiatives.forEach((r) => {
    const open = r.status !== "Closed";
    const label = `${r.id} ${r.name}`;

    check("R01 Required fields filled", label,
      ["id", "name", "project", "businessUnit", "contact", "owner", "details"].every((k) => String(r[k] ?? "").trim() !== ""),
      "A required field is empty");
    check("R02 Initiative ID is unique and 5 digits", label, /^\d{5}$/.test(r.id) && !ids.has(r.id), `ID "${r.id}" invalid or duplicated`);
    ids.add(r.id);
    check("R03 Contact and owner are different people", label, r.contact !== r.owner, "Contact equals owner");
    check("R04 Status values are from the allowed lists", label, STATUSES.includes(r.status) && OVERALL.includes(r.overall),
      `status="${r.status}" overall="${r.overall}"`);

    const dates = { updated: r.updated, statusDate: r.statusDate, ...(r.due ? { due: r.due } : {}) };
    const datesValid = Object.entries(dates).every(([, v]) => isRealDate(v));
    check("R05 Dates are real dd.mm.yy dates", label, datesValid, JSON.stringify(dates));
    if (!datesValid) return;

    check("R06 Date Updated is not in the future", label, toTime(r.updated) <= now, `${r.updated} is after ${today}`);
    check("R07 Status Change Date is not in the future", label, toTime(r.statusDate) <= now, `${r.statusDate} is after ${today}`);
    check("R08 Date Updated is not before Status Change Date", label, toTime(r.updated) >= toTime(r.statusDate),
      `updated ${r.updated} < status change ${r.statusDate}`);
    check("R09 Open initiatives have a Date Due", label, !open || Boolean(r.due), "Open initiative without Date Due");
    check("R10 Date Due is not before Date Updated", label, !r.due || toTime(r.due) >= toTime(r.updated),
      `due ${r.due} < updated ${r.updated}`);
    check("R11 Open initiatives are not past due", label, !open || !r.due || toTime(r.due) >= now, `due ${r.due} is before ${today}`);

    check("R12 Closed <=> Overall Cleared", label, (r.status === "Closed") === (r.overall === "Cleared"),
      `status=${r.status} overall=${r.overall}`);
    check("R13 Closed <=> Initiative Status Completed", label, (r.status === "Closed") === (r.initiativeStatus === "Completed"),
      `status=${r.status} initiativeStatus=${r.initiativeStatus}`);
    check("R14 Initiative Status Completed => Outcome Completed", label,
      r.initiativeStatus !== "Completed" || r.outcome === "Completed", `outcome=${r.outcome}`);
    check("R15 On Hold has a blocker described in Details", label, r.status !== "On Hold" || /block|wait|pending|hold/i.test(r.details),
      `details="${r.details}"`);
    check("R16 Closed Details do not describe open work", label, r.status !== "Closed" || !/open|pending|progress|blocked|UAT/i.test(r.details),
      `details="${r.details}"`);
    check("R17 QA Details mention testing/sign-off", label, r.status !== "QA" || /UAT|QA|test|defect|sign-off/i.test(r.details),
      `details="${r.details}"`);
  });

  document.querySelectorAll("#initiative-rows tr").forEach((tr) => {
    const r = initiatives.find((x) => x.id === tr.dataset.initiativeId);
    const label = `${r.id} ${r.name} (rendered)`;
    const expectedDays = r.status === "Closed" ? "–" : String(Math.round((now - toTime(r.statusDate)) / DAY));
    const cls = [...tr.classList];
    const expectedRow = r.status === "On Hold" ? "row-warning" : r.status === "Closed" ? "row-complete" : null;
    const shown = (sel) => tr.querySelector(sel)?.value ?? tr.querySelector(sel)?.textContent.trim();

    check("R18 Days Since Change matches the dates", label, shown(".days-cell") === expectedDays,
      `shows "${shown(".days-cell")}", expected "${expectedDays}"`);
    check("R19 Row highlight matches Status", label, expectedRow ? cls.includes(expectedRow) : !cls.some((c) => c.startsWith("row-")),
      `classes=${cls.join(" ")} expected=${expectedRow}`);
    check("R20 Status dropdown shows the data value", label, shown('select[data-action="status"]') === r.status, "Dropdown differs from data");
    check("R21 Overall dropdown shows the data value", label, shown('select[data-action="overall"]') === r.overall, "Dropdown differs from data");
    check("R22 Every row has Notify, Escalate and Archive", label,
      ["notify", "escalate", "archive"].every((a) => tr.querySelector(`[data-action="${a}"]`)), "Missing action button");
  });

  const headers = [...document.querySelectorAll("thead th")].map((th) => th.textContent.trim());
  const banned = ["Status Details", "Outcome Date", "Data Change Status", "Classification", "Delivery"];
  check("R23 No removed columns are present", "table header", !headers.some((h) => banned.includes(h)), headers.join(" | "));
  check("R24 Header and cell counts match", "table header",
    [...document.querySelectorAll("#initiative-rows tr")].every((tr) => tr.children.length === headers.length), `${headers.length} headers`);
  const forbiddenWording = new RegExp("clear" + "\\s*path", "i");
  const pageCopy = document.documentElement.cloneNode(true);
  pageCopy.querySelectorAll("script").forEach((node) => node.remove());
  check("R25 No removed vendor wording anywhere on the page", "page", !forbiddenWording.test(pageCopy.outerHTML), "Found removed wording");

  const failed = results.filter((r) => !r.pass);
  console.table(failed.length ? failed : [{ rule: "All checks passed", row: `${results.length} checks`, pass: true, detail: "" }]);
  console.log(`QA: ${results.length - failed.length}/${results.length} checks passed`);
  const outcome = { total: results.length, failed, results };
  window.lastQaRun = outcome;
  return outcome;
})();
