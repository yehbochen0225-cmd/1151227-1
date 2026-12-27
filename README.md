# VenueOS V3.2 — Development Continuation

This repository is the ongoing development and deployment entry point for VenueOS V3.2.

## Source demo

https://venueos-v32-demo.workspace-882941.chatgpt.site/

**Important:** The source code and backend of that hosted demo are not automatically available from the URL. This repository currently contains a static continuation landing page; it is **not** a full migration of the working VenueOS V3.2 application.

## GitHub Pages

1. Open https://github.com/yehbochen0225-cmd/1151227-1/settings/pages
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Select branch `main`, folder `/(root)`, then click **Save**.
4. After GitHub reports a successful deployment, visit https://yehbochen0225-cmd.github.io/1151227-1/

These settings must be saved in the GitHub UI: this connected GitHub integration does not expose a Pages settings mutation.

## Next steps toward full application migration

- Obtain the real VenueOS V3.2 source project or export, with permission to reuse it.
- Inventory frontend framework, backend services, APIs, environment variables, database schema, and assets.
- Keep real secrets and customer data out of the repository.
- Restore member, staff, and administrator interfaces with shared transaction IDs and role-limited views.
- Preserve V3.2 requirements for reservations, deposits, scheduling, maintenance acceptance, audit and risk controls.
- Use GitHub Pages only for static frontend content. Deploy Python/API/SQLite services on an appropriate server, or adapt frontend to a suitable hosted backend.
- Keep live payment disabled until applicable accounting, policy and compliance checks are complete.

## Current contents

- `index.html` — a polished static portal linking to the original VenueOS demo and the repository.
- `README.md` — setup and migration notes.
