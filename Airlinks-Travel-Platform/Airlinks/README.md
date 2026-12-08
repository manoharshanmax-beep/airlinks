# Airlinks Travel

A page-wise React and Vite travel application with customer accounts, persistent enquiries, booking requests, saved destinations and a protected editorial dashboard. The catalogue starts with ten destinations and eleven itinerary listings from the Airlinks website. Read SOURCE-AUDIT.md for original figures and publication decisions. MEDIA-SOURCES.md identifies the photographs and film.

## Run locally

Install Node.js 22.13 or later. From the project directory run:

```sh
npm ci
npm run dev
```

Open the Vite address. Local development uses SQLite in .local/airlinks.sqlite and email/password accounts. Register at /login. No cloud credentials are required for the local customer workflow. Local account passwords use salted scrypt hashes, and sessions use expiring HTTP-only cookies. The Vite development server is for development use.

To authorise your own local account, sign in, open /api/session and copy your user.id. Put LOCAL_ADMIN_USER_ID=your-id in .env.local, then restart Vite. Opening /admin with that account enables editing. This setting applies only to local development.

```sh
npm test
npm run build
```

The tests use an isolated in-memory SQLite database. The production build emits the browser application to dist/client and the Sites Worker to dist/server.

## Deploy on Vercel with Supabase

1. Create a Supabase project and run supabase/schema.sql in its SQL editor. The records table has row-level security enabled and grants data access to the server role. The API checks identity and role before each protected operation.
2. Enable email/password sign-in with email confirmation in Supabase Auth. Set the Site URL and allowed redirect URL to your deployment origin and /login.
3. Import the project into Vercel using Vite, build command npm run build and output directory dist/client. Keep api/index.js and vercel.json with the source. The rewrite routes /api/* to the Edge function and supports direct links to React pages.
4. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to the project URL and public browser key. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server environment variables. Set ADMIN_EMAILS to a comma-separated list of approved administrator email addresses. Only confirmed Supabase accounts can receive this role.
5. Deploy after setting build-time values. Register one customer and one authorised administrator. Submit a request, check it from /admin, update the status and verify it from /bookings. Live Vercel and Supabase verification requires access to the business accounts.

## Private Sites hosting

The private deployment uses the same API, catalogue and permission checks with a managed D1 database and platform sign-in. The migration is in drizzle/. Public users cannot reach an owner-private deployment. Administrator privileges are a separate server-side check. Use ADMIN_EMAILS with the verified platform account email, or set a random high-entropy ADMIN_SETUP_CODE server secret and enter it once under /admin → Owner setup invitation. The first successful claim binds the authenticated user ID to a single persistent role. Remove the setup secret after redemption. Never put these values in VITE_ variables.

## Editing and operations

Each route has an individual component in src/pages. Shared navigation, cards, forms, hero and map live in src/components. Edit layout and colours in src/styles. Edit initial business information in src/data/company.json and initial destinations and itineraries in src/data/catalog.json. The admin dashboard writes overrides to the database. Existing browser tabs refresh after refocus or within 45 seconds. A deletion hides the seed entry through a stored deletion record, so a deployment cannot accidentally restore a removed itinerary.

Administrators can edit destinations, package galleries, prices, currencies, dates, itineraries, inclusions, exclusions, accommodation and transport. Images accept HTTPS URLs or uploaded JPEG, PNG and WebP files up to 650 KB. Add authenticated traveller stories, dated offers, homepage banners and About-page content. Offers present business-approved terms. Bookings remain individually quoted. The requests view includes contact information supplied by customers, booking status, submitted details, counts and booking CSV export.

Submitting a form creates a reference and a Received request. Retry keys prevent duplicate submissions. Customers can access only their own records. Confirmed future bookings show a departure countdown. Guest saved places are browser-local. Signed-in saved places follow the account. Comparison stores up to three destinations on the device. Recommendations use the styles of saved destinations.

## Integrations and launch decisions

| Feature | Deployment requirement |
| --- | --- |
| Email alerts | Configure RESEND_API_KEY, a verified MAIL_FROM sender and the business-approved ENQUIRY_INBOX. Requests still persist when email is unavailable. |
| WhatsApp | Set BUSINESS_WHATSAPP to a verified international number using digits only. This enables contact and package-specific enquiry links. |
| Payments | Checkout is enquiry-based. Merchant approval, a selected gateway, server-side order creation and verified payment webhooks are needed before accepting funds. |
| Office map | Add the approved address and officeMapUrl to company.json. The contact page then exposes Google Maps directions. |
| Prices, reviews and offers | Publish approved amounts and authentic customer feedback through the dashboard. Historical sample figures and testimonials are withheld from the public seed. |
| Currency | Customer display supports USD, INR, GBP and EUR. Conversion uses Frankfurter reference rates when available and retains the source currency on failure. |
| Language | English is the catalogue language. Tamil navigation, hero, search and selected planner labels are provided. Long-form itineraries and the administration UI are in English. |
| Destination map | OpenStreetMap tiles, local Natural Earth country outlines and real catalogue coordinates. Routes from New Delhi illustrate geographical connections. |
| Domestic tours | The source supplied no verified domestic inventory. Approved domestic packages added in the dashboard appear on the domestic page. |

Public API reads expose the catalogue and display images. Customer requests require authentication. Supabase service-role keys, email provider secrets and administrator settings belong only on the server. Copy .env.example as a starting point. Avoid storing passport scans or card information in enquiry forms.

Country boundaries use Natural Earth's public-domain 1:110m Admin 0 dataset. Photos and film are credited in MEDIA-SOURCES.md.

