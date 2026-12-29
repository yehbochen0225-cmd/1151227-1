# VenueOS Decision Center — access-controlled deployment runbook

Status: **configuration guide only; not deployed**. This repository is PUBLIC. Do not publish confidential project information or embed credentials in frontend JavaScript.

## Recommended architecture
- GitHub remains source control.
- Build a separate static site from `decision-center/` on Cloudflare Pages (or equivalent hosting).
- Protect the entire hostname using Cloudflare Zero Trust Access with a deny-by-default application policy.
- Permit only explicitly approved identity emails or groups, with MFA required at the identity provider. Do not use an "Everyone" allow policy.
- Do not enable a public GitHub Pages workflow or a custom domain until the access gate is validated.
- The dashboard currently uses browser localStorage: it is per-browser, not a shared database, and cannot provide cross-device sync.

## Operator checklist (manual)
1. In Cloudflare, create a Pages project connected to this GitHub repository. Use branch `feature/venueos-decision-center-v12` for preview; production publishing remains disabled pending review. Configure root `decision-center`, no build command, output directory `.` if the platform supports this setup. Review Cloudflare's current Pages settings before saving.
2. Create a Zero Trust Access **self-hosted application** covering the intended hostname **and all paths**, including preview and default project hostnames if reachable. Explicitly validate that every alternative hostname is also protected or disabled.
3. Add a restrictive allow policy for the approved identities only. Require identity-provider MFA. Configure appropriate session lifetime and audit logging.
4. Test in a fresh incognito session, unauthenticated, with direct URL to `/`, `/index.html`, and an asset path. Every request must be denied or redirected to authentication; no page source or static assets may leak.
5. Test approved account login, disallowed account denial, session expiration, logout and access revocation. Repeat on iPhone and Windows.
6. Confirm response headers/caching do not expose private content through shared caches; keep credentials out of frontend and source.
7. Only after successful tests and explicit approval, record the verified HTTPS URL, deployment commit and evidence in the acceptance matrix.

## Critical distinction
Cloudflare Access protects access to hosted files; it does not turn localStorage into server-side, auditable or synchronized storage. Future shared records require an authenticated backend, per-user authorization, server-side persistence, audit log, backup and retention controls.

## Release gate
No deployment credentials, account identifiers, custom hostname, Cloudflare application or live private URL have been provisioned by this change. The draft PR is intentionally not merge-ready.
