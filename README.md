# Elevate Living Estates: website and landlord enquiries

The whole elevatelivingestates.com site, replacing the Wix site, plus the landlord side that replaces the Fillout "Airbnb Management Form" (both the `website` and `internal` entry routes): a landing page with the estimate form, an internal call-intake form and a small lead dashboard. Every enquiry is saved to Postgres and posted to Zapier, which creates the Dubsado project and the Slack alert.

## Routes

| Route | Who | What |
| --- | --- | --- |
| `/` | Guests | Main website home: homes, stay lengths, offers, guest FAQs, and a route to the landlord pages |
| `/properties`, `/properties/<home>` | Guests | All homes with region filter; one page per home (gallery, rooms, amenities, Guesty "Book now", 360° tour) |
| `/special-offers`, `/payment-plan`, `/short-stay-referral`, `/faq-s`, `/about-us` | Guests | As on the old site, same URLs |
| `/management`, `/co-hosting`, `/airbnb-management`, `/guaranteed-rent` | Landlords | Service pages; every "Get my free estimate" goes to `/onboarding` |
| `/privacy-policy`, `/booking-terms-and-conditions`, `/cancellation-policy`, `/gdpr-compliance` | Everyone | Policies, text carried over from the old site |
| `/onboarding` | Landlords | **Landing page for ads**: the 7-step estimate form beside a live 3D model of the property (saved drafts, review before submit, Meta tracking) |
| `/intake` | Team (login) | The same questions on one page, plus "How did you hear about us?" and call notes, for filling in during a phone call |
| `/?entry_route=internal`, `/onboarding?entry_route=internal` | Team | Old Fillout-style link, redirected to `/intake` |
| `/admin` | Team (login) | Leads table, filters (stage, website/phone), notes, CSV export, **Resend to Zapier**, Zapier field map |

## Run it locally

```bash
cp .env.example .env.local      # then fill in values
docker compose up -d            # Postgres on :5432 (table is created automatically)
npm install
npm run dev                     # http://localhost:3000
```

Team login uses `ADMIN_USERNAME` / `ADMIN_PASSWORD`. In development, `admin` / `admin` works if they're unset.

## Where things live

- **Questions & options:** `src/lib/form-config.ts`. This is the single source for the landing flow, call intake, validation, dashboard and Zapier payload. Option values match the old Fillout values exactly, so Dubsado/Zap filters keep matching.
- **Validation:** `src/lib/enquiry-schema.ts` (shared by browser and API; normalises UK phone to +44…, postcodes and links).
- **Zapier payload + field map:** `src/lib/zapier-payload.ts`. Sending, with one retry: `src/lib/webhook.ts`.
- **Landing copy:** `src/app/onboarding/page.tsx`. Reviews: `src/lib/reviews.ts` (the section stays hidden until real reviews are added).
- **Main website:** pages in `src/app/(site)/` (shared header, footer and offer bar in its `layout.tsx`), components in `src/components/site/`. Contact details, navigation and both offer bars: `src/lib/site-content.ts`. Homes (facts, photos, Guesty IDs, 360° tours): `src/lib/properties.ts` and `src/assets/properties/`. FAQs, areas and policy text: `src/content/`.
- **Old Wix URLs:** the odd ones (`/copy-of-co-hosting`, `/properties/arbo`, …) are permanent redirects in `next.config.ts`.
- **Database:** `db/schema.sql` (table `landlord_enquiries`, auto-created by `src/lib/db.ts`).

## Meta ads tracking

Set `NEXT_PUBLIC_META_PIXEL_ID` (and ideally `META_CAPI_ACCESS_TOKEN`) to track the estimate form in Meta Events Manager. Nothing loads until a visitor accepts marketing cookies in the banner (UK GDPR/PECR); "Cookie settings" in the footer lets them change their mind.

- **Events:** `PageView`, `EstimateStarted` and `EstimateStep` (custom, for drop-off by step), and `Lead` on submit. `Lead` is also sent server-side through the Conversions API with the same event ID, so Meta counts it once even when ad blockers stop the browser Pixel.
- **Ad attribution:** point Meta ads at `/onboarding`. UTM tags and `fbclid` on that URL are saved with each website enquiry, shown in the dashboard ("Came from") and CSV, and sent to Zapier (`marketing_channel`, `utm_*`). Tag Meta ad links like `?utm_source=facebook&utm_medium=paid_social&utm_campaign=<name>`.
- Code: `src/lib/pixel.ts`, `src/lib/consent.ts`, `src/components/analytics/`, `src/lib/meta.ts` (Conversions API), `src/lib/attribution*.ts`.

## 3D model

The model beside the form is plain three.js, loaded after the page is interactive (`src/components/model/`). `state.ts` turns form answers into what the model shows, `builders.ts` and `furniture.ts` build the scene, and `engine.ts` runs the camera, cut-away walls and the option thumbnails. If WebGL isn't available, the form still works with a short note in place of the model.

## Zapier

See **[docs/zapier-migration.md](docs/zapier-migration.md)** for swapping each Zap's trigger from Fillout to "Webhooks by Zapier → Catch Hook", plus the old → new field map.

## Deploying

Any Node host that runs Next.js 16 works, plus a managed Postgres. Set `DATABASE_SSL=true` for providers that need it. Required in production: `APP_URL`, `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` (`openssl rand -hex 32`), and the Zapier URLs. For Meta ads: `NEXT_PUBLIC_META_PIXEL_ID` and `META_CAPI_ACCESS_TOKEN` (the Pixel ID is baked in at build time, so rebuild after setting it).

On Netlify, `netlify.toml` exempts plain settings such as `ADMIN_USERNAME` and `APP_URL` from secret scanning, because their values also appear in pages and code. `ADMIN_PASSWORD` is still scanned, so a common word as the password fails the build: use a long random one. If the database can't be reached during a build, pages use their built-in SEO text and the build carries on.

## Security

- **Sign-in:** 10 attempts per connection every 15 minutes; a correct password resets the count. Sign-in needs the database and stays closed without it.
- **Sessions:** last 7 days. Changing `ADMIN_USERNAME`, `ADMIN_PASSWORD` or `ADMIN_SESSION_SECRET` (then redeploying) signs everyone out.
- **Enquiry form:** 10 completed website enquiries per connection per hour. Team call intake has no limit.
- **Changing the limits:** `src/lib/rate-limit.ts`. The counts are in the `rate_limits` table. It reads the visitor's address from Netlify's own header, so check `getClientIp` before moving to another host.
- **Browser security headers:** `next.config.ts`. A new third-party script, embed or API called from the browser must be added to the Content-Security-Policy there, or the browser will block it.
- **CSV export:** cells that a spreadsheet would run as a formula start with an apostrophe (`src/lib/csv.ts`).

## Cut-over checklist (before the Fillout renewal on 1 Jan)

1. Deploy, set env vars, change the team password.
2. Update both Zaps (guide above) and send one test of each route.
3. Point the elevatelivingestates.com domain at this deployment (it replaces the Wix site; old URLs keep working). Change Meta ad links to `/onboarding`. Bookmark `/intake` for the acquisitions team.
4. Submit `/sitemap.xml` in Google Search Console once the domain has moved.
5. Export past submissions from Fillout for your records, then cancel Fillout. Before cancelling the Wix plan, move the domain and any email it hosts.
