# Rentora frontend

This project extends the GitHub source snapshot from branch `dilrukshy-frontend` at `0d3097a`. It contains the public website, authentication, staff and customer workspaces, system management, and the team's vehicle screens.

## Run locally

Use Node 22.12+ or Node 24. From the frontend directory run `npm ci` on a fresh checkout, then `npm run dev`. Open the URL printed by Vite. Use localhost or HTTPS for Web Crypto. The lockfile pins compatible locally available versions of React, Vite and Tailwind.

- `npm test` checks permissions, credentials, eligibility, customer IDs, document constraints and CSV escaping.
- `npm run lint` checks the source.
- `npm run build` generates the Vite distribution.
- `npm run offline` also generates `dist/Rentora.html` with the application and styles embedded. A normal build replaces the dist directory. The offline file uses the system font if Inter is unavailable. Browser file storage permissions may vary. Use the development server for reliable storage.

## Demo accounts

All three sample accounts use `Rentora123!`. Use fictional details and sample documents only.

| Role | Email | Starting view |
| --- | --- | --- |
| Admin | nimal@example.com | Admin Dashboard |
| Staff | amaya@example.com | Staff Dashboard |
| Customer | kavindu@example.com | Customer Profile |

Open **Try a demo account** on Sign in, select a role, then choose Sign in. This fills the original sample credentials. If you changed them use the updated values instead. The login username is the first part of a unique email. Use the full email when two users share that prefix. Select the avatar to change your password. Use Sign out to switch accounts. Forgot password opens a local 15-minute link in the same tab.

## Walkthrough

1. From Home choose a branch and two dates. Search opens the existing vehicle catalogue. Availability uses the fleet's sample status and branch. Dates pass through to the rental planner. Date conflicts, real reservations and payments require the booking services.
2. Register a customer and complete the profile, including the birth date. Upload sample license images for both sides and optionally an identity document. Each PDF, JPEG or PNG must be at most 10 MB.
3. Sign out, then sign in as Admin in the same browser at the same address. Under Documents select Review. Inspect both sides and any identity attachment. Approval stays unavailable until every submitted side has been opened and the expiry date is valid. Approve or enter a reason before rejecting. The customer can see the result in their profile and inbox.
4. Under Customers, use a profile to view history or manage restrictions. Under Settings, change the minimum age or license validity and check eligibility again.
5. Under Roles & permissions, add a role. Select Permissions, choose the role and save access rights. Assign the role to a staff account under Users & staff. Admin privileges and customer self-service are fixed. Only admins can assign roles.
6. Notifications supports local inboxes, message templates and history exports. Contact messages appear in the admin history. Audit logs and Activity history share event records. The dashboard summary, license status chart and pending review list all use current local records. Select a summary to open its list. Admins can view the full message history. Other users see messages addressed to them and staff can also see the messages they composed.

## Integration notes

- Hash routes are in `src/App.jsx`. Fleet screens remain accessible from Fleet management. Public vehicle search and date planning use `#/search` and `#/rental`.
- `src/rentora/Store.jsx` holds demo state and records changes. `src/rentora/model.js` contains the permission and eligibility checks. `src/rentora/files.js` stores uploads in IndexedDB. Demo records and sessions use localStorage and sessionStorage. Clear this site's data to reset all demo changes.
- The included server only exposes a health check. Before production, replace browser credentials and reset links with server authentication, enforce permissions and customer ownership on every endpoint, validate and protect documents on the server, and use durable audit records. Scheduled in-app messages are delivered in the local browser when the app is open or reopened. Email verification, SMS, email delivery, background scheduling and booking synchronization need server integrations. The local queue sends no external communications.


## Frontend verification

The regression suite covers account access, required document sides, customer eligibility, phone and file validation, dates, read isolation, local notification delivery and CSV exports. Run the demo with test data only. For the mobile walkthrough use the menu button to open the workspace, then select Documents and a pending customer. At narrow widths, table rows show the column label beside each value. Close the menu or dialogs with Escape.

The coastal image is an original AI-generated illustration of a rental vehicle. It does not represent an inventory item. It is bundled locally in the web and standalone builds.
