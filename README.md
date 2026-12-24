# Universe.Digital — ASUS Premium Store - UNIVERSE (MERN + Supabase)

Full-stack e-commerce storefront and business administration platform for **ASUS Premium Store - UNIVERSE** (`आसुस प्रीमियम स्टोर - यूनिवर्स`) in Bhayandar West, Mira-Bhayandar, Maharashtra.

## Architecture
- `client/` — React 19, Vite, TypeScript, Tailwind CSS v4, React Router v7, Framer Motion, Lucide Icons
- `server/` — Node.js, Express 5, TypeScript, Prisma ORM (PostgreSQL), Supabase (`@supabase/supabase-js` Storage + Supabase PostgreSQL), Razorpay, Resend, WhatsApp Cloud API adapters

## Store Profile & Features
- **Storefront & Dynamic Category Themes:** Obsidian Saffron homepage, RGB Gaming Arena, Light Cream Working/Business Laptops, Creator ProArt Studio, Student Vivobook, Custom Desktops & Workstations.
- **Google Maps Profile Integration:** 4.9 ★ (113 reviews), In-store shopping, Kerbside pickup, Delivery, Women-owned & LGBTQ+ friendly badges, Saroj Plaza address + Plus Code `7RVX+W5`, Opens 10:30 AM daily, Grexa store link & review summary highlights.
- **Admin Console (`/admin/dashboard`):** Live KPI overview, Product CRUD, Inventory movements & CSV export, Order fulfillment & cancellation stock restore, Customer CRM & opt-in tracking, Sell-Your-Device valuation & inventory acquisition, Email/WhatsApp Broadcast Center, and Dynamic Banner/Announcement Settings.

## Setup
### 1. Configure Supabase in `server/.env`
Update `server/.env` with your Supabase PostgreSQL Connection String (`postgresql://...`) and optional Supabase Storage keys:
```bash
cd server
npm install
npm run db:push
npm run db:seed
npm run dev
```

### 2. Run the React Client
```bash
cd client
npm install
npm run dev
```

- Frontend runs on `http://localhost:5173` (proxies `/api` and `/uploads` to `http://localhost:5000`).
- Backend runs on `http://localhost:5000`.
