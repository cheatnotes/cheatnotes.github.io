# Responsible Disclosure

> [!NOTE]
> Selected reporting and disclosure sections from the supplied web and API methodology.

## Lab Discipline and Legal Boundaries

- Do this kind of work in an isolated, offline, snapshotable VM or lab — never against a production system or anything you don't have explicit authorization to test, even when your intent is purely research. The authorization rules from Part 1 apply here just as strictly, and testing unauthorized targets risks real legal exposure (the CFAA in the US, the Computer Misuse Act in the UK, and equivalents elsewhere) regardless of intent.
- Treat anything that could crash a production service or corrupt data as requiring explicit, separate permission beyond ordinary bug bounty scope.

## Responsible Disclosure, Once You Have a Real Finding

1. Document the bug reproducibly and assess real-world impact and exploitability.
2. Contact the vendor through an actual security channel — a `security.txt` file, a PSIRT address, or a private program on HackerOne/Bugcrowd — rather than a public forum or social media.
3. Agree on a disclosure timeline. A 90-day coordinated-disclosure window (as used by Google Project Zero) is a common default, though many vendors negotiate a different window depending on complexity and how widely the product is deployed.
4. If the vendor is unresponsive after reasonable, documented attempts, escalate through a coordinating body such as CERT/CC rather than going straight to public disclosure.
5. Don't publish exploit details or working proof-of-concept code before a fix is available and users have had a realistic chance to patch.
6. Consider requesting a CVE ID through MITRE or the relevant CNA once the vendor confirms the issue — this gives downstream users a stable reference to track the fix.

## Scoring Severity: CVSS

Use the official calculator at first.org rather than eyeballing a severity. The CVSS base score comes from: Attack Vector, Attack Complexity, Privileges Required, User Interaction, Scope, and the Confidentiality/Integrity/Availability impact triad. Report both the numeric score and the full vector string (e.g. `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N`) so the reader can verify how you arrived at it, and note whether you used 3.1 or 4.0 since the two aren't directly comparable.

## Proof-of-Concept Rules

- Prove impact with the minimum action necessary — don't go further into the system or the network than needed to demonstrate the bug.
- Use your own test accounts and synthetic data; never exfiltrate or display another real user's actual personal data, even to prove an IDOR exists — describe what you *could* access instead.
- Avoid anything resembling denial-of-service unless the program's rules explicitly allow it.
- Redact sensitive values (tokens, PII, internal hostnames belonging to other customers) in every screenshot before it goes in a report.
- Stop at proof. Chaining two or three findings together to show real business impact is good practice; continuing to pivot "because you can" is scope creep and can itself violate the rules of engagement.

## Report Structure

1. **Title** — one line naming the vulnerability and the affected component.
2. **Severity** — CVSS score and full vector string.
3. **Affected endpoint/component** — exact URL, parameter, or API path.
4. **Steps to reproduce** — numbered, precise, and written so someone who has never seen the app can follow them.
5. **Proof of impact** — a screenshot or response snippet showing the result, not a full data dump.
6. **Business impact** — explained in terms specific to this target (what an attacker could actually do to this organization), not a generic description copied from the vulnerability class.
7. **Suggested remediation** — concrete, mapped to the relevant OWASP control.
