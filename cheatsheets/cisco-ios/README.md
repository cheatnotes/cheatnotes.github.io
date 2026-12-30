# Cisco IOS Cheatsheet — Detailed Edition

**Author:** [Abdul Wahab Junaid](https://github.com/aw-junaid) (`aw-junaid`) · Offensive Security Researcher · Quantum Cryptography Analyst · Network Engineer

🌐 [awjunaid.com](https://awjunaid.com) · 💼 [LinkedIn](https://www.linkedin.com/in/aw-junaid) · 🐙 [GitHub](https://github.com/aw-junaid) · 📫 <awjunaid@proton.me>

© 2026 Abdul Wahab Junaid. All rights reserved.

> **How to read this file.** Every figure is a ` ```d3 ` block that draws into `container` (no imports, no external files). They render in viewers that support this convention; github.com shows them as plain code. CLI examples are in ` ```text ` blocks. Math uses `$...$` / `$$...$$` LaTeX.
>
> Legend used in headings: 🟢 concept · 🔵 command/table · 🔴 key mechanism · 💡 tip · 🧮 worked example · ⚠️ caution
>
> Scope: Cisco IOS / IOS-XE routers and Catalyst switches at CCNA level. Command output varies a little between platforms and versions; every address used here comes from the **reference lab** in §1.5 or from documentation ranges. Only configure devices you own or are authorised to manage.

---

## Table of contents

1. [CLI Basics and Device Setup](#1-cli-basics-and-device-setup) — IOS modes, shortcuts, memory, hardening, SSH, reference lab
2. [Interfaces and Switching](#2-interfaces-and-switching) — interfaces, VLANs, trunks, inter-VLAN routing, STP, EtherChannel, port security
3. [Routing](#3-routing) — routing table, static routes, administrative distance, OSPF, EIGRP, HSRP, IPv6
4. [IP Services](#4-ip-services) — DHCP, NAT/PAT, NTP, syslog, CDP/LLDP, SNMP
5. [Security](#5-security) — ACLs, hardening checklist
6. [Verification and Troubleshooting](#6-verification-and-troubleshooting)
7. [Quick Reference](#7-quick-reference)

---

# 1. CLI Basics and Device Setup

## 1.1 🟢 IOS command modes

The IOS command-line interface is organised in **modes**. The prompt tells you where you are, and which commands exist depends on the mode.

```d3
var W = 880, H = 462;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var mk = {};
function marker(c) {
  var id = "m" + c.replace("#", "");
  if (!mk[id]) {
    svg.append("defs").append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5)
      .attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", c);
    mk[id] = 1;
  }
  return "url(#" + id + ")";
}
function arrow(x1, y1, x2, y2, c) {
  svg.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2).attr("stroke", c).attr("stroke-width", 2).attr("marker-end", marker(c));
}
var main = [
  { t: "User EXEC", p: "Router>", h: "limited, mostly view-only commands", c: "#e8f3e6", y: 40 },
  { t: "Privileged EXEC", p: "Router#", h: "all show / debug / copy / reload", c: "#fff4d9", y: 175 },
  { t: "Global configuration", p: "Router(config)#", h: "changes apply to the whole device", c: "#e3eefa", y: 310 }
];
main.forEach(function (m) {
  svg.append("rect").attr("x", 30).attr("y", m.y).attr("width", 300).attr("height", 76).attr("rx", 10).attr("fill", m.c).attr("stroke", "#444").attr("stroke-width", 1.6);
  svg.append("text").attr("x", 180).attr("y", m.y + 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text(m.t);
  svg.append("text").attr("x", 180).attr("y", m.y + 46).attr("text-anchor", "middle").attr("font-family", "monospace").attr("font-size", 14).text(m.p);
  svg.append("text").attr("x", 180).attr("y", m.y + 64).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text(m.h);
});
arrow(80, 118, 80, 172, "#2b6cb0"); arrow(270, 172, 270, 118, "#c05621");
svg.append("text").attr("x", 90).attr("y", 150).attr("font-family", "monospace").attr("font-size", 12).attr("fill", "#2b6cb0").text("enable");
svg.append("text").attr("x", 280).attr("y", 150).attr("font-family", "monospace").attr("font-size", 12).attr("fill", "#c05621").text("disable");
arrow(80, 253, 80, 307, "#2b6cb0"); arrow(270, 307, 270, 253, "#c05621");
svg.append("text").attr("x", 90).attr("y", 285).attr("font-family", "monospace").attr("font-size", 11).attr("fill", "#2b6cb0").text("configure terminal");
svg.append("text").attr("x", 280).attr("y", 285).attr("font-family", "monospace").attr("font-size", 12).attr("fill", "#c05621").text("end · Ctrl+Z");
var subs = [
  ["interface g0/0", "Router(config-if)#"], ["line console 0  /  line vty 0 4", "Router(config-line)#"], ["router ospf 1", "Router(config-router)#"],
  ["vlan 10   (switch)", "Switch(config-vlan)#"], ["ip dhcp pool LAN-A", "Router(dhcp-config)#"], ["ip access-list extended WEB", "Router(config-ext-nacl)#"]
];
subs.forEach(function (s, i) {
  var y = 28 + i * 62;
  svg.append("rect").attr("x", 520).attr("y", y).attr("width", 340).attr("height", 46).attr("rx", 8).attr("fill", "#f3ecfa").attr("stroke", "#7a3a99");
  svg.append("text").attr("x", 532).attr("y", y + 19).attr("font-family", "monospace").attr("font-size", 12).attr("font-weight", "bold").text(s[0]);
  svg.append("text").attr("x", 532).attr("y", y + 37).attr("font-family", "monospace").attr("font-size", 11).attr("fill", "#555").text(s[1]);
  arrow(332, 350, 518, y + 23, "#7a3a99");
});
svg.append("text").attr("x", 690).attr("y", 418).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("exit = back one level · end = straight to Privileged EXEC");
svg.append("text").attr("x", 30).attr("y", 448).attr("font-size", 12).attr("fill", "#555").text("ROMMON (rommon 1 >) = bootstrap mode, entered with Break during boot — used for recovery.");
```

| Mode | Prompt | How to enter | Typical use |
|:--|:--|:--|:--|
| User EXEC | `R1>` | login | `ping`, `show` (limited) |
| Privileged EXEC | `R1#` | `enable` | all `show`, `copy`, `reload`, `debug` |
| Global config | `R1(config)#` | `configure terminal` | hostname, passwords, routes |
| Interface | `R1(config-if)#` | `interface g0/0` | IP address, `shutdown`, VLAN membership |
| Subinterface | `R1(config-subif)#` | `interface g0/0.10` | router-on-a-stick |
| Line | `R1(config-line)#` | `line console 0` / `line vty 0 4` | console / remote-access passwords |
| Router | `R1(config-router)#` | `router ospf 1` | routing-protocol settings |
| VLAN (switch) | `S1(config-vlan)#` | `vlan 10` | VLAN name |

## 1.2 🔵 CLI shortcuts that save time

| Shortcut | Effect |
|:--|:--|
| `?` | Context help: `?` alone lists commands, `show ?` lists options, `sh?` lists commands starting with *sh* |
| `Tab` | Complete the command |
| Abbreviations | Any unambiguous prefix works: `conf t`, `int g0/0`, `sh ip int br`, `copy run start` |
| `↑` / `Ctrl+P`, `↓` / `Ctrl+N` | Command history |
| `Ctrl+A` / `Ctrl+E` | Start / end of line |
| `Ctrl+C` | Abort config mode or the current command |
| `Ctrl+Z` | Leave config mode (same as `end`) |
| `Ctrl+Shift+6` then `x` | Break out of a stuck `ping` / `traceroute` / `telnet` |
| `no <command>` | Negate a command (`no shutdown`, `no ip route …`) |
| `do <exec command>` | Run a Privileged EXEC command from config mode: `do show ip int brief` |
| `default interface g0/1` | Reset an interface to factory defaults |
| `terminal length 0` | Disable the `--More--` paging |

**Output filters** (pipe `|`):

```text
R1# show running-config | section ospf        ! just the OSPF block
R1# show running-config | include ip route    ! lines containing "ip route"
R1# show ip interface brief | exclude unassigned
R1# show running-config | begin line vty      ! start output at the first match
R1# show running-config interface g0/0        ! only one interface
```

💡 A leading `!` makes a comment line. `% Invalid input detected at '^' marker` points exactly at the typo; `% Incomplete command` means keep typing; `% Ambiguous command` means the prefix matches several commands.

## 1.3 🔴 Memory, boot sequence and configuration files

A Cisco device keeps different things in different memories, which explains why unsaved changes vanish after a reload.

```d3
var W = 900, H = 330;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var mk = {};
function marker(c) {
  var id = "m" + c.replace("#", "");
  if (!mk[id]) {
    svg.append("defs").append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5)
      .attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", c);
    mk[id] = 1;
  }
  return "url(#" + id + ")";
}
svg.append("text").attr("x", 20).attr("y", 24).attr("font-weight", "bold").attr("font-size", 14).text("Boot sequence");
var steps = [["1 · POST", "(ROM)"], ["2 · Bootstrap", "(ROM)"], ["3 · Load IOS", "from Flash"], ["4 · Find config", "startup-config in NVRAM"], ["5 · running-config", "now active in RAM"]];
steps.forEach(function (s, i) {
  var x = 25 + i * 175;
  svg.append("rect").attr("x", x).attr("y", 38).attr("width", 150).attr("height", 50).attr("rx", 8).attr("fill", "#e3eefa").attr("stroke", "#444");
  svg.append("text").attr("x", x + 75).attr("y", 60).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 12).text(s[0]);
  svg.append("text").attr("x", x + 75).attr("y", 77).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(s[1]);
  if (i < 4) svg.append("line").attr("x1", x + 152).attr("y1", 63).attr("x2", x + 173).attr("y2", 63).attr("stroke", "#444").attr("stroke-width", 2).attr("marker-end", marker("#444"));
});
svg.append("text").attr("x", 450).attr("y", 110).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#b03030").text("no startup-config found → the device asks to run the initial configuration (setup) dialog");
var mem = [
  { n: "ROM", x: 20, c: "#eeeeee", l: ["POST, bootstrap, ROMMON", "(mini-IOS)"], keep: true },
  { n: "Flash", x: 215, c: "#d7efd0", l: ["IOS image(s)", "vlan.dat, other files"], keep: true },
  { n: "NVRAM", x: 410, c: "#fde0c8", l: ["startup-config", "config register"], keep: true },
  { n: "RAM", x: 700, c: "#cfe3f7", l: ["running-config", "routing table, ARP/MAC tables", "packet buffers"], keep: false }
];
mem.forEach(function (m) {
  svg.append("rect").attr("x", m.x).attr("y", 150).attr("width", 175).attr("height", 120).attr("rx", 10).attr("fill", m.c).attr("stroke", "#444").attr("stroke-width", 1.6);
  svg.append("text").attr("x", m.x + 87).attr("y", 175).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text(m.n);
  m.l.forEach(function (t, i) { svg.append("text").attr("x", m.x + 87).attr("y", 198 + i * 17).attr("text-anchor", "middle").attr("font-size", 11).text(t); });
  svg.append("text").attr("x", m.x + 87).attr("y", 288).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", "bold").attr("fill", m.keep ? "#2e7d4f" : "#c0392b").text(m.keep ? "kept after reload" : "LOST on reload");
});
svg.append("line").attr("x1", 698).attr("y1", 188).attr("x2", 587).attr("y2", 188).attr("stroke", "#2b6cb0").attr("stroke-width", 2).attr("marker-end", marker("#2b6cb0"));
svg.append("text").attr("x", 642).attr("y", 180).attr("text-anchor", "middle").attr("font-family", "monospace").attr("font-size", 11).attr("fill", "#2b6cb0").text("copy run start");
svg.append("line").attr("x1", 587).attr("y1", 232).attr("x2", 698).attr("y2", 232).attr("stroke", "#c05621").attr("stroke-width", 2).attr("marker-end", marker("#c05621"));
svg.append("text").attr("x", 642).attr("y", 250).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#c05621").text("loaded at boot");
svg.append("text").attr("x", 450).attr("y", 318).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("Rule: changes are made in running-config (RAM); save them with copy running-config startup-config.");
```

| Task | Command |
|:--|:--|
| **Save** the active config | `copy running-config startup-config` (or `write memory`, `wr`) |
| Show active / saved config | `show running-config` / `show startup-config` |
| Restart | `reload` |
| Wipe the saved config | `erase startup-config` (or `write erase`), then `reload` |
| Back up to a server | `copy running-config tftp:` (also `scp:`, `ftp:`) |
| Restore from a server | `copy tftp: running-config` |
| Inspect files / IOS image | `show flash:` · `dir flash:` · `show version` |
| Switch: forget VLANs | `delete flash:vlan.dat` |

⚠️ `copy <source> running-config` **merges** the file into the active configuration — it does **not** replace it. Lines already present stay unless the file overrides them. To get an exact copy, copy to `startup-config` and `reload`.

**Config register** (`show version`, last line): `0x2102` is the normal value (boot IOS from Flash, load startup-config).

## 1.4 🔵 Basic device configuration and hardening

A sensible first configuration for a router or switch:

```text
Router> enable
Router# configure terminal
Router(config)# hostname R1
R1(config)# no ip domain-lookup                    ! stop DNS lookups on typos
R1(config)# enable algorithm-type scrypt secret <ENABLE-SECRET>
R1(config)# service password-encryption            ! hides plaintext passwords (weak, type 7)
R1(config)# security passwords min-length 10
R1(config)# banner motd # Authorized access only. Activity is logged. #

R1(config)# line console 0
R1(config-line)# password <CONSOLE-PW>
R1(config-line)# login
R1(config-line)# logging synchronous               ! stop log messages cutting into typing
R1(config-line)# exec-timeout 5 0                  ! log out after 5 min idle

R1(config)# end
R1# copy running-config startup-config             ! save it (short form: copy run start)
```

| Item | Notes |
|:--|:--|
| `enable secret` vs `enable password` | Always use **secret**: it is hashed (type 5 MD5, type 8 PBKDF2, **type 9 scrypt** is strongest). `enable password` is stored in clear text |
| `service password-encryption` | Applies **type 7**, a trivially reversible obfuscation. It only protects against shoulder-surfing |
| `login` on a line | Prompts for the line password. `login local` checks the local user database instead |
| `logging synchronous` | Re-displays your typed command after an asynchronous log message |
| `exec-timeout min sec` | `0 0` = never time out (avoid on VTY lines) |

### SSH instead of Telnet

Telnet sends everything — including passwords — in clear text. Use SSH version 2:

```text
R1(config)# ip domain-name lab.example.com         ! required to generate keys
R1(config)# username admin algorithm-type scrypt secret <ADMIN-SECRET>
R1(config)# crypto key generate rsa modulus 2048
R1(config)# ip ssh version 2
R1(config)# line vty 0 4
R1(config-line)# login local
R1(config-line)# transport input ssh               ! blocks Telnet
R1(config-line)# exec-timeout 5 0
R1(config)# login block-for 120 attempts 3 within 60   ! slow down brute-force attempts
```

Verify: `show ip ssh` · `show ssh` · `show users`. On a Layer 2 switch, reach the management plane through an **SVI** and give it a gateway:

```text
S1(config)# interface vlan 99
S1(config-if)# ip address 192.168.99.2 255.255.255.0
S1(config-if)# no shutdown
S1(config)# ip default-gateway 192.168.99.1        ! L2 switch only
```

## 1.5 🟢 The reference lab

All router examples in this sheet use the same small network, so addresses stay consistent across routing, OSPF, NAT and ACL sections.

```d3
var W = 900, H = 385;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function node(x, y, w, h, fill, l1, l2) {
  svg.append("rect").attr("x", x - w / 2).attr("y", y - h / 2).attr("width", w).attr("height", h).attr("rx", 10).attr("fill", fill).attr("stroke", "#444").attr("stroke-width", 1.6);
  svg.append("text").attr("x", x).attr("y", y - 3).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text(l1);
  svg.append("text").attr("x", x).attr("y", y + 15).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#444").text(l2);
}
function ln(x1, y1, x2, y2) { svg.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2).attr("stroke", "#555").attr("stroke-width", 2.4); }
function t(x, y, s, anchor, size, fill, bold) {
  svg.append("text").attr("x", x).attr("y", y).attr("text-anchor", anchor || "middle").attr("font-size", size || 11).attr("fill", fill || "#333").attr("font-weight", bold ? "bold" : null).text(s);
}
t(W / 2, 26, "Reference lab used in the examples", "middle", 15, "#111", true);
ln(140, 150, 255, 150); ln(345, 150, 515, 150); ln(605, 150, 740, 150); ln(560, 178, 560, 282);
node(75, 150, 130, 56, "#e8f3e6", "PC-A", "192.168.10.10");
node(300, 150, 90, 56, "#e3eefa", "R1", "RID 1.1.1.1");
node(560, 150, 90, 56, "#e3eefa", "R2", "RID 2.2.2.2");
node(560, 310, 130, 56, "#e8f3e6", "PC-B", "192.168.20.10");
svg.append("ellipse").attr("cx", 810).attr("cy", 150).attr("rx", 72).attr("ry", 42).attr("fill", "#eeeeee").attr("stroke", "#444").attr("stroke-width", 1.6);
t(810, 147, "ISP / Internet", "middle", 13, "#111", true); t(810, 165, "203.0.113.1", "middle", 11, "#444");
t(197, 126, "LAN A", "middle", 11, "#777"); t(197, 140, "192.168.10.0/24", "middle", 11);
t(430, 138, "10.0.12.0/30", "middle", 12); t(672, 126, "WAN", "middle", 11, "#777"); t(672, 138, "203.0.113.0/30", "middle", 12);
t(250, 172, "G0/0  .1", "end", 11, "#2b6cb0"); t(350, 172, "G0/1  .1", "start", 11, "#2b6cb0");
t(510, 172, "G0/0  .2", "end", 11, "#2b6cb0"); t(610, 172, "G0/2  .2", "start", 11, "#2b6cb0");
t(570, 200, "G0/1  .1", "start", 11, "#2b6cb0"); t(570, 242, "LAN B", "start", 11, "#777"); t(570, 256, "192.168.20.0/24", "start", 11);
t(W / 2, 360, "R1 and R2 exchange routes (static or OSPF) · R2 performs NAT/PAT toward the ISP", "middle", 12, "#555");
```

---

# 2. Interfaces and Switching

## 2.1 🔵 Interfaces

```text
R1(config)# interface g0/0
R1(config-if)# description LAN-A
R1(config-if)# ip address 192.168.10.1 255.255.255.0
R1(config-if)# no shutdown                          ! router interfaces start shut down
R1(config-if)# exit
R1(config)# interface range g0/1 - 2                ! configure several at once
R1(config-if-range)# speed 1000
R1(config-if-range)# duplex full
```

```text
R1# show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     192.168.10.1    YES manual up                    up
GigabitEthernet0/1     10.0.12.1       YES manual up                    up
GigabitEthernet0/2     unassigned      YES unset  administratively down down
```

**Reading the Status / Protocol columns** — *Status* is Layer 1, *Protocol* is Layer 2:

| Status | Protocol | Meaning | Typical fix |
|:--|:--|:--|:--|
| up | up | Working | — |
| up | **down** | Layer 2 problem: encapsulation mismatch, no keepalives, clocking (serial) | Check encapsulation, the far end, VLAN/trunk settings |
| **down** | down | Layer 1 problem: no cable, cable fault, far end shut or off | Cable, port, far-end interface |
| administratively down | down | Someone typed `shutdown` | `no shutdown` |
| (switch) err-disabled | — | Port security / BPDU guard / loop protection shut the port | Fix cause, then `shutdown` → `no shutdown` |

Other useful commands: `show interfaces g0/0` (counters, errors, duplex), `show interfaces status` (switch overview), `show ip interface g0/0` (IP settings and applied ACLs), `show interfaces description`.

## 2.2 🟢 How a switch forwards frames

A switch builds its **MAC address table** by looking at the *source* MAC of every incoming frame, then forwards by *destination* MAC:

1. **Learn** — record `source MAC → ingress port (+ VLAN)`.
2. **Forward** — known unicast destination → send only out that port.
3. **Flood** — unknown unicast, broadcast, or multicast → send out all ports in the VLAN except the ingress port.
4. **Filter** — destination is on the same port it arrived on → drop.

```text
S1# show mac address-table
S1# show mac address-table dynamic vlan 10
S1# clear mac address-table dynamic
```

Entries age out after 300 seconds by default. A **VLAN** is a separate broadcast domain; a **collision domain** exists per switch port.

## 2.3 🔵 VLANs

VLANs split one physical switch into several logical LANs. Typical uses: separate departments, voice, management, guests.

```text
S1(config)# vlan 10
S1(config-vlan)# name SALES
S1(config-vlan)# vlan 20
S1(config-vlan)# name ENGINEERING
S1(config-vlan)# vlan 99
S1(config-vlan)# name MGMT

S1(config)# interface range f0/1 - 12
S1(config-if-range)# switchport mode access
S1(config-if-range)# switchport access vlan 10
S1(config-if-range)# spanning-tree portfast        ! edge ports: skip STP delay
S1(config)# interface f0/20
S1(config-if)# switchport mode access
S1(config-if)# switchport access vlan 20
S1(config-if)# switchport voice vlan 150           ! IP phone + PC on one port
```

| VLAN range | Notes |
|:--|:--|
| 1 | Default VLAN — all ports start here; cannot be deleted. Avoid using it for user or management traffic |
| 2 – 1001 | Normal range, stored in `flash:vlan.dat` |
| 1002 – 1005 | Reserved legacy (Token Ring / FDDI) |
| 1006 – 4094 | Extended range |

Verify with `show vlan brief`, `show interfaces f0/1 switchport`. **Unused ports:** `shutdown` them and park them in an unused VLAN. If you delete a VLAN, ports assigned to it become **inactive** until reassigned.

## 2.4 🔴 Trunks and 802.1Q

A **trunk** carries several VLANs over one link by inserting a 4-byte **802.1Q tag** into each frame (except the *native VLAN*, which is sent untagged).

```d3
var W = 820, H = 300;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("text").attr("x", 20).attr("y", 24).attr("font-weight", "bold").attr("font-size", 15).text("Ethernet frame with an 802.1Q tag");
var f = [["Dest MAC", "6 B", 96, "#cfe3f7"], ["Source MAC", "6 B", 96, "#cfe3f7"], ["802.1Q tag", "4 B", 84, "#ffd7a3"], ["EtherType", "2 B", 72, "#d7efd0"], ["Payload", "46–1500 B", 200, "#fff4d9"], ["FCS", "4 B", 60, "#f3d0e4"]];
var x = 40, y0 = 46, h = 56, tagX = 0, tagW = 0;
f.forEach(function (d) {
  var hl = d[0] === "802.1Q tag";
  if (hl) { tagX = x; tagW = d[2]; }
  svg.append("rect").attr("x", x).attr("y", y0).attr("width", d[2]).attr("height", h).attr("fill", d[3]).attr("stroke", hl ? "#c05621" : "#555").attr("stroke-width", hl ? 3 : 1);
  svg.append("text").attr("x", x + d[2] / 2).attr("y", y0 + 26).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", hl ? "bold" : null).text(d[0]);
  svg.append("text").attr("x", x + d[2] / 2).attr("y", y0 + 44).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text(d[1]);
  x += d[2];
});
var bw = 20, ex = 40, ey = 170;
svg.append("path").attr("d", "M" + tagX + "," + (y0 + h) + " L" + ex + "," + ey).attr("stroke", "#c05621").attr("fill", "none").attr("stroke-dasharray", "4 3");
svg.append("path").attr("d", "M" + (tagX + tagW) + "," + (y0 + h) + " L" + (ex + 32 * bw) + "," + ey).attr("stroke", "#c05621").attr("fill", "none").attr("stroke-dasharray", "4 3");
var tag = [["TPID = 0x8100", 16, "#ffe9c7"], ["PCP", 3, "#d7efd0"], ["DEI", 1, "#eee"], ["VLAN ID (VID)", 12, "#cfe3f7"]];
var xx = ex;
tag.forEach(function (d) {
  var w = d[1] * bw;
  svg.append("rect").attr("x", xx).attr("y", ey).attr("width", w).attr("height", 50).attr("fill", d[2]).attr("stroke", "#555");
  svg.append("text").attr("x", xx + w / 2).attr("y", ey + 25).attr("text-anchor", "middle").attr("font-size", d[1] < 2 ? 8 : d[1] < 4 ? 10 : 12).text(d[0]);
  if (d[1] >= 3) svg.append("text").attr("x", xx + w / 2).attr("y", ey + 42).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#666").text(d[1] + " bits");
  xx += w;
});
svg.append("text").attr("x", 40).attr("y", 246).attr("font-size", 12).attr("fill", "#444").text("PCP = priority (QoS / CoS, 0–7) · DEI = drop eligible (1 bit) · VID = 0–4095 (0 and 4095 reserved; 1–4094 usable)");
svg.append("text").attr("x", 40).attr("y", 268).attr("font-size", 12).attr("fill", "#444").text("The tag makes the maximum frame 1522 bytes. The native VLAN is sent untagged on the trunk (default native VLAN = 1).");
```

```text
S1(config)# interface g0/1
S1(config-if)# switchport mode trunk
S1(config-if)# switchport trunk native vlan 99          ! unused VLAN, same on both ends
S1(config-if)# switchport trunk allowed vlan 10,20,99   ! prune what you do not need
S1(config-if)# switchport nonegotiate                   ! turn off DTP
```

*Some older Catalyst models also need `switchport trunk encapsulation dot1q` before `switchport mode trunk`.*

| Concept | Notes |
|:--|:--|
| **DTP** | Cisco's trunk-negotiation protocol. Modes: `dynamic auto` (waits), `dynamic desirable` (asks), `trunk`, `access`. Set static modes and `switchport nonegotiate` on production links |
| **Native VLAN mismatch** | Both ends must agree; a mismatch leaks traffic between VLANs and triggers CDP warnings. Use a dedicated unused VLAN (not 1) |
| **Allowed VLAN list** | `switchport trunk allowed vlan add 30` adds without replacing the list — forgetting `add` overwrites it |
| **Verify** | `show interfaces trunk` · `show interfaces g0/1 switchport` |

## 2.5 🔴 Inter-VLAN routing

Devices in different VLANs are in different IP subnets, so a **Layer 3** device must route between them.

```d3
var W = 840, H = 340;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var V10 = ["#cfe3f7", "#2b6cb0"], V20 = ["#d7efd0", "#2e7d4f"];
function box(x, y, w, h, c, l1, l2, l3) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("rx", 8).attr("fill", c[0]).attr("stroke", c[1]).attr("stroke-width", 2);
  svg.append("text").attr("x", x + w / 2).attr("y", y + 20).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 13).text(l1);
  svg.append("text").attr("x", x + w / 2).attr("y", y + 37).attr("text-anchor", "middle").attr("font-size", 11).text(l2);
  if (l3) svg.append("text").attr("x", x + w / 2).attr("y", y + 52).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#555").text(l3);
}
function ln(x1, y1, x2, y2, c, w) { svg.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2).attr("stroke", c).attr("stroke-width", w || 3); }
function t(x, y, s, anchor, size, fill, bold) { svg.append("text").attr("x", x).attr("y", y).attr("text-anchor", anchor || "middle").attr("font-size", size || 11).attr("fill", fill || "#333").attr("font-weight", bold ? "bold" : null).text(s); }
t(W / 2, 24, "Router-on-a-stick: one trunk, one subinterface per VLAN", "middle", 15, "#111", true);
ln(165, 90, 330, 150, V10[1]); ln(165, 250, 330, 190, V20[1]); ln(400, 170, 560, 170, "#c05621", 6);
box(20, 62, 145, 56, V10, "PC1 · VLAN 10", "192.168.10.10", "gw 192.168.10.1");
box(20, 222, 145, 56, V20, "PC2 · VLAN 20", "192.168.20.10", "gw 192.168.20.1");
svg.append("rect").attr("x", 330).attr("y", 130).attr("width", 70).attr("height", 80).attr("rx", 8).attr("fill", "#fff4d9").attr("stroke", "#444").attr("stroke-width", 1.6);
t(365, 166, "S1", "middle", 15, "#111", true); t(365, 184, "switch", "middle", 11, "#555");
t(264, 90, "F0/1 · access VLAN 10", "middle", 11, V10[1]); t(264, 266, "F0/2 · access VLAN 20", "middle", 11, V20[1]);
t(480, 156, "802.1Q trunk", "middle", 12, "#c05621", true); t(480, 190, "G0/1 ↔ G0/0", "middle", 11, "#555"); t(480, 205, "VLANs 10 and 20", "middle", 11, "#555");
svg.append("rect").attr("x", 560).attr("y", 90).attr("width", 250).attr("height", 160).attr("rx", 10).attr("fill", "#e3eefa").attr("stroke", "#444").attr("stroke-width", 1.6);
t(685, 112, "R1 · G0/0 (no IP address)", "middle", 13, "#111", true);
box(575, 124, 220, 52, V10, "G0/0.10 · dot1q 10", "192.168.10.1/24"); box(575, 184, 220, 52, V20, "G0/0.20 · dot1q 20", "192.168.20.1/24");
t(W / 2, 312, "A packet from PC1 to PC2 goes up the trunk to R1 tagged VLAN 10, is routed, and returns tagged VLAN 20.", "middle", 12, "#555");
```

**Method 1 — router-on-a-stick** (one physical link, subinterfaces):

```text
R1(config)# interface g0/0
R1(config-if)# no shutdown                         ! physical interface: no IP address
R1(config)# interface g0/0.10
R1(config-subif)# encapsulation dot1Q 10
R1(config-subif)# ip address 192.168.10.1 255.255.255.0
R1(config)# interface g0/0.20
R1(config-subif)# encapsulation dot1Q 20
R1(config-subif)# ip address 192.168.20.1 255.255.255.0
R1(config)# interface g0/0.99
R1(config-subif)# encapsulation dot1Q 99 native
R1(config-subif)# ip address 192.168.99.1 255.255.255.0
```

**Method 2 — Layer 3 switch with SVIs** (faster, in hardware):

```text
S1(config)# ip routing                              ! turn the switch into a router
S1(config)# interface vlan 10
S1(config-if)# ip address 192.168.10.1 255.255.255.0
S1(config-if)# no shutdown
S1(config)# interface vlan 20
S1(config-if)# ip address 192.168.20.1 255.255.255.0
S1(config-if)# no shutdown
S1(config)# interface g0/24
S1(config-if)# no switchport                       ! routed port toward the WAN router
S1(config-if)# ip address 10.0.12.1 255.255.255.252
```

An SVI is `up/up` only if its VLAN exists and at least one port in it is up. Compare: router-on-a-stick is cheap but the single trunk is a bottleneck; SVIs scale better.

## 2.6 🔴 Spanning Tree Protocol (STP)

Redundant Layer 2 links create **loops**, and Ethernet has no TTL — a broadcast would circle forever (a *broadcast storm*). STP builds a loop-free tree by **blocking** some ports.

**How STP decides**

1. **Elect one root bridge** — the switch with the lowest **Bridge ID** = *priority* (default 32768) **+ VLAN ID**, then lowest MAC address as tie-break.
2. Every non-root switch picks one **root port (RP)** — the port with the lowest cumulative path cost to the root.
3. Each segment gets one **designated port (DP)** — the port with the lowest cost to the root on that link (tie: lower bridge ID).
4. All other ports become **alternate (blocking)** ports.

```d3
var W = 820, H = 440;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var sw = {
  SW1: { x: 410, y: 85, l: ["SW1  ·  ROOT BRIDGE", "priority 4097 (4096 + VLAN 1)", "MAC 0000.0000.0001"], c: "#ffe08a" },
  SW2: { x: 160, y: 330, l: ["SW2", "priority 32769 (32768 + VLAN 1)", "MAC 00aa.bb00.0002"], c: "#e3eefa" },
  SW3: { x: 660, y: 330, l: ["SW3", "priority 32769 (32768 + VLAN 1)", "MAC 00aa.bb00.0003"], c: "#e3eefa" }
};
var BW = 230, BH = 76;
function clip(a, b) {
  var dx = b.x - a.x, dy = b.y - a.y;
  var t = Math.min(dx !== 0 ? (BW / 2) / Math.abs(dx) : Infinity, dy !== 0 ? (BH / 2) / Math.abs(dy) : Infinity);
  return { x: a.x + dx * t, y: a.y + dy * t };
}
function pill(x, y, txt, fill) {
  svg.append("rect").attr("x", x - 19).attr("y", y - 11).attr("width", 38).attr("height", 22).attr("rx", 11).attr("fill", fill);
  svg.append("text").attr("x", x).attr("y", y + 4).attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", "bold").attr("fill", "#fff").text(txt);
}
var links = [
  { a: "SW1", b: "SW2", pa: ["DP", "#2e7d4f"], pb: ["RP", "#2b6cb0"], block: false },
  { a: "SW1", b: "SW3", pa: ["DP", "#2e7d4f"], pb: ["RP", "#2b6cb0"], block: false },
  { a: "SW2", b: "SW3", pa: ["DP", "#2e7d4f"], pb: ["ALT", "#c0392b"], block: true }
];
links.forEach(function (L) {
  var A = sw[L.a], B = sw[L.b], p = clip(A, B), q = clip(B, A);
  svg.append("line").attr("x1", p.x).attr("y1", p.y).attr("x2", q.x).attr("y2", q.y).attr("stroke", L.block ? "#c0392b" : "#444").attr("stroke-width", 3).attr("stroke-dasharray", L.block ? "8 6" : null);
  var mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
  svg.append("rect").attr("x", mx - 28).attr("y", my - 11).attr("width", 56).attr("height", 22).attr("fill", "#fff");
  svg.append("text").attr("x", mx).attr("y", my + 4).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("cost 4");
  pill(p.x + (q.x - p.x) * 0.16, p.y + (q.y - p.y) * 0.16, L.pa[0], L.pa[1]);
  pill(q.x + (p.x - q.x) * 0.16, q.y + (p.y - q.y) * 0.16, L.pb[0], L.pb[1]);
  if (L.block) {
    var bx = q.x + (p.x - q.x) * 0.3, by = q.y + (p.y - q.y) * 0.3;
    svg.append("path").attr("d", "M" + (bx - 8) + "," + (by - 8) + " L" + (bx + 8) + "," + (by + 8) + " M" + (bx + 8) + "," + (by - 8) + " L" + (bx - 8) + "," + (by + 8)).attr("stroke", "#c0392b").attr("stroke-width", 3);
  }
});
Object.keys(sw).forEach(function (k) {
  var s = sw[k];
  svg.append("rect").attr("x", s.x - BW / 2).attr("y", s.y - BH / 2).attr("width", BW).attr("height", BH).attr("rx", 10).attr("fill", s.c).attr("stroke", "#333").attr("stroke-width", 2);
  s.l.forEach(function (t, i) { svg.append("text").attr("x", s.x).attr("y", s.y - 18 + i * 19).attr("text-anchor", "middle").attr("font-size", i === 0 ? 13 : 11).attr("font-weight", i === 0 ? "bold" : null).attr("fill", i === 0 ? "#111" : "#444").text(t); });
});
pill(60, 405, "DP", "#2e7d4f"); svg.append("text").attr("x", 86).attr("y", 409).attr("font-size", 12).text("designated port (forwarding)");
pill(330, 405, "RP", "#2b6cb0"); svg.append("text").attr("x", 356).attr("y", 409).attr("font-size", 12).text("root port (forwarding)");
pill(570, 405, "ALT", "#c0392b"); svg.append("text").attr("x", 596).attr("y", 409).attr("font-size", 12).text("alternate (blocking)");
svg.append("text").attr("x", W / 2).attr("y", 432).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("SW2–SW3: equal cost to root → lower bridge ID (SW2) gets the designated port, so SW3's port blocks.");
```

| Path cost (short method) | Link speed |
|:-:|:--|
| 100 | 10 Mbps |
| 19 | 100 Mbps |
| 4 | 1 Gbps |
| 2 | 10 Gbps |

**Variants and port states**

| | STP (802.1D) | **Rapid PVST+ (802.1w)** — use this |
|:--|:--|:--|
| Port states | Blocking → Listening → Learning → Forwarding | Discarding → Learning → Forwarding |
| Port roles | Root, Designated, Non-designated | Root, Designated, **Alternate, Backup**, Disabled |
| Convergence | 30 – 50 s (max age 20 + 2 × forward delay 15) | A few seconds |
| Per-VLAN trees | PVST+ (Cisco) is per-VLAN | Rapid PVST+ is per-VLAN |

```text
S1(config)# spanning-tree mode rapid-pvst
S1(config)# spanning-tree vlan 1,10,20 root primary     ! macro: lowers priority so this switch wins
S1(config)# spanning-tree vlan 1,10,20 root secondary   ! backup root
S1(config)# spanning-tree vlan 10 priority 4096         ! or set it explicitly (multiples of 4096)

S1(config)# interface f0/1                              ! edge port toward a PC
S1(config-if)# spanning-tree portfast                   ! straight to forwarding
S1(config-if)# spanning-tree bpduguard enable           ! err-disable if a BPDU arrives
S1(config)# spanning-tree portfast default              ! PortFast on all access ports
S1(config)# spanning-tree portfast bpduguard default
```

💡 **Protect the tree:** PortFast only on end-host ports · **BPDU Guard** on those ports · **Root Guard** (`spanning-tree guard root`) on ports that must never lead to the root · deliberately set the root bridge instead of letting the oldest switch win. Check with `show spanning-tree`, `show spanning-tree vlan 10`, `show spanning-tree summary`.

## 2.7 🔵 EtherChannel (link aggregation)

EtherChannel bundles several physical links into **one logical link** (`Port-channel`), adding bandwidth and redundancy; STP sees a single link, so none of the bundle members is blocked.

```d3
var W = 720, H = 250;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function swb(x, name) {
  svg.append("rect").attr("x", x).attr("y", 60).attr("width", 120).attr("height", 100).attr("rx", 10).attr("fill", "#fff4d9").attr("stroke", "#333").attr("stroke-width", 2);
  svg.append("text").attr("x", x + 60).attr("y", 116).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 16).text(name);
}
swb(70, "S1"); swb(530, "S2");
[85, 110, 135].forEach(function (y, i) {
  svg.append("line").attr("x1", 190).attr("y1", y + 5).attr("x2", 530).attr("y2", y + 5).attr("stroke", "#2b6cb0").attr("stroke-width", 4);
  svg.append("text").attr("x", 198).attr("y", y + 1).attr("font-size", 10).attr("fill", "#2b6cb0").text("G0/" + (i + 1));
  svg.append("text").attr("x", 522).attr("y", y + 1).attr("text-anchor", "end").attr("font-size", 10).attr("fill", "#2b6cb0").text("G0/" + (i + 1));
});
svg.append("rect").attr("x", 196).attr("y", 66).attr("width", 328).attr("height", 90).attr("rx", 14).attr("fill", "none").attr("stroke", "#c05621").attr("stroke-width", 2).attr("stroke-dasharray", "6 4");
svg.append("text").attr("x", 360).attr("y", 52).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").attr("fill", "#c05621").text("Port-channel 1 (LACP) — 3 Gbps logical link");
svg.append("text").attr("x", 360).attr("y", 190).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("Traffic is load-balanced per flow (hash of MACs / IPs / ports), not per packet.");
svg.append("text").attr("x", 360).attr("y", 210).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("One failed member only reduces bandwidth; the bundle stays up.");
```

```text
S1(config)# interface range g0/1 - 3
S1(config-if-range)# channel-group 1 mode active        ! LACP (802.3ad)
S1(config)# interface port-channel 1
S1(config-if)# switchport mode trunk
S1# show etherchannel summary        ! look for flags: SU = Layer2 + in use, P = bundled in port-channel
```

| Protocol | Modes that form a channel | Notes |
|:--|:--|:--|
| **LACP** (IEEE 802.3ad) | `active` ↔ `active` or `passive` | `passive` ↔ `passive` does **not** form |
| **PAgP** (Cisco) | `desirable` ↔ `desirable` or `auto` | `auto` ↔ `auto` does not form |
| Static | `on` ↔ `on` | No negotiation; mismatches can cause loops |

All member ports must match in **speed, duplex, VLAN / trunk settings**; configure on the `Port-channel` interface so members inherit it.

## 2.8 🔴 Port security and Layer 2 protection

**Port security** limits which MAC addresses may use an access port (defence against rogue devices and MAC flooding).

```text
S1(config)# interface f0/5
S1(config-if)# switchport mode access               ! required: not dynamic
S1(config-if)# switchport port-security
S1(config-if)# switchport port-security maximum 2
S1(config-if)# switchport port-security mac-address sticky   ! learn MACs and keep them in running-config
S1(config-if)# switchport port-security violation shutdown
```

| Violation mode | Frames from a violating MAC | Log / counter | Port state |
|:--|:--|:--|:--|
| `protect` | Dropped | No | Stays up |
| `restrict` | Dropped | **Yes** (syslog + counter) | Stays up |
| `shutdown` (default) | Dropped | Yes | **err-disabled** (down) |

Recover an err-disabled port: fix the cause, then `shutdown` → `no shutdown` (or `errdisable recovery cause psecure-violation`). Check: `show port-security`, `show port-security interface f0/5`, `show interfaces status err-disabled`.

**Other Layer 2 defences**

| Feature | Stops | Key commands |
|:--|:--|:--|
| DHCP snooping | Rogue DHCP servers | `ip dhcp snooping` · `ip dhcp snooping vlan 10` · `ip dhcp snooping trust` on the uplink / server port |
| Dynamic ARP Inspection | ARP spoofing | `ip arp inspection vlan 10` (uses the snooping table) · `ip arp inspection trust` on uplinks |
| BPDU Guard / Root Guard | Rogue switches taking over STP | see §2.6 |
| Disable unused ports | Unauthorised access | `shutdown` + unused VLAN |
| Disable DTP | VLAN hopping via trunk negotiation | `switchport nonegotiate` |

---

# 3. Routing

## 3.1 🟢 The routing table and route selection

A router forwards each packet using its **routing table**. When several routes could apply, it decides in this order:

1. **Longest prefix match** — the most specific route (largest prefix length) wins.
2. **Lowest administrative distance (AD)** — which source of information to trust (connected, static, OSPF …).
3. **Lowest metric** — only compared among routes from the *same* routing protocol. Equal metrics → **ECMP** load-balancing.

```text
R1# show ip route
Codes: L - local, C - connected, S - static, O - OSPF, D - EIGRP, R - RIP, B - BGP
       * - candidate default, E2 - OSPF external type 2

Gateway of last resort is 10.0.12.2 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 10.0.12.2
      10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks
C        10.0.12.0/30 is directly connected, GigabitEthernet0/1
L        10.0.12.1/32 is directly connected, GigabitEthernet0/1
      192.168.10.0/24 is variably subnetted, 2 subnets, 2 masks
C        192.168.10.0/24 is directly connected, GigabitEthernet0/0
L        192.168.10.1/32 is directly connected, GigabitEthernet0/0
O     192.168.20.0/24 [110/2] via 10.0.12.2, 00:05:12, GigabitEthernet0/1
```

Reading a route: `O  192.168.20.0/24 [110/2] via 10.0.12.2, 00:05:12, G0/1` → protocol **O** (OSPF), prefix, **[AD 110 / metric 2]**, next-hop, age, exit interface. `C` routes appear when an interface is up/up with an IP address; `L` (local) are the router's own `/32` addresses.

## 3.2 🔵 Static routes

```text
R1(config)# ip route 192.168.20.0 255.255.255.0 10.0.12.2          ! via next-hop (recommended on Ethernet)
R1(config)# ip route 192.168.20.0 255.255.255.0 g0/1 10.0.12.2     ! fully specified: exit interface + next hop
R1(config)# ip route 0.0.0.0 0.0.0.0 10.0.12.2                     ! default route
R1(config)# ip route 0.0.0.0 0.0.0.0 198.51.100.1 150              ! floating static: AD 150 backup route
R2(config)# ip route 192.168.10.0 255.255.255.0 10.0.12.1
R2(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1
```

| Type | Use |
|:--|:--|
| Network route | Reach a remote subnet |
| Default route `0.0.0.0/0` | "Anything else" — typically toward the ISP |
| Host route `/32` | One specific host |
| Summary route | Replaces several contiguous routes with one |
| **Floating static** | Backup route with an **AD higher** than the primary's, so it appears in the table only if the primary disappears |

⚠️ Routes must exist in **both directions**: R1 needs a route to LAN B *and* R2 needs a route back to LAN A, or pings time out even though packets arrive. A static route whose next hop is unreachable is not installed. Check with `show ip route static`.

## 3.3 🔵 Administrative distance

**AD** ranks the trustworthiness of a routing source (0 – 255, lower = better). It is compared **before** metrics when two protocols offer a route to the same prefix.

```d3
var data = [["Connected", 0], ["Static", 1], ["EIGRP summary", 5], ["eBGP", 20], ["EIGRP (internal)", 90], ["OSPF", 110], ["IS-IS", 115], ["RIP", 120], ["EIGRP (external)", 170], ["iBGP", 200], ["Unusable", 255]];
var W = 720, H = 440, m = { l: 175, r: 60, t: 56, b: 40 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLinear().domain([0, 255]).range([0, W - m.l - m.r]);
var col = d3.scaleLinear().domain([0, 255]).range(["#2e9e5b", "#d9453f"]);
svg.append("text").attr("x", W / 2).attr("y", 26).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Administrative distance — lower is more trusted");
svg.append("text").attr("x", W / 2).attr("y", 44).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#666").text("compared before the metric when two sources offer the same prefix");
[0, 50, 100, 150, 200, 255].forEach(function (v) {
  svg.append("line").attr("x1", m.l + sx(v)).attr("x2", m.l + sx(v)).attr("y1", m.t - 4).attr("y2", H - m.b).attr("stroke", "#eee");
  svg.append("text").attr("x", m.l + sx(v)).attr("y", H - m.b + 16).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text(v);
});
data.forEach(function (d, i) {
  var y = m.t + i * 30;
  svg.append("text").attr("x", m.l - 10).attr("y", y + 17).attr("text-anchor", "end").attr("font-size", 13).text(d[0]);
  svg.append("rect").attr("x", m.l).attr("y", y).attr("width", Math.max(sx(d[1]), 3)).attr("height", 22).attr("rx", 3).attr("fill", col(d[1]));
  svg.append("text").attr("x", m.l + Math.max(sx(d[1]), 3) + 8).attr("y", y + 16).attr("font-size", 13).attr("font-weight", "bold").text(d[1]);
});
```

A route with AD 255 is never installed. Change a route's AD to steer selection, e.g. a floating static `ip route … 130` loses to OSPF (110) until OSPF fails.

## 3.4 🔴 OSPF (single area)

**OSPF** is a link-state IGP: every router floods **LSAs** describing its links, builds an identical **link-state database (LSDB)**, and runs Dijkstra's SPF algorithm to compute the best paths. Metric = **cost**.

### Neighbour states

Routers become neighbours by exchanging **Hellos** (multicast `224.0.0.5`, IP protocol **89**), then synchronise their databases:

```d3
var W = 900, H = 285;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var mk = {};
function marker(c) {
  var id = "m" + c.replace("#", "");
  if (!mk[id]) {
    svg.append("defs").append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5)
      .attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", c);
    mk[id] = 1;
  }
  return "url(#" + id + ")";
}
var st = [
  ["Down", ["no Hellos", "received"], "#e5e5e5"], ["Init", ["Hello seen,", "my router ID", "not listed yet"], "#fde0c8"], ["2-Way", ["two-way Hellos;", "DR / BDR", "elected here"], "#ffe08a"],
  ["ExStart", ["master / slave", "chosen"], "#cfe3f7"], ["Exchange", ["DBD packets", "summarise", "the LSDB"], "#cfe3f7"], ["Loading", ["LSR / LSU / LSAck", "fetch missing", "LSAs"], "#cfe3f7"], ["Full", ["LSDBs are", "synchronised"], "#d7efd0"]
];
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("OSPF neighbour states");
st.forEach(function (s, i) {
  var x = 20 + i * 125;
  svg.append("rect").attr("x", x).attr("y", 50).attr("width", 100).attr("height", 46).attr("rx", 10).attr("fill", s[2]).attr("stroke", "#444").attr("stroke-width", 1.6);
  svg.append("text").attr("x", x + 50).attr("y", 79).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text(s[0]);
  s[1].forEach(function (t, k) { svg.append("text").attr("x", x + 50).attr("y", 118 + k * 15).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#444").text(t); });
  if (i < 6) svg.append("line").attr("x1", x + 102).attr("y1", 73).attr("x2", x + 123).attr("y2", 73).attr("stroke", "#444").attr("stroke-width", 2).attr("marker-end", marker("#444"));
});
svg.append("text").attr("x", 20).attr("y", 190).attr("font-size", 12).attr("fill", "#2b6cb0").text("Packet types: 1 Hello · 2 DBD (database description) · 3 LSR (link-state request) · 4 LSU (link-state update) · 5 LSAck");
svg.append("text").attr("x", 20).attr("y", 212).attr("font-size", 12).attr("fill", "#444").text("On a multi-access (Ethernet) segment only the DR and BDR go to Full with every router; the others stay in 2-Way with each other (\"DROther\").");
svg.append("text").attr("x", 20).attr("y", 234).attr("font-size", 12).attr("fill", "#444").text("Stuck in Init → Hellos not returning (ACL / wrong subnet / L2). Stuck in 2-Way → normal between DROthers. Stuck in ExStart → MTU mismatch.");
svg.append("text").attr("x", 20).attr("y", 262).attr("font-size", 12).attr("fill", "#b03030").text("Neighbour must match: area ID, subnet + mask, Hello/Dead timers (10/40 s on Ethernet), authentication, stub flags.");
```

### Configuration for the reference lab

```text
R1(config)# router ospf 1                              ! process ID is local only
R1(config-router)# router-id 1.1.1.1
R1(config-router)# network 192.168.10.0 0.0.0.255 area 0
R1(config-router)# network 10.0.12.0 0.0.0.3 area 0
R1(config-router)# passive-interface g0/0              ! no Hellos toward the LAN
R1(config-router)# auto-cost reference-bandwidth 10000 ! same value on every router!

R2(config)# router ospf 1
R2(config-router)# router-id 2.2.2.2
R2(config-router)# network 192.168.20.0 0.0.0.255 area 0
R2(config-router)# network 10.0.12.0 0.0.0.3 area 0
R2(config-router)# passive-interface g0/1
R2(config-router)# default-information originate       ! advertise R2's default route to R1
```

*Alternative to `network`:* enable OSPF directly on an interface with `interface g0/1` → `ip ospf 1 area 0`. On point-to-point links add `ip ospf network point-to-point` to skip the DR/BDR election.

```text
R1# show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           1   FULL/DR         00:00:34    10.0.12.2       GigabitEthernet0/1
R1# show ip route ospf
O     192.168.20.0/24 [110/11] via 10.0.12.2, 00:05:12, GigabitEthernet0/1
O*E2  0.0.0.0/0 [110/1] via 10.0.12.2, 00:05:12, GigabitEthernet0/1
```

### Wildcard masks

The `network` statement (and ACLs) use a **wildcard mask** — the *inverse* of a subnet mask. A **0** bit means "this bit must match", a **1** bit means "don't care".

$$
\text{wildcard} = 255.255.255.255 - \text{subnet mask}
$$

```d3
var p = 26, net = [192, 168, 10, 64];
function bits(n) { return ("00000000" + n.toString(2)).slice(-8); }
var netb = net.map(bits).join("");
var maskb = d3.range(32).map(function (i) { return i < p ? "1" : "0"; }).join("");
var wcb = d3.range(32).map(function (i) { return i < p ? "0" : "1"; }).join("");
function dec(b) { return [0, 8, 16, 24].map(function (s) { return parseInt(b.slice(s, s + 8), 2); }).join("."); }
var W = 960, H = 250, x0 = 150, cw = 19;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function xp(i) { return x0 + i * cw + Math.floor(i / 8) * 10; }
svg.append("text").attr("x", 20).attr("y", 24).attr("font-weight", "bold").attr("font-size", 15).text("Subnet mask → wildcard mask for 192.168.10.64 /" + p);
var rows = [["Network address", netb, dec(netb), null], ["Subnet mask /" + p, maskb, dec(maskb), null], ["Wildcard mask", wcb, dec(wcb), true]];
rows.forEach(function (r, ri) {
  var y = 48 + ri * 40;
  svg.append("text").attr("x", 20).attr("y", y + 19).attr("font-size", 12).text(r[0]);
  for (var i = 0; i < 32; i++) {
    var fill = r[3] ? (r[1][i] === "0" ? "#cfe3f7" : "#e5e5e5") : (i < p ? "#cfe3f7" : "#fde0c8");
    svg.append("rect").attr("x", xp(i)).attr("y", y).attr("width", cw).attr("height", 28).attr("fill", fill).attr("stroke", "#888").attr("stroke-width", 0.6);
    svg.append("text").attr("x", xp(i) + cw / 2).attr("y", y + 19).attr("text-anchor", "middle").attr("font-size", 11).text(r[1][i]);
  }
  svg.append("text").attr("x", xp(31) + cw + 14).attr("y", y + 19).attr("font-size", 13).attr("font-weight", "bold").text(r[2]);
});
svg.append("rect").attr("x", x0).attr("y", 178).attr("width", 14).attr("height", 14).attr("fill", "#cfe3f7").attr("stroke", "#888");
svg.append("text").attr("x", x0 + 20).attr("y", 190).attr("font-size", 12).text("0 = must match");
svg.append("rect").attr("x", x0 + 150).attr("y", 178).attr("width", 14).attr("height", 14).attr("fill", "#e5e5e5").attr("stroke", "#888");
svg.append("text").attr("x", x0 + 170).attr("y", 190).attr("font-size", 12).text("1 = ignore (any value)");
svg.append("text").attr("x", 20).attr("y", 224).attr("font-size", 12).attr("fill", "#555").text("Matches 192.168.10.64 – 192.168.10.127. Shortcuts:  host 10.1.1.1 = 10.1.1.1 0.0.0.0   ·   any = 0.0.0.0 255.255.255.255");
```

| Prefix | Subnet mask | Wildcard |
|:-:|:--|:--|
| /8 | 255.0.0.0 | 0.255.255.255 |
| /16 | 255.255.0.0 | 0.0.255.255 |
| /24 | 255.255.255.0 | 0.0.0.255 |
| /25 | 255.255.255.128 | 0.0.0.127 |
| /26 | 255.255.255.192 | 0.0.0.63 |
| /27 | 255.255.255.224 | 0.0.0.31 |
| /28 | 255.255.255.240 | 0.0.0.15 |
| /29 | 255.255.255.248 | 0.0.0.7 |
| /30 | 255.255.255.252 | 0.0.0.3 |

### Router ID, DR/BDR election, cost and timers

| Topic | Rules |
|:--|:--|
| **Router ID** (32-bit) | 1) `router-id` command → 2) highest **loopback** IP → 3) highest active **interface** IP. Set it explicitly; changing it needs `clear ip ospf process` |
| **DR / BDR election** | Per multi-access segment: highest **priority** (0 – 255, default 1; **0 = never**) → tie: highest router ID. **Not pre-emptive.** Set with `ip ospf priority`. DR/BDR listen on `224.0.0.6`; all routers on `224.0.0.5` |
| **Cost** | $\text{cost} = \dfrac{\text{reference bandwidth}}{\text{interface bandwidth}}$. Default reference = 100 Mbps, so Fast, Gigabit and 10G all cost **1** — raise it with `auto-cost reference-bandwidth 10000` (Mbps) on **all** routers, or set `ip ospf cost` per interface |
| **Timers** | Hello 10 s / Dead 40 s on Ethernet and point-to-point (30 / 120 s on NBMA). Must match between neighbours |

🧮 With reference bandwidth 10,000 Mbps: 10 Gbps → cost 1 · 1 Gbps → 10 · 100 Mbps → 100 · 10 Mbps → 1000. A path's cost is the **sum** of the outgoing-interface costs along it.

Useful commands: `show ip ospf neighbor` · `show ip ospf interface brief` · `show ip ospf database` · `show ip protocols` · `show ip route ospf` · `debug ip ospf adj` (careful, §6.4).

## 3.5 🟢 EIGRP in brief

**EIGRP** is Cisco's advanced distance-vector protocol (now openly documented). It sends partial, triggered updates, uses multicast `224.0.0.10` (IP protocol 88), and runs the **DUAL** algorithm, which keeps loop-free backup paths ("feasible successors") for instant failover.

```text
R1(config)# router eigrp 100
R1(config-router)# network 192.168.10.0 0.0.0.255
R1(config-router)# network 10.0.12.0 0.0.0.3
R1(config-router)# passive-interface g0/0
R1(config-router)# no auto-summary                  ! older IOS only
R1# show ip eigrp neighbors
R1# show ip eigrp topology
```

| Item | Value |
|:--|:--|
| AD | 90 internal · 170 external · 5 summary |
| Default metric inputs | Bandwidth (lowest on path) and delay (cumulative) |
| Classic metric | $256 \times \left(\dfrac{10^7}{\text{lowest bandwidth (kbps)}} + \dfrac{\text{total delay}}{10\ \mu s}\right)$ |
| Hello / hold | 5 s / 15 s on fast links |
| Neighbours must match | AS number, K-values, authentication, same subnet |

## 3.6 🔴 First-hop redundancy: HSRP

Hosts have only one default gateway. If that router dies, the LAN loses the network. A **First-Hop Redundancy Protocol** lets two routers share a **virtual IP** and **virtual MAC**, so hosts never notice a failover.

```d3
var W = 780, H = 345;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function box(x, y, w, h, fill, stroke, lines) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("rx", 10).attr("fill", fill).attr("stroke", stroke).attr("stroke-width", 2);
  lines.forEach(function (l, i) { svg.append("text").attr("x", x + w / 2).attr("y", y + 22 + i * 18).attr("text-anchor", "middle").attr("font-size", i === 0 ? 14 : 11).attr("font-weight", i === 0 ? "bold" : null).attr("fill", i === 0 ? "#111" : "#444").text(l); });
}
function ln(x1, y1, x2, y2, c, dash) { svg.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2).attr("stroke", c || "#555").attr("stroke-width", 2.4).attr("stroke-dasharray", dash ? "6 4" : null); }
svg.append("text").attr("x", W / 2).attr("y", 22).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("HSRP group 1 — one virtual gateway, two routers");
svg.append("rect").attr("x", 30).attr("y", 38).attr("width", 720).attr("height", 130).attr("rx", 16).attr("fill", "#fafafa").attr("stroke", "#7a3a99").attr("stroke-width", 2).attr("stroke-dasharray", "7 5");
svg.append("text").attr("x", W / 2).attr("y", 62).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").attr("fill", "#7a3a99").text("Virtual router 192.168.10.254 · virtual MAC 0000.0C9F.F001 (HSRPv2)");
box(70, 78, 230, 74, "#d7efd0", "#2e7d4f", ["R1 — ACTIVE", "priority 110 · preempt", "real IP 192.168.10.2"]);
box(480, 78, 230, 74, "#fff4d9", "#c05621", ["R2 — STANDBY", "priority 100 (default)", "real IP 192.168.10.3"]);
ln(300, 115, 480, 115, "#7a3a99", true);
svg.append("text").attr("x", 390).attr("y", 107).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#7a3a99").text("Hello every 3 s");
svg.append("text").attr("x", 390).attr("y", 133).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#7a3a99").text("hold 10 s · UDP 1985");
svg.append("rect").attr("x", 330).attr("y", 205).attr("width", 120).attr("height", 40).attr("rx", 8).attr("fill", "#fff4d9").attr("stroke", "#333").attr("stroke-width", 1.6);
svg.append("text").attr("x", 390).attr("y", 230).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 13).text("S1 (switch)");
ln(185, 152, 360, 205); ln(595, 152, 420, 205); ln(390, 245, 390, 275);
box(300, 275, 180, 50, "#e8f3e6", "#2e7d4f", ["PC", "gateway 192.168.10.254"]);
svg.append("text").attr("x", 20).attr("y", 215).attr("font-size", 12).attr("fill", "#444").text("If R1 stops sending Hellos,");
svg.append("text").attr("x", 20).attr("y", 232).attr("font-size", 12).attr("fill", "#444").text("R2 becomes ACTIVE and answers");
svg.append("text").attr("x", 20).attr("y", 249).attr("font-size", 12).attr("fill", "#444").text("for the same virtual IP/MAC.");
svg.append("text").attr("x", 500).attr("y", 215).attr("font-size", 12).attr("fill", "#444").text("With preempt, R1 takes the");
svg.append("text").attr("x", 500).attr("y", 232).attr("font-size", 12).attr("fill", "#444").text("ACTIVE role back when it returns.");
```

```text
R1(config)# interface g0/0
R1(config-if)# ip address 192.168.10.2 255.255.255.0
R1(config-if)# standby version 2
R1(config-if)# standby 1 ip 192.168.10.254
R1(config-if)# standby 1 priority 110
R1(config-if)# standby 1 preempt
R1(config-if)# standby 1 track g0/2 20              ! lower priority by 20 if the uplink fails

R2(config-if)# ip address 192.168.10.3 255.255.255.0
R2(config-if)# standby version 2
R2(config-if)# standby 1 ip 192.168.10.254          ! priority stays 100
R1# show standby brief
```

Virtual MAC: HSRPv1 `0000.0C07.ACxx`, HSRPv2 `0000.0C9F.Fxxx` (xx = group number in hex). Hellos go to `224.0.0.2` (v1) or `224.0.0.102` (v2), UDP port 1985; default Hello 3 s / hold 10 s.

| Protocol | Standard? | Notes |
|:--|:--|:--|
| **HSRP** | Cisco | One active router per group, others standby. Highest priority (default 100) wins, tie → highest IP |
| **VRRP** | IEEE / IETF | Open-standard equivalent (master / backup) |
| **GLBP** | Cisco | Load-balances hosts across several gateways |

Also: spread load by making R1 active for one VLAN's group and R2 active for another's.

## 3.7 🔵 IPv6 on Cisco

```text
R1(config)# ipv6 unicast-routing                          ! required for IPv6 routing
R1(config)# interface g0/0
R1(config-if)# ipv6 address 2001:db8:10::1/64
R1(config-if)# ipv6 address fe80::1 link-local            ! optional: easy-to-read link-local
R1(config-if)# no shutdown
R1(config)# interface g0/1
R1(config-if)# ipv6 address 2001:db8:12::/64 eui-64       ! host part built from the MAC
R1(config)# ipv6 route ::/0 2001:db8:12::2                ! IPv6 default route
R1# show ipv6 interface brief
R1# show ipv6 route
R1# ping 2001:db8:12::2
```

| Topic | Notes |
|:--|:--|
| Address types | Global unicast `2000::/3` · link-local `fe80::/10` · unique-local `fc00::/7` · multicast `ff00::/8` |
| Every interface | Automatically gets a **link-local** address; routing protocols and Neighbor Discovery use it |
| Host addressing | **SLAAC** (from Router Advertisements), stateless/stateful DHCPv6, or manual |
| ARP replacement | Neighbor Discovery (ICMPv6 types 135/136) |
| Routing | OSPFv3, EIGRP for IPv6, static routes |

---

# 4. IP Services

## 4.1 🔵 DHCP server and relay

A router can act as a DHCP server for its LANs:

```text
R1(config)# ip dhcp excluded-address 192.168.10.1 192.168.10.20   ! keep these for static devices
R1(config)# ip dhcp pool LAN-A
R1(dhcp-config)# network 192.168.10.0 255.255.255.0
R1(dhcp-config)# default-router 192.168.10.1
R1(dhcp-config)# dns-server 1.1.1.1 8.8.8.8
R1(dhcp-config)# domain-name lab.example.com
R1(dhcp-config)# lease 3                                   ! days
R1# show ip dhcp binding           ! who got which address
R1# show ip dhcp pool
R1# show ip dhcp conflict
```

DHCP clients find a server by **broadcast**, which routers do not forward. If the server is on another subnet, configure a **relay agent** on the *client-facing* interface:

```text
R2(config)# interface g0/1                                 ! LAN where the clients live
R2(config-if)# ip helper-address 10.0.12.1                 ! unicast the request to the DHCP server
```

`ip helper-address` forwards by default several UDP broadcast services — **DHCP/BOOTP (67/68), TFTP (69), DNS (53), TACACS (49), time (37), NetBIOS (137/138)**. The relay adds the client-side interface address (`giaddr`) so the server picks the right pool. On a switch use **DHCP snooping** (§2.8) to block rogue servers.

## 4.2 🔴 NAT and PAT

NAT translates private addresses to public ones at the network edge. Cisco uses four terms for the addresses involved:

```d3
var W = 900, H = 330;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var mk = {};
function marker(c) {
  var id = "m" + c.replace("#", "");
  if (!mk[id]) {
    svg.append("defs").append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5)
      .attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", c);
    mk[id] = 1;
  }
  return "url(#" + id + ")";
}
function node(x, y, w, h, fill, l1, l2) {
  svg.append("rect").attr("x", x - w / 2).attr("y", y - h / 2).attr("width", w).attr("height", h).attr("rx", 10).attr("fill", fill).attr("stroke", "#444").attr("stroke-width", 1.6);
  svg.append("text").attr("x", x).attr("y", y - 3).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text(l1);
  svg.append("text").attr("x", x).attr("y", y + 15).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#444").text(l2);
}
function tag(x, y, w, kind, addr, c) {
  svg.append("rect").attr("x", x - w / 2).attr("y", y).attr("width", w).attr("height", 44).attr("rx", 8).attr("fill", c[0]).attr("stroke", c[1]).attr("stroke-width", 1.6);
  svg.append("text").attr("x", x).attr("y", y + 19).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 12).attr("fill", c[1]).text(kind);
  svg.append("text").attr("x", x).attr("y", y + 36).attr("text-anchor", "middle").attr("font-family", "monospace").attr("font-size", 12).text(addr);
}
svg.append("rect").attr("x", 15).attr("y", 40).attr("width", 330).attr("height", 120).attr("rx", 14).attr("fill", "#f3faf1").attr("stroke", "#9cc79a");
svg.append("text").attr("x", 30).attr("y", 58).attr("font-size", 12).attr("font-weight", "bold").attr("fill", "#2e7d4f").text("INSIDE (private)");
svg.append("rect").attr("x", 555).attr("y", 40).attr("width", 330).attr("height", 120).attr("rx", 14).attr("fill", "#f2f6fc").attr("stroke", "#9bb7d4");
svg.append("text").attr("x", 870).attr("y", 58).attr("text-anchor", "end").attr("font-size", 12).attr("font-weight", "bold").attr("fill", "#2b6cb0").text("OUTSIDE (Internet)");
node(100, 100, 150, 56, "#e8f3e6", "PC-A", "inside host");
node(450, 100, 130, 70, "#fff4d9", "R2 (NAT)", "ip nat inside/outside");
node(800, 100, 150, 56, "#e3eefa", "Web server", "outside host");
svg.append("line").attr("x1", 176).attr("y1", 100).attr("x2", 382).attr("y2", 100).attr("stroke", "#2b6cb0").attr("stroke-width", 2.4).attr("marker-end", marker("#2b6cb0"));
svg.append("line").attr("x1", 518).attr("y1", 100).attr("x2", 722).attr("y2", 100).attr("stroke", "#2b6cb0").attr("stroke-width", 2.4).attr("marker-end", marker("#2b6cb0"));
svg.append("text").attr("x", 279).attr("y", 88).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#2b6cb0").text("src 192.168.10.10");
svg.append("text").attr("x", 620).attr("y", 88).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#2b6cb0").text("src 203.0.113.2:1025");
svg.append("text").attr("x", 450).attr("y", 190).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#b03030").text("source address translated here");
tag(100, 205, 190, "Inside local", "192.168.10.10", ["#e8f3e6", "#2e7d4f"]);
tag(450, 225, 190, "Inside global", "203.0.113.2:1025", ["#fff4d9", "#c05621"]);
tag(800, 205, 190, "Outside local = global", "198.51.100.7:443", ["#e3eefa", "#2b6cb0"]);
svg.append("text").attr("x", 100).attr("y", 270).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text("how the inside host is seen inside");
svg.append("text").attr("x", 450).attr("y", 290).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text("how the inside host is seen from outside");
svg.append("text").attr("x", 800).attr("y", 270).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text("the outside host (usually identical)");
```

| Term | Meaning | Example |
|:--|:--|:--|
| **Inside local** | Address of an inside host, as seen on the inside network | `192.168.10.10` |
| **Inside global** | Address that represents the inside host on the outside | `203.0.113.2:1025` |
| **Outside local** | Address of an outside host, as seen from inside | `198.51.100.7` |
| **Outside global** | Address of an outside host on the outside network | `198.51.100.7` |

**Three flavours — configuration on R2 (inside = G0/0 and G0/1, outside = G0/2):**

```text
R2(config)# interface g0/0
R2(config-if)# ip nat inside
R2(config)# interface g0/1
R2(config-if)# ip nat inside
R2(config)# interface g0/2
R2(config-if)# ip nat outside

! 1) PAT / overload — many hosts share one address (most common)
R2(config)# access-list 1 permit 192.168.10.0 0.0.0.255
R2(config)# access-list 1 permit 192.168.20.0 0.0.0.255
R2(config)# ip nat inside source list 1 interface g0/2 overload

! 2) Static NAT — fixed one-to-one (publish an internal server)
R2(config)# ip nat inside source static 192.168.20.10 203.0.113.10

! 3) Dynamic NAT — pool of public addresses, one-to-one on demand
R2(config)# ip nat pool PUB 203.0.113.20 203.0.113.30 netmask 255.255.255.0
R2(config)# ip nat inside source list 1 pool PUB
```

```text
R2# show ip nat translations
Pro Inside global      Inside local       Outside local      Outside global
tcp 203.0.113.2:1025   192.168.10.10:49152 198.51.100.7:443  198.51.100.7:443
R2# show ip nat statistics
R2# clear ip nat translation *
```

💡 Troubleshooting NAT: check the `inside`/`outside` roles on the interfaces, that the ACL matches the *inside local* addresses, that routing works both ways, and watch counters in `show ip nat statistics` (hits / misses).

## 4.3 🔵 NTP and clock

Accurate time matters for logs, certificates and troubleshooting.

```text
R1(config)# ntp server 198.51.100.50                  ! documentation address — use your own source
R1(config)# clock timezone UTC 0
R1(config)# service timestamps log datetime msec localtime
R1# show ntp status        ! "Clock is synchronized" and stratum
R1# show ntp associations
R1# show clock detail
```

`ntp master 3` makes a device an authoritative source (lab use). NTP uses UDP **123**. Add `ntp authentication-key` / `ntp trusted-key` for authenticated time.

## 4.4 🔵 Syslog and logging

Cisco devices generate messages with a **severity level 0 – 7**. Setting a level shows messages of that level **and every more severe one** (lower number).

```d3
var sel = 4;
var lv = [["0", "Emergencies", "system unusable"], ["1", "Alerts", "act immediately"], ["2", "Critical", "critical conditions"], ["3", "Errors", "error conditions"], ["4", "Warnings", "warning conditions"], ["5", "Notifications", "normal but significant"], ["6", "Informational", "informational"], ["7", "Debugging", "debug output"]];
var W = 720, H = 360;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var col = d3.scaleLinear().domain([0, 7]).range(["#d9453f", "#4e93cf"]);
svg.append("text").attr("x", 20).attr("y", 26).attr("font-weight", "bold").attr("font-size", 15).text("Syslog severity levels  (example: logging trap warnings)");
lv.forEach(function (d, i) {
  var y = 44 + i * 33, on = i <= sel;
  svg.append("rect").attr("x", 20).attr("y", y).attr("width", 470).attr("height", 28).attr("rx", 5).attr("fill", col(i)).attr("opacity", on ? 0.95 : 0.25);
  svg.append("text").attr("x", 36).attr("y", y + 19).attr("font-size", 14).attr("font-weight", "bold").attr("fill", on ? "#fff" : "#444").text(d[0]);
  svg.append("text").attr("x", 64).attr("y", y + 19).attr("font-size", 14).attr("font-weight", "bold").attr("fill", on ? "#fff" : "#444").text(d[1]);
  svg.append("text").attr("x", 210).attr("y", y + 19).attr("font-size", 12).attr("fill", on ? "#fff" : "#555").text(d[2]);
  svg.append("text").attr("x", 368).attr("y", y + 19).attr("font-family", "monospace").attr("font-size", 12).attr("fill", on ? "#fff" : "#555").text("(" + d[1].toLowerCase() + ")");
});
var yTop = 44, yBot = 44 + sel * 33 + 28;
svg.append("path").attr("d", "M505," + yTop + " H515 V" + yBot + " H505").attr("fill", "none").attr("stroke", "#2e7d4f").attr("stroke-width", 2.5);
svg.append("text").attr("x", 525).attr("y", (yTop + yBot) / 2 - 4).attr("font-size", 13).attr("font-weight", "bold").attr("fill", "#2e7d4f").text("shown / sent:");
svg.append("text").attr("x", 525).attr("y", (yTop + yBot) / 2 + 14).attr("font-size", 12).attr("fill", "#2e7d4f").text("levels 0 – " + sel);
svg.append("text").attr("x", 20).attr("y", 330).attr("font-size", 12).attr("fill", "#555").text("Mnemonic: \"Every Awesome Cisco Engineer Will Need Icecream Daily\"  (Emergencies … Debugging)");
svg.append("text").attr("x", 20).attr("y", 350).attr("font-size", 12).attr("fill", "#555").text("Default for console, buffer and monitor logging is level 7 (debugging); the syslog server (trap) default is 6.");
```

```text
R1(config)# logging host 192.168.10.50               ! send to a syslog server (UDP 514)
R1(config)# logging trap informational               ! level sent to the server (0-7 or name)
R1(config)# logging buffered 16384 warnings          ! keep messages in RAM
R1(config)# logging console warnings                 ! limit console noise
R1(config)# service timestamps log datetime msec     ! timestamps matter!
R1# show logging
R1# terminal monitor                                  ! see logs in your SSH/Telnet session
```

## 4.5 🟢 CDP and LLDP

Neighbour-discovery protocols tell you who is plugged into each port.

| | **CDP** | **LLDP** |
|:--|:--|:--|
| Standard | Cisco proprietary | IEEE 802.1AB (multi-vendor) |
| Default | On | Off |
| Timers | Send 60 s, hold 180 s | Send 30 s, hold 120 s |
| Enable / disable | `cdp run` · `no cdp run` · per port `no cdp enable` | `lldp run` · per port `lldp transmit` / `lldp receive` |
| Show | `show cdp neighbors [detail]` | `show lldp neighbors [detail]` |

`show cdp neighbors detail` reveals the neighbour's IP address, platform and IOS version — great for mapping a network, but also useful to an attacker, so **disable CDP/LLDP on untrusted and edge ports**.

## 4.6 🟢 SNMP in brief

SNMP lets a management station poll devices and receive traps. **v1 / v2c** authenticate with a **community string sent in clear text** — treat it like a password and restrict it with an ACL. **SNMPv3** adds users, authentication and encryption (`authPriv`) and is the one to use.

```text
R1(config)# snmp-server community <RO-STRING> RO 10       ! read-only, limited by ACL 10
R1(config)# snmp-server host 192.168.10.50 version 2c <RO-STRING>
R1(config)# snmp-server enable traps
```

---

# 5. Security

## 5.1 🔴 Access control lists (ACLs)

An **ACL** is an ordered list of permit/deny statements (*ACEs*) that filters traffic by address, protocol and port.

```d3
var W = 860, H = 410;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var mk = {};
function marker(c) {
  var id = "m" + c.replace("#", "");
  if (!mk[id]) {
    svg.append("defs").append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5)
      .attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", c);
    mk[id] = 1;
  }
  return "url(#" + id + ")";
}
function arrow(x1, y1, x2, y2, c, dash) {
  svg.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2).attr("stroke", c).attr("stroke-width", 2).attr("stroke-dasharray", dash ? "5 3" : null).attr("marker-end", marker(c));
}
svg.append("text").attr("x", 330).attr("y", 20).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text("Packet arrives on an interface with the ACL applied");
arrow(330, 26, 330, 48, "#444");
var aces = [
  ["10 deny   ip host 192.168.10.50 any", "DENY", "#c0392b"],
  ["20 permit tcp 192.168.10.0 0.0.0.255 any eq 80", "PERMIT", "#2e7d4f"],
  ["30 permit tcp 192.168.10.0 0.0.0.255 any eq 443", "PERMIT", "#2e7d4f"]
];
aces.forEach(function (a, i) {
  var y = 50 + i * 90;
  svg.append("rect").attr("x", 90).attr("y", y).attr("width", 480).attr("height", 44).attr("rx", 8).attr("fill", "#f6f8fb").attr("stroke", "#444").attr("stroke-width", 1.6);
  svg.append("text").attr("x", 330).attr("y", y + 27).attr("text-anchor", "middle").attr("font-family", "monospace").attr("font-size", 13).text(a[0]);
  arrow(570, y + 22, 650, y + 22, a[2]);
  svg.append("text").attr("x", 610).attr("y", y + 14).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", a[2]).text("match");
  svg.append("rect").attr("x", 652).attr("y", y + 6).attr("width", 170).attr("height", 32).attr("rx", 16).attr("fill", a[2]);
  svg.append("text").attr("x", 737).attr("y", y + 27).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 13).attr("fill", "#fff").text(a[1] === "DENY" ? "DENY → drop" : "PERMIT → forward");
  arrow(330, y + 44, 330, y + 90, "#777");
  svg.append("text").attr("x", 340).attr("y", y + 72).attr("font-size", 11).attr("fill", "#777").text("no match → next ACE");
});
svg.append("rect").attr("x", 90).attr("y", 320).attr("width", 480).attr("height", 44).attr("rx", 8).attr("fill", "#fdeaea").attr("stroke", "#c0392b").attr("stroke-width", 1.8).attr("stroke-dasharray", "6 4");
svg.append("text").attr("x", 330).attr("y", 347).attr("text-anchor", "middle").attr("font-family", "monospace").attr("font-size", 13).attr("fill", "#c0392b").text("(hidden) deny ip any any   ← implicit deny");
arrow(570, 342, 650, 342, "#c0392b");
svg.append("rect").attr("x", 652).attr("y", 326).attr("width", 170).attr("height", 32).attr("rx", 16).attr("fill", "#c0392b");
svg.append("text").attr("x", 737).attr("y", 347).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 13).attr("fill", "#fff").text("DENY — drop");
svg.append("text").attr("x", W / 2).attr("y", 392).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("Top-down, first match wins. Anything not explicitly permitted is dropped by the implicit deny at the end.");
```

### Types of ACL

| | **Standard** | **Extended** |
|:--|:--|:--|
| Numbers | 1 – 99, 1300 – 1999 | 100 – 199, 2000 – 2699 |
| Filters on | **Source IP only** | Source + destination IP, protocol, **ports**, flags |
| Placement | **Close to the destination** (it can't say where traffic goes) | **Close to the source** (drop unwanted traffic early) |
| Named version | `ip access-list standard NAME` | `ip access-list extended NAME` |

### Writing and applying

```text
! Standard: allow only LAN A to reach the VTY lines
R1(config)# access-list 10 permit 192.168.10.0 0.0.0.255
R1(config)# line vty 0 4
R1(config-line)# access-class 10 in

! Extended, named: LAN A may browse the web; everything else is logged and dropped
R1(config)# ip access-list extended WEB-ONLY
R1(config-ext-nacl)# permit tcp 192.168.10.0 0.0.0.255 any eq 80
R1(config-ext-nacl)# permit tcp 192.168.10.0 0.0.0.255 any eq 443
R1(config-ext-nacl)# permit udp 192.168.10.0 0.0.0.255 any eq 53       ! DNS, or browsing breaks!
R1(config-ext-nacl)# deny ip any any log
R1(config)# interface g0/0
R1(config-if)# ip access-group WEB-ONLY in                              ! apply: one per direction per protocol

R1# show access-lists                       ! matches counters per ACE
R1# show ip interface g0/0 | include access list
```

| Rule | Detail |
|:--|:--|
| Address syntax | `host 10.1.1.1` (wildcard `0.0.0.0`) · `any` (wildcard `255.255.255.255`) · `192.168.10.0 0.0.0.255` (see wildcard table in §3.4) |
| Direction | **in** = checked before the routing decision · **out** = after routing. Seen from the router's interface |
| Limits | One ACL per interface, per direction, per protocol (IPv4 / IPv6) |
| Router's own traffic | An outbound ACL does **not** filter packets the router itself generates |
| Editing | Use **sequence numbers**: `ip access-list extended WEB-ONLY` → `15 permit …` inserts, `no 20` deletes. Old numbered ACLs: edit via the named-mode syntax `ip access-list extended 110` |
| Order matters | Put specific entries first; a broad `permit ip any any` above a `deny` makes the `deny` unreachable |
| Remember | ACLs are **stateless** — allow return traffic explicitly (or use `established`, or a zone-based firewall) |

Common port keywords: `eq 22` ssh · `eq 23` telnet · `eq 25` smtp · `eq 53` domain · `eq 80` www · `eq 443` · `range 20 21`. ICMP: `permit icmp any any echo-reply`.

## 5.2 💡 Device hardening checklist

| ✔ | Action |
|:-:|:--|
| ☐ | `enable secret` (scrypt) and strong passwords; `service password-encryption` as a bonus |
| ☐ | SSH v2 only on VTY (`transport input ssh`), `login local`, `access-class` limiting sources, `exec-timeout` |
| ☐ | `login block-for …` against brute force; local fallback account; consider AAA (TACACS+ / RADIUS) |
| ☐ | `banner motd` / `login` with a legal warning |
| ☐ | Disable unused services: `no ip http server`, `no cdp run` / per port, `no ip source-route`, `no ip domain-lookup` |
| ☐ | Shut down unused interfaces; put them in a blackhole VLAN |
| ☐ | Layer 2: port security, DHCP snooping, DAI, BPDU Guard, native VLAN ≠ 1, `switchport nonegotiate` |
| ☐ | Time (NTP) and logging (syslog) configured; keep logs off-box |
| ☐ | SNMPv3, or v2c with ACL-restricted strong community; no `RW` communities |
| ☐ | Keep IOS patched; back up configs (`copy run tftp:` / secure server) |

---

# 6. Verification and Troubleshooting

## 6.1 🔵 Essential `show` commands

| Goal | Command |
|:--|:--|
| Hardware, IOS version, uptime, config register | `show version` |
| Active / saved configuration | `show running-config` · `show startup-config` |
| Interface summary / details | `show ip interface brief` · `show interfaces` · `show interfaces status` (switch) |
| Interface IP settings, ACLs | `show ip interface g0/0` |
| VLANs and trunks | `show vlan brief` · `show interfaces trunk` · `show interfaces g0/1 switchport` |
| MAC / ARP tables | `show mac address-table` · `show ip arp` |
| Spanning tree | `show spanning-tree` · `show spanning-tree summary` |
| EtherChannel | `show etherchannel summary` |
| Port security | `show port-security` · `show port-security interface f0/5` |
| Routing table / protocols | `show ip route` · `show ip protocols` · `show ip route 192.168.20.0` |
| OSPF | `show ip ospf neighbor` · `show ip ospf interface brief` · `show ip ospf database` |
| EIGRP | `show ip eigrp neighbors` · `show ip eigrp topology` |
| HSRP | `show standby brief` |
| DHCP / NAT | `show ip dhcp binding` · `show ip nat translations` · `show ip nat statistics` |
| ACLs | `show access-lists` · `show ip interface g0/0 \| include access list` |
| Neighbours | `show cdp neighbors detail` · `show lldp neighbors` |
| Logs, clock, NTP | `show logging` · `show clock` · `show ntp status` |
| Sessions / users | `show users` · `show ssh` · `show ip ssh` |
| CPU / memory / files | `show processes cpu sorted` · `show memory statistics` · `dir flash:` |
| One-shot tech-support dump | `show tech-support` |

## 6.2 🔴 A layered troubleshooting method

Work through the layers methodically instead of guessing. **Bottom-up** (start at Layer 1) is the usual choice; use **top-down** when the symptom is clearly application-specific, and **divide and conquer** (start at Layer 3 with `ping`) when you have a good hunch.

```d3
var W = 900, H = 395;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var mk = {};
function marker(c) {
  var id = "m" + c.replace("#", "");
  if (!mk[id]) {
    svg.append("defs").append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5)
      .attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", c);
    mk[id] = 1;
  }
  return "url(#" + id + ")";
}
var rows = [
  ["Layer 7 · Application", "#cfe3f7", "show ip dhcp binding · show ntp status · show logging · telnet <host> 80 (port test)"],
  ["Layer 4 · Transport", "#d7efd0", "show access-lists (hit counters) · show ip nat translations · extended ping / port test"],
  ["Layer 3 · Network", "#fde0c8", "show ip interface brief · show ip route · ping · traceroute · show ip ospf neighbor"],
  ["Layer 2 · Data link", "#f3d0e4", "show vlan brief · show interfaces trunk · show mac address-table · show spanning-tree · show cdp neighbors"],
  ["Layer 1 · Physical", "#e5e5e5", "show interfaces · show interfaces status · show controllers · cable, SFP, speed/duplex, err-disabled"]
];
svg.append("text").attr("x", 60).attr("y", 24).attr("font-weight", "bold").attr("font-size", 15).text("Troubleshooting ladder — Cisco commands per layer");
rows.forEach(function (r, i) {
  var y = 44 + i * 64;
  svg.append("rect").attr("x", 60).attr("y", y).attr("width", 190).attr("height", 52).attr("rx", 8).attr("fill", r[1]).attr("stroke", "#444").attr("stroke-width", 1.6);
  svg.append("text").attr("x", 155).attr("y", y + 31).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 13).text(r[0]);
  svg.append("rect").attr("x", 262).attr("y", y).attr("width", 620).attr("height", 52).attr("rx", 8).attr("fill", "#fafafa").attr("stroke", "#bbb");
  var parts = r[2].split(" · ");
  var half = Math.ceil(parts.length / 2);
  svg.append("text").attr("x", 274).attr("y", y + 22).attr("font-family", "monospace").attr("font-size", 11).text(parts.slice(0, half).join("  ·  "));
  svg.append("text").attr("x", 274).attr("y", y + 40).attr("font-family", "monospace").attr("font-size", 11).text(parts.slice(half).join("  ·  "));
});
svg.append("line").attr("x1", 30).attr("y1", 340).attr("x2", 30).attr("y2", 50).attr("stroke", "#2e7d4f").attr("stroke-width", 3).attr("marker-end", marker("#2e7d4f"));
svg.append("text").attr("transform", "translate(20,200) rotate(-90)").attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#2e7d4f").text("bottom-up: start here");
svg.append("text").attr("x", 60).attr("y", 372).attr("font-size", 12).attr("fill", "#555").text("Ask first: what changed? · who is affected (one host, one VLAN, everyone)? · does it work from a different source?");
```

**Ping and traceroute** (output symbols):

| Symbol | Meaning |
|:-:|:--|
| `!` | Reply received |
| `.` | Timeout — packet or reply lost / dropped |
| `U` | ICMP *destination unreachable* (no route / filtered) |
| `N` / `P` / `M` | Network / protocol unreachable · MTU needed (can't fragment) |
| `*` (traceroute) | No reply for that hop (may be filtered, not necessarily broken) |

An **extended ping** (`ping` with no arguments in Privileged EXEC) lets you choose the **source interface** — essential for testing return routes: `ping 192.168.20.10 source g0/0`.

## 6.3 🔵 Interface and Layer 2 problems

| Symptom / counter | Likely cause |
|:--|:--|
| `down/down` | No link: cable, SFP, far-end shut, wrong media |
| `up/down` | Encapsulation or clocking mismatch, no keepalives |
| Incrementing **CRC / input errors** | Bad cable, EMI, or duplex mismatch |
| **Late collisions** | Duplex mismatch (one side half, one side full) |
| Slow link, many runts | Duplex / speed mismatch — set both ends to `auto`, or both to the same fixed values |
| `err-disabled` | Port security, BPDU guard, UDLD or loop guard — see `show interfaces status err-disabled`, then `shutdown` / `no shutdown` |
| Hosts can't reach other VLAN | Missing trunk VLAN in allowed list, wrong native VLAN, no gateway / SVI, `ip routing` off |
| Host gets `169.254.x.x` | DHCP failed: server/pool exhausted, relay missing, snooping blocking |

## 6.4 ⚠️ Debug carefully

`debug` shows live protocol events but can overload a router's CPU and flood the console on a busy device.

```text
R1# show ip route                           ! prefer show commands first
R1# terminal monitor                        ! if you are connected via SSH/Telnet
R1# debug ip ospf adj                       ! narrow, specific debugs only
R1# undebug all                             ! (or: no debug all)  ← always turn it off
```

Use access-list-limited debugs (`debug ip packet 100`), `show debugging` to see what is active, and avoid `debug all` on production gear.

## 6.5 🔵 Account recovery planning

> [!NOTE]
> Adapted for administrators. The physical password bypass sequence has been omitted.

Document the authorized device owner, backup location and change approval before scheduling recovery. Use the vendor’s support process for your device and verify the saved configuration afterward.

## 6.6 🔴 Quick symptom → cause table

| Symptom | Check |
|:--|:--|
| Can't ping the default gateway | IP/mask, VLAN membership, trunk, interface up/up, ARP (`show ip arp`) |
| Can ping the gateway, not the next network | Route missing on one side? (`show ip route`), ACL, NAT |
| Ping works one way only | Missing return route · ACL on the return path · asymmetric routing |
| Can ping IPs but not names | DNS server setting (DHCP pool `dns-server`), `ip name-server`, ACL blocking UDP 53 |
| OSPF neighbours stuck | Area / mask / timers / auth mismatch · ACL blocking 224.0.0.5 · MTU mismatch (ExStart) |
| Intermittent connectivity | STP topology changes, flapping port, duplex mismatch, power |
| SSH refused | `transport input ssh`, keys generated, `login local` + user exists, VTY `access-class`, domain name set |
| New config lost after reboot | Forgot `copy running-config startup-config`; wrong config register |

---

# 7. Quick Reference

## 7.1 🔵 Common protocols and ports

| Port | Proto | Service |
|:-:|:-:|:--|
| 20 / 21 | TCP | FTP data / control |
| 22 | TCP | SSH · SCP · SFTP |
| 23 | TCP | Telnet (avoid) |
| 25 | TCP | SMTP |
| 49 | TCP/UDP | TACACS+ (TCP 49) |
| 53 | UDP/TCP | DNS |
| 67 / 68 | UDP | DHCP server / client |
| 69 | UDP | TFTP |
| 80 / 443 | TCP | HTTP / HTTPS |
| 123 | UDP | NTP |
| 161 / 162 | UDP | SNMP / traps |
| 179 | TCP | BGP |
| 514 | UDP | Syslog |
| 1645/1646 · 1812/1813 | UDP | RADIUS (legacy · standard) |
| 1985 | UDP | HSRP |

**IP protocol numbers:** 1 ICMP · 6 TCP · 17 UDP · 47 GRE · 50 ESP · 88 EIGRP · 89 OSPF. **Multicast groups:** `224.0.0.5` OSPF routers · `224.0.0.6` OSPF DR/BDR · `224.0.0.9` RIPv2 · `224.0.0.10` EIGRP · `224.0.0.102` HSRPv2.

## 7.2 🔵 Subnet cheat table

| Prefix | Mask | Wildcard | Usable hosts |
|:-:|:--|:--|--:|
| /24 | 255.255.255.0 | 0.0.0.255 | 254 |
| /25 | 255.255.255.128 | 0.0.0.127 | 126 |
| /26 | 255.255.255.192 | 0.0.0.63 | 62 |
| /27 | 255.255.255.224 | 0.0.0.31 | 30 |
| /28 | 255.255.255.240 | 0.0.0.15 | 14 |
| /29 | 255.255.255.248 | 0.0.0.7 | 6 |
| /30 | 255.255.255.252 | 0.0.0.3 | 2 |

$$
\text{usable hosts} = 2^{32-p} - 2, \qquad \text{block size} = 256 - \text{mask octet}
$$

## 7.3 💡 Ten things to remember

1. Configure in **running-config (RAM)**, then **`copy run start`** — unsaved changes vanish on reload.
2. Router interfaces are **shut down by default**: no `no shutdown`, no link.
3. `enable secret`, SSH v2 and `transport input ssh` — never Telnet, never `enable password`.
4. **VLAN = subnet = broadcast domain.** Inter-VLAN traffic needs a Layer 3 hop (router-on-a-stick or SVI).
5. Keep the **native VLAN** identical on both trunk ends and away from VLAN 1.
6. **STP**: lowest bridge ID wins root; set it deliberately, use Rapid PVST+, PortFast + BPDU Guard on edge ports.
7. Route choice: **longest prefix → lowest AD → lowest metric.**
8. **OSPF** neighbours must match area, subnet, timers; set the router ID and the same reference bandwidth everywhere.
9. **ACLs**: top-down, first match wins, implicit deny; standard near the destination, extended near the source.
10. Troubleshoot **layer by layer**, check both directions, and `undebug all` when you are done.

## 7.4 🟢 Glossary

| Term | Meaning |
|:--|:--|
| IOS / IOS-XE | Cisco's network operating system |
| EXEC | The command interpreter (user / privileged modes) |
| SVI | Switched virtual interface — an IP interface for a VLAN |
| Trunk | Link carrying multiple VLANs (802.1Q) |
| Native VLAN | VLAN sent untagged on a trunk |
| BPDU | Bridge protocol data unit (STP message) |
| RP / DP / ALT | Root / designated / alternate STP port |
| AD | Administrative distance (trust ranking of route sources) |
| LSA / LSDB | OSPF link-state advertisement / database |
| DR / BDR | OSPF designated / backup designated router |
| FHRP | First-hop redundancy protocol (HSRP, VRRP, GLBP) |
| PAT | Port address translation (NAT overload) |
| ACE | One line (entry) of an ACL |
| Wildcard mask | Inverse mask: 0 = must match, 1 = ignore |
| CDP / LLDP | Layer 2 neighbour-discovery protocols |
| DTP | Dynamic Trunking Protocol |
| ECMP | Equal-cost multipath routing |

---

## © Copyright

**Cisco IOS Cheatsheet — Detailed Edition**

Copyright © 2026 **Abdul Wahab Junaid** ([@aw-junaid](https://github.com/aw-junaid)). All rights reserved.

| | |
|:--|:--|
| 👤 Author | Abdul Wahab Junaid — Offensive Security Researcher · Quantum Cryptography Analyst · Network Engineer |
| 🐙 GitHub | <https://github.com/aw-junaid> |
| 🌐 Website & blog | <https://awjunaid.com> |
| 💼 LinkedIn | <https://www.linkedin.com/in/aw-junaid> |
| 📫 Contact | <awjunaid@proton.me> |

*Cisco, IOS and Catalyst are trademarks of Cisco Systems, Inc. This is an independent study guide and is not affiliated with or endorsed by Cisco.*

The text, formulas, worked examples and D3.js diagrams in this document may not be copied, redistributed or republished without permission from the author. When sharing or quoting, please credit **Abdul Wahab Junaid** and link back to <https://github.com/aw-junaid>.

<p align="center"><sub>Made with ❤️ by <a href="https://github.com/aw-junaid">aw-junaid</a> · <a href="https://awjunaid.com">awjunaid.com</a></sub></p>
