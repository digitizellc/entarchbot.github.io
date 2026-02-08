#!/usr/bin/env bash
set -euo pipefail

# ─────────────────────────────────────────────────────────────
# EntArchBot — Build API and deploy SAM stack
#
# Builds the TypeScript API project, then runs sam build + deploy
# using the samconfig.toml in this directory.
#
# Usage:  ./deploy.sh [env]              (default: dev)
#         ./deploy.sh dev --skip-build
# ─────────────────────────────────────────────────────────────

ENV="${1:-dev}"
SKIP_BUILD=false
for arg in "$@"; do
  [[ "$arg" == "--skip-build" ]] && SKIP_BUILD=true
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
API_DIR="$ROOT_DIR/api"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Deploying EntArchBot API stack  [env: $ENV]"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# ── 1. Build the API (TypeScript → dist/) ─────────────────────
if [ "$SKIP_BUILD" = false ]; then
  echo ""
  echo "▸ Installing API dependencies..."
  cd "$API_DIR"
  npm ci

  echo ""
  echo "▸ Building API (tsc)..."
  npm run build

  echo ""
  echo "▸ API build complete: $API_DIR/dist/"
else
  echo ""
  echo "▸ Skipping build (--skip-build)"
fi

# Verify dist exists
if [ ! -d "$API_DIR/dist" ]; then
  echo "ERROR: $API_DIR/dist not found. Run without --skip-build first."
  exit 1
fi

# ── 2. SAM build ─────────────────────────────────────────────
echo ""
echo "▸ Running sam build..."
cd "$SCRIPT_DIR"
sam build

# ── 3. SAM deploy ────────────────────────────────────────────
echo ""
echo "▸ Deploying SAM stack (config-env: $ENV)..."
sam deploy --config-env "$ENV"

# ── 4. Print stack outputs ───────────────────────────────────
STACK_NAME="entarchbot-${ENV}"
REGION=$(grep -A1 "\[${ENV}.global.parameters\]" "$SCRIPT_DIR/samconfig.toml" | grep region | cut -d'"' -f2)

echo ""
echo "▸ Fetching stack outputs..."
aws cloudformation describe-stacks \
  --stack-name "$STACK_NAME" \
  --region "$REGION" \
  --query "Stacks[0].Outputs" \
  --output table

# ── Done ──────────────────────────────────────────────────────
API_URL=$(aws cloudformation describe-stacks \
  --stack-name "$STACK_NAME" \
  --region "$REGION" \
  --query "Stacks[0].Outputs[?OutputKey=='ApiCustomUrl'].OutputValue" \
  --output text)

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  ✓ Deployed successfully!"
echo "  $API_URL"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
exit 0