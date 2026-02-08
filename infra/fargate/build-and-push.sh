#!/usr/bin/env bash
set -euo pipefail

# ─────────────────────────────────────────────────────────────
# EntArchBot Worker — Build Docker image and push to ECR
#
# Usage:
#   ./build-and-push.sh                  # auto-detect account/region
#   ./build-and-push.sh --tag v1.0.0     # custom tag (also pushes :latest)
#   ./build-and-push.sh --region us-west-2
# ─────────────────────────────────────────────────────────────

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_NAME="entarchbot-worker"
TAG="latest"
REGION=""
ACCOUNT_ID=""
PLATFORM="linux/amd64"

# Parse arguments
while [[ $# -gt 0 ]]; do
  case "$1" in
    --tag)
      TAG="$2"
      shift 2
      ;;
    --region)
      REGION="$2"
      shift 2
      ;;
    --account)
      ACCOUNT_ID="$2"
      shift 2
      ;;
    --platform)
      PLATFORM="$2"
      shift 2
      ;;
    *)
      echo "Unknown argument: $1"
      echo "Usage: $0 [--tag TAG] [--region REGION] [--account ACCOUNT_ID] [--platform PLATFORM]"
      exit 1
      ;;
  esac
done

# Auto-detect AWS region if not provided
if [ -z "$REGION" ]; then
  REGION=$(aws configure get region 2>/dev/null || echo "")
  if [ -z "$REGION" ]; then
    REGION="us-east-1"
    echo "⚠  No region configured, defaulting to $REGION"
  fi
fi

# Auto-detect AWS account ID if not provided
if [ -z "$ACCOUNT_ID" ]; then
  ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
fi

ECR_URI="${ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com"
FULL_URI="${ECR_URI}/${REPO_NAME}"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  EntArchBot Worker — Build & Push to ECR"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Account:   $ACCOUNT_ID"
echo "  Region:    $REGION"
echo "  Repo:      $REPO_NAME"
echo "  Tag:       $TAG"
echo "  Platform:  $PLATFORM"
echo "  Image:     $FULL_URI:$TAG"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# ── 1. Create ECR repository if it doesn't exist ────────────
echo ""
echo "▸ Ensuring ECR repository exists..."
aws ecr describe-repositories \
  --repository-names "$REPO_NAME" \
  --region "$REGION" >/dev/null 2>&1 \
|| aws ecr create-repository \
  --repository-name "$REPO_NAME" \
  --region "$REGION" \
  --image-scanning-configuration scanOnPush=true \
  --encryption-configuration encryptionType=AES256 \
  --output text
echo "  ✓ ECR repository ready: $REPO_NAME"

# ── 2. Authenticate Docker with ECR ─────────────────────────
echo ""
echo "▸ Authenticating Docker with ECR..."
aws ecr get-login-password --region "$REGION" \
  | docker login --username AWS --password-stdin "$ECR_URI"

# ── 3. Build the Docker image ───────────────────────────────
echo ""
echo "▸ Building Docker image..."
docker build \
  --platform "$PLATFORM" \
  -t "${REPO_NAME}:${TAG}" \
  -f "$SCRIPT_DIR/Dockerfile" \
  "$SCRIPT_DIR"

# ── 4. Tag the image ────────────────────────────────────────
echo ""
echo "▸ Tagging image..."
docker tag "${REPO_NAME}:${TAG}" "${FULL_URI}:${TAG}"

# Also tag as :latest if a custom tag was provided
if [ "$TAG" != "latest" ]; then
  docker tag "${REPO_NAME}:${TAG}" "${FULL_URI}:latest"
  echo "  Tagged: ${FULL_URI}:${TAG}"
  echo "  Tagged: ${FULL_URI}:latest"
else
  echo "  Tagged: ${FULL_URI}:latest"
fi

# ── 5. Push to ECR ──────────────────────────────────────────
echo ""
echo "▸ Pushing image to ECR..."
docker push "${FULL_URI}:${TAG}"

if [ "$TAG" != "latest" ]; then
  docker push "${FULL_URI}:latest"
fi

# ── Done ─────────────────────────────────────────────────────
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  ✓ Image pushed successfully!"
echo "  ${FULL_URI}:${TAG}"
if [ "$TAG" != "latest" ]; then
  echo "  ${FULL_URI}:latest"
fi
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
