# Charge & Dine

A connected EV food ordering demo. Explore a 3D charging station, order to a parking bay, manage the kitchen queue and monitor operations from the admin workspace.

## Run locally

Use Node.js 22.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without a database URL, the app seeds a local persistent store at `.data/store.json`. Stop the server and remove that file to reset the demo.

## Walk through the demo

1. Open **Bay QR codes** on the landing page and select a bay. Scan its code or select **Open bay menu**.
2. The food menu opens with the bay attached. Choose a café or restaurant from the kitchen dropdown.
3. Add items, review the cart and place the order. No vehicle registration is required.
4. Keep the customer tracking page open. Open **Workspaces**, select **Restaurant / Café**, choose the matching kitchen and accept the order.
5. Start preparation, mark it ready, and send it out for delivery. Enter the four digit code shown on the customer page and complete delivery.
6. Open **Workspaces → Admin dashboard** to inspect orders, manage partners and menus, or download and print bay QR codes under **Parking & QR**.

For phone scans on a local network, open the QR code’s **Website address for QR codes** option and enter the computer’s address reachable from the phone. The default address is the current website origin. A QR containing localhost points to the phone itself.

The dashboards refresh every 2.5 seconds. Open multiple tabs or devices against the same server to see updates. The demo includes eight bays, a café, five restaurants within the service radius, one restaurant outside it, 24 menu items and sample orders.

## Supabase Postgres

1. Create a Supabase project and run [database/schema.sql](database/schema.sql) in its SQL editor.
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL` to the project’s transaction pooler connection string. Use the database password in the connection string.
3. Restart the app. The first request seeds the database automatically.

The server stores the demo state in Postgres and uses a revision check to handle concurrent updates. Polling supplies the live dashboard updates. The local file store is intended for a single development server.

## Deploy from Git to Vercel

1. Put `package.json`, `package-lock.json`, `vercel.json`, `next.config.ts`, `app`, `components`, `lib`, `public` and `database` together in the Git repository’s app directory. Include the other project files as well. Do not upload `node_modules`, `.next` folders, `.data` or local environment files.
2. In Vercel, choose **Add New → Project**, connect your Git provider and import the repository.
3. Set the framework to **Next.js**. If the app is inside a folder, set **Root Directory** to that folder, the one containing `package.json`. The included `vercel.json` sets the install command to `npm ci` and the build command to `npm run build`.
4. For shared orders across phones and staff devices, create a Supabase project, run `database/schema.sql` in its SQL editor and add `DATABASE_URL` in Vercel’s environment variables. Use the Supabase transaction pooler connection string. Set it for the environments you deploy to.
5. Select **Deploy**. If you add or change the database URL later, redeploy the project.
6. Open your production URL. Use **Workspaces → Admin dashboard → Parking & QR** to download or print bay codes. The codes use the website address selected in the QR options.

### Demo without Supabase

Vercel can deploy without `DATABASE_URL`. In that case the app starts in browser demo mode. Orders and changes are saved in that browser and shared across its tabs. Each phone or browser has its own demo data. Connect Supabase for persistent orders shared across devices and staff dashboards.

Vercel imports Git commits automatically after the repository is connected. See [Vercel’s Git deployment guide](https://vercel.com/docs/git) and [build settings](https://vercel.com/docs/builds/configure-a-build).

## Project layout

- `app/` — Next.js pages and the station API
- `components/` — dashboards, 3D scene, map, and shared UI
- `lib/` — data types, seeded content, order transitions and persistence
- `database/schema.sql` — Postgres schema
- `scripts/fetch-food.mjs` — food photography asset refresh

The map uses OpenStreetMap tiles through Leaflet. Distances are calculated from station coordinates using the haversine formula; the map draws a 5,000 meter circle. Food photography is sourced from Unsplash and bundled in `public/food`. Map tiles require an internet connection.

This is an open demo workspace with no account sign-in or payment collection. Use fictional vehicle details and orders. The JSON state model is designed for a small demonstration.
