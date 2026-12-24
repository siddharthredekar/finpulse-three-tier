# FinPulse — Three-tier fintech demo

A locally runnable fintech dashboard with:
- **Frontend:** React + Vite (responsive dashboard, accounts, transactions, add-transaction form)
- **Backend:** Node.js + Express REST API
- **Database:** PostgreSQL

This is a learning/demo application. It uses fictional data and is **not** connected to a bank, payment network, or real financial accounts.

## Run locally with Docker

Requirements: Docker Desktop (or Docker Engine) and Docker Compose.

```bash
cp .env.example .env
docker compose up --build
```

Open:
- Frontend: http://localhost:8080
- Backend health: http://localhost:3000/health

The first startup creates the schema and inserts demo data automatically. To stop:

```bash
docker compose down
```

To stop and delete the local database volume (this deletes demo data):

```bash
docker compose down -v
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API/database health |
| GET | `/api/dashboard` | Summary, account and recent transaction data |
| GET | `/api/transactions` | List transactions |
| POST | `/api/transactions` | Add a transaction |
| GET | `/api/accounts` | List demo accounts |

Example:

```bash
curl http://localhost:3000/api/dashboard
```

## Project layout

```text
finpulse-three-tier/
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js
│   ├── db.js
│   └── init.sql
├── .env.example
├── .gitignore
└── docker-compose.yml
```

## How the three tiers communicate

Browser → Nginx frontend container → Express backend container → PostgreSQL container.

The browser calls `/api/...`. Nginx proxies those requests to the backend service using the Compose DNS name `backend`. The backend connects to PostgreSQL using the `DATABASE_URL` environment variable and the Compose DNS name `db`.

## Later: move the database to AWS RDS

The application is already configured to take its database connection from `DATABASE_URL`. For an RDS PostgreSQL instance:

1. Create an RDS PostgreSQL database in private subnets.
2. Configure the RDS security group to allow inbound TCP `5432` **only from the security group of the backend compute workload** (EC2/ECS/EKS), not from `0.0.0.0/0`.
3. Ensure the backend workload can route to the RDS subnets and resolve the RDS endpoint.
4. Set the backend environment variable to the RDS connection string, for example:

   ```env
   DATABASE_URL=postgresql://DB_USER:URL_ENCODED_PASSWORD@YOUR-RDS-ENDPOINT:5432/finpulse
   DB_SSL=true
   ```

5. Run the SQL in `backend/init.sql` against the RDS database once (or use a controlled migration job). Do not run the demo seed data in a production database without reviewing it.
6. Deploy the frontend and backend as separate images. Keep database credentials in AWS Secrets Manager or Kubernetes Secrets, not in Git or in the image.

For production TLS, certificate validation, backups, migrations, authentication, authorization, audit logging, rate limiting and secrets rotation must be added before handling real financial information.

## Git

```bash
git init
git add .
git commit -m "Initial FinPulse three-tier application"
git branch -M main
git remote add origin YOUR_GITHUB_OR_BITBUCKET_REPOSITORY_URL
git push -u origin main
```

Never commit `.env`. The repository includes `.gitignore` for it.
