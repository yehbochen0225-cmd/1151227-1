# VenueOS Decision Center V1.2 — deployment staging

This branch is a staging area for the independent VenueOS acceptance dashboard. It must not modify v33/ or the existing operational application.

## Current verified baseline
- Repository default branch: main; observed head f6509e642f6f799faefa97e17ef09e167a654510 (VenueOS V3.7.0).
- Earlier acceptance dashboard V1.1/V1.2 exists as a local HTML deliverable, but its content has not yet been committed here.
- The repository is PUBLIC. A GitHub Pages site published from it must be treated as public, not as an authenticated private site.

## Release gates
1. Add and review decision-center/index.html separately.
2. Ensure dashboard contains no private customer, employee, financial or access-token data.
3. Preserve explicit labels: specification / implemented / test-evidenced / unverified.
4. Reconcile the baseline against V3.4.1, V3.4.2, V3.5.0 and V3.7.0.
5. Choose an access-controlled host before enabling publication of internal content.
6. Obtain human approval before merging a workflow that publishes to GitHub Pages.

No deployment workflow is enabled by this staging change.
