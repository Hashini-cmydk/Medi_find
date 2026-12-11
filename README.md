# MediFind

MediFind is a medicine availability app built with React, Vite, Tailwind CSS,
Express, and MongoDB. Customers can search medicine inventory and nearby
pharmacies; pharmacy owners manage stock; administrators review pharmacy
registrations and manage users.

## Requirements

- Node.js 20.19 or newer (both packages declare this engine requirement)
- npm
- MongoDB locally, or a MongoDB Atlas cluster
- A Google Maps JavaScript API key to enable interactive maps (optional)

## Local installation

Open two terminals from the project root.

### 1. Configure the backend

PowerShell:

```powershell
Copy-Item backend\.env.example backend\.env
```

macOS/Linux:

```sh
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port; defaults to `5000`. |
| `MONGODB_URI` | Yes | Local MongoDB URI or Atlas connection string. |
| `JWT_SECRET` | Yes | Private random secret of at least 32 bytes. |
| `JWT_EXPIRES_IN` | No | Token lifetime such as `1d`, `12h`, or `30m`; defaults to `1d`. |
| `CLIENT_URL` | Yes | Exact frontend origin(s), comma-separated when needed. Do not include paths. |
| `ADMIN_NAME` | For initial admin setup | Name for the administrator created by the seed command. |
| `ADMIN_EMAIL` | For initial admin setup | Email for the administrator created by the seed command. |
| `ADMIN_PASSWORD` | For initial admin setup | Password of 12–72 UTF-8 bytes for the administrator created by the seed command. |

Generate a suitable JWT secret with Node.js:

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Install dependencies, create the initial administrator, and start the API:

```sh
cd backend
npm ci
npm run seed:admin
npm run dev
```

`npm run seed:admin` is safe to rerun for an existing administrator; it will
not reset that account's password. Remove the `ADMIN_*` values from the
deployment environment after initial seeding if they are no longer needed.

The API health endpoint is `http://localhost:5000/api/health`.

### 2. Configure and start the frontend

In another terminal:

PowerShell:

```powershell
Copy-Item frontend\.env.example frontend\.env
```

macOS/Linux:

```sh
cp frontend/.env.example frontend/.env
```

Set `VITE_API_BASE_URL` to the backend API origin with the `/api` suffix.
Optionally set `VITE_GOOGLE_MAPS_API_KEY` to a restricted browser key.

```sh
cd frontend
npm ci
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). Browser location access
requires HTTPS or localhost. Without a Maps key, MediFind displays a setup
message and Google Maps directions links instead of an interactive map.

### MongoDB Atlas

1. Create an Atlas cluster and a database user with only the permissions the
   application requires for its MediFind database.
2. Add the deployed API service's outbound IP to Atlas Network Access; avoid
   broad public access rules. Use the provider's fixed egress IP or private
   networking when available.
3. Use Atlas's TLS-enabled connection string as `MONGODB_URI`. URL-encode
   special characters in the database username and password.
4. Store the URI and JWT secret in the hosting provider's secret/environment
   manager, not in source control or frontend variables.

## Tests and production build

Run the backend tests and production frontend build:

```sh
cd backend
npm test
npm audit --audit-level=moderate

cd ../frontend
npm run build
npm audit --audit-level=moderate
npm run preview
```

The frontend build is written to `frontend/dist`. `npm run preview` serves that
build locally for a production-like smoke test.

## Deployment

### Backend

- Deploy `backend` to a Node.js host with Node.js 20.19 or newer.
- Install from the lockfile with `npm ci`; start with `npm start`.
- Configure `NODE_ENV=production`, `PORT` (or the host-provided port),
  `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL`.
- Set `CLIENT_URL` to the exact HTTPS frontend origin. For more than one
  approved origin, separate origins with commas.
- Seed the administrator once against the production database using
  `npm run seed:admin` with `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`
  supplied as protected environment values. Do not expose these values to the
  frontend.
- Terminate TLS at the hosting provider or a trusted reverse proxy. Restrict
  database network access and keep backups enabled.
- Configure health checks against `/api/health`.

### Frontend

- Deploy `frontend` as a static site. Use `npm ci` as the install command and
  `npm run build` as the build command; publish `dist`.
- Set `VITE_API_BASE_URL` to the deployed HTTPS API base URL ending in `/api`.
  Vite embeds `VITE_*` values at build time, so rebuild after changing them.
- Configure the static host to serve `index.html` as the fallback for
  application routes such as `/search`, `/pharmacies/:id`, and dashboard
  routes.
- If using Google Maps, set `VITE_GOOGLE_MAPS_API_KEY` at build time. Restrict
  the key by allowed website referrers and the Maps JavaScript API in Google
  Cloud; configure billing as required by Google.

## Security and operations

- Never commit `.env` files, JWT secrets, database credentials, admin
  credentials, or unrestricted Maps keys. The repository ignore rules exclude
  local environment files while retaining `.env.example`.
- Use HTTPS for the deployed UI and API, a strong unique JWT secret, and
  restricted CORS origins.
- Keep admin account credentials out of build-time frontend variables.
- Monitor `/api/health`; it reports whether the API can see a connected
  database.

## Project layout

- `frontend/src`: React app, pages, reusable components, API services, and
  customer/pharmacy/admin route flows.
- `backend/src`: Express routes, controllers, models, validation, security
  middleware, and database configuration.
- `backend/tests`: Node.js test-runner validation and model constraint tests.
