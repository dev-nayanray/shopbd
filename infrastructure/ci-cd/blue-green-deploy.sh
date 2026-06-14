#!/usr/bin/env bash
# =============================================================================
# ShopBD CommerceOS - Blue/Green Deployment Script
# =============================================================================
# Implements a blue/green deployment strategy with zero-downtime switching.
#
# Prerequisites:
#   - kubectl configured with cluster access
#   - helm3 installed
#   - Two service slots: blue and green
#
# Usage:
#   ./blue-green-deploy.sh [options]
#
# Options:
#   -e, --environment ENV    Target environment (staging|production) [default: production]
#   -i, --image-tag TAG      Docker image tag to deploy [required]
#   -n, --namespace NS       Kubernetes namespace [default: commerceos]
#   -d, --dry-run            Print commands without executing
#   -v, --verbose            Enable verbose output
#   -h, --help               Show this help message
# =============================================================================

set -euo pipefail

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
HELM_CHART_PATH="$PROJECT_ROOT/infrastructure/helm/commerceos"

# Defaults
ENVIRONMENT="production"
IMAGE_TAG=""
NAMESPACE="commerceos"
DRY_RUN=false
VERBOSE=false
HEALTH_CHECK_URL=""
HEALTH_CHECK_RETRIES=10
HEALTH_CHECK_INTERVAL=10

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# ---------------------------------------------------------------------------
# Helper Functions
# ---------------------------------------------------------------------------
log_info()  { echo -e "${BLUE}[INFO]${NC}  $*"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
log_error() { echo -e "${RED}[ERROR]${NC} $*" >&2; }
log_success() { echo -e "${GREEN}[OK]${NC}    $*"; }

die() {
  log_error "$*"
  exit 1
}

run_cmd() {
  if [ "$DRY_RUN" = true ]; then
    log_warn "[DRY RUN] $*"
  else
    if [ "$VERBOSE" = true ]; then
      log_info "Running: $*"
    fi
    eval "$@"
  fi
}

# ---------------------------------------------------------------------------
# Parse Arguments
# ---------------------------------------------------------------------------
usage() {
  sed -n '2,/^# =====/p' "$0" | grep '^#' | sed 's/^# \?//'
  exit 0
}

while [[ $# -gt 0 ]]; do
  case $1 in
    -e|--environment) ENVIRONMENT="$2"; shift 2 ;;
    -i|--image-tag)   IMAGE_TAG="$2"; shift 2 ;;
    -n|--namespace)   NAMESPACE="$2"; shift 2 ;;
    -d|--dry-run)     DRY_RUN=true; shift ;;
    -v|--verbose)     VERBOSE=true; shift ;;
    -h|--help)        usage ;;
    *) die "Unknown option: $1" ;;
  esac
done

# Validate required args
[ -z "$IMAGE_TAG" ] && die "Image tag is required. Use -i or --image-tag"
[ -z "$NAMESPACE" ] && die "Namespace is required. Use -n or --namespace"

# ---------------------------------------------------------------------------
# Determine Current Active Slot
# ---------------------------------------------------------------------------
log_info "Determining current active deployment slot..."

CURRENT_SLOT=$(kubectl get service commerceos-web \
  -n "$NAMESPACE" \
  -o jsonpath='{.spec.selector.slot}' 2>/dev/null || echo "blue")

if [ "$CURRENT_SLOT" = "blue" ]; then
  TARGET_SLOT="green"
else
  TARGET_SLOT="blue"
fi

log_info "Current slot: $CURRENT_SLOT → Target slot: $TARGET_SLOT"

# ---------------------------------------------------------------------------
# Deploy to Target Slot
# ---------------------------------------------------------------------------
log_info "Deploying image tag '$IMAGE_TAG' to $TARGET_SLOT slot..."

run_cmd "helm upgrade --install commerceos-${TARGET_SLOT} ${HELM_CHART_PATH} \
  --namespace ${NAMESPACE} \
  --set image.tag=${IMAGE_TAG} \
  --set global.environment=${ENVIRONMENT} \
  --set global.domain=shopbd.example.com \
  --set replicaCount=3 \
  --set deploymentAnnotations.slot=${TARGET_SLOT} \
  --set podLabels.slot=${TARGET_SLOT} \
  --wait \
  --timeout=10m"

log_success "Deployment to $TARGET_SLOT slot completed"

# ---------------------------------------------------------------------------
# Health Check on Target Slot
# ---------------------------------------------------------------------------
log_info "Running health checks on $TARGET_SLOT slot..."

HEALTHY=false
for i in $(seq 1 $HEALTH_CHECK_RETRIES); do
  log_info "Health check attempt $i/$HEALTH_CHECK_RETRIES..."

  # Get a pod from the target slot
  TARGET_POD=$(kubectl get pods -n "$NAMESPACE" \
    -l "app.kubernetes.io/name=commerceos-web,slot=${TARGET_SLOT}" \
    -o jsonpath='{.items[0].metadata.name}' 2>/dev/null || echo "")

  if [ -z "$TARGET_POD" ]; then
    log_warn "No pods found in $TARGET_SLOT slot, retrying..."
    sleep "$HEALTH_CHECK_INTERVAL"
    continue
  fi

  # Check pod readiness
  POD_READY=$(kubectl get pod "$TARGET_POD" -n "$NAMESPACE" \
    -o jsonpath='{.status.conditions[?(@.type=="Ready")].status}' 2>/dev/null || echo "False")

  if [ "$POD_READY" = "True" ]; then
    # Run health check via port-forward
    HEALTH_STATUS=$(kubectl exec "$TARGET_POD" -n "$NAMESPACE" -- \
      wget --no-verbose --tries=1 --spider http://localhost:3000/api/health 2>&1 && echo "OK" || echo "FAIL")

    if [[ "$HEALTH_STATUS" == *"OK"* ]]; then
      HEALTHY=true
      log_success "Health check passed for $TARGET_SLOT slot"
      break
    fi
  fi

  log_warn "Health check not ready, waiting ${HEALTH_CHECK_INTERVAL}s..."
  sleep "$HEALTH_CHECK_INTERVAL"
done

if [ "$HEALTHY" = false ]; then
  log_error "Health checks failed for $TARGET_SLOT slot!"
  log_error "Rolling back $TARGET_SLOT deployment..."
  run_cmd "helm rollback commerceos-${TARGET_SLOT} -n ${NAMESPACE}"
  die "Deployment aborted: health checks failed"
fi

# ---------------------------------------------------------------------------
# Switch Traffic to Target Slot
# ---------------------------------------------------------------------------
log_info "Switching traffic from $CURRENT_SLOT to $TARGET_SLOT..."

run_cmd "kubectl patch service commerceos-web \
  -n ${NAMESPACE} \
  -p '{\"spec\":{\"selector\":{\"slot\":\"${TARGET_SLOT}\"}}}'"

log_success "Traffic switched to $TARGET_SLOT slot"

# ---------------------------------------------------------------------------
# Monitor for Issues (canary observation period)
# ---------------------------------------------------------------------------
OBSERVATION_PERIOD=60  # seconds
log_info "Observing $TARGET_SLOT for ${OBSERVATION_PERIOD}s..."

if [ "$DRY_RUN" = false ]; then
  sleep "$OBSERVATION_PERIOD"

  # Check for error spike
  ERROR_PODS=$(kubectl get pods -n "$NAMESPACE" \
    -l "app.kubernetes.io/name=commerceos-web,slot=${TARGET_SLOT}" \
    --field-selector=status.phase=Failed \
    -o jsonpath='{.items[*].metadata.name}' 2>/dev/null || echo "")

  if [ -n "$ERROR_PODS" ]; then
    log_error "Error pods detected in $TARGET_SLOT!"
    log_warn "Rolling back to $CURRENT_SLOT..."
    run_cmd "kubectl patch service commerceos-web \
      -n ${NAMESPACE} \
      -p '{\"spec\":{\"selector\":{\"slot\":\"${CURRENT_SLOT}\"}}}'"
    die "Rolled back due to error pods in $TARGET_SLOT"
  fi
fi

log_success "Observation period passed with no issues"

# ---------------------------------------------------------------------------
# Scale Down Old Slot (gradual)
# ---------------------------------------------------------------------------
log_info "Scaling down $CURRENT_SLOT slot..."

run_cmd "kubectl scale deployment commerceos-web \
  -n ${NAMESPACE} \
  --replicas=0 \
  --selector=slot=${CURRENT_SLOT}"

log_success "Blue/Green deployment completed successfully!"
log_info "Active slot: $TARGET_SLOT"
log_info "Image tag: $IMAGE_TAG"
log_info "Environment: $ENVIRONMENT"

# ---------------------------------------------------------------------------
# Cleanup Old Deployment (after grace period)
# ---------------------------------------------------------------------------
log_info "Cleaning up old $CURRENT_SLOT release..."
run_cmd "helm uninstall commerceos-${CURRENT_SLOT} --namespace ${NAMESPACE} || true"

log_success "Deployment complete! 🚀"
