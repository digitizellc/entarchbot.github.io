#!/bin/bash
set -euo pipefail

echo "=== EntArchBot Worker Starting ==="
echo "User: $USER_ID"
echo "Run:  $RUN_ID"
echo "Org URL:  $ORG_URL"
echo "Repo: $OUTPUT_REPO"
echo "Branch: $OUTPUT_BRANCH"
echo "Token Budget: $TOKEN_BUDGET"
echo "Auto Shutdown: $AUTO_SHUTDOWN"
echo "Artifacts Bucket: $ARTIFACTS_BUCKET"

# ── Directories ───────────────────────────────────────────────
REPOS_DIR="/app/repos"
RUN_DIR="/app/docs/runs/${RUN_ID}"
SESSIONS_DIR="/app/sessions"
mkdir -p "$REPOS_DIR" "$RUN_DIR" "$SESSIONS_DIR"

# ── Clone all repos from the organization ─────────────────────
echo "Cloning all repositories from ${ORG_URL} ..."
ORG_NAME=$(echo "$ORG_URL" | sed 's|.*/||; s|\.git$||')

# Use GitHub API to list repos (works for github.com orgs)
REPO_LIST=$(curl -sf \
  -H "Authorization: token ${GIT_TOKEN}" \
  -H "Accept: application/vnd.github+json" \
  "https://api.github.com/orgs/${ORG_NAME}/repos?per_page=100&type=all" \
  | python3 -c "import sys,json; [print(r['clone_url']) for r in json.load(sys.stdin)]" 2>/dev/null || true)

if [ -z "$REPO_LIST" ]; then
  echo "WARN: GitHub API listing returned nothing — falling back to user/repos endpoint"
  REPO_LIST=$(curl -sf \
    -H "Authorization: token ${GIT_TOKEN}" \
    -H "Accept: application/vnd.github+json" \
    "https://api.github.com/users/${ORG_NAME}/repos?per_page=100&type=all" \
    | python3 -c "import sys,json; [print(r['clone_url']) for r in json.load(sys.stdin)]" 2>/dev/null || true)
fi

CLONED_REPOS=""
for REPO_URL in $REPO_LIST; do
  REPO_BASENAME=$(basename "$REPO_URL" .git)
  AUTHED_URL=$(echo "$REPO_URL" | sed "s|https://|https://${GIT_TOKEN}@|")
  echo "  Cloning ${REPO_BASENAME} ..."
  git clone --depth 1 "$AUTHED_URL" "${REPOS_DIR}/${REPO_BASENAME}" 2>/dev/null && \
    CLONED_REPOS="${CLONED_REPOS} ${REPO_BASENAME}" || \
    echo "  WARN: Failed to clone ${REPO_BASENAME}, skipping"
done

REPO_COUNT=$(echo "$CLONED_REPOS" | wc -w | tr -d ' ')
echo "Cloned ${REPO_COUNT} repositories: ${CLONED_REPOS}"

if [ "$REPO_COUNT" -eq 0 ]; then
  echo "ERROR: No repositories cloned. Exiting."
  exit 1
fi

# ── Start OpenClaw gateway ────────────────────────────────────
echo "Starting OpenClaw gateway..."
openclaw gateway --port 18789 &
GATEWAY_PID=$!
sleep 5

# ── Build the repo list for the agent prompt ──────────────────
REPO_BULLET_LIST=""
for REPO_NAME in $CLONED_REPOS; do
  REPO_BULLET_LIST="${REPO_BULLET_LIST}
- Repository: ${REPO_NAME} → Path: ${REPOS_DIR}/${REPO_NAME} → Output: ${RUN_DIR}/${REPO_NAME}-architecture.md"
done

# ── Send the orchestration task to the main agent ─────────────
echo "Sending architecture documentation task to main agent..."
openclaw send --agent entarchbot-main --timeout 1800 --message "
You are the main orchestrator for an enterprise architecture documentation run.

## Context
- Run ID: ${RUN_ID}
- organization: ${ORG_NAME}
- Token budget: ${TOKEN_BUDGET} tokens maximum
- ${REPO_COUNT} repositories have been cloned to ${REPOS_DIR}

## Repositories to document
${REPO_BULLET_LIST}

## Instructions

### Phase 1: Delegate — one subagent per repository
For EACH repository listed above, call \`sessions_spawn\` with the following parameters:
- \`task\`: A detailed prompt (see template below)
- \`label\`: \"arch-<repo-name>\"
- \`runTimeoutSeconds\`: 600
- \`cleanup\`: \"keep\"

**Subagent task template** (customise <repo-name> and <repo-path> and <output-path>):
\`\`\`
Analyse the repository at <repo-path> and produce TWO sections in a single markdown file at <output-path>:

## 1. Architecture Diagram
- Identify all services, modules, and components
- Map their relationships and boundaries
- Produce a Mermaid architecture diagram (C4 or component style)
- Describe the architecture pattern used (MVC, hexagonal, microservices, monolith, etc.)

## 2. Data Flow Diagram
- Trace how data enters the system (APIs, events, files)
- Map data transformations and handoffs between components
- Identify data stores (databases, caches, queues, S3)
- Produce a Mermaid sequence or flowchart diagram showing data flow
- Note protocols used (REST, gRPC, WebSocket, message queues)

Include a 'Last updated: <ISO timestamp>' footer.
Write the output file using the exec tool: write to <output-path>.
\`\`\`

### Phase 2: Wait and collect
After spawning ALL subagents, wait for their announce messages.
Use \`sessions_list\` periodically to check that all subagent sessions are complete.

### Phase 3: Master summary
Once ALL subagents have completed, read every generated markdown file from ${RUN_DIR}/ and create a master document at:
  ${RUN_DIR}/ARCHITECTURE.md

The master document must contain:
1. **Executive Summary** — one-paragraph overview of the entire organization's architecture
2. **Enterprise Architecture Diagram** — a top-level Mermaid diagram showing how all repositories/services relate to each other
3. **Enterprise Data Flow Diagram** — a top-level Mermaid diagram showing cross-service data flows
4. **Per-Repository Summaries** — a section for each repo linking to its detailed doc
5. **Last updated: <ISO timestamp>** footer

### Important
- Focus ONLY on Architecture and Data Flow. Skip API contracts, dependency mapping, and other doc types.
- Prioritise breadth over depth — shallow docs for all repos beat deep docs for one.
- Respect the token budget of ${TOKEN_BUDGET} tokens.
"

echo "Main agent task completed."

# ── Upload all artifacts to S3 ────────────────────────────────
S3_PREFIX="s3://${ARTIFACTS_BUCKET}/runs/${RUN_ID}"

echo "Uploading generated documentation to ${S3_PREFIX}/docs/ ..."
aws s3 cp "${RUN_DIR}/" "${S3_PREFIX}/docs/" --recursive --sse aws:kms 2>/dev/null || \
  echo "WARN: Failed to upload docs to S3"

echo "Uploading OpenClaw session files to ${S3_PREFIX}/sessions/ ..."
# OpenClaw stores transcripts under ~/.openclaw/sessions/ (or OPENCLAW_DATA_DIR)
OPENCLAW_DATA="${OPENCLAW_DATA_DIR:-${HOME}/.openclaw}"
if [ -d "${OPENCLAW_DATA}/sessions" ]; then
  aws s3 cp "${OPENCLAW_DATA}/sessions/" "${S3_PREFIX}/sessions/" --recursive --sse aws:kms 2>/dev/null || \
    echo "WARN: Failed to upload session files to S3"
fi

# Also upload any transcripts found under /app
if [ -d "${OPENCLAW_DATA}/transcripts" ]; then
  aws s3 cp "${OPENCLAW_DATA}/transcripts/" "${S3_PREFIX}/transcripts/" --recursive --sse aws:kms 2>/dev/null || \
    echo "WARN: Failed to upload transcript files to S3"
fi

# Upload a run metadata file
cat > /tmp/run-metadata.json <<METADATA
{
  "runId": "${RUN_ID}",
  "userId": "${USER_ID}",
  "orgUrl": "${ORG_URL}",
  "orgName": "${ORG_NAME}",
  "repoCount": ${REPO_COUNT},
  "repos": "$(echo $CLONED_REPOS | tr ' ' ',')",
  "outputRepo": "${OUTPUT_REPO}",
  "outputBranch": "${OUTPUT_BRANCH}",
  "tokenBudget": ${TOKEN_BUDGET},
  "completedAt": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
METADATA
aws s3 cp /tmp/run-metadata.json "${S3_PREFIX}/metadata.json" --sse aws:kms 2>/dev/null || \
  echo "WARN: Failed to upload metadata to S3"

echo "S3 upload complete."

# ── Commit and push results to output repo ────────────────────
echo "Committing results to ${OUTPUT_REPO}..."
cd /app
git clone --depth 1 -b "$OUTPUT_BRANCH" \
  "https://${GIT_TOKEN}@github.com/${OUTPUT_REPO}.git" /app/output 2>/dev/null || \
  git clone "https://${GIT_TOKEN}@github.com/${OUTPUT_REPO}.git" /app/output

cp -r "${RUN_DIR}"/* /app/output/ 2>/dev/null || true
cd /app/output
git add .
git commit -m "docs: EntArchBot run ${RUN_ID} — architecture & data flow documentation" || echo "No changes to commit"
git push origin "$OUTPUT_BRANCH" || echo "WARN: Failed to push to output repo"

echo "=== EntArchBot Worker Complete ==="

# ── Cleanup ───────────────────────────────────────────────────
kill $GATEWAY_PID 2>/dev/null || true

if [ "$AUTO_SHUTDOWN" = "true" ]; then
  echo "Auto-shutdown enabled. Exiting."
  exit 0
fi
