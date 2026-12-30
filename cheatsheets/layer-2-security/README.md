# Layer 2 Security

## Switch roles

### Map the topology

Start with a port inventory showing the connected device, expected number of addresses, VLAN, and role. Distinguish end-user ports from trunks and infrastructure links. A phone with a workstation behind it may legitimately use multiple addresses.

## Mitigation Strategies

Understanding defenses helps identify weak configurations:

### 1. ARP Spoofing Prevention
- **Dynamic ARP Inspection (DAI)** on trusted switches
- **ARP spoofing detection tools** (ArpON, Arpwatch)
- **Static ARP entries** for critical devices

### 2. MAC Flooding Protection
- **Port security** with MAC limiting
- **MAC address table** size management
- **Storm control** configuration

### 3. VLAN Hopping Prevention
- **Disable DTP** on all access ports
- **Change native VLAN** from default (VLAN 1)
- **Explicitly tag** all VLANs

### 4. STP Attack Prevention
- **BPDU Guard** on all access ports
- **Root Guard** on distribution switches
- **PortFast** only on end-user ports


## Deployment checks

### Address inspection

Confirm how the switch learns valid address bindings before enforcing inspection. Document static hosts and redundant gateways. Trust only the specific infrastructure paths required by the design.

### Port profiles

| Role | Configuration review | Evidence |
|---|---|---|
| Workstation | Explicit access mode and expected VLAN | Port profile and endpoint inventory |
| Uplink | Allowed VLANs and matching trunk settings | Configuration at both ends |
| Infrastructure | Expected spanning-tree role | Topology and root bridge records |
| Unused | Administratively disabled | Port inventory |

## Change record

Stage a change on a representative access port with a recovery path. Validate ordinary client connectivity, address assignment, and expected policy counters. Confirm platform-specific syntax with the vendor before applying a template.

```text
Switch and interface:
Expected role and connected device:
Approved change and owner:
Baseline counters:
Connectivity after change:
Rollback trigger and previous profile:
```
