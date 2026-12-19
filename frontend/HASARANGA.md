# Rentora frontend

The integrated frontend contains the public website, authentication, staff and customer workspaces, fleet, reservations and finance.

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

1. From Home choose a branch and two dates. Search opens the existing vehicle catalogue. Availability checks the vehicle status, branch, maintenance and overlapping reservations. Dates pass through to the rental planner and reservation request.
2. Register a customer and complete the profile, including the birth date. Upload sample license images for both sides and optionally an identity document. Each PDF, JPEG or PNG must be at most 10 MB.
3. Sign out, then sign in as Admin in the same browser at the same address. Under Documents select Review. Inspect both sides and any identity attachment. Approval stays unavailable until every submitted side has been opened and the expiry date is valid. Approve or enter a reason before rejecting. The customer can see the result in their profile and inbox.
4. Under Customers, use a profile to view history or manage restrictions. Under Settings, change the minimum age or license validity and check eligibility again.
5. Under Roles & permissions, add a role. Select Permissions, choose the role and save access rights. Assign the role to a staff account under Users & staff. Admin privileges and customer self-service are fixed. Only admins can assign roles.
6. Notifications supports local inboxes, message templates and history exports. Contact messages appear in the admin history. Audit logs and Activity history share event records. The dashboard summary, license status chart and pending review list all use current local records. Select a summary to open its list. Admins can view the full message history. Other users see messages addressed to them and staff can also see the messages they composed.

## Integration notes

- Hash routes are in `src/App.jsx`. Fleet screens remain accessible from Fleet management. Public vehicle search and date planning use `#/search` and `#/rental`.
- `src/rentora/Store.jsx` holds demo state and records changes. `src/rentora/model.js` contains the permission and eligibility checks. `src/rentora/files.js` stores uploads in IndexedDB. Demo records and sessions use localStorage and sessionStorage. Clear this site's data to reset all demo changes.
- Scheduled in-app messages are delivered locally while the app is open or reopened. The demo sends no external email or SMS.

## Connected rental demo

Use the same origin and browser profile when switching between demo roles. New checkouts have an empty reservation list. The financial pages include separate sample entries.

1. Choose an active branch, a future pickup and a later return from Home or the rental planner. Open Vehicles, pick a vehicle, and sign in as the verified demo customer. The reservation should show the same plate, dates and branch. Submit the request and open My bookings. Change or cancel is available before signing.
2. Sign in as Admin or Staff and open Reservations. Review customer documents when prompted. Approval checks the linked customer, license, policy and availability again. A rejected or cancelled reservation frees its interval.
3. Open the approved agreement, capture the customer's signature and download the PDF. Collect the security deposit when required. Complete pickup, enter a return odometer and fuel level, then post charges. Invoices opens filtered to the booking reference. Record a payment and check Transactions. The refundable deposit is separate from rental income.
4. Open the Financial dashboard, Deposits, Transactions, Quotations, Invoices, Promotions and Reports from the workspace. Access is determined by role. Fleet management has shortcuts back into the workspace.
5. Refresh after saving and check the same reservation, fleet status, customer history and audit entries.

### Local services

The Vite dev server mounts GET /api/health, POST /api/quote and POST /api/availability. The standalone service can also run with `node backend/server.js` from the repository root on port 3001. Requests include vehicle, start and end. Quote also takes addOns and availability takes reservations and services. The API performs calculations against a supplied snapshot and has no database. For a production build with a same-origin API set VITE_RENTORA_API=true at build time. Static and offline demos use the shared calculation functions locally.

Use fictional data only. Browser storage cannot guarantee availability across devices. A live deployment needs authenticated server-side access control, durable shared data and transactional conflict checks, protected file storage, notification delivery and a payment provider.

## Frontend verification

The regression suite covers account access, required document sides, customer eligibility, phone and file validation, dates, read isolation, local notification delivery and CSV exports. Run the demo with test data only. For the mobile walkthrough use the menu button to open the workspace, then select Documents and a pending customer. At narrow widths, table rows show the column label beside each value. Close the menu or dialogs with Escape.

The coastal image is an original AI-generated illustration of a rental vehicle. It does not represent an inventory item. It is bundled locally in the web and standalone builds.
