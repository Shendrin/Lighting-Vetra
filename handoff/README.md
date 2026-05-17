# AURALUX — Developer Handoff

Three documents to translate the admin prototype into a production build:

1. **[schema.sql](./schema.sql)** — PostgreSQL DDL for every entity (24 tables + enums + indexes). Drop into Supabase. RLS examples included as comments.

2. **[api.md](./api.md)** — REST endpoint inventory for storefront (`/api/v1`) and admin (`/admin/v1`), plus realtime channels, webhooks, and rate-limit guidance.

3. **[components.md](./components.md)** — Component & design-token reference. Page-to-file mapping, CMS block schema, and a11y checklist.

## Working from the prototype

- Open `admin.html` — fully clickable, works offline. State persists to `localStorage` (`auralux:admin:v1`); use Settings → "איפוס מערכת לדמו" to reset.
- Every screen visible in the prototype is the design target — match its behaviour, then wire it to your API.
- The CMS page builder (`/cms/:id`) is the most behaviour-rich screen; it should be ported first to validate the block schema.

## Suggested stack

- **Next.js 14** App Router for the storefront (SSR/ISR product pages + on-demand revalidation when admins publish CMS pages)
- **Vite + React 18** for the admin SPA (or Next.js admin route segment)
- **Supabase** for Auth + Postgres + Storage + Realtime + Edge Functions
- **TypeScript** end-to-end; share types between server and client
- **TanStack Query** for data fetching; **Tailwind** for styling (port the CSS tokens above)
- **Tranzila / Cardcom / Stripe Israel** for payments (₪ + Bit + Israeli credit cards)
- **resend.com** or **Mailgun** for transactional email, **Klaviyo** if you want marketing automation

## Roll-out order

1. Schema + Auth + seed minimal store settings
2. Product catalog (with variants) + storefront product page
3. Cart + checkout + payment gateway
4. Orders + order email templates
5. Customers + accounts
6. CMS + page builder (signature flow)
7. Coupons + abandoned cart recovery
8. Reports + media library
9. Team + roles + audit log
