# VKR Foods

A responsive Next.js storefront backed by a FastAPI API. The backend seeds 17 catalog products into SQLite on first startup and can use PostgreSQL through `DATABASE_URL`.

## Requirements

- Node.js 20.9 or newer and npm
- Python 3.11 or newer
- A Razorpay account and API keys for live payment checkout (optional for local browsing)

## Run locally

Open two terminals from the repository root.

### 1. Start the FastAPI backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000
```

The API docs are at <http://localhost:8000/docs>; health check: <http://localhost:8000/health>. On startup the app creates the database schema and inserts any missing seed products. SQLite is stored at `backend/vkrfoods.db` by default.

### 2. Start the Next.js frontend

```powershell
cd frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

Open <http://localhost:3000>. The shop and product pages render from the API and revalidate product data every 60 seconds.

## Configure before launch

Set these values in `backend/.env` and `frontend/.env.local`:

| Setting | Purpose |
| --- | --- |
| `SECRET_KEY` | Long random secret used to sign admin JWTs. Replace the example value. |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Admin dashboard login. Use a unique strong password. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Server-side Razorpay order creation and checkout signature verification. Use test keys first. |
| `RAZORPAY_WEBHOOK_SECRET` | Verify captured-payment webhook requests from Razorpay. |
| `WHATSAPP_NUMBER` / `NEXT_PUBLIC_WHATSAPP_NUMBER` | WhatsApp destination including country code, digits only (for example `91...`). |
| `FRONTEND_ORIGINS` | Comma-separated allowed frontend origins for API CORS. |
| `DATABASE_URL` | SQLite by default; use a PostgreSQL SQLAlchemy URL for hosted deployments. |

The checkout creates the order on the API, opens Razorpay Standard Checkout, verifies its payment signature on the server, and accepts signed `payment.captured` webhooks. Payment keys are never sent to the browser except the public key ID. Keep webhook delivery enabled and verify test, failed, cancelled and duplicate-event paths before fulfilling live orders.

## Admin dashboard

Visit <http://localhost:3000/admin> and sign in with `ADMIN_USERNAME` and `ADMIN_PASSWORD` from `backend/.env`. The dashboard can edit stock and pack prices, add products, upload JPG/PNG/WebP photos, inspect orders and update statuses, and review gifting inquiries. Image uploads are limited to 8 MB and stored in `backend/uploads` by default.

## Seed catalog

The seed routine inserts these 17 products once, preserving later admin edits:

- Millet: Roasted Ragi & Jaggery Laddu; Jowar & Dry-Fruit Laddu; Bajra & Sesame Winter Laddu; Multi-Millet Energy Laddu.
- Dry-fruit and seeds: Signature Mixed Seed & Nut Laddu; Roasted Flaxseed & Almond Laddu; Fig & Walnut Sugar-Free Laddu; Dates, Pistachio & Cashew Crunch.
- Traditional sweets: Pure Ghee Besan Laddu; Sunnundalu; Dry-Fruit Mysore Pak; Kaju Katli & Badam Barfi; Boondi & Motichoor Ghee Laddus.
- Chocolates: Pistachio Kunafa Dark Chocolate Bar; Milk Chocolate Kunafa Squares; Almond & Sea Salt Dark Chocolate Bark; Fruit & Nut Assorted Chocolate Box.

Seed prices, stock and recipe descriptions are starter content. Confirm actual prices, ingredients, allergen statements, nutrition, shelf life, photographs and the verified FSSAI number before publishing. Remote Unsplash images are art-direction placeholders; replace them with approved product photography.

## Production notes

- Configure PostgreSQL, HTTPS, secure secret management, backups, rate limiting, monitoring and persistent image storage before launch.
- Place the API behind a production reverse proxy and set exact `FRONTEND_ORIGINS`.
- Add a transactional email/SMS provider and customer-facing order status notifications if needed.
- The admin JWT is stored in browser local storage for this starter. For a high-assurance deployment, move admin auth to secure, HTTP-only cookies and add CSRF protection, login throttling and audit logging.
- Product nutrition and health-related copy should be reviewed against the final recipes and applicable labeling requirements.

