# MechParts — Full stack ecommerce demo

⚙️ Tech stack: Node.js + Express + MySQL (MySQL Workbench can be used to run schema), vanilla HTML/CSS/JS for frontend.

Project includes:
- Two roles: **admin** and **customer**
  - Customers must signup with **@gmail.com** emails
  - Admins use **@kongu.edu** (create using script)
- Product listing with images, admin product management (API), ordering system with cart

## Folder structure

- `server.js` - entrypoint
- `src/` - server app code (controllers, routes, models, middlewares)
- `public/` - static assets (css, js, images)
- `views/` - simple static pages (index, login, signup, cart)
- `db/schema.sql` - database schema
- `db/seed.sql` - sample products
- `scripts/createAdmin.js` - create admin user (hashes password)

## Setup (Windows)

1. Clone workspace and open project folder.
2. Copy `.env.example` to `.env` and fill DB credentials.
3. Run MySQL Workbench and execute `db/schema.sql` then `db/seed.sql`.
4. Install dependencies:

   npm install

5. Create admin user (this hashes the password):

   npm run create-admin

   (creates `admin@kongu.edu` with password `admin123` — change it after first login)

6. Start server:

   npm run dev

7. Open http://localhost:3000 in browser.

## Notes

- Frontend is very simple, meant for learning and can be extended.
- Admin-only endpoints are protected; admin accounts should have `@kongu.edu` email.
- You can upload product images via the admin product endpoints (multipart form); images are stored under `public/images`.

---

If you'd like, I can:
- Add a React/Vue frontend
- Expand admin UI for product/order management
- Add unit tests and Dockerfile

Tell me what you want next. ✅
