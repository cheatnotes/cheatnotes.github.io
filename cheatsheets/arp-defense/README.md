# ARP Defense

## Blue Team Guide

### Detection Methods

```python
# arp_monitor.py - Detection script
#!/usr/bin/env python3
from scapy.all import *
import time

class ARPDetector:
    def __init__(self, interface="eth0"):
        self.interface = interface
        self.arp_table = {}
        self.suspicious_packets = 0
        
    def detect_arp_spoof(self, packet):
        if packet.haslayer(ARP) and packet[ARP].op == 2:  # ARP reply
            ip = packet[ARP].psrc
            mac = packet[ARP].hwsrc
            
            if ip in self.arp_table:
                if self.arp_table[ip] != mac:
                    print(f"[!] ARP SPOOFING DETECTED!")
                    print(f"    IP: {ip}")
                    print(f"    Expected MAC: {self.arp_table[ip]}")
                    print(f"    New MAC: {mac}")
                    print(f"    Attacker MAC: {packet[Ether].src}")
                    self.suspicious_packets += 1
            else:
                self.arp_table[ip] = mac
    
    def start_monitoring(self):
        print(f"[*] Monitoring ARP traffic on {self.interface}")
        sniff(iface=self.interface, 
              prn=self.detect_arp_spoof, 
              store=0)

if __name__ == "__main__":
    detector = ARPDetector()
    detector.start_monitoring()
```

### Prevention Measures

```bash
# 1. Static ARP entries
sudo arp -s 192.168.1.1 00:11:22:33:44:55

# 2. Enable ARP inspection on switches (Cisco)
conf t
ip arp inspection vlan 1
interface range gig0/1-24
ip arp inspection trust

# 3. Use DHCP snooping
ip dhcp snooping vlan 1
ip dhcp snooping

# 4. Port security on switches
interface gig0/1
switchport port-security
switchport port-security maximum 1
switchport port-security violation shutdown

# 5. Use encryption
# Always use HTTPS, SSH, VPN
# Implement 802.1X authentication
```

### Detection Commands

```bash
# Check ARP cache for anomalies
arp -a | grep -v "$(arp -n | grep gateway)"

# Monitor ARP traffic
sudo tcpdump -i eth0 arp -n -v

# Continuous ARP monitoring
watch -n 1 'arp -a'

# Check for IP conflicts
sudo arp-scan --localnet

# IDS rules (Snort)
alert arp any any -> any any (msg:"ARP spoofing detected"; 
     content:"|00 11 22 33 44 55|"; sid:1000001;)
```


## Operational review

### For Blue Team 
- Implement dynamic ARP inspection
- Use VLAN segmentation
- Monitor for ARP anomalies
- Educate users about network security
- Deploy endpoint detection solutions
- Regular security audits


A changed mapping can also result from failover or device replacement. Confirm changes against the network inventory before taking action.
