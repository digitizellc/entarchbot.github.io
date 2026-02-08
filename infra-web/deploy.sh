#!/usr/bin/env bash
set -euo pipefail

# ─────────────────────────────────────────────────────────────
# EntArchBot — Deploy static web portal
# Usage:  ./deploy.sh [env]        (default: dev)
#         ./deploy.sh dev --skip-build
# ─────────────────────────────────────────────────────────────

ENV="${1:-dev}"
SKIP_BUILD=false
for arg in "$@"; do
  [[ "$arg" == "--skip-build" ]] && SKIP_BUILD=true
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
PORTAL_DIR="$ROOT_DIR/portal"
INFRA_WEB_DIR="$SCRIPT_DIR"
STACK_NAME="entarchbot-${ENV}-web"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Deploying EntArchBot web portal  [env: $ENV]"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# ── 1. Build the portal ──────────────────────────────────────
if [ "$SKIP_BUILD" = false ]; then
  echo ""
  echo "▸ Installing portal dependencies..."
  cd "$PORTAL_DIR"
  npm ci

  echo ""
  echo "▸ Building portal..."
  npm run build
else
  echo ""
  echo "▸ Skipping build (--skip-build)"
fi

# Verify dist exists
if [ ! -d "$PORTAL_DIR/dist" ]; then
  echo "ERROR: $PORTAL_DIR/dist not found. Run without --skip-build first."
  exit 1
fi

# # ── 2. Deploy SAM stack (CloudFront + S3 + ACM + DNS) ────────
# echo ""
# echo "▸ Deploying CloudFormation stack: $STACK_NAME"
# cd "$INFRA_WEB_DIR"
# sam build
# sam deploy --config-env "$ENV"

# ── 3. Get stack outputs ──────────────────────────────────────
echo ""
echo "▸ Fetching stack outputs..."
BUCKET_NAME=$(aws cloudformation describe-stacks \
  --stack-name "$STACK_NAME" \
  --region us-east-1 \
  --query "Stacks[0].Outputs[?OutputKey=='WebsiteBucketName'].OutputValue" \
  --output text)

DISTRIBUTION_ID=$(aws cloudformation describe-stacks \
  --stack-name "$STACK_NAME" \
  --region us-east-1 \
  --query "Stacks[0].Outputs[?OutputKey=='CloudFrontDistributionId'].OutputValue" \
  --output text)

echo "  Bucket:       $BUCKET_NAME"
echo "  Distribution: $DISTRIBUTION_ID"

# ── 4. Sync dist to S3 ───────────────────────────────────────
echo ""
echo "▸ Uploading portal/dist to s3://$BUCKET_NAME..."
aws s3 sync "$PORTAL_DIR/dist/" "s3://$BUCKET_NAME/" \
  --delete \
  --region us-east-1

# ── 5. Invalidate CloudFront cache ───────────────────────────
echo ""
echo "▸ Invalidating CloudFront cache..."
INVALIDATION_ID=$(aws cloudfront create-invalidation \
  --distribution-id "$DISTRIBUTION_ID" \
  --paths "/*" \
  --query "Invalidation.Id" \
  --output text)

echo "  Invalidation: $INVALIDATION_ID"

# ── Done ──────────────────────────────────────────────────────
WEBSITE_URL=$(aws cloudformation describe-stacks \
  --stack-name "$STACK_NAME" \
  --region us-east-1 \
  --query "Stacks[0].Outputs[?OutputKey=='WebsiteUrl'].OutputValue" \
  --output text)

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  ✓ Deployed successfully!"
echo "  $WEBSITE_URL"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
