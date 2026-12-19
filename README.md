# QuickFix PWA Frontend

A well-structured React + Vite + Tailwind CSS Progressive Web App (PWA) for **QuickFix** (User, Worker, and Admin portals).

## Quick Start

```bash
npm install
npm run dev
```

## Connect to Your Node.js / Express Backend (1 Line!)

Open `src/services/api.js` and update:

```js
export const API_CONFIG = {
  API_BASE_URL: 'http://localhost:3000',
  USE_MOCK_API: false, // set to false when your backend is running
};
```

Matches your backend routes:
- `POST /user/signup`
- `POST /user/login`
- Uses `x-auth-token` header automatically (matching `verifyToken` middleware).

## Demo Credentials (Mock Mode)
- **Admin:** `admin@quickfix.com` / `admin123`
- **User:** `rahul@example.com` / `password123`
- **Worker:** `amit@worker.com` / `password123`
