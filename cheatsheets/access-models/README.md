# Access Control Models

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## 1.1 Deep Dive: Understanding Access Control Models

Access control failures occur when applications fail to properly enforce authorization policies, allowing users to perform actions outside their intended permissions. Modern applications implement several models:

**Discretionary Access Control (DAC):** Resource owners control access (UNIX file permissions)
**Mandatory Access Control (MAC):** System-enforced policies (SELinux, AppArmor)
**Role-Based Access Control (RBAC):** Permissions assigned to roles
**Attribute-Based Access Control (ABAC):** Policies based on user/resource attributes

## Example policy for a shared folder

| Model | Who decides | Example |
| --- | --- | --- |
| DAC | File owner | The author grants a colleague read access. |
| MAC | System policy | A restricted label prevents a file from leaving its approved environment. |
| RBAC | Role administrator | Editors may publish drafts but reviewers can only comment. |
| ABAC | Policy engine | Access requires a matching project, a managed device and an active contract. |

## Review the decision

Write down the subject, action and resource for each request. Check the permission on the server for both opening a document and exporting it. When a colleague leaves the project, repeat both checks and record when access ends.
