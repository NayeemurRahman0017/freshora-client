# Freshora

Freshora is a responsive grocery marketplace where customers browse local stores, compare products, manage carts, place orders, and track deliveries. Store managers manage assigned-store products and orders, while administrators monitor platform activity and transactions.

## Live URL

- **Frontend (Vercel):** `https://<your-frontend-app>.vercel.app` ← replace after deploying
- **Backend API (Vercel):** `https://<your-backend-app>.vercel.app` ← replace after deploying

## Key Features

- Role-based authentication and dashboards for customers, store managers, and administrators
- Dynamic product catalogue, categories, search, sorting, filtering, and pagination
- Product details, stock validation, cart management, checkout, and payment callbacks
- Customer order tracking and cancellation
- Store-manager product, inventory, and order management
- Admin manager activation, transaction monitoring, analytics, and charts
- Gemini-powered grocery shopping assistant
- Responsive navigation, loading states, skeletons, empty states, and error pages

## Technology and npm Packages

- React 19 and React Router 7
- TypeScript and Vite 8
- Tailwind CSS 4
- Better Auth
- Axios
- Framer Motion
- Recharts
- React Hot Toast
- React Icons
- Google OAuth

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Configure:

- `VITE_API_URL` — backend API URL ending in `/api`. Local dev: `http://localhost:5000/api` (`.env`). Production builds use `/api` (`.env.production`), which `vercel.json` proxies to the backend so the session cookie stays first-party.
- `VITE_GOOGLE_CLIENT_ID` — Google OAuth web client ID

Never place backend secrets, MongoDB credentials, or Gemini API keys in `VITE_*` variables.

## Validation

```bash
npm run lint
npm run build
npm run preview
```
