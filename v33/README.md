# VenueOS V3.3 — Enterprise sandbox
Additive migration of the published VenueOS V3.2 source. All 300 employee identities and records are synthetic demo data; not production authentication, no real payments, no image capture. Existing 26 role codes preserved; V3.3 offers role-specialized workbenches and 8 centers. HCM decisions are recommendations and human-reviewed; no automated employment decisions.
- Hosted worker: node build-worker.cjs, Cloudflare D1 migration drizzle/0000_venue_state.sql, binding DB.
- Static browser demonstration: serve dist/; demo.js uses browser local storage and intercepts API requests. No server-side security in static mode.
- Regression: node test.cjs; node enterprise-check.cjs; node server-check.mjs (Node 24).
- Original live V3.2: https://venueos-v32-demo.workspace-882941.chatgpt.site/

## GitHub Pages
Static local demo is served at /1151227-1/v33/dist/. Hosted backend is separate. The .openai site manifest is intentionally not mirrored.
