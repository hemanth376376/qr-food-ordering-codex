# Charge & Dine

A connected EV food ordering demo. Explore a 3D charging station, order to a parking bay, manage the kitchen queue and monitor operations from the admin workspace.

## Run locally

Use Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without a database URL, the app seeds a local persistent store at `.data/store.json`. Stop the server and remove that file to reset the demo.

## Walk through the demo

1. Open **Simulate QR scan** on the landing page. Station 01 and spot A01 are preselected.
2. Enter a registration or use the sample vehicle, then confirm the vehicle.
3. Pick Station Café or explore nearby restaurants on the map. Add items, review the cart and place the order.
4. Keep the customer tracking page open. In another tab, open **Vendor**, choose the matching kitchen and accept the incoming order.
5. Start preparation, mark it ready, and send it out for delivery. Enter the four digit code shown on the customer page and complete delivery.
6. Open **Admin** to see the same activity, inspect orders, manage partners and menus, or manage parking and QR codes.

The dashboards refresh every 2.5 seconds. Open multiple tabs or devices against the same server to see updates. The demo includes eight bays, a café, five restaurants within the service radius, one restaurant outside it, 24 menu items and sample orders.

## Supabase Postgres

1. Create a Supabase project and run [database/schema.sql](database/schema.sql) in its SQL editor.
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL` to the project’s transaction pooler connection string. Use the database password in the connection string.
3. Restart the app. The first request seeds the database automatically.

The server stores the demo state in Postgres and uses a revision check to handle concurrent updates. Polling supplies the live dashboard updates. The local file store is intended for a single development server.

## Deploy to Vercel

1. Import this repository into Vercel as a Next.js project.
2. Add `DATABASE_URL` to the project’s environment variables using the Supabase transaction pooler URL.
3. Run the schema in Supabase before opening the deployment, then deploy. The build command is `npm run build`.
4. Open the deployed URL and use **Admin → Parking & QR** to preview, download or print codes. Codes use the current website origin, so generate them from the deployment you intend to share. A localhost code is only reachable on that machine.

## Project layout

- `app/` — Next.js pages and the station API
- `components/` — dashboards, 3D scene, map, and shared UI
- `lib/` — data types, seeded content, order transitions and persistence
- `database/schema.sql` — Postgres schema
- `scripts/fetch-food.mjs` — food photography asset refresh

The map uses OpenStreetMap tiles through Leaflet. Distances are calculated from station coordinates using the haversine formula; the map draws a 5,000 meter circle. Food photography is sourced from Unsplash and bundled in `public/food`. Map tiles require an internet connection.

This is an open demo workspace with no account sign-in or payment collection. Use fictional vehicle details and orders. The JSON state model is designed for a small demonstration.
