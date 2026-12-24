# Digital Chok

Digital Chok connects customers with local service providers. It uses a React/Vite frontend, an Express API, and MongoDB.

## Requirements

- Node.js 20.19 or newer
- MongoDB (local or hosted)

## Local setup

1. Copy `backend/.env.example` to `backend/.env` and set the MongoDB URI and two independent, random token secrets.
2. Copy `frontend/.env.example` to `frontend/.env`.
3. Install and start the backend:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

4. In another terminal, install and start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

5. Open the Vite URL shown in the frontend terminal. The API health check is available at `http://localhost:8000/api/health`.

Generate each token secret independently with a cryptographically secure random generator. Do not commit `.env` files or reuse development secrets in production. In production, serve both apps over HTTPS and set `FRONTEND_URL` to the exact frontend origin.

## Accounts and access

- Signup supports `customer` and `provider` accounts. Both are stored in MongoDB with a hashed password and address.
- Login selects the destination from the role returned by the backend; users do not choose a role at login.
- Customer-only operations include searching, booking, cancelling eligible bookings, and reviewing a completed booking.
- Provider-only operations include editing a professional profile, managing availability and booking requests, and reading reviews.
- Review submission is limited to the customer who owns a completed booking, with one review per booking.
- The API verifies the account's current database role on authenticated requests and applies role authorization to protected routes.

## Validation

```powershell
cd backend
npm test
```

```powershell
cd frontend
npm run build
npm run lint
```

The frontend lint command may report existing lint issues outside the role-based flow; the production build and backend tests are the required baseline checks.
