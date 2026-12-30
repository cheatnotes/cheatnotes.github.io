# Session Security

## Session lifecycle

### Why Session Management Matters

| Risk | Impact |
|------|--------|
| Weak session token generation | Session prediction, hijacking |
| Insecure token transmission | Man-in-the-middle (MITM) interception |
| Missing timeout controls | Session reuse by attackers |
| Fixation vulnerabilities | Attacker forces known session ID |
| Concurrent login flaws | Account takeover without logout |

### Key Areas of Testing

1. Token creation (randomness, entropy, uniqueness)
2. Token storage (secure cookies, HttpOnly, Secure flags)
3. Token transmission (HTTPS only, not in URLs)
4. Token expiration (idle timeout, absolute timeout)

### Sign-in and renewal

Use the framework’s session manager. Issue a fresh identifier after login, privilege changes, or account recovery. Keep identifiers out of URLs, application logs, and analytics events. Require HTTPS throughout the session.

## Cookie controls

### Browser boundaries

A host-only session cookie keeps unrelated subdomains outside its scope. The following header illustrates the attributes. The session manager must supply the actual value.

```http
Set-Cookie: __Host-session=<opaque-value>; Path=/; Secure; HttpOnly; SameSite=Lax
```

Choose SameSite behavior that supports the application’s sign-in flow. Keep server-side CSRF checks on state-changing requests. HttpOnly limits script access to the cookie but does not stop scripts from making authenticated requests.

## Access decisions

### Check every operation

Authentication identifies the user. Authorization decides whether that user may perform this operation on this record. Resolve the active organization from trusted membership data. Apply the same policy to downloads, exports, and background jobs.

| Event | Expected behavior |
|---|---|
| User changes role | Refresh privileges and renew the session identifier |
| Account disabled | Reject subsequent requests and invalidate active sessions |
| Shared device logout | Invalidate server state and expire the cookie |
| Inactive session | Enforce the idle limit on the server |

## Expiration and review

Set an idle timeout and an absolute maximum age. Check both on the server. A warning in the interface can help someone save their work, but a browser timer cannot enforce expiration.

Record creation, renewal, expiration, and revocation events using a separate correlation identifier. Check that support staff can investigate sign-in problems without reading live credentials.

[OWASP session management reference](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
