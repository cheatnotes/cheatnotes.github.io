# Layered Defenses

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## Defense & Mitigation Strategies

### **Network Defense**

```bash
# Monitor for LLMNR/NBT-NS poisoning
# Disable LLMNR and NBT-NS
# Use PowerShell logging
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-PowerShell/Operational'; Id=4104} | Select-Object TimeCreated, Message

# Monitor for Kerberoasting
# Set account: "Account is sensitive and cannot be delegated"
# Monitor Event ID 4769 with encryption type 0x17
```

### **Web Application Defense**

```bash
# SQL Injection prevention
# Use parameterized queries
# Implement WAF
# Regular security testing

# XXE prevention
# Disable external entity processing
# Use secure XML parsers
# Input validation
```

### **Physical Security Defense**

```bash
# USB device control
# Implement device whitelisting
# Disable AutoRun
# Use Group Policy to restrict USB devices

# Monitor for unusual GPO changes
# Use Advanced Audit Policy
# Monitor Event ID 5136, 5141
```

### **OT Security Defense**

```bash
# Network segmentation
# Separate OT from IT networks
# Use industrial firewalls
# Monitor for protocol anomalies

# Default credential elimination
# Change all default passwords
# Implement strong authentication
# Regular credential audits
```
