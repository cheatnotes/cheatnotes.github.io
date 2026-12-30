# Security Tool Controls

> [!NOTE]
> Defensive edition adapted from the supplied security material.

## Decide which tools belong in the environment

Use the tool category to decide who owns the installation, what approval it needs and how to protect its output. A program name alone does not establish that a security incident occurred.

| Category in the reference | Owner to consult | Evidence to retain |
| --- | --- | --- |
| Assessment frameworks | Security lead | Approved project and time window |
| Database assessment software | Database owner | Test environment and sanitized findings |
| Credential auditing utilities | Identity team | Access approval and aggregate results |
| Packet utilities | Network team | Interface, capture interval and retention date |
| Compatibility layers | Endpoint team | Package origin and installed version |

## Reconcile an unexpected installation

1. Record the host, package version, installation date and responsible account.
2. Compare the record with the approved software inventory and change calendar.
3. Check whether the owner recognizes the installation and whether it is still needed.
4. Escalate unexplained activity through the incident process. Preserve original logs before removing software.

## Protect the report

Keep raw evidence in restricted storage. A ticket should contain a finding, an owner, a due date and a reference to the evidence. Remove secrets, personal identifiers and packet contents from routine status reports.

### Example handoff

An assessment package remains on a lab workstation after a project ends. The endpoint owner confirms the approved window, archives the project report, removes the package under the change record and verifies the next inventory snapshot.
