# OWASP Risk Concepts

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## 1. Broken Access Control

Users can access resources, functions, or data they shouldn't be authorized to view or modify. This includes bypassing authorization checks, manipulating URLs, session identifiers, or API calls.

## 2. Cryptographic Failures (formerly Sensitive Data Exposure)

Failure to properly protect sensitive data at rest or in transit using encryption, leading to exposure of passwords, credit cards, health records, PII, etc.

## 3. Injection

Untrusted user input is sent to an interpreter (SQL, OS shell, LDAP, XML, etc.) as part of a command or query, allowing attackers to execute arbitrary code or access unauthorized data.

## 4. Insecure Design

Flaws in the architecture, threat model, and design phase—not implementation bugs. Missing or ineffective security controls by design.

## 5. Security Misconfiguration

Insecure default configurations, incomplete/ad-hoc configs, open cloud storage, verbose error messages, missing patches, unused features enabled.

## 6. Vulnerable and Outdated Components

Using libraries, frameworks, or dependencies with known vulnerabilities (often unpatched or end-of-life).

## 7. Identification and Authentication Failures (formerly Broken Authentication)

Flaws that allow attackers to compromise passwords, keys, session tokens, or exploit implementation bugs to assume another user's identity.

## 8. Software and Data Integrity Failures

Code and infrastructure that rely on plugins, libraries, or modules from untrusted sources or insecure CI/CD pipelines, and applications that don't verify integrity (e.g., unsigned updates, no checksums).

## 9. Security Logging and Monitoring Failures

Insufficient logging, detection, monitoring, and incident response allow attackers to remain undetected, pivot to other systems, tamper with data, or extract/destroy data.

## 10. Server-Side Request Forgery (SSRF)

A web application fetches a remote resource without validating the user-supplied URL, allowing an attacker to make the server send requests to internal systems, cloud metadata APIs, or external services.
