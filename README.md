# Initiative Tracker

**Live demo:** https://korneliakowalczyk9.github.io/initiative-tracker-ct/

A standalone HTML, CSS and JavaScript recreation of a dense, Confluence-style initiative tracking table. I defined the requirements, table structure, status rules and notification/escalation logic for the original workflow; this is an anonymised visual recreation with fictional data.

All data is fictional. The page has no dependencies, makes no network requests and stores nothing.

## How to use

1. **Open the demo** (link above), or open `index.html` from this folder in any browser. No install or sign-in is needed.
2. **Scroll sideways** if your screen is narrower than the table. A wide desktop screen shows everything at once.
3. **Change a status:** click a coloured dropdown in the **Overall Status** or **Status** column and pick a new value. The row colour and the *Days Since Change* timer update by themselves.
4. **See the full record:** click **Show** on a row.
5. **Edit a record:** click the small blue arrow in the **Edit** column, change the fields, then click **Save changes**.
6. **Notify, Escalate, Archive:** click the buttons in the **Actions** column. They only show a short message in this demo and send nothing.

Changes are not saved. Refreshing the page restores the original example data.

## What it shows

- Wide, horizontally structured table with pale-blue headers and compact controls.
- **Overall Status** and **Status** are both dropdowns. Changing **Status** restarts the *Days Since Change* timer; row colour follows the status (pale red for On Hold, pale green for Closed).
- **Details / Roadblocks** column, with blockers highlighted when a row is On Hold.
- **Show** opens the full record, the chevron in **Edit** edits it, and **Notify**, **Escalate** and **Archive** give local demo feedback only.

## Data QA

`qa/data-checks.js` verifies that statuses, dates and rendered values agree with each other (25 rules, for example: Closed ⇔ Cleared ⇔ Completed, no future *Date Updated*, open initiatives have a future *Date Due*, *Days Since Change* matches the dates, row colour matches status).

Open the page, paste the file into the browser DevTools console, and read the report. Dates are evaluated against the fixed prototype date `10.12.26` (`today` in `script.js`).
