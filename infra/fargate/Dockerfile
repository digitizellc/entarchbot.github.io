# EntArchBot Worker — OpenClaw-based architecture documentation agent
# Runs on ECS Fargate (HIPAA-compliant private subnet)
#
# Uses the pre-built OpenClaw image from Docker Hub (alpine/openclaw)
# which ships with all OpenClaw dependencies already installed.
FROM alpine/openclaw:main

# Install git (repo cloning), python3 (JSON parsing), curl (GitHub API),
# and AWS CLI v2 (S3 uploads)
USER root
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
      git \
      curl \
      python3 \
      unzip \
    && curl -sL "https://awscli.amazonaws.com/awscli-exe-linux-aarch64.zip" -o /tmp/awscli.zip \
    && unzip -q /tmp/awscli.zip -d /tmp \
    && /tmp/aws/install \
    && rm -rf /tmp/aws /tmp/awscli.zip \
    && apt-get purge -y unzip \
    && apt-get autoremove -y \
    && rm -rf /var/lib/apt/lists/*

# Create workspace
WORKDIR /app

# Copy agent configuration
COPY entrypoint.sh /app/entrypoint.sh
COPY openclaw.json /app/openclaw.json
COPY AGENTS.md /app/AGENTS.md
RUN chmod +x /app/entrypoint.sh

# Environment variables injected at runtime by Fargate:
# USER_ID, RUN_ID, ORG_URL, OUTPUT_REPO, OUTPUT_BRANCH
# TOKEN_BUDGET, AUTO_SHUTDOWN, ARTIFACTS_BUCKET
# GIT_TOKEN (from SSM Parameter Store)
# ANTHROPIC_API_KEY (from SSM Parameter Store)

ENTRYPOINT ["/app/entrypoint.sh"]
