# Network Boundaries

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## Defense Strategies: Integrating Network and Web Security

### For Developers and Architects

1. **Defense in Depth**
   - Never trust network location for authentication decisions
   - Implement end-to-end encryption (database, internal services, caches)
   - Use mutual TLS (mTLS) for service-to-service communication
   - Segment networks aggressively (microsegmentation, zero trust)

2. **Secure by Default Configuration**
   - Enforce HTTPS with HSTS preloading
   - Disable unnecessary network services
   - Implement network policies in Kubernetes/container environments
   - Default-deny firewall rules

3. **Cloud-Native Security**
   - Restrict metadata service access (IMDSv2 with session tokens)
   - Implement VPC endpoints for AWS services
   - Use private subnets with NAT for internet access
   - Enable VPC flow logs and analyze anomalies

## Review a service boundary

For each application connection, record the source service, destination, port, authentication method and log location. Compare the table against the deployed policy. Give every exception an owner and an expiry date.
