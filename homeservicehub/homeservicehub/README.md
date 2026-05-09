# HomeServiceHub
## CS 4333 - Team E.R.A.

---

## Test Login Credentials
| Role     | Username | Password |
|----------|----------|----------|
| Client   | RAE      | test123  |
| Provider | carlosR  | test123  |

---

## Running Locally

### 1. Set up the Database
- Go to railway.app, create a free account, provision a MySQL database
- In the Railway Query tab, paste and run the contents of `database.sql`

### 2. Run the Backend
```bash
cd backend
npm install
# Edit .env with your Railway database credentials
node server.js
```
Backend runs on http://localhost:3001

### 3. Run the Frontend
```bash
cd frontend
npm install
npm start
```
Frontend runs on http://localhost:3000

---

## Deploying to Production

### Backend → Railway
1. Push backend folder to a GitHub repo
2. Railway → New Project → Deploy from GitHub
3. Add environment variables (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET)
4. Railway gives you a live URL like: https://yourapp.up.railway.app

### Frontend → Vercel
1. Push frontend folder to a GitHub repo
2. vercel.com → New Project → Import repo
3. Add environment variable:
   REACT_APP_API_URL=https://yourapp.up.railway.app
4. Deploy — Vercel gives you a live URL

---

## Project Structure
```
homeservicehub/
├── database.sql              ← Run this in Railway first
├── backend/
│   ├── server.js             ← Express API (all routes)
│   ├── db.js                 ← MySQL connection
│   ├── .env                  ← DB credentials (fill these in)
│   └── package.json
└── frontend/
    ├── .env                  ← Set REACT_APP_API_URL here
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js            ← Main app + routing
        ├── App.css           ← All styles
        ├── index.js
        └── pages/
            ├── Login.js
            ├── Register.js
            ├── ClientDashboard.js
            ├── ProviderDashboard.js
            ├── Search.js
            └── Review.js
```
