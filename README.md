# 📚 BookStore

Online bookstore with three roles: **customer**, **seller** and **admin**.

- **server/** – Express + MongoDB (Mongoose), login with a cookie (JWT), Cloudinary for cover images, Nodemailer for emails
- **client/** – React + Vite + Tailwind, Redux Toolkit + RTK Query, sonner notifications

---

## ▶️ How to run

You need **Node.js 18+** and a **MongoDB** (Atlas link or local).

### 1. Server settings
Open `server/config/config.env` and set:

| Name | What to put |
|---|---|
| `MONGO_URI` | your Atlas link (or `mongodb://127.0.0.1:27017/bookstore_v3` for local MongoDB) |
| `JWT_SECRET` | already filled with a random value |

> ⚠️ **Use a NEW database name** at the end of `MONGO_URI` (example `.../bookstore_v3?retryWrites=true...`).
> The older BookStore version used different data fields; mixing them in one database causes errors.

Everything else is optional (Cloudinary = book cover upload, SMTP = emails). See `config.env.example` for all names.

### 2. Install and start
Two terminals:

```bash
# terminal 1 – server
cd server
npm install
npm run dev
```
```bash
# terminal 2 – client
cd client
npm install
npm run dev
```
Open **http://localhost:5173**

(Or, from this folder: `npm run install:all` then `npm run dev` starts both together.)

On the first start the server adds **43 books, coupons and demo accounts** automatically (`AUTO_SEED=true`).
You should see: `mongodb connected successfully` → `port is listening at 5000`.

### 3. Demo accounts
| Role | Email | Password |
|---|---|---|
| Admin | `admin@bookstore.com` | `Admin@12345` |
| Seller | `seller@bookstore.com` | `Seller@12345` |
| Customer | `reader@bookstore.com` | `Reader@12345` |

Coupons: `WELCOME10`, `SAVE5`, `BOOKLOVER20`.

---

## 👥 Roles
| Role | Can do | Page |
|---|---|---|
| customer | browse, buy, review, wishlist | website |
| seller | add / edit / delete **only own** books, see orders of own books | `/seller` |
| admin | everything: all books, orders, coupons, users, messages | `/admin` |

Make someone a seller: log in as admin → **Users** → change the role dropdown.

---

## 🗂 Structure

```
server/
  server.js                 starts everything
  config/                   config.env, config.Cloudinary.js
  database/connect.Db.js
  middlewares/              catchAsyncErrors, error, authMiddleware, authorizationMiddleware, rateLimiter
  models/                   userSchema, bookSchema, reviewSchema, orderSchema, couponSchema, messageSchema, subscriberSchema
  controllers/              one file for each model (+ statsController)
  routes/                   one file for each controller
  utils/                    cloudinary, generateToken, sendEmail, helpers
  seed/                     sample data (npm run seed)
  scripts/smokeTest.js      119 automatic checks (npm run smoke)

client/
  store/                    store.js, rootReducer.js
  src/
    features/               authSlice, cartSlice, api/*Api.js  (RTK Query, one file per server part)
    hooks/                  useAuth, useCart, useWishlist, useQuote
    routes/                 appRouter.jsx, protectedRoutes.jsx
    context/ThemeContext.jsx
    lib/                    config, utils, notify (all toasts)
    components/
      ui/                   button, input, card, sheet, table, skeleton, sonner, loaders ...
      layout/               Navbar, Footer, PublicLayout, DashboardLayout, SideBar
      public/               BookCard, BookCover, ScrollRow, HeroSection ...
      customer/  seller/  admin/  dashboard/   parts of the pages of each role
      skeletons/            loading placeholders
    pages/
      public/  auth/  customer/  seller/  admin/
```

Adding a new thing (example "Authors"): `models/authorSchema.js` → `controllers/authorController.js` → `routes/authorRoutes.js` → one line in `server.js` → `features/api/authorApi.js` → add it to `store/store.js` and `rootReducer.js` → page in `pages/…`.

## 🔔 Notifications, loading and state
- **Toasts**: always through `lib/notify.js` (`notify.success`, `notify.error`, `notify.confirm` for "are you sure?"). Their look is in `src/index.css` (search "sonner").
- **Loading**: every list has a skeleton (`components/skeletons`), buttons show a spinner while saving, a thin bar shows at the top while a page loads.
- **State**: login = `authSlice`, cart = `cartSlice` (kept in the browser), server data = RTK Query (cached, refreshed automatically after changes).

## 🌍 Deploying
- Server: set `NODE_ENV=production`, `FRONT_END_URL=https://your-site`, a new `JWT_SECRET`, and change the admin password. The login cookie then uses `sameSite=none; secure` (HTTPS needed).
- Client: set `VITE_BACKEND_URL=https://your-server`. `vercel.json` and `public/_redirects` are already included.
