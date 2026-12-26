# Freshora – Smart Grocery Marketplace & Delivery System 

## Purpose

Freshora is an online grocery ordering and delivery platform that connects customers with local grocery stores. Customers shop from the catalogue and track their orders, store managers run their own store, and administrators monitor the whole platform.

This repository is the React front-end. The API lives in [freshora-server](https://github.com/NayeemurRahman0017/freshora-server).

## Live URL

- **Website:** https://freshora-client.vercel.app
- **Backend API:** https://freshora-server.vercel.app

## Key Features

### For everyone
- Home page with featured products, special offers and customer reviews
- Product catalogue with search, category filtering, sorting and pagination
- Light and dark theme
- Responsive layout with loading skeletons, empty states and error pages
- **Basket Buddy**, an AI grocery assistant for meal ideas, shopping lists and product alternatives

### Accounts
- Email/password and Google sign-in
- Customer or store manager registration
- Forgot and reset password pages (e-mail delivery requires SMTP on the server)
- Profile management
- Role-based dashboards and protected routes

### Customers
- Product details with ratings and reviews
- Shopping cart and checkout
- Cash on Delivery or online payment through SSLCommerz
- Order history, tracking and cancellation

### Store managers
- Store profile management
- Add and edit products, with image upload
- Order management and dashboard statistics

### Administrators
- Platform analytics and charts
- Manager activation and deactivation
- Payment transaction monitoring

## npm Packages Used

### Dependencies

| Package | Purpose |
| --- | --- |
| `react`, `react-dom` | User interface |
| `react-router-dom` | Routing and protected routes |
| `better-auth` | Authentication client |
| `@react-oauth/google` | Google sign-in button |
| `axios` | API requests |
| `framer-motion` | Animations |
| `recharts` | Dashboard charts |
| `react-hot-toast` | Toast notifications |
| `react-icons` | Icons |

### Development Dependencies

| Package | Purpose |
| --- | --- |
| `vite`, `@vitejs/plugin-react` | Dev server and production build |
| `typescript`, `typescript-eslint` | Type checking and TypeScript lint rules |
| `tailwindcss`, `@tailwindcss/vite` | Styling |
| `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals` | Linting |
| `@types/node`, `@types/react`, `@types/react-dom` | Type definitions |
| `@vitejs/devtools`, `@vitejs/devtools-rolldown`, `@vitejs/devtools-vite` | Vite developer tools |

## Run Locally

The [backend](https://github.com/NayeemurRahman0017/freshora-server) should be running on `http://localhost:5000`.

```bash
git clone https://github.com/NayeemurRahman0017/freshora-client.git
cd freshora-client
npm install
cp .env.example .env
npm run dev
```

### Environment Variables

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | API URL. Local: `http://localhost:5000/api`. Production: `/api` |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth web client ID |

Never put secrets in `VITE_*` variables, because they are visible in the browser.

### Scripts

```bash
npm run dev       # start the dev server
npm run build     # type-check and build
npm run lint      # run ESLint
npm run preview   # preview the production build
```

## Deployment

The app is deployed on Vercel. `vercel.json` forwards `/api/*` to the backend, which keeps the session cookie first-party, and sends all other paths to `index.html` for client-side routing.
