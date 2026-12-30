# Privilege Review

> [!NOTE]
> Defensive edition adapted from the supplied security material.

## Detection & Prevention

### **Common Indicators of Compromise**
1. Unusual scheduled tasks
2. New services with suspicious binary paths
3. Registry run key modifications
4. Unexpected SSH keys in authorized_keys
5. Modified system binaries with SUID
6. New users added to administrative groups
7. Unusual network connections from system processes

## Prioritize the evidence

| Observation | First comparison | Escalation signal |
| --- | --- | --- |
| New administrator | Approved role changes | No owner or approval |
| New service | Deployment history and signed package | An unknown binary running with elevated rights |
| Changed executable permissions | Package manifest and previous inventory | Unexpected change on multiple systems |
| New login key | Named key inventory | A key retained after access should have ended |

## Close the review

Keep the original event timestamp and time zone. Record the previous and current values, reviewer and decision. For confirmed drift, restore the approved configuration through a managed change. Verify that ordinary users can still perform their work and that the extra permission is gone.
