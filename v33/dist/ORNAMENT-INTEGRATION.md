# VEN-ART-001 Integration contract
Status: standalone preview only; not loaded by main index.html.
Existing VenueOS CSS is a light enterprise dashboard. The dark ornament lab is a *member-facing concept*, not a global theme.
- Use .venue-art scope only. Never style global table, button, aside, header, .card, .tier.
- Existing demo identity, payroll, transaction and 26-role navigation remain untouched.
- Six tier labels are decorative samples, not authoritative entitlements.
- ornament-flourish.svg is newly authored code geometry, not a historical artifact or third-party image. Its provenance is this repository commit; review rights before commercial use.
- Before release, test 320px viewport, keyboard focus, forced-colors, reduced motion, 200% zoom, and contrast.
- Check regression: node v33/dist/ornament-lab-check.mjs (static only), then existing v33 tests from README with pinned Node version.
- Do not merge to main before visual comparison and automated test reports are attached.
