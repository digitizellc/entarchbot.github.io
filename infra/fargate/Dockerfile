# EntArchBot Worker — OpenClaw-based architecture documentation agent
# Runs on ECS Fargate (HIPAA-compliant private subnet)
FROM node:22-slim

# Install git (required for committing docs to user repos)
RUN apt-get update && apt-get install -y git python3 && rm -rf /var/lib/apt/lists/*

# Install OpenClaw
RUN npm install -g openclaw@latest

# Create workspace
WORKDIR /app

# Copy agent configuration
COPY entrypoint.sh /app/entrypoint.sh
COPY openclaw.json /app/openclaw.json
COPY AGENTS.md /app/AGENTS.md
RUN chmod +x /app/entrypoint.sh

# Environment variables injected at runtime by Fargate:
# USER_ID, RUN_ID, OUTPUT_REPO, OUTPUT_BRANCH
# TOKEN_BUDGET, AUTO_SHUTDOWN, SECRET_REFS
# ANTHROPIC_API_KEY (from SSM Parameter Store)

ENTRYPOINT ["/app/entrypoint.sh"]
