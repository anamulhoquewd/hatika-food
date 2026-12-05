# Hatika

Hatika is a Next.js storefront backed by a versioned Hono API for user, product, and cash-on-delivery order management.

## Tech stack

- Next.js 16 with the App Router and React 19
- TypeScript
- Tailwind CSS 4 and shadcn/ui components
- Hono API routes
- MongoDB with Mongoose
- Cookie-based authentication with signed cookies and JWTs
- Cloudflare R2 and Nodemailer integrations

## Getting started

### Requirements

- Node.js compatible with the installed Next.js version
- pnpm
- A MongoDB connection string

### Install and run

```bash
pnpm install
```

Create a local environment file from the example:

```powershell
Copy-Item .env.example .env.local
```

Update the values in `.env.local` with your own development credentials. Do not commit this file or put real credentials in `.env.example`.

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

Set the variables needed by the features you use:

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string. |
| `JWT_ACCESS_SECRET` | Secret used to sign and verify access JWTs. |
| `COOKIE_SECRET` | Secret used to sign authentication cookies. |
| `ALLOWED_ORIGINS` | Comma-separated list of browser origins allowed by API CORS. |
| `NEXT_PUBLIC_API_URL` | Optional Axios API base URL. Defaults to `/api/v1` on the current origin; set an absolute URL when using a separate API host. |
| `DOMAIN` | Application URL used to build password-reset links. |
| `COOKIE_DOMAIN` | Optional cookie domain for deployments spanning subdomains. |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail credentials used to send password-reset emails. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL` | Cloudflare R2 account ID (or full HTTPS endpoint URL), API credentials, bucket name, and public base URL. |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_PHONE`, `ADMIN_NID` | Values for the initial administrator, if used by your setup process. |

Use unique, strong secrets and provider-issued credentials in each environment. `NODE_ENV` is set by Next.js.

## API

The Hono API is mounted at `/api/v1`. A health check is available at:

```text
GET /api/v1/health
```

### Users

| Method | Endpoint | Authentication |
| --- | --- | --- |
| `POST` | `/api/v1/users/log-in` | No |
| `POST` | `/api/v1/users/log-out` | No |
| `POST` | `/api/v1/users/forgot-password` | No |
| `PATCH` | `/api/v1/users/reset-password/:resetToken` | No |
| `POST` | `/api/v1/users/register` | Required |
| `GET` | `/api/v1/users` | Required |
| `GET` | `/api/v1/users/me` | Required |
| `PATCH` | `/api/v1/users/:_id` | Required |
| `DELETE` | `/api/v1/users/:_id` | Required |
| `PATCH` | `/api/v1/users/change-password` | Required |

### Products

| Method | Endpoint | Authentication |
| --- | --- | --- |
| `GET` | `/api/v1/products` | No |
| `GET` | `/api/v1/products/:productId` | No |
| `GET` | `/api/v1/products/slug/:slug` | No |
| `POST` | `/api/v1/products/register` | Required |
| `PATCH` | `/api/v1/products/:productId` | Required |
| `PATCH` | `/api/v1/products/:productId/images` | Required |
| `DELETE` | `/api/v1/products/:productId` | Required |

### Orders

| Method | Endpoint         | Authentication |
| ------ | ---------------- | -------------- |
| `POST` | `/api/v1/orders` | No             |

The public order endpoint accepts guest COD orders. Send customer and delivery
details with `items` containing product IDs, quantities, and the cart's expected
unit prices. Expected prices are used only to detect stale carts: the API
calculates the order total from current product data and checks stock before
creating the order.

Authentication uses the `accessToken` cookie. The API accepts credentials and uses the configured `ALLOWED_ORIGINS` list for CORS.

## Available scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server. |
| `pnpm build` | Create a production build. |
| `pnpm start` | Serve the production build. |
| `pnpm lint` | Run ESLint. |
| `pnpm typecheck` | Run the TypeScript compiler without emitting files. |
| `pnpm format` | Format TypeScript and TSX files with Prettier. |

## Project layout

```text
app/                 Next.js routes, layouts, and API route adapter
components/          Shared UI, admin navigation, and theme components
server/config/       MongoDB, email, and R2 configuration
server/controllers/  API request handlers
server/models/       Mongoose models
server/routes/       Hono user, product, and order routes
server/srevices/     User, product, and order service logic
server/middleware/   API authentication middleware
validations/         Request validation schemas
stores/              Client-side state stores
```
