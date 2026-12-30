# Assessment Scope

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## 1.5 Rules of Engagement

Rules of Engagement (RoE) represent the formal agreement between the testing team and the client organization, defining the boundaries, constraints, and expectations for the engagement. Well-crafted RoE protect both parties and ensure testing objectives are achieved without unintended consequences.

**Scope Definition**

Scope definition specifies exactly what systems, applications, and locations are included in testing. This section typically includes:

- **IP address ranges** or CIDR blocks authorized for testing
- **Domain names** and subdomains within scope
- **Application URLs** and API endpoints
- **Physical locations** for social engineering or physical testing
- **Excluded systems** explicitly out of scope, such as production critical infrastructure or third-party hosted services

Scope boundaries must be clearly documented to prevent accidental testing of unauthorized systems. Many organizations maintain "scope creep" procedures for when testing reveals unexpected assets that may warrant inclusion.

**Timing Constraints**

Timing constraints define when testing may occur. These constraints address:

- **Testing windows** (e.g., business hours only, 24/7, specific dates)
- **Blackout periods** when testing is prohibited (e.g., financial quarter-end, holiday shopping season)
- **Notification requirements** for potentially disruptive tests
- **Emergency stop procedures** for terminating testing immediately

Organizations with critical systems often restrict intensive testing to maintenance windows, while others encourage testing during peak hours to assess performance impacts under load.

**Rules of Engagement Boundaries**

Additional RoE elements include:

- **Social engineering limitations** (e.g., no phishing targeting executives, no physical trespassing)
- **Data handling requirements** for sensitive information discovered during testing
- **Evidence collection guidelines** and retention periods
- **Communication protocols** for critical findings during the engagement
- **Legal considerations** and authorization documentation

## Approval record

| Decision | Record |
| --- | --- |
| Scope | Approved systems, explicit exclusions and the accountable owner |
| Window | Start, end and time zone |
| Stop conditions | Service impact threshold and escalation contact |
| Closure | Evidence handoff and deletion confirmation |
