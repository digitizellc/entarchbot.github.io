#!/bin/bash
set -euo pipefail

echo "=== EntArchBot Worker Starting ==="
echo "User: $USER_ID"
echo "Run:  $RUN_ID"
echo "Repo: $OUTPUT_REPO"
echo "Branch: $OUTPUT_BRANCH"
echo "Token Budget: $TOKEN_BUDGET"
echo "Auto Shutdown: $AUTO_SHUTDOWN"

# Clone the output repository
echo "Cloning output repository..."
git clone --branch "$OUTPUT_BRANCH" "https://x-access-token:${GIT_TOKEN}@github.com/${OUTPUT_REPO}.git" /app/output
cd /app/output

# Create docs directory for this run
RUN_DIR="docs/runs/${RUN_ID}"
mkdir -p "$RUN_DIR"

# Start OpenClaw gateway in the background
echo "Starting OpenClaw gateway..."
openclaw gateway --port 18789 &
GATEWAY_PID=$!
sleep 3

# Send the main architecture scan task to the agent
echo "Sending architecture scan task to main agent..."
openclaw send --agent entarchbot-main --message "
Scan and document the enterprise architecture for repository: ${OUTPUT_REPO}

Instructions:
1. Use the connected integrations to scan source code, infrastructure, and API contracts
2. Break the work into subtasks and delegate to subagents in parallel:
   - Code structure analysis per service
   - Infrastructure topology mapping
   - Data flow analysis between services
   - API contract documentation
   - Dependency mapping
3. Each subtask should produce a markdown file saved to: ${RUN_DIR}/
4. After all subtasks complete, create a master summary at: ${RUN_DIR}/ARCHITECTURE.md
5. Git commit and push all generated files
6. Token budget: ${TOKEN_BUDGET} tokens maximum

Important: Each generated markdown file should include:
- Mermaid diagrams where applicable
- Service boundaries and responsibilities
- Data flow directions with protocols
- Infrastructure dependencies
- Last updated timestamp
"

# Wait for the agent to complete
echo "Waiting for agent to complete..."
wait $GATEWAY_PID || true

# Commit and push results
echo "Committing results..."
cd /app/output
git add .
git commit -m "docs: EntArchBot run ${RUN_ID} — architecture documentation update" || echo "No changes to commit"
git push origin "$OUTPUT_BRANCH"

echo "=== EntArchBot Worker Complete ==="

# Self-terminate if configured
if [ "$AUTO_SHUTDOWN" = "true" ]; then
  echo "Auto-shutdown enabled. Exiting."
  exit 0
fi
