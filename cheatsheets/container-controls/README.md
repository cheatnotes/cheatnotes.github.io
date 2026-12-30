# Container Security

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## Defense & Detection Techniques

### **Security Hardening**

**Container Security:**
```bash
# Run container with minimal privileges
docker run --read-only --security-opt=no-new-privileges alpine

# Drop all capabilities, add only required
docker run --cap-drop=ALL --cap-add=NET_BIND_SERVICE nginx

# Use seccomp profile
docker run --security-opt seccomp=default.json alpine

# Use AppArmor profile
docker run --security-opt apparmor=docker-default alpine
```

**Kubernetes Security:**
```yaml
# Pod Security Context
apiVersion: v1
kind: Pod
metadata:
  name: secure-pod
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 1000
    seccompProfile:
      type: RuntimeDefault
  containers:
  - name: secure-container
    image: alpine
    securityContext:
      allowPrivilegeEscalation: false
      capabilities:
        drop:
        - ALL
      readOnlyRootFilesystem: true
```

**AWS Security Hardening:**
```bash
# Enable S3 bucket encryption
aws s3api put-bucket-encryption \
  --bucket bucket-name \
  --server-side-encryption-configuration '{"Rules": [{"ApplyServerSideEncryptionByDefault": {"SSEAlgorithm": "AES256"}}]}'

# Enable S3 bucket logging
aws s3api put-bucket-logging \
  --bucket bucket-name \
  --bucket-logging-status '{"LoggingEnabled": {"TargetBucket": "log-bucket", "TargetPrefix": "logs/"}}'

# Enable CloudTrail
aws cloudtrail create-trail \
  --name security-trail \
  --s3-bucket-name log-bucket \
  --is-multi-region-trail
```

### **Detection & Monitoring**

**CloudTrail Monitoring:**
```sql
-- CloudTrail query for suspicious activities
SELECT *
FROM cloudtrail_logs
WHERE eventName IN ('CreateUser', 'CreateAccessKey', 'PutRolePolicy', 'AttachUserPolicy')
  AND userIdentity.type != 'Root'
  AND eventTime > '2024-01-01T00:00:00Z'
```

**Kubernetes Audit Logging:**
```yaml
apiVersion: audit.k8s.io/v1
kind: Policy
rules:
  - level: Metadata
    resources:
      - group: ""
        resources: ["secrets", "configmaps"]
    namespaces: ["kube-system"]
  - level: RequestResponse
    resources:
      - group: "rbac.authorization.k8s.io"
        resources: ["clusterrolebindings", "rolebindings"]
```

**Container Runtime Security:**
```bash
# Use Falco for runtime security
falco -r /etc/falco/falco_rules.yaml

# Monitor for suspicious activities
- rule: Terminal shell in container
  desc: A shell was spawned in a container
  condition: container.id != host and proc.name = bash
  output: "Shell spawned in container (user=%user.name container_id=%container.id container_name=%container.name shell=%proc.name parent=%proc.pname cmdline=%proc.cmdline)"
  priority: WARNING
```

---
