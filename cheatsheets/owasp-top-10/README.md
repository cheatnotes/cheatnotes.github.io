# OWASP Top 10

## The 2021 categories

This guide follows the 2021 edition used in the supplied notes. Use the category numbers to organize findings and record the actual affected workflow separately.

## Identity and access

### A01 · Broken access control

Apply an authorization check on the server for each resource and action. In a multi-tenant system, scope records to the active organization. Keep a permission matrix with examples for members, managers, and removed users.

### A07 · Identification and authentication failures

Use a maintained identity provider, protect recovery flows, and revoke sessions after account compromise. Review sign-in and recovery as one system.

## Data and design

### A02 · Cryptographic failures

Inventory sensitive fields, backups, and logs. Record which service owns each key, where it is stored, and how to rotate it. Minimize unnecessary collection.

### A03 · Injection

Keep SQL structure fixed and bind values separately. Choose identifiers from an application-defined set. Never turn form input into a command string.

### A04 · Insecure design

For each sensitive workflow, write down what must always hold. For example, a refund must not exceed the settled payment. Enforce the rule even when two requests arrive together.

## Deployment and dependencies

### A05 · Security misconfiguration

Maintain a reviewed production baseline. Disable sample apps and debug output, restrict management interfaces, and compare releases with that baseline.

### A06 · Vulnerable and outdated components

Inventory runtime and build dependencies. Assign update ownership and track the actual deployed version after a fix.

### A08 · Software and data integrity failures

Protect build credentials, review changes to automation, and verify release artifacts before deployment. Separate build and approval responsibilities.

## Visibility and connections

### A09 · Security logging and monitoring failures

Log important access decisions with timestamps and correlation IDs. Check that a synthetic alert reaches the right person without including secrets.

### A10 · Server-side request forgery

Prefer a fixed set of service destinations. Restrict outbound access at the network layer, handle redirects explicitly, and keep internal service credentials separate.

## Review record

```text
Category and version:
Affected workflow:
Expected policy:
Observed result and business impact:
Owner and planned correction:
Retest result and evidence:
```

[OWASP Top 10, 2021 edition](https://top10.owasp.org/2021/)
