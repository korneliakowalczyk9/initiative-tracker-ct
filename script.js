const initiatives = [
  {
    id: "10348",
    name: "Global Process Automation",
    overall: "Sent",
    initiativeStatus: "Assessment",
    outcome: "Review",
    updated: "09.12.26",
    due: "22.01.27",
    project: "RPA Platform",
    businessUnit: "Marketing",
    contact: "Anna Nowak",
    owner: "Maya Bennett",
    status: "On Track",
    statusDate: "09.12.26",
    details: "Vendor API specs requested",
  },
  {
    id: "10921",
    name: "AI Companion – Digital Channels",
    overall: "To Be Done",
    initiativeStatus: "Info in Progress",
    outcome: "Review",
    updated: "08.12.26",
    due: "11.12.26",
    project: "Conversational AI",
    businessUnit: "Marketing",
    contact: "Piotr Kowalski",
    owner: "Elena Maric",
    status: "On Hold",
    statusDate: "03.12.26",
    details: "Blocked: security review pending",
  },
  {
    id: "10897",
    name: "Partner Enablement Program",
    overall: "Sent",
    initiativeStatus: "Info in Progress",
    outcome: "CPR",
    updated: "08.12.26",
    due: "28.02.27",
    project: "Partner Portal",
    businessUnit: "Digital",
    contact: "Martyna Zielińska",
    owner: "Sofia Almeida",
    status: "On Track",
    statusDate: "01.12.26",
    details: "Pilot partners onboarded",
  },
  {
    id: "10876",
    name: "Design System Component Library",
    overall: "Cleared",
    initiativeStatus: "Completed",
    outcome: "Completed",
    updated: "20.11.26",
    due: "",
    project: "Design Systems",
    businessUnit: "Design",
    contact: "Kamil Wójcik",
    owner: "Noah Fraser",
    status: "Closed",
    statusDate: "20.11.26",
    details: "Released; handover complete",
    archived: false,
  },
  {
    id: "10854",
    name: "Intranet Search Platform Upgrade",
    overall: "To Be Done",
    initiativeStatus: "In Progress",
    outcome: "Review",
    updated: "05.12.26",
    due: "14.12.26",
    project: "Digital Workplace",
    businessUnit: "Comms",
    contact: "Karolina Lis",
    owner: "Leo Bernard",
    status: "QA",
    statusDate: "05.12.26",
    details: "UAT in progress; 2 open defects",
  },
];

const rows = document.querySelector("#initiative-rows");
const detailsDialog = document.querySelector("#details-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogContent = document.querySelector("#dialog-content");
const editDialog = document.querySelector("#edit-dialog");
const editForm = document.querySelector("#edit-form");
const toast = document.querySelector("#toast");
let editingId = null;
let toastTimeout;

const today = "10.12.26";

const MS_PER_DAY = 86400000;

function parseDate(value) {
  const [day, month, year] = value.split(".").map(Number);
  return Date.UTC(2000 + year, month - 1, day);
}

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

function slug(value) {
  return value.toLowerCase().replaceAll(" ", "-");
}

const overallOptions = ["Sent", "To Be Done", "Cleared"];

function overallControl(initiative) {
  const options = overallOptions
    .map((value) => `<option value="${value}" ${value === initiative.overall ? "selected" : ""}>${value}</option>`)
    .join("");

  return `
    <select
      class="status-select overall-select overall-${slug(initiative.overall)}"
      data-action="overall"
      data-id="${initiative.id}"
      aria-label="Overall status for ${escapeHtml(initiative.name)}"
    >${options}</select>
  `;
}

function softPill(value) {
  return value === "Completed" ? `<span class="soft-pill">${escapeHtml(value)}</span>` : escapeHtml(value);
}

function statusControl(initiative) {
  const options = ["On Track", "On Hold", "Closed", "QA"]
    .map((status) => `<option value="${status}" ${status === initiative.status ? "selected" : ""}>${status}</option>`)
    .join("");

  return `
    <span class="status-wrap status-wrap-${slug(initiative.status)}">
      <select
        class="status-select status-${slug(initiative.status)}"
        data-action="status"
        data-id="${initiative.id}"
        aria-label="Status for ${escapeHtml(initiative.name)}"
      >${options}</select>
    </span>
  `;
}

const rowStyleByStatus = { "On Hold": "warning", Closed: "complete" };

function rowClass(initiative) {
  const classes = [];
  const style = rowStyleByStatus[initiative.status];
  if (style) classes.push(`row-${style}`);
  if (initiative.archived) classes.push("is-archived");
  return classes.join(" ");
}

function actionButtons(initiative) {
  const archiveLabel = initiative.archived ? "Archived" : "Archive";
  return `
    <button class="table-action action-button notify-action" type="button" data-action="notify" data-id="${initiative.id}">Notify</button>
    <button class="table-action action-button escalate-action" type="button" data-action="escalate" data-id="${initiative.id}">Escalate</button>
    <button class="table-action action-button archive-action" type="button" data-action="archive" data-id="${initiative.id}" ${initiative.archived ? "disabled" : ""}>${archiveLabel}</button>
    <button class="more-action" type="button" data-action="more" data-id="${initiative.id}" aria-label="More actions for ${escapeHtml(initiative.name)}">&#9679;&#9679;&#9679;</button>
  `;
}

function daysLabel(initiative) {
  if (initiative.status === "Closed") return "–";
  return Math.round((parseDate(today) - parseDate(initiative.statusDate)) / MS_PER_DAY);
}

function renderRows() {
  rows.innerHTML = initiatives
    .map(
      (initiative) => `
        <tr class="${rowClass(initiative)}" data-initiative-id="${initiative.id}">
          <td class="cell-centered">
            <button class="table-action edit-action" type="button" data-action="edit" data-id="${initiative.id}" aria-label="Edit ${escapeHtml(initiative.name)}"></button>
          </td>
          <td class="cell-centered">
            <button class="table-action show-action" type="button" data-action="show" data-id="${initiative.id}" aria-label="Show ${escapeHtml(initiative.name)}">Show</button>
          </td>
          <td>${overallControl(initiative)}</td>
          <td class="initiative-id">${escapeHtml(initiative.id)}</td>
          <td><span class="initiative-name">${escapeHtml(initiative.name)}</span></td>
          <td>${softPill(initiative.initiativeStatus)}</td>
          <td>${softPill(initiative.outcome)}</td>
          <td class="date-cell">${escapeHtml(initiative.updated)}</td>
          <td class="date-cell">${escapeHtml(initiative.due)}</td>
          <td>${escapeHtml(initiative.project)}</td>
          <td>${escapeHtml(initiative.businessUnit)}</td>
          <td>${escapeHtml(initiative.contact)}</td>
          <td>${escapeHtml(initiative.owner)}</td>
          <td>${statusControl(initiative)}</td>
          <td class="date-cell">${escapeHtml(initiative.statusDate)}</td>
          <td class="days-cell">${daysLabel(initiative)}</td>
          <td class="details-cell ${initiative.status === "On Hold" ? "has-roadblock" : ""}">${escapeHtml(initiative.details)}</td>
          <td><div class="action-stack">${actionButtons(initiative)}</div></td>
        </tr>
      `,
    )
    .join("");
}

function getInitiative(id) {
  return initiatives.find((initiative) => initiative.id === id);
}

function showToast(message) {
  window.clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function showDetails(initiative) {
  dialogTitle.textContent = initiative.name;
  const details = [
    ["Overall status", initiative.overall],
    ["Initiative ID", initiative.id],
    ["Initiative status", initiative.initiativeStatus],
    ["Outcome", initiative.outcome],
    ["Operational contact", initiative.contact],
    ["Business owner", initiative.owner],
    ["Business unit", initiative.businessUnit],
    ["Project", initiative.project],
    ["Date updated", initiative.updated],
    ["Date due", initiative.due],
    ["Status", initiative.status],
    ["Status change date", initiative.statusDate],
    ["Days since change", daysLabel(initiative)],
    ["Details / roadblocks", initiative.details],
  ];
  dialogContent.innerHTML = details
    .map(
      ([label, value]) => `
        <div class="detail-item">
          <strong>${escapeHtml(label)}</strong>
          <span>${escapeHtml(value === "" ? "–" : value)}</span>
        </div>
      `,
    )
    .join("");
  detailsDialog.showModal();
}

function openEdit(initiative) {
  editingId = initiative.id;
  document.querySelector("#edit-name").value = initiative.name;
  document.querySelector("#edit-contact").value = initiative.contact;
  document.querySelector("#edit-owner").value = initiative.owner;
  document.querySelector("#edit-details").value = initiative.details;
  document.querySelector("#edit-status").value = initiative.status;
  document.querySelector("#edit-overall").value = initiative.overall;
  editDialog.showModal();
}

function applyStatus(initiative, status) {
  if (status !== initiative.status) {
    initiative.status = status;
    initiative.statusDate = today;
  }
}

rows.addEventListener("click", (event) => {
  const control = event.target.closest("[data-action]");
  if (!control || control.tagName === "SELECT") return;

  const initiative = getInitiative(control.dataset.id);
  if (!initiative) return;

  if (control.dataset.action === "show") showDetails(initiative);
  if (control.dataset.action === "edit") openEdit(initiative);
  if (control.dataset.action === "notify") {
    showToast(`Notification prepared for ${initiative.contact}. No message was sent in this prototype.`);
  }
  if (control.dataset.action === "escalate") {
    showToast(`Escalation recorded for ${initiative.name}.`);
  }
  if (control.dataset.action === "more") {
    showToast("No further actions are available in this prototype.");
  }
  if (control.dataset.action === "archive") {
    initiative.archived = true;
    renderRows();
    showToast(`${initiative.name} has been archived.`);
  }
});

rows.addEventListener("change", (event) => {
  const control = event.target.closest('select[data-action="status"], select[data-action="overall"]');
  if (!control) return;

  const initiative = getInitiative(control.dataset.id);
  if (!initiative) return;

  if (control.dataset.action === "overall") {
    initiative.overall = control.value;
    renderRows();
    showToast(`Overall status of ${initiative.name} changed to ${control.value}.`);
    return;
  }

  applyStatus(initiative, control.value);
  renderRows();
  showToast(`${initiative.name} changed to ${control.value}.`);
});

editForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const initiative = getInitiative(editingId);
  if (!initiative) return;

  initiative.name = document.querySelector("#edit-name").value.trim();
  initiative.contact = document.querySelector("#edit-contact").value.trim();
  initiative.owner = document.querySelector("#edit-owner").value.trim();
  initiative.details = document.querySelector("#edit-details").value.trim();
  initiative.overall = document.querySelector("#edit-overall").value;
  applyStatus(initiative, document.querySelector("#edit-status").value);
  renderRows();
  editDialog.close();
  showToast(`${initiative.name} updated.`);
});

document.querySelectorAll("[data-cancel-edit]").forEach((button) => {
  button.addEventListener("click", () => editDialog.close());
});

renderRows();
