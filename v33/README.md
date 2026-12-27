# VenueOS V3.3 — Enterprise sandbox
Additive migration of the published VenueOS V3.2 source. All 300 employee identities and records are synthetic demo data; not production authentication, no real payments, no image capture. Existing 26 role codes preserved; V3.3 offers role-specialized workbenches and 8 centers. HCM decisions are recommendations and human-reviewed; no automated employment decisions.
- Hosted worker: node build-worker.cjs, Cloudflare D1 migration drizzle/0000_venue_state.sql, binding DB.
- Static browser demonstration: serve dist/; demo.js uses browser local storage and intercepts API requests. No server-side security in static mode.
- Regression: node test.cjs; node enterprise-check.cjs; node server-check.mjs (Node 24).
- Original live V3.2: https://venueos-v32-demo.workspace-882941.chatgpt.site/

## V3.3.1
18 of the existing 26 role codes have dedicated three-way twin workspaces (member, assigned employee, management + independent reviewer). Cases retain an append-only application event history with role-specific checklists. Forward: create, assign, accept, verified attendance, submit, management verification, member confirmation. Reverse: freeze, independent review, resume/cancel/rework without changing financial history. Original support transaction may be linked with matching branch, member and employee; no new charge or automatic refund. Internal HR/finance/IT cases are not exposed to members. Uses existing D1 state storage. `node twinflow-check.cjs` and `node server-check.mjs` exercise this workflow.

## V3.3.2
The separate 18-role twin navigation UI is removed. All 18 role switches now appear in the existing demo account switcher and select an actual example employee in the chosen venue, opening their existing role workbench. Original accounts and stored twin case records/API remain intact.

## V3.3.3
The demo account switcher now exposes all 26 role codes (18 original quick roles followed by 8 additional roles). Each employee's sidebar highlights only their own role workbench; common original options remain. Each role has its own work unit, target, three quality checks, and permission-aware operational links. Employees submit a single daily self-report (Taiwan local date) after simulated identity verification and clock-in; planned and completed quantities, quality checklist and handover note are stored. Staff see their own reports; management and independent reviewers see the selected venue's reports; members never see private performance data. No data generates automatic pay, discipline or employment decisions. Legacy work reports and existing three-party financial workflows retained.
