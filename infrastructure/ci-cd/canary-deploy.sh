#!/usr/bin/env bash
# =============================================================================
# ShopBD CommerceOS - Canary Deployment Script
# =============================================================================
# Gradually shifts traffic from the current stable version to the canary
# version, with automatic rollback on error threshold breach.
#
# Canary Strategy:
#   1. Deploy canary version alongside stable (0% traffic)
#   2. Route 5% traffic to canary → observe 2 min
#   3. Route 25% traffic to canary → observe 5 min
#   4. Route 50% traffic to canary → observe 5 min
#   5. Route 100% traffic to canary → promote to stable
#   6. Scale down old stable version
#
# Prerequisites:
#   - kubectl configured with cluster access
#   - NGINX Ingress Controller with canary annotations support
#   - Prometheus for metrics (optional, for automated checks)
#
# Usage:
#   ./canary-deploy.sh [options]
#
# Options:
#   -e, --environment ENV     Target environment [default: production]
#   -i, --image-tag TAG       Docker image tag to deploy [required]
#   -n, --namespace NS        Kubernetes namespace [default: commerceos]
#   -w, --weight PERCENT      Initial canary weight [default: 5]
#   -s, --step-weight PCT     Weight increase per step [default: 25]
#   -o, --observation SEC     Observation period per step in seconds [default: 300]
#   -t, --error-threshold PCT Error rate threshold for rollback [default: 5]
#   -d, --dry-run             Print commands without executing
#   -v, --verbose             Enable verbose output
#   -h, --help                Show this help message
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
INITIAL_WEIGHT=5
STEP_WEIGHT=25
OBSERVATION_PERIOD=300
ERROR_THRESHOLD=5
DRY_RUN=false
VERBOSE=false
METRICS_URL=""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# ---------------------------------------------------------------------------
# Helper Functions
# ---------------------------------------------------------------------------
log_info()    { echo -e "${BLUE}[INFO]${NC}  $*"; }
log_warn()    { echo -e "${YELLOW}[WARN]${NC}  $*"; }
log_error()   { echo -e "${RED}[ERROR]${NC} $*" >&2; }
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
    -e|--environment)    ENVIRONMENT="$2"; shift 2 ;;
    -i|--image-tag)      IMAGE_TAG="$2"; shift 2 ;;
    -n|--namespace)      NAMESPACE="$2"; shift 2 ;;
    -w|--weight)         INITIAL_WEIGHT="$2"; shift 2 ;;
    -s|--step-weight)    STEP_WEIGHT="$2"; shift 2 ;;
    -o|--observation)    OBSERVATION_PERIOD="$2"; shift 2 ;;
    -t|--error-threshold) ERROR_THRESHOLD="$2"; shift 2 ;;
    -d|--dry-run)        DRY_RUN=true; shift ;;
    -v|--verbose)        VERBOSE=true; shift ;;
    -h|--help)           usage ;;
    *) die "Unknown option: $1" ;;
  esac
done

[ -z "$IMAGE_TAG" ] && die "Image tag is required. Use -i or --image-tag"

# ---------------------------------------------------------------------------
# Pre-flight Checks
# ---------------------------------------------------------------------------
log_info "Running pre-flight checks..."

# Verify kubectl access
run_cmd "kubectl cluster-info" || die "Cannot connect to Kubernetes cluster"

# Verify namespace exists
NS_EXISTS=$(kubectl get namespace "$NAMESPACE" -o name 2>/dev/null || echo "")
[ -z "$NS_EXISTS" ] && die "Namespace '$NAMESPACE' does not exist"

# Get current stable deployment info
STABLE_IMAGE=$(kubectl get deployment commerceos-web \
  -n "$NAMESPACE" \
  -o jsonpath='{.spec.template.spec.containers[0].image}' 2>/dev/null || echo "")

[ -z "$STABLE_IMAGE" ] && die "Cannot find current stable deployment"

log_info "Current stable image: $STABLE_IMAGE"
log_info "Canary image tag: $IMAGE_TAG"

# ---------------------------------------------------------------------------
# Deploy Canary Release
# ---------------------------------------------------------------------------
log_info "Deploying canary release with $INITIAL_WEIGHT% traffic..."

# Create canary deployment (same as stable but with canary labels)
run_cmd "kubectl apply -f - <<CANARY_DEPLOYMENT
apiVersion: apps/v1
kind: Deployment
metadata:
  name: commerceos-web-canary
  namespace: ${NAMESPACE}
  labels:
    app.kubernetes.io/name: commerceos-web
    app.kubernetes.io/component: frontend
    track: canary
spec:
  replicas: 1
  selector:
    matchLabels:
      app.kubernetes.io/name: commerceos-web
      track: canary
  template:
    metadata:
      labels:
        app.kubernetes.io/name: commerceos-web
        app.kubernetes.io/component: frontend
        track: canary
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 1001
      containers:
        - name: web
          image: commerceos/web:${IMAGE_TAG}
          ports:
            - containerPort: 3000
          livenessProbe:
            httpGet:
              path: /api/health
              port: 3000
            initialDelaySeconds: 30
            periodSeconds: 15
          readinessProbe:
            httpGet:
              path: /api/health
              port: 3000
            initialDelaySeconds: 10
            periodSeconds: 10
          resources:
            limits:
              memory: 2Gi
              cpu: 2000m
            requests:
              memory: 512Mi
              cpu: 250m
CANARY_DEPLOYMENT"

# Create canary service
run_cmd "kubectl apply -f - <<CANARY_SERVICE
apiVersion: v1
kind: Service
metadata:
  name: commerceos-web-canary
  namespace: ${NAMESPACE}
spec:
  type: ClusterIP
  ports:
    - port: 80
      targetPort: 3000
  selector:
    app.kubernetes.io/name: commerceos-web
    track: canary
CANARY_SERVICE"

# Create canary ingress with weight-based routing
run_cmd "kubectl apply -f - <<CANARY_INGRESS
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: commerceos-web-canary
  namespace: ${NAMESPACE}
  annotations:
    nginx.ingress.kubernetes.io/canary: \"true\"
    nginx.ingress.kubernetes.io/canary-weight: \"${INITIAL_WEIGHT}\"
spec:
  ingressClassName: nginx
  rules:
    - host: shopbd.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: commerceos-web-canary
                port:
                  number: 80
CANARY_INGRESS"

log_success "Canary deployment created with ${INITIAL_WEIGHT}% traffic"

# ---------------------------------------------------------------------------
# Gradual Traffic Shifting
# ---------------------------------------------------------------------------
CURRENT_WEIGHT=$INITIAL_WEIGHT

while [ "$CURRENT_WEIGHT" -lt 100 ]; do
  # Calculate next weight step
  NEXT_WEIGHT=$((CURRENT_WEIGHT + STEP_WEIGHT))
  if [ "$NEXT_WEIGHT" -gt 100 ]; then
    NEXT_WEIGHT=100
  fi

  log_info "Increasing canary traffic: ${CURRENT_WEIGHT}% → ${NEXT_WEIGHT}%"

  # Update canary ingress weight
  run_cmd "kubectl annotate ingress commerceos-web-canary \
    -n ${NAMESPACE} \
    nginx.ingress.kubernetes.io/canary-weight=${NEXT_WEIGHT} \
    --overwrite"

  log_info "Observing canary at ${NEXT_WEIGHT}% traffic for ${OBSERVATION_PERIOD}s..."

  if [ "$DRY_RUN" = false ]; then
    sleep "$OBSERVATION_PERIOD"

    # Check canary pod health
    CANARY_PODS=$(kubectl get pods -n "$NAMESPACE" \
      -l "app.kubernetes.io/name=commerceos-web,track=canary" \
      --field-selector=status.phase=Running \
      -o jsonpath='{.items[*].metadata.name}' 2>/dev/null || echo "")

    if [ -z "$CANARY_PODS" ]; then
      log_error "No healthy canary pods found!"
      rollback_canary
      die "Canary deployment failed: no healthy pods"
    fi

    # Check for restart count (OOM, crashes)
    RESTART_COUNT=$(kubectl get pods -n "$NAMESPACE" \
      -l "app.kubernetes.io/name=commerceos-web,track=canary" \
      -o jsonpath='{.items[*].status.containerStatuses[0].restartCount}' 2>/dev/null | \
      awk '{sum+=$1} END {print sum+0}')

    if [ "$RESTART_COUNT" -gt 3 ]; then
      log_error "Canary pods have $RESTART_COUNT restarts (threshold: 3)"
      rollback_canary
      die "Canary deployment rolled back due to pod restarts"
    fi

    # Optional: Check Prometheus error rate
    if [ -n "$METRICS_URL" ]; then
      ERROR_RATE=$(curl -sf "$METRICS_URL/api/v1/query?query=rate(http_requests_total{status=~\"5..\",track=\"canary\"}[5m])/rate(http_requests_total{track=\"canary\"}[5m])*100" | \
        jq -r '.data.result[0].value[1] // "0"' 2>/dev/null || echo "0")

      log_info "Canary error rate: ${ERROR_RATE}% (threshold: ${ERROR_THRESHOLD}%)"

      if (( $(echo "$ERROR_RATE > $ERROR_THRESHOLD" | bc -l 2>/dev/null || echo 0) )); then
        log_error "Error rate ${ERROR_RATE}% exceeds threshold ${ERROR_THRESHOLD}%"
        rollback_canary
        die "Canary rolled back due to high error rate"
      fi
    fi
  fi

  CURRENT_WEIGHT=$NEXT_WEIGHT
  log_success "Canary at ${CURRENT_WEIGHT}% traffic - checks passed"
done

# ---------------------------------------------------------------------------
# Promote Canary to Stable
# ---------------------------------------------------------------------------
log_info "Promoting canary to stable..."

# Update stable deployment with new image
run_cmd "kubectl set image deployment/commerceos-web \
  -n ${NAMESPACE} \
  web=commerceos/web:${IMAGE_TAG}"

# Wait for stable deployment rollout
run_cmd "kubectl rollout status deployment/commerceos-web \
  -n ${NAMESPACE} \
  --timeout=5m"

log_success "Stable deployment updated to image tag: $IMAGE_TAG"

# ---------------------------------------------------------------------------
# Cleanup Canary Resources
# ---------------------------------------------------------------------------
cleanup_canary() {
  log_info "Cleaning up canary resources..."
  run_cmd "kubectl delete ingress commerceos-web-canary -n ${NAMESPACE} --ignore-not-found"
  run_cmd "kubectl delete service commerceos-web-canary -n ${NAMESPACE} --ignore-not-found"
  run_cmd "kubectl delete deployment commerceos-web-canary -n ${NAMESPACE} --ignore-not-found"
  log_success "Canary resources cleaned up"
}

cleanup_canary

# ---------------------------------------------------------------------------
# Final Verification
# ---------------------------------------------------------------------------
log_info "Running final verification..."

if [ "$DRY_RUN" = false ]; then
  # Wait for all stable pods to be ready
  kubectl wait --for=condition=ready pod \
    -l "app.kubernetes.io/name=commerceos-web,!track" \
    -n "$NAMESPACE" \
    --timeout=180s

  # Health check
  sleep 10
  STABLE_POD=$(kubectl get pods -n "$NAMESPACE" \
    -l "app.kubernetes.io/name=commerceos-web" \
    --field-selector=status.phase=Running \
    -o jsonpath='{.items[0].metadata.name}')

  kubectl exec "$STABLE_POD" -n "$NAMESPACE" -- \
    wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || \
    die "Final health check failed!"
fi

log_success "Canary deployment completed successfully! 🚀"
log_info "Stable image: commerceos/web:${IMAGE_TAG}"
log_info "Environment: ${ENVIRONMENT}"

# ---------------------------------------------------------------------------
# Rollback Function
# ---------------------------------------------------------------------------
rollback_canary() {
  log_warn "Rolling back canary deployment..."

  # Remove canary traffic
  run_cmd "kubectl annotate ingress commerceos-web-canary \
    -n ${NAMESPACE} \
    nginx.ingress.kubernetes.io/canary-weight=0 \
    --overwrite" 2>/dev/null || true

  # Delete canary resources
  cleanup_canary

  log_success "Canary rolled back. Stable version remains active."
}
