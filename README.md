# M-KOPA Uganda — storefront and admin

A Next.js + Supabase storefront for M-KOPA Uganda. Visitors must give their **full name and MTN
mobile number** before they can see the shop; staff manage the catalogue, the leads and the orders
from `/admin`.

- **Next.js 16** (App Router, Server Actions, Turbopack) · **React 19** · **Tailwind CSS v4**
- **Supabase** for Postgres, row level security and admin auth
- All prices in **UGX** (Ugandan Shillings), formatted with `en-UG`

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in the keys
npm run db:push              # creates the tables, policies and demo catalogue
npm run dev                  # http://localhost:3000
```

`.env.local` needs:

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | same page (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`) |
| `SUPABASE_ACCESS_TOKEN` | Supabase → Account → Access Tokens (`sbp_…`) — only for `db:push` |
| `ADMIN_EMAIL` | optional: `db:push` promotes this account to admin |

`npm run db:push` talks to the Management API, so it needs no database password and no Docker. You
can also paste `supabase/migrations/0001_init.sql` and `supabase/seed.sql` into the Supabase SQL
editor instead.

## Admin

Create your staff account in Supabase → Authentication → Users (set a password, tick *Auto
Confirm*), then run once in the SQL editor:

```sql
update public.profiles set is_admin = true where email = 'you@example.com';
```

Sign in at `/admin/login`. The first sign-in is checked against `profiles.is_admin`; accounts
without it are rejected. `/admin` holds the dashboard, products (create, edit, hide, delete), leads
(status, call, notes) and orders (status).

## How the lead gate works

1. `src/proxy.ts` sends any visitor without the `mk_lead_phone` cookie to `/welcome`.
2. `/welcome` collects the name and an **MTN** number (`076`, `077` or `078`).
3. The Server Action calls the `capture_lead()` database function, sets two `httpOnly` cookies and
   redirects back to the page they wanted.

Numbers are normalised to `+2567XXXXXXXX` before they reach the database, and both the app and a
`CHECK` constraint reject anything that is not MTN.

## Database

| Table | Purpose |
| --- | --- |
| `products` | catalogue: TV, phone, motorbike, appliance or furniture; UGX cash price, deposit, daily payment, image, stock, visibility |
| `leads` | one row per MTN number, with `visits`, `status` and `notes` |
| `orders` | order reference `MK-UG-00001`, product snapshot, plan (`daily`/`cash`), status |
| `profiles` | one row per auth user, `is_admin` gates every write |

Anonymous visitors can only `select` active products and call two functions:

- `capture_lead(full_name, phone, source)` — upserts the lead and bumps `visits`
- `place_order(product_id, quantity, plan, name, phone, district, address, notes)` — reads the live
  price, creates the order and returns its reference

They cannot read `leads` or `orders` at all, and cannot write to any table directly. Everything else
runs through row level security as the signed-in admin.

## Good to know

- Catalogue reads are `force-dynamic`, so a price change in `/admin` shows in the shop immediately.
- The demo prices in `supabase/seed.sql` are illustrative, not real M-KOPA quotes.
- The logo (`src/components/logo.tsx`) and the favicon (`src/app/icon.svg`) are a re-creation of the
  M-KOPA mark. Drop the official asset into `public/` and point the component at it when you have it.
- Product tiles use a branded gradient when a product has no `image_url`; add a photo URL in
  `/admin/products` to show a real image.
- The `dev`/`build`/`start` scripts set `--dns-result-order=ipv4first` because this machine has no
  working IPv6 route. Remove it if your network is fine without it.
