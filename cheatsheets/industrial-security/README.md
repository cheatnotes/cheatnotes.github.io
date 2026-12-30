# Industrial Security

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## Defense & Mitigation Strategies

### **Network Segmentation**

```bash
# Implement firewall rules
# Example iptables rules for OT network
iptables -A INPUT -p tcp --dport 502 -s 10.0.1.0/24 -j ACCEPT
iptables -A INPUT -p tcp --dport 502 -j DROP

# VLAN segmentation
# Separate OT from IT network
vlan 10
 name OT_NETWORK
vlan 20
 name IT_NETWORK
```

### **Access Control**

```bash
# Strong authentication
# Use certificate-based authentication for critical systems
openssl req -new -newkey rsa:2048 -days 365 -nodes -x509 \
-keyout ot_key.pem -out ot_cert.pem

# Role-based access control
# Implement least privilege principle
```

### **Monitoring & Detection**

```bash
# Network monitoring
# Use tools like Security Onion, Wazuh
suricata -c /etc/suricata/suricata.yaml -i eth0

# Anomaly detection
# Monitor for abnormal protocol behavior
# Alert on: Unusual write commands, out-of-range values, etc.
```

### **Secure Configuration**

```bash
# Change default credentials
# Disable unnecessary services
# Regular patching (where possible)
# Network segmentation
# Logging and monitoring
```
