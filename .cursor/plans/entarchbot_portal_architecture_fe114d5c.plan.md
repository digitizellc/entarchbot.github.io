---
name: EntArchBot Portal Architecture
overview: Design and build a HIPAA/HITRUST-compliant serverless portal on AWS using React Vite + Auth0 that handles user auth, integration management, and on-demand OpenClaw bot container orchestration — with parallel subagent task execution that commits markdown outputs to the user's git repo.
todos:
  - id: phase0-restructure
    content: "Phase 0: Move existing landing page files into landing/ folder, install ui-ux-pro-max-skill for Cursor"
    status: completed
  - id: phase1-vite
    content: "Phase 1: Scaffold React Vite portal with TypeScript and Tailwind under portal/ (using ui-ux-pro-max design system)"
    status: completed
  - id: phase1-auth
    content: "Phase 1: Build auth pages (signup/login) with Auth0 React SDK, MFA enforcement, and enterprise email validation"
    status: completed
  - id: phase1-layout
    content: "Phase 1: Build dashboard layout with sidebar navigation via React Router (dashboard, integrations, bot, usage, settings)"
    status: completed
  - id: phase2-integrations-ui
    content: "Phase 2: Build integrations page UI with cards for GitHub, GitLab, AWS, Azure, GCP, Terraform, Confluence"
    status: completed
  - id: phase2-api-lambda
    content: "Phase 2: Create Lambda API handlers for integration CRUD with Secrets Manager storage + Auth0 JWT authorizer"
    status: completed
  - id: phase2-infra-base
    content: "Phase 2: Write SAM template for API Gateway (Auth0 JWT authorizer), Lambda, DynamoDB, KMS, Secrets Manager"
    status: completed
  - id: phase3-bot-ui
    content: "Phase 3: Build bot launch page with config form, live status, and log streaming"
    status: completed
  - id: phase3-fargate
    content: "Phase 3: Create OpenClaw Dockerfile, Fargate task definition, and Step Functions workflow"
    status: completed
  - id: phase3-subagents
    content: "Phase 3: Implement OpenClaw agent config with subagent task decomposition and git commit workflow"
    status: completed
  - id: phase4-usage
    content: "Phase 4: Build token usage tracking, overage billing, and usage dashboard"
    status: completed
  - id: phase4-compliance
    content: "Phase 4: Add HIPAA compliance hardening — audit logging, CloudTrail, VPC endpoints, WAF rules, encryption verification"
    status: completed
isProject: false
---

# EntArchBot Portal — Serverless Application Architecture

## Cloud Provider Selection: AWS

AWS is the best fit for this application because:

- **HIPAA BAA coverage** for all required services: Lambda, API Gateway, Fargate, DynamoDB, S3, KMS, CloudWatch, Secrets Manager, Step Functions
- **Fargate** provides serverless container orchestration (HIPAA-eligible) — ideal for launching bot containers on demand without managing servers
- **Most mature HITRUST certification path** among cloud providers with pre-built compliance frameworks

## Authentication: Auth0 (not Cognito)

Auth0 is used instead of AWS Cognito for authentication because:

- **HIPAA BAA** available on Auth0 Enterprise plan ([Auth0 Compliance Docs](https://auth0.com/docs/secure/data-privacy-and-compliance))
- **Superior developer experience** — `@auth0/auth0-react` SDK integrates cleanly with React Vite SPA
- **Enterprise features** out-of-the-box: MFA enforcement, organization/tenant support, RBAC, SSO via SAML/OIDC
- **JWT-based** — tokens validated at API Gateway via a Lambda authorizer checking Auth0 JWKS endpoint
- Auth0 handles all user management, password policies, brute-force protection, and anomaly detection externally

## UI Framework: ui-ux-pro-max-skill

The portal UI will be built using the [ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) for design intelligence. Install via:

```
npm install -g uipro-cli
cd portal
uipro init --ai cursor
```

This provides 67 UI styles, 96 color palettes, 57 font pairings, and industry-specific reasoning rules. The skill auto-activates in Cursor when building UI components, generating a complete design system (style, colors, typography, effects, anti-patterns checklist) for each page.

---

## High-Level Architecture

```mermaid
flowchart TB
  subgraph landing [Landing Site]
    StaticSite["Static HTML/CSS/JS on CloudFront/S3"]
  end

  subgraph portal [Portal - React Vite SPA]
    ViteApp["React Vite SPA on CloudFront/S3"]
  end

  subgraph auth [Authentication]
    Auth0["Auth0 Enterprise with MFA + BAA"]
  end

  subgraph api [API Layer]
    APIGW["API Gateway REST with WAF"]
    JWTAuth["Lambda Authorizer - Auth0 JWT"]
    Lambda["Lambda Functions"]
  end

  subgraph data [Data Layer]
    DynamoDB["DynamoDB with encryption"]
    SecretsManager["Secrets Manager for API keys"]
    S3Artifacts["S3 for artifacts"]
  end

  subgraph orchestration [Bot Orchestration]
    StepFunctions["Step Functions workflow"]
    Fargate["ECS Fargate - OpenClaw Container"]
  end

  subgraph agents [OpenClaw Subagents inside Fargate]
    MainAgent["Main Agent - Orchestrator"]
    Sub1["Subagent 1 - Code Analysis"]
    Sub2["Subagent 2 - Infra Scan"]
    Sub3["Subagent 3 - Data Flow Map"]
    SubN["Subagent N..."]
  end

  subgraph output [Output]
    GitRepo["User Git Repo - markdown commits"]
  end

  ViteApp --> Auth0
  ViteApp --> APIGW
  APIGW --> JWTAuth
  JWTAuth --> Auth0
  APIGW --> Lambda
  Lambda --> DynamoDB
  Lambda --> SecretsManager
  Lambda --> StepFunctions
  StepFunctions --> Fargate
  Fargate --> MainAgent
  MainAgent --> Sub1
  MainAgent --> Sub2
  MainAgent --> Sub3
  MainAgent --> SubN
  Sub1 --> GitRepo
  Sub2 --> GitRepo
  Sub3 --> GitRepo
  SubN --> GitRepo
  MainAgent --> GitRepo
```



---

## Project Structure

```
EntArchBot/
├── README.md
│
├── landing/                      # Marketing site (moved from root)
│   ├── index.html
│   ├── styles.css
│   └── script.js
│
├── portal/                       # React Vite SPA (new)
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── index.html                # Vite entry HTML
│   │
│   ├── src/
│   │   ├── main.tsx              # React entry + Auth0Provider
│   │   ├── App.tsx               # Router setup
│   │   ├── vite-env.d.ts
│   │   │
│   │   ├── routes/               # React Router pages
│   │   │   ├── Login.tsx
│   │   │   ├── Signup.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Integrations.tsx
│   │   │   ├── Bot.tsx
│   │   │   ├── Usage.tsx
│   │   │   └── Settings.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── ui/               # Shared UI (buttons, cards, inputs)
│   │   │   ├── layout/           # Sidebar, TopNav, ProtectedRoute
│   │   │   ├── integrations/     # Integration setup cards
│   │   │   ├── bot/              # Bot launch + status panel
│   │   │   └── usage/            # Token usage charts
│   │   │
│   │   ├── lib/
│   │   │   ├── auth.ts           # Auth0 helpers + withAuthenticationRequired
│   │   │   ├── api.ts            # Axios client with Auth0 token interceptor
│   │   │   └── constants.ts
│   │   │
│   │   ├── hooks/
│   │   │   ├── useApi.ts         # Authenticated API hook
│   │   │   └── useWebSocket.ts   # Bot log streaming hook
│   │   │
│   │   └── styles/
│   │       └── index.css         # Tailwind directives + custom tokens
│   │
│   └── public/
│
├── infra/                        # Infrastructure as Code
│   ├── template.yaml             # AWS SAM / CloudFormation
│   ├── fargate/
│   │   ├── Dockerfile            # OpenClaw bot container
│   │   └── entrypoint.sh
│   └── README.md
│
└── api/                          # Lambda function handlers
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── handlers/
        │   ├── integrations.ts   # CRUD integrations
        │   ├── bot.ts            # Launch/stop/status
        │   ├── usage.ts          # Token usage tracking
        │   └── webhooks.ts       # Git webhook receivers
        ├── services/
        │   ├── secrets.ts        # Secrets Manager wrapper
        │   ├── fargate.ts        # ECS Fargate launcher
        │   └── billing.ts        # Token metering
        └── middleware/
            ├── auth.ts           # Auth0 JWT validation (JWKS)
            └── audit.ts          # HIPAA audit logging
```

---

## Portal Pages

### 1. Auth Pages (`/login`, `/signup`)

- **Auth0-powered** via `@auth0/auth0-react` SDK with `Auth0Provider` wrapping the app in `main.tsx`
- `loginWithRedirect()` for login, `loginWithRedirect({ screen_hint: 'signup' })` for signup
- Auth0 tenant configured with: mandatory MFA (HIPAA requirement), email verification, brute-force protection
- Work email validation via Auth0 Rule/Action (reject free email domains like gmail, yahoo for enterprise targeting)
- Organization name + team size collected post-signup via a custom onboarding page
- `withAuthenticationRequired` HOC on all dashboard routes for automatic redirect to login
- Auth0 Enterprise plan with BAA executed for HIPAA compliance

### 2. Dashboard (`/dashboard`)

- Overview cards: active integrations, bot status, token usage this month, remaining credits
- Recent bot activity feed (last runs, docs generated)
- Quick-launch button for the bot

### 3. Integrations Page (`/integrations`)

- Card-based UI for each integration type:
  - **Source Code**: GitHub, GitLab, Bitbucket (OAuth or PAT)
  - **Cloud/Infra**: AWS, Azure, GCP (IAM role ARN or service account key)
  - **IaC**: Terraform state backend, Pulumi
  - **Destinations**: Confluence, Notion, GitHub Wiki (for output publishing)
- Credentials stored in AWS Secrets Manager (AES-256 encrypted via KMS)
- Connection test button for each integration
- Status indicators (connected, error, expired)

### 4. Bot Launch Page (`/bot`)

- Configure scan scope (select repos, cloud accounts, scan depth)
- Set output git repo + branch for markdown commits
- Configure auto-shutdown behavior (on/off)
- Token budget cap per run
- Launch button triggers Step Functions workflow, which provisions Fargate task
- Live status: queued, scanning, generating, committing, summarizing, complete
- Real-time log streaming via CloudWatch Logs + WebSocket API
- Stop button to terminate bot mid-run

### 5. Usage Page (`/usage`)

- Monthly token credit usage chart
- Per-run token breakdown
- Overage alerts + projected cost
- Purchase additional credits flow
- Billing history

### 6. Settings (`/settings`)

- Organization profile
- Team member management
- Notification preferences
- API key management
- Audit log viewer (HIPAA requirement)

---

## Bot Execution Flow (OpenClaw on Fargate)

```mermaid
sequenceDiagram
  participant User
  participant Portal as Portal UI
  participant API as API Gateway/Lambda
  participant SF as Step Functions
  participant ECS as ECS Fargate
  participant OC as OpenClaw Main Agent
  participant SA as Subagents x N
  participant Git as User Git Repo

  User->>Portal: Click "Launch Bot"
  Portal->>API: POST /bot/launch
  API->>SF: Start execution
  SF->>ECS: Run Fargate task with OpenClaw image
  ECS->>OC: Start main agent with user config

  OC->>OC: Scan repos and infra via integrations
  OC->>OC: Break work into subtasks

  par Parallel subagent execution
    OC->>SA: Spawn subagent - code analysis
    OC->>SA: Spawn subagent - infra scan
    OC->>SA: Spawn subagent - data flow mapping
    OC->>SA: Spawn subagent - API contract analysis
  end

  SA->>Git: Commit each subtask as markdown file
  SA-->>OC: Announce results back

  OC->>OC: Summarize all outputs into master doc
  OC->>Git: Commit master architecture document
  OC->>API: Report completion + token usage
  OC->>OC: Self-terminate if configured

  API->>Portal: WebSocket status update
  Portal->>User: "Bot complete" notification
```



Inside the Fargate container, OpenClaw's `sessions_spawn` tool is used to create subagents with:

- `maxConcurrent: 8` (configurable per plan)
- Each subagent gets a focused `task` (e.g., "Analyze the order-service codebase and document its data flows")
- `runTimeoutSeconds` set to prevent runaway costs
- Subagents commit individual markdown files to the user's git repo as they complete
- Main agent waits for all announce results, then produces the master summary document

---

## HIPAA/HITRUST Compliance Architecture

### Encryption

- **At rest**: DynamoDB encryption via AWS KMS (CMK), S3 SSE-KMS, Secrets Manager AES-256
- **In transit**: TLS 1.2+ everywhere (API Gateway, CloudFront, inter-service)
- **Fargate ephemeral storage**: encrypted via platform-managed keys

### Access Control

- Auth0 with mandatory MFA for all users (enterprise plan with BAA)
- API Gateway Lambda Authorizer validating Auth0 JWTs via JWKS endpoint (`https://<tenant>.auth0.com/.well-known/jwks.json`)
- IAM roles with least-privilege for every Lambda and Fargate task
- API Gateway resource policies + WAF
- VPC with private subnets for Fargate tasks (no public IP)

### Audit Logging (6-year retention)

- CloudTrail for all API calls
- CloudWatch Logs for Lambda + Fargate (KMS-encrypted log groups)
- DynamoDB audit table for all user actions (who, what, when)
- API Gateway access logging

### Network Isolation

- Fargate tasks run in private VPC subnets
- NAT Gateway for outbound (to reach GitHub, cloud APIs)
- VPC endpoints for AWS services (DynamoDB, S3, Secrets Manager, ECR, CloudWatch)
- Security groups restricting all inbound, allowing only necessary outbound

### Secrets Management

- User API keys/credentials never stored in DynamoDB — only in Secrets Manager
- Secrets injected into Fargate at runtime via IAM task role
- Automatic rotation policies where supported

### BAA and Compliance

- AWS BAA executed covering all used services
- Auth0 Enterprise BAA executed for identity/auth layer
- HITRUST CSF controls mapped to AWS Config rules
- AWS Security Hub enabled with HIPAA standard

---

## Technology Stack

- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS + React Router v7
- **UI Design**: [ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) for design intelligence (installed via `uipro init --ai cursor`)
- **Auth**: Auth0 Enterprise (with BAA) + `@auth0/auth0-react` SDK + Lambda JWT Authorizer
- **API**: API Gateway REST + AWS Lambda (Node.js 22)
- **Database**: DynamoDB (single-table design, encrypted)
- **Secrets**: AWS Secrets Manager + KMS CMK
- **Bot Runtime**: ECS Fargate (OpenClaw Docker image)
- **Orchestration**: AWS Step Functions
- **Real-time**: API Gateway WebSocket
- **CDN/Hosting**: CloudFront + S3 (landing site + portal SPA as separate origins)
- **IaC**: AWS SAM (CloudFormation)
- **Monitoring**: CloudWatch, X-Ray, Security Hub
- **WAF**: AWS WAF on API Gateway + CloudFront


---

## Implementation Phases

**Phase 0** — Move existing landing page into `landing/` folder, install `ui-ux-pro-max-skill` for Cursor.

**Phase 1** — Scaffold React Vite portal, integrate Auth0 (`Auth0Provider`, login/signup/callback, protected routes), build dashboard layout with sidebar navigation.

**Phase 2** — Build integrations page + Lambda API with Auth0 JWT authorizer, DynamoDB, and Secrets Manager. Write SAM infra template.

**Phase 3** — Build bot launch UI, OpenClaw Fargate container, Step Functions orchestration, and subagent git-commit workflow.

**Phase 4** — Token usage tracking, overage billing, and HIPAA compliance hardening (audit logs, CloudTrail, VPC endpoints, WAF).

### Auth0 Integration Details (React Vite)

Key packages: `@auth0/auth0-react`

```tsx
// main.tsx — Auth0Provider wrapping the app
import { Auth0Provider } from '@auth0/auth0-react';

<Auth0Provider
  domain={import.meta.env.VITE_AUTH0_DOMAIN}
  clientId={import.meta.env.VITE_AUTH0_CLIENT_ID}
  authorizationParams={{
    redirect_uri: window.location.origin + '/callback',
    audience: import.meta.env.VITE_AUTH0_AUDIENCE,
  }}
>
  <App />
</Auth0Provider>
```

```tsx
// hooks/useApi.ts — Attach Auth0 token to API calls
import { useAuth0 } from '@auth0/auth0-react';

export const useApi = () => {
  const { getAccessTokenSilently } = useAuth0();
  const call = async (url: string, options?: RequestInit) => {
    const token = await getAccessTokenSilently();
    return fetch(url, {
      ...options,
      headers: { ...options?.headers, Authorization: `Bearer ${token}` },
    });
  };
  return { call };
};
```

```ts
// api/src/middleware/auth.ts — Lambda authorizer validating Auth0 JWT
// Uses jwks-rsa + jsonwebtoken to verify tokens against Auth0 JWKS endpoint
```