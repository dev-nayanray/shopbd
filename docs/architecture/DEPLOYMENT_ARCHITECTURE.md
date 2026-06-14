# ShopBD CommerceOS — Deployment Architecture

> **Version:** 5.0 | **Last Updated:** 2025-03-04 | **Status:** Production

---

## Table of Contents

1. [Deployment Overview](#deployment-overview)
2. [Docker Containerization](#docker-containerization)
3. [Kubernetes Orchestration](#kubernetes-orchestration)
4. [Helm Chart Configuration](#helm-chart-configuration)
5. [Blue/Green Deployment](#bluegreen-deployment)
6. [Canary Release Process](#canary-release-process)
7. [CI/CD Pipeline](#cicd-pipeline)
8. [Rollback Procedures](#rollback-procedures)
9. [Multi-Region Deployment](#multi-region-deployment)
10. [Disaster Recovery](#disaster-recovery)

---

## Deployment Overview

CommerceOS is deployed using a **containerized, Kubernetes-orchestrated** architecture with automated CI/CD pipelines, multi-region support, and multiple deployment strategies.

```mermaid
graph TB
    subgraph "Source Code"
        Git["Git Repository<br/>main/develop/release branches"]
    end

    subgraph "CI/CD"
        GHA["GitHub Actions<br/>8-job pipeline"]
        Docker_Build["Docker Build<br/>Multi-stage"]
        Push["Push to GHCR"]
    end

    subgraph "Container Registry"
        GHCR["GitHub Container Registry<br/>ghcr.io"]
    end

    subgraph "Kubernetes Clusters"
        EKS_US["EKS US East<br/>Primary"]
        EKS_EU["EKS EU West<br/>Secondary"]
        EKS_AP["EKS AP Southeast<br/>Tertiary"]
    end

    subgraph "Infrastructure"
        TF["Terraform<br/>IaC"]
        RDS["RDS PostgreSQL"]
        Elasticache["ElastiCache Redis"]
        S3["S3 Storage"]
        CF["CloudFront CDN"]
    end

    Git --> GHA
    GHA --> Docker_Build
    Docker_Build --> Push
    Push --> GHCR
    GHCR --> EKS_US
    GHCR --> EKS_EU
    GHCR --> EKS_AP
    TF --> EKS_US
    TF --> EKS_EU
    TF --> EKS_AP
    EKS_US --> RDS
    EKS_US --> Elasticache
    EKS_US --> S3
    EKS_US --> CF
```

---

## Docker Containerization

### Multi-Stage Dockerfile

The Dockerfile (`infrastructure/docker/Dockerfile`) uses 4 stages:

```mermaid
graph LR
    subgraph "Stage 1: deps"
        D1["Node 20 Alpine"]
        D2["Production deps only"]
        D3["Prisma generate"]
    end

    subgraph "Stage 2: builder"
        B1["Full dependencies"]
        B2["Copy source"]
        B3["Prisma generate"]
        B4["npm run build<br/>Standalone output"]
    end

    subgraph "Stage 3: dev"
        DV1["Full dependencies"]
        DV2["Hot reload"]
        DV3["Port 3000"]
    end

    subgraph "Stage 4: production"
        P1["Node 20 Alpine"]
        P2["Standalone output only"]
        P3["Non-root user (1001)"]
        P4["Health check"]
    end

    D1 --> B1 --> P1
    B1 --> DV1
```

| Stage | Purpose | Base Image | Size (approx) |
|-------|---------|------------|---------------|
| `deps` | Production dependencies | node:20-alpine | ~200MB |
| `builder` | Full build | node:20-alpine | ~500MB |
| `dev` | Development | node:20-alpine | ~500MB |
| `production` | Runtime | node:20-alpine | ~150MB |

### Production Image Security

| Measure | Detail |
|---------|--------|
| **Non-root user** | `nextjs:nodejs` (UID/GID 1001) |
| **Minimal attack surface** | Standalone Next.js output only |
| **No dev dependencies** | Only production node_modules |
| **Health check** | `wget http://localhost:3000/api/health` every 15s |
| **Read-only tmp** | tmpfs for /tmp (128MB) |

### Docker Compose (Development)

Located at `infrastructure/docker/docker-compose.yml`:

| Service | Image | Port | Purpose |
|---------|-------|------|---------|
| `web` | Multi-stage build | 3000 | Next.js application |
| `redis` | redis:7-alpine | 6379 | Cache & sessions |
| `postgres` | postgres:16-alpine | 5432 | Primary database |
| `nginx` | nginx:1.25-alpine | 80/443 | Reverse proxy / SSL |

```yaml
# Key PostgreSQL performance tuning (in docker-compose.yml command):
# max_connections=200
# shared_buffers=256MB
# effective_cache_size=768MB
# work_mem=4MB
# log_min_duration_statement=200
```

---

## Kubernetes Orchestration

### Cluster Architecture

```mermaid
graph TB
    subgraph "EKS Cluster"
        subgraph "Node Group: Application"
            N1["m6i.xlarge<br/>On-demand"]
            N2["m6i.2xlarge<br/>On-demand"]
            N3["m6i.xlarge<br/>Spot"]
        end

        subgraph "Namespace: commerceos"
            DP["Deployment<br/>commerceos-web<br/>3-20 replicas"]
            SVC["Service<br/>ClusterIP:80 → 3000"]
            ING["Ingress<br/>nginx + cert-manager"]
            HPA["HPA<br/>CPU 70% / Memory 80%"]
            PDB["PDB<br/>maxUnavailable: 1"]
            CM["ConfigMap<br/>Environment vars"]
            SEC["Secrets<br/>DB, API keys"]
        end

        subgraph "Init Container"
            MIGRATE["db-migrate<br/>prisma migrate deploy"]
        end
    end

    DP --> SVC
    SVC --> ING
    HPA --> DP
    PDB --> DP
    MIGRATE --> DP
```

### Deployment Specification

| Parameter | Value |
|-----------|-------|
| **Replicas** | 3 (min), 20 (max) |
| **Strategy** | RollingUpdate (maxUnavailable: 1, maxSurge: 1) |
| **Min ready seconds** | 15 |
| **Revision history** | 10 |
| **Progress deadline** | 300s |

### Resource Limits

| Resource | Request | Limit |
|----------|---------|-------|
| **CPU** | 250m | 2000m |
| **Memory** | 512Mi | 2Gi |
| **Init container CPU** | 100m | 200m |
| **Init container memory** | 128Mi | 256Mi |

### Probes

| Probe | Path | Initial Delay | Period | Timeout | Failures |
|-------|------|---------------|--------|---------|----------|
| **Startup** | `/api/health` | 5s | 5s | 3s | 12 (60s max) |
| **Readiness** | `/api/health` | 10s | 10s | 3s | 3 |
| **Liveness** | `/api/health` | 30s | 15s | 5s | 3 |

### Pod Security

| Setting | Value |
|---------|-------|
| `runAsNonRoot` | true |
| `runAsUser` | 1001 |
| `runAsGroup` | 1001 |
| `fsGroup` | 1001 |
| `seccompProfile` | RuntimeDefault |
| `allowPrivilegeEscalation` | false |
| `capabilities.drop` | ALL |

### Topology Spread

| Constraint | Topology Key | Max Skew | When Unsatisfiable |
|-----------|-------------|----------|-------------------|
| Zone spread | `topology.kubernetes.io/zone` | 1 | DoNotSchedule |
| Node spread | `kubernetes.io/hostname` | 1 | ScheduleAnyway |

### Horizontal Pod Autoscaler

| Parameter | Value |
|-----------|-------|
| **Min replicas** | 3 |
| **Max replicas** | 20 |
| **CPU target** | 70% |
| **Memory target** | 80% |
| **Scale up stabilization** | 60s |
| **Scale down stabilization** | 300s |
| **Scale up policy** | +2 pods or +50% per 60s (max of both) |
| **Scale down policy** | -1 pod or -25% per 60s (min of both) |

---

## Helm Chart Configuration

### Chart Structure

```
infrastructure/helm/commerceos/
├── Chart.yaml          # Chart metadata
├── values.yaml         # Default values (comprehensive)
└── templates/
    ├── _helpers.tpl    # Template helpers
    ├── deployment.yaml # Deployment spec
    ├── service.yaml    # Service spec
    ├── ingress.yaml    # Ingress spec
    ├── configmap.yaml  # ConfigMap spec
    ├── secrets.yaml    # Secrets spec
    └── hpa.yaml        # HPA spec
```

### Key Values

| Value | Default | Description |
|-------|---------|-------------|
| `replicaCount` | 3 | Number of pods |
| `image.repository` | commerceos/web | Container image |
| `image.tag` | 1.0.0 | Image tag |
| `image.pullPolicy` | IfNotPresent | Pull policy |
| `service.type` | ClusterIP | Service type |
| `service.port` | 80 | Service port |
| `service.targetPort` | 3000 | Container port |
| `ingress.enabled` | true | Enable ingress |
| `ingress.className` | nginx | Ingress class |
| `hpa.enabled` | true | Enable HPA |
| `hpa.minReplicas` | 3 | Min pods |
| `hpa.maxReplicas` | 20 | Max pods |
| `pdb.enabled` | true | Enable PDB |
| `pdb.maxUnavailable` | 1 | Max unavailable pods |

### Deploying with Helm

```bash
# Install/upgrade
helm upgrade --install commerceos infrastructure/helm/commerceos \
  --namespace commerceos \
  --create-namespace \
  --set image.tag=abc1234 \
  --set global.environment=production \
  --set global.domain=shopbd.example.com \
  --wait --timeout=10m

# With custom values overlay
helm upgrade --install commerceos infrastructure/helm/commerceos \
  --namespace commerceos \
  -f values-production.yaml \
  --wait --timeout=10m
```

---

## Blue/Green Deployment

Implemented in `infrastructure/ci-cd/blue-green-deploy.sh`.

### Process Flow

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant Script as blue-green-deploy.sh
    participant K8s as Kubernetes
    participant Svc as Service

    Dev->>Script: ./blue-green-deploy.sh -i <tag>
    Script->>K8s: Check current active slot
    K8s-->>Script: Current = blue

    Note over Script: Target slot = green

    Script->>K8s: Deploy to green slot<br/>helm upgrade commerceos-green
    Script->>K8s: Wait for rollout
    K8s-->>Script: Green pods ready

    Script->>K8s: Health check on green pods
    K8s-->>Script: Health OK

    Script->>Svc: Switch traffic blue → green<br/>Patch service selector
    Note over Svc: All traffic now to green

    Script->>Script: Observe 60s for errors

    alt Errors detected
        Script->>Svc: Rollback traffic to blue
    else No errors
        Script->>K8s: Scale down blue slot
        Script->>K8s: Cleanup old blue release
    end

    Script-->>Dev: Deployment complete
```

### Blue/Green Steps

| Step | Action | Verification |
|------|--------|-------------|
| 1 | Determine current active slot (blue/green) | `kubectl get service -o jsonpath='{.spec.selector.slot}'` |
| 2 | Deploy new version to inactive slot | `helm upgrade --install commerceos-{slot}` |
| 3 | Wait for pods to be ready | `kubectl rollout status` |
| 4 | Health check on new pods | `wget http://localhost:3000/api/health` |
| 5 | Switch service selector to new slot | `kubectl patch service` |
| 6 | Observe for 60 seconds | Check for error pods |
| 7 | Scale down old slot | `kubectl scale --replicas=0` |
| 8 | Cleanup old Helm release | `helm uninstall commerceos-{old-slot}` |

### Usage

```bash
# Basic usage
./infrastructure/ci-cd/blue-green-deploy.sh -i abc1234

# With options
./infrastructure/ci-cd/blue-green-deploy.sh \
  -i abc1234 \
  -e production \
  -n commerceos \
  -v  # verbose

# Dry run
./infrastructure/ci-cd/blue-green-deploy.sh -i abc1234 -d
```

---

## Canary Release Process

Implemented in `infrastructure/ci-cd/canary-deploy.sh`.

### Canary Strategy

```mermaid
graph LR
    S0["Deploy Canary<br/>0% traffic"] --> S1["5% traffic<br/>Observe 2 min"]
    S1 -->|Pass| S2["25% traffic<br/>Observe 5 min"]
    S1 -->|Fail| R1["Rollback"]
    S2 -->|Pass| S3["50% traffic<br/>Observe 5 min"]
    S2 -->|Fail| R2["Rollback"]
    S3 -->|Pass| S4["100% traffic<br/>Promote to stable"]
    S3 -->|Fail| R3["Rollback"]
```

### Canary Implementation

| Component | Detail |
|-----------|--------|
| **Canary deployment** | Separate `commerceos-web-canary` Deployment with `track: canary` label |
| **Canary service** | Separate `commerceos-web-canary` Service |
| **Canary ingress** | NGINX Ingress with `canary: "true"` and `canary-weight` annotation |
| **Error threshold** | 5% error rate triggers automatic rollback |
| **Restart threshold** | >3 container restarts triggers rollback |
| **Metrics check** | Optional Prometheus query for error rate |

### Usage

```bash
# Basic canary deploy
./infrastructure/ci-cd/canary-deploy.sh -i abc1234

# Custom parameters
./infrastructure/ci-cd/canary-deploy.sh \
  -i abc1234 \
  -e production \
  -w 5 \          # Initial weight
  -s 25 \         # Step weight
  -o 300 \        # Observation period (seconds)
  -t 5            # Error threshold (%)
```

---

## CI/CD Pipeline

Implemented in `infrastructure/ci-cd/github-actions.yml`.

### Pipeline Overview

```mermaid
graph LR
    Lint["1. Lint + TypeCheck"] --> Tests["2. Unit Tests"]
    Tests --> Build["3. Build Next.js"]
    Build --> Docker["4. Docker Build + Push"]
    Docker --> Staging["5. Deploy Staging"]
    Staging --> Integration["6. Integration Tests"]
    Integration --> Production["7. Deploy Production"]
    Production -->|Manual| Rollback["8. Rollback"]

    style Lint fill:#3498db,color:#fff
    style Tests fill:#2ecc71,color:#fff
    style Build fill:#f39c12,color:#fff
    style Docker fill:#9b59b6,color:#fff
    style Staging fill:#1abc9c,color:#fff
    style Integration fill:#e67e22,color:#fff
    style Production fill:#e74c3c,color:#fff
    style Rollback fill:#95a5a6,color:#fff
```

### Job Details

| # | Job | Trigger | Services | Key Steps |
|---|-----|---------|----------|-----------|
| 1 | Lint & Type Check | All pushes/PRs | None | ESLint, tsc --noEmit |
| 2 | Unit Tests | After lint | PostgreSQL 16, Redis 7 | Jest with coverage |
| 3 | Build | After tests | None | `npm run build`, upload artifacts |
| 4 | Docker Build + Push | main/release branches | None | Buildx, Trivy scan, GHCR push |
| 5 | Deploy Staging | After Docker | EKS staging | Helm upgrade, health check |
| 6 | Integration Tests | After staging | None | Smoke tests, Playwright E2E |
| 7 | Deploy Production | After integration (manual approval) | EKS production | Helm upgrade, verification |
| 8 | Rollback | Manual trigger | EKS production | `kubectl rollout undo` |

### Branch Strategy

| Branch | Pipeline | Deployment |
|--------|----------|-----------|
| `develop` | Lint → Test → Build | None (PR verification) |
| `main` | Full pipeline | Staging → Production |
| `release/*` | Full pipeline | Staging → Production |

### Concurrency

- **Group**: `{workflow}-{ref}`
- **Cancel in progress**: true (newer commits supersede older runs)

### Security Scanning

| Tool | Target | Severity |
|------|--------|----------|
| **Trivy** | Docker image | CRITICAL, HIGH |
| **CodeQL** | SARIF upload | All |
| **ESLint** | Source code | All |

---

## Rollback Procedures

### Automatic Rollback Triggers

| Trigger | Strategy | Action |
|---------|----------|--------|
| Health check fails (Blue/Green) | Blue/Green | Stay on current slot, don't switch |
| Error pods detected (Blue/Green) | Blue/Green | Switch back to old slot |
| Error rate > 5% (Canary) | Canary | Set canary weight to 0, cleanup |
| Pod restarts > 3 (Canary) | Canary | Rollback canary deployment |
| Deployment fails (CI/CD) | Rolling | Kubernetes auto-reverts |

### Manual Rollback

```bash
# Method 1: GitHub Actions workflow_dispatch
# Trigger the "Rollback Production" job in GitHub Actions

# Method 2: Direct kubectl
kubectl rollout undo deployment/commerceos-web \
  --namespace commerceos

# Method 3: Helm rollback
helm rollback commerceos --namespace commerceos

# Method 4: Blue/Green switch back
kubectl patch service commerceos-web \
  -n commerceos \
  -p '{"spec":{"selector":{"slot":"blue"}}}'
```

### Rollback Verification

```bash
# Wait for pods to be ready
kubectl wait --for=condition=ready pod \
  -l app.kubernetes.io/name=commerceos-web \
  --namespace commerceos \
  --timeout=180s

# Health check
kubectl exec -n commerceos deployment/commerceos-web -- \
  wget --no-verbose --tries=3 --spider http://localhost:3000/api/health

# Check revision history
kubectl rollout history deployment/commerceos-web --namespace commerceos
```

---

## Multi-Region Deployment

### Region Architecture

```mermaid
graph TB
    subgraph "Global Traffic Manager"
        DNS["Route53 / Cloudflare<br/>Geo-based DNS routing"]
    end

    subgraph "US East (Primary)"
        US_EKS["EKS 1.29<br/>5-20 nodes"]
        US_RDS["RDS Primary<br/>Multi-AZ"]
        US_Redis["ElastiCache<br/>3 nodes"]
        US_S3["S3 Bucket<br/>Primary media"]
        US_CF["CloudFront<br/>US distribution"]
    end

    subgraph "EU West (Secondary)"
        EU_EKS["EKS 1.29<br/>3-15 nodes"]
        EU_RDS["RDS Primary<br/>Multi-AZ"]
        EU_Redis["ElastiCache<br/>2 nodes"]
        EU_S3["S3 Bucket<br/>Replicated media"]
        EU_CF["CloudFront<br/>EU distribution"]
    end

    subgraph "AP Southeast (Tertiary)"
        AP_EKS["EKS 1.29<br/>3-10 nodes"]
        AP_RDS["RDS Primary<br/>Multi-AZ"]
        AP_Redis["ElastiCache<br/>2 nodes"]
        AP_S3["S3 Bucket<br/>Replicated media"]
        AP_CF["CloudFront<br/>AP distribution"]
    end

    DNS -->|"US, CA, MX, BR"| US_EKS
    DNS -->|"GB, DE, FR, IT"| EU_EKS
    DNS -->|"SG, MY, TH, IN, JP"| AP_EKS

    US_RDS -->|"DMS CDC"| EU_RDS
    US_RDS -->|"DMS CDC"| AP_RDS
    US_S3 -->|"S3 CRR"| EU_S3
    US_S3 -->|"S3 CRR"| AP_S3
```

### Regional Specifications

| Region | Role | EKS Nodes | RDS | ElastiCache | Max RPS | Max Users |
|--------|------|-----------|-----|-------------|---------|-----------|
| **US East** | Primary | 3-20 (m6i.xlarge/2xlarge) | r6g.large, Multi-AZ, 2 replicas | r6g.large, 3 nodes | 50,000 | 100,000 |
| **EU West** | Secondary | 2-15 (m6i.xlarge/2xlarge) | r6g.large, Multi-AZ, 1 replica | r6g.large, 2 nodes | 25,000 | 50,000 |
| **AP Southeast** | Tertiary | 2-10 (m6i.xlarge) | r6g.large, Multi-AZ, 1 replica | r6g.large, 2 nodes | 15,000 | 30,000 |

### Regional Feature Flags

| Feature | US East | EU West | AP Southeast |
|---------|---------|---------|-------------|
| AI Engine | ✅ | ✅ | ✅ |
| Blockchain | ✅ | ❌ | ❌ |
| POS | ✅ | ✅ | ✅ |
| Omnichannel | ✅ | ✅ | ✅ |
| GDPR Compliance | ❌ | ✅ | ❌ |

### Data Replication

| Data Type | Method | Mode | Lag Tolerance |
|-----------|--------|------|---------------|
| **Database** | DMS CDC (logical replication) | Async | ~10s |
| **Cache** | Regional only (disposable) | N/A | Rebuild on failover |
| **Object Storage** | S3 Cross-Region Replication | Async | ~30s |
| **Search Index** | OpenSearch cross-cluster | Async | ~5s |
| **Sessions** | DynamoDB Global Table | Sync | Real-time |

---

## Disaster Recovery

### Recovery Objectives

| Metric | Target | Current |
|--------|--------|---------|
| **RPO** (Recovery Point Objective) | < 1 hour | ~5 min (async replication) |
| **RTO** (Recovery Time Objective) | < 15 minutes | ~10 min (automated failover) |

### Failover Triggers

| Trigger | Detection | Action | Automation |
|---------|-----------|--------|-----------|
| **Region outage** | All endpoints failing × 3 | DNS failover to secondary | Automatic |
| **Database failure** | DB health check failing × 3 | Promote read replica | Automatic |
| **Cache failure** | Redis failing × 5 | Enable fallback cache, restart | Automatic |
| **Elevated errors** | 5xx > 5% for 5 min | Shift 50% traffic to secondary | Automatic |
| **Latency degradation** | p99 > 2s for 5 min | Shift 25% traffic to secondary | Automatic |

### Failover Priority Chain

```mermaid
graph LR
    US["US East"] -->|Primary failover| EU["EU West"]
    EU -->|EU failover| AP["AP Southeast"]
    AP -->|AP failover| US

    EU -->|EU failover| US
    US -->|US failover| AP

    AP -->|AP failover| US
    US -->|Secondary failover| EU
```

### Recovery Procedure (Failback)

| Step | Action | Duration | Verification |
|------|--------|----------|-------------|
| 1 | Pre-warm primary region resources | 2-5 min | Instances running |
| 2 | Sync data from secondary to primary | 5-30 min | Consistency check |
| 3 | Route 10% traffic to primary (canary) | 10 min | Error rate < 1% |
| 4 | Gradually shift 100% traffic (25% steps) | 8 min | Health checks pass |
| 5 | Scale down secondary to baseline | 30 min delayed | Cost optimization |

### Backup Strategy

| Component | Method | Frequency | Retention |
|-----------|--------|-----------|-----------|
| **PostgreSQL** | RDS automated snapshots | Daily | 7 days |
| **PostgreSQL** | Point-in-time recovery | Continuous | 7 days |
| **Redis** | AOF + RDB snapshots | Every 60s | 7 days |
| **S3 Objects** | Cross-region replication | Continuous | Indefinite |
| **Kubernetes** | etcd snapshots | Daily | 7 days |
| **Secrets** | AWS Secrets Manager | On change | Versioned |

### DR Testing Schedule

| Test | Frequency | Scope |
|------|-----------|-------|
| **Database failover** | Monthly | Promote replica, verify data |
| **Region failover** | Quarterly | Full DNS switch |
| **Full DR simulation** | Semi-annually | Complete region outage simulation |
| **Backup restore** | Monthly | Restore snapshot to staging |

### DR Runbook

1. **Detect**: Automated monitoring detects failure
2. **Assess**: Determine scope (service, zone, region)
3. **Decide**: Automatic or manual failover
4. **Execute**: Failover to secondary region
5. **Verify**: Health checks, error rates, data consistency
6. **Communicate**: Status page, Slack, PagerDuty
7. **Recover**: Fix primary region
8. **Failback**: Gradually return traffic to primary
9. **Post-mortem**: Document incident, improve procedures
