# EntArchBot Worker — OpenClaw-based architecture documentation agent
# Runs on ECS Fargate (HIPAA-compliant private subnet)
#
# Uses the pre-built OpenClaw image from Docker Hub (alpine/openclaw)
# which ships with all OpenClaw dependencies already installed.
FROM alpine/openclaw:main

# Install git (required for committing docs to user repos)
USER root
RUN apt-get update && apt-get install -y git && rm -rf /var/lib/apt/lists/*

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
