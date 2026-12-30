# OWASP Review Checklist

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## 1. **Broken Access Control**

**Theory:** Controls who can access what; broken when users can access resources they shouldn't.

**Review.** Can a user open only records belonging to their workspace? Keep a permission matrix and a test showing that a second workspace is denied.

## 2. **Cryptographic Failures**

**Theory:** Sensitive data exposure due to weak/no encryption.

**Review.** Where is sensitive data stored and transmitted? Record the encryption settings and the team responsible for key rotation.

## 3. **Injection**

**Theory:** Untrusted data sent to interpreter executes as commands.

**Review.** Which database calls use external input? Collect a code review showing parameter binding for values and allowlists for identifiers.

## 4. **Insecure Design**

**Theory:** Missing/ineffective security controls in design phase.

**Review.** Can one request trigger the same payment twice? Retain a diagram of the payment states and a duplicate-request test.

## 5. **Security Misconfiguration**

**Theory:** Improperly configured security settings.

**Review.** Which settings change between development and production? Attach a redacted configuration diff with debug mode disabled.

## 6. **Vulnerable Components**

**Theory:** Using components with known vulnerabilities.

**Review.** Which deployed components are unsupported? Save the dependency inventory, owners and planned replacement dates.

## 7. **Authentication Failures**

**Theory:** Weak authentication mechanisms allow credential bypass.

**Review.** What happens to active sessions after a password reset? Keep a test showing that the previous session expires.

## 8. **Software and Data Integrity**

**Theory:** Code/infra integrity failures allow unauthorized modifications.

**Review.** How does deployment verify its inputs? Record the artifact digest and the result of signature verification.

## 9. **Security Logging & Monitoring Failures**

**Theory:** Lack of logging enables undetected attacks.

**Review.** Who receives an alert after repeated access denials? Save a synthetic alert, its delivery time and the acknowledgement.

## 10. **Server-Side Request Forgery (SSRF)**

**Theory:** Application fetches external resources based on user input.

**Review.** Which destinations may the service contact? Document the outbound policy and the result of a denied redirect in a local test.
