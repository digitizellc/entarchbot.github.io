# EntArchBot

Autonomous enterprise architecture and data-flow documentation bot that works 24/7.

## Project Structure

```
EntArchBot/
├── landing/          # Marketing website (static HTML/CSS/JS)
├── portal/           # React Vite SPA — customer dashboard
├── api/              # Lambda function handlers (coming soon)
├── infra/            # AWS SAM infrastructure as code (coming soon)
└── README.md
```

## Landing Site

```bash
cd landing
python3 -m http.server 8000
# Visit http://localhost:8000
```

## Portal (React Vite + Auth0)

```bash
cd portal
cp .env.example .env     # Configure Auth0 credentials
npm install
npm run dev              # http://localhost:3000
```

### Environment Variables

| Variable | Description |
|---|---|
| `VITE_AUTH0_DOMAIN` | Auth0 tenant domain |
| `VITE_AUTH0_CLIENT_ID` | Auth0 application client ID |
| `VITE_AUTH0_AUDIENCE` | Auth0 API audience identifier |
| `VITE_API_BASE_URL` | Backend API URL |

## Tech Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS, React Router v7
- **Auth**: Auth0 (Enterprise with HIPAA BAA)
- **Backend**: AWS Lambda, API Gateway, DynamoDB
- **Bot Runtime**: ECS Fargate (OpenClaw containers)
- **Orchestration**: AWS Step Functions
- **Compliance**: HIPAA/HITRUST — encrypted at rest & in transit, audit logging, MFA enforced
