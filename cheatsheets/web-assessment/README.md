# Web Security Reviews

## Scope and agreement

### Write down the boundaries

Record the owner, approved environment, time window, permitted activities, and escalation contact. Document excluded systems, data handling rules, and stop conditions. Pause when the environment differs from the approved scope.

### Evidence handling

Use synthetic examples where possible. Remove cookies, access tokens, personal information, and customer identifiers before sharing screenshots or logs. Agree on a retention period and a restricted storage location.

## Review plan

| Area | Design evidence | Expected outcome |
|---|---|---|
| Identity | Sign-in and recovery diagrams | Sensitive changes require a verified identity |
| Permissions | Role and resource matrix | Each action has an explicit authorization policy |
| Data | Field inventory and retention schedule | Collection and storage match the intended purpose |
| Deployment | Configuration baseline | Debug output and sample services are disabled |
| Monitoring | Alert routing and runbook | Events have a named response owner |

## Reporting

### Report Structure

#### Executive Summary
```
EXECUTIVE SUMMARY
=================
- Overview of engagement
- Key findings (high-level)
- Risk ratings
- Business impact
- Strategic recommendations
- Scope and methodology summary
```

### Finding record

```text
Title:
Affected workflow and release:
Expected behavior:
Observed behavior:
User impact and supporting evidence:
Priority and rationale:
Corrective action and owner:
Verification date and outcome:
```

## Remediation

### Assign the correction

Separate the immediate containment step from the durable fix. State which team will make the change, how to verify it, and what to do if it affects normal use.

### Close the review

Repeat the agreed acceptance checks on the corrected release. Record the build identifier, expected outcome, and observed result. Distinguish verified fixes from accepted risks and unresolved items.
