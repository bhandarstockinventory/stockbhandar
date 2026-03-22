# Railway + GitHub CI/CD Setup Guide

## Step 1: Initialize Git Repo
```bash
cd "Custom POS"
git init
git add .
git commit -m "feat: MVP backend — auth, products, sales, inventory, dashboard"
```

## Step 2: Create GitHub Repository
1. Go to [github.com/new](https://github.com/new)
2. Create a new repo named `custom-pos`
3. Push:
```bash
git remote add origin https://github.com/YOUR_USERNAME/custom-pos.git
git branch -M main
git push -u origin main
```

## Step 3: Set Up Railway
1. Go to [railway.app](https://railway.app) → **Login with GitHub**
2. Click **"New Project"** → **"Deploy from GitHub Repo"** → select `custom-pos`
3. Railway auto-detects the Node.js app. Set the **Root Directory** to `backend` (Settings → Root Directory → `backend`)

### Add PostgreSQL
4. In the same Railway project, click **"+ New"** → **"Database"** → **"Add PostgreSQL"**
5. Railway auto-injects `DATABASE_URL` into your backend service. No manual config needed.

### Set Environment Variables
6. Click your backend service → **"Variables"** tab → add:
   | Variable      | Value                                  |
   |---------------|----------------------------------------|
   | `JWT_SECRET`  | (generate a strong random string)      |
   | `NODE_ENV`    | `production`                           |

   > `DATABASE_URL` and `PORT` are injected by Railway automatically.

### Run Database Schema
7. In Railway, click the **PostgreSQL** service → **"Data"** tab → **"Query"**
8. Paste the contents of `backend/db/schema.sql` → Execute
9. Paste the contents of `backend/db/seed.sql` → Execute

## Step 4: Deploy
Railway deploys automatically on every `git push` to `main`. That's your **CI/CD** — zero config.

```bash
# Every future deploy is just:
git add .
git commit -m "your change"
git push
```

Railway will build and redeploy in ~30 seconds.

## Step 5: Test Live API
Your Railway service URL will look like: `https://custom-pos-production-XXXX.up.railway.app`

```bash
# Health check
curl https://YOUR-URL.up.railway.app/api/health

# Register
curl -X POST https://YOUR-URL.up.railway.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"businessName":"My Shop","name":"Owner","phone":"9876543210","password":"test123"}'

# Login
curl -X POST https://YOUR-URL.up.railway.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210","password":"test123"}'

# Use the token from login for all other requests:
# GET /api/products
# POST /api/sales
# GET /api/dashboard
```

## Local Development
```bash
cd backend
cp .env.example .env
# Edit .env with your local PostgreSQL connection string
npm install
npm run dev
```
