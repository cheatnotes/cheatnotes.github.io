# TCP/IP Cheatsheet — Detailed Edition

**Author:** [Abdul Wahab Junaid](https://github.com/aw-junaid) (`aw-junaid`) · Offensive Security Researcher · Quantum Cryptography Analyst · Network Engineer

🌐 [awjunaid.com](https://awjunaid.com) · 💼 [LinkedIn](https://www.linkedin.com/in/aw-junaid) · 🐙 [GitHub](https://github.com/aw-junaid) · 📫 <awjunaid@proton.me>

© 2026 Abdul Wahab Junaid. All rights reserved.

> **How to read this file.** Every figure is a ` ```d3 ` block that draws into `container` (no imports, no external files). They render in viewers that support this convention; github.com shows them as plain code. Math uses `$...$` / `$$...$$` LaTeX.
>
> Legend used in headings: 🟢 concept · 🔵 formula/table · 🔴 key mechanism · 💡 intuition / tip · 🧮 worked example

---

## Table of contents

1. [Big Picture](#1-big-picture) — layers, encapsulation, ports
2. [Link Layer](#2-link-layer) — Ethernet, MAC addresses, ARP
3. [Internet Layer (IP)](#3-internet-layer-ip) — IPv4, subnetting, routing, ICMP, NAT, IPv6
4. [Transport Layer](#4-transport-layer) — UDP, TCP header, handshake, close, state machine, flow & congestion control
5. [Application Layer](#5-application-layer) — DNS, DHCP, HTTP, TLS, port table, full web request timeline
6. [Troubleshooting and Tools](#6-troubleshooting-and-tools)
7. [Quick Reference](#7-quick-reference)

---

# 1. Big Picture

## 1.1 🟢 The layered model

TCP/IP is the suite of protocols that runs the Internet. It is organised in **layers**: each layer offers a service to the layer above and uses the service of the layer below. This lets you swap Wi-Fi for Ethernet, or HTTP for SSH, without changing everything else.

The practical **TCP/IP model** has 4 layers. The 7-layer **OSI model** is the teaching reference you will hear in exams and job interviews (e.g. "layer 2 switch", "layer 7 firewall").

```d3
var W = 800, H = 370;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var rowH = 44, y0 = 50, gap = 4;
svg.append("text").attr("x", 115).attr("y", 30).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text("OSI model (7 layers)");
svg.append("text").attr("x", 345).attr("y", 30).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text("TCP/IP model (4 layers)");
svg.append("text").attr("x", 470).attr("y", 30).attr("font-weight", "bold").attr("font-size", 14).text("Typical protocols · data unit");
var osi = [["7  Application", "#cfe3f7"], ["6  Presentation", "#cfe3f7"], ["5  Session", "#cfe3f7"], ["4  Transport", "#d7efd0"], ["3  Network", "#fde0c8"], ["2  Data Link", "#f3d0e4"], ["1  Physical", "#f3d0e4"]];
osi.forEach(function (d, i) {
  svg.append("rect").attr("x", 20).attr("y", y0 + i * rowH).attr("width", 190).attr("height", rowH - gap).attr("rx", 6).attr("fill", d[1]).attr("stroke", "#555");
  svg.append("text").attr("x", 115).attr("y", y0 + i * rowH + rowH / 2 + 1).attr("text-anchor", "middle").attr("font-size", 14).text(d[0]);
});
var tcp = [
  { n: "Application", s: 0, k: 3, c: "#cfe3f7", p: "HTTP · HTTPS · DNS · DHCP · SSH · SMTP", u: "Data / message" },
  { n: "Transport", s: 3, k: 1, c: "#d7efd0", p: "TCP · UDP · QUIC", u: "Segment (TCP) · Datagram (UDP)" },
  { n: "Internet", s: 4, k: 1, c: "#fde0c8", p: "IPv4 · IPv6 · ICMP · IPsec", u: "Packet" },
  { n: "Network Access", s: 5, k: 2, c: "#f3d0e4", p: "Ethernet · Wi-Fi · ARP · PPP", u: "Frame → bits on the wire" }
];
tcp.forEach(function (d) {
  var h = d.k * rowH - gap, y = y0 + d.s * rowH;
  svg.append("rect").attr("x", 250).attr("y", y).attr("width", 190).attr("height", h).attr("rx", 6).attr("fill", d.c).attr("stroke", "#555").attr("stroke-width", 1.6);
  svg.append("text").attr("x", 345).attr("y", y + h / 2 + 5).attr("text-anchor", "middle").attr("font-size", 15).attr("font-weight", "bold").text(d.n);
  svg.append("text").attr("x", 470).attr("y", y + h / 2 - 2).attr("font-size", 14).text(d.p);
  svg.append("text").attr("x", 470).attr("y", y + h / 2 + 17).attr("font-size", 12).attr("fill", "#666").text(d.u);
});
```

| TCP/IP layer | Job | Addressing | Key protocols |
|:--|:--|:--|:--|
| Application | Talk to the user's program | URLs, domain names | HTTP, DNS, SSH, SMTP, DHCP |
| Transport | Process-to-process delivery, reliability | **Port** numbers | TCP, UDP, QUIC |
| Internet | Host-to-host delivery across networks (routing) | **IP** addresses | IP, ICMP |
| Network Access | Delivery on one local link | **MAC** addresses | Ethernet, Wi-Fi, ARP |

## 1.2 🔴 Encapsulation

When an application sends data, each layer **wraps** it with its own header (the link layer also adds a trailer). The receiver peels the headers off in reverse order (**decapsulation**).

```d3
var W = 860, H = 345, x0 = 130;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var seg = [
  { k: "eth", w: 96, c: "#f3d0e4", t: "Eth header" }, { k: "ip", w: 76, c: "#fde0c8", t: "IP header" },
  { k: "tcp", w: 76, c: "#d7efd0", t: "TCP header" }, { k: "data", w: 280, c: "#fff4d9", t: "Application data" },
  { k: "fcs", w: 56, c: "#f3d0e4", t: "FCS" }
];
var xp = {}, acc = x0;
seg.forEach(function (s) { xp[s.k] = acc; acc += s.w; });
var rows = [
  { l: "Application", have: ["data"], u: "Data", e: "" },
  { l: "Transport", have: ["tcp", "data"], u: "Segment", e: "+ TCP header" },
  { l: "Internet", have: ["ip", "tcp", "data"], u: "Packet", e: "+ IP header" },
  { l: "Link", have: ["eth", "ip", "tcp", "data", "fcs"], u: "Frame", e: "+ Eth header + FCS" }
];
svg.append("text").attr("x", W / 2).attr("y", 28).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Each layer wraps the data from the layer above");
rows.forEach(function (r, i) {
  var y = 55 + i * 62;
  svg.append("text").attr("x", 20).attr("y", y + 27).attr("font-size", 14).attr("font-weight", "bold").text(r.l);
  seg.forEach(function (s) {
    if (r.have.indexOf(s.k) < 0) return;
    svg.append("rect").attr("x", xp[s.k]).attr("y", y).attr("width", s.w).attr("height", 44).attr("fill", s.c).attr("stroke", "#555");
    svg.append("text").attr("x", xp[s.k] + s.w / 2).attr("y", y + 27).attr("text-anchor", "middle").attr("font-size", 12).text(s.t);
  });
  svg.append("text").attr("x", 725).attr("y", y + 20).attr("font-size", 14).attr("font-weight", "bold").text(r.u);
  svg.append("text").attr("x", 725).attr("y", y + 37).attr("font-size", 11).attr("fill", "#666").text(r.e);
});
var by = 55 + 3 * 62 + 62;
[["eth", "14 B"], ["ip", "20–60 B"], ["tcp", "20–60 B"], ["data", "≤ 1460 B (MSS)"], ["fcs", "4 B"]].forEach(function (b) {
  var s = seg.filter(function (z) { return z.k === b[0]; })[0];
  svg.append("text").attr("x", xp[b[0]] + s.w / 2).attr("y", by - 8).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(b[1]);
});
svg.append("text").attr("x", W / 2).attr("y", H - 12).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("The receiver strips the headers in reverse order: Ethernet → IP → TCP → data (decapsulation)");
```

## 1.3 🔵 Ports and sockets

An IP address finds the **host**; a **port** (16-bit number, 0–65535) finds the **process** on that host.

| Range | Name | Examples |
|:--|:--|:--|
| 0 – 1023 | Well-known (need privileges to bind) | 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS |
| 1024 – 49151 | Registered | 3306 MySQL, 5432 PostgreSQL, 8080 alt-HTTP |
| 49152 – 65535 | Dynamic / ephemeral (chosen by the OS for clients) | Linux default is 32768 – 60999 |

A **socket** is `IP:port`. A TCP connection is uniquely identified by the **5-tuple**:

$$
\big(\text{protocol},\ \text{src IP},\ \text{src port},\ \text{dst IP},\ \text{dst port}\big)
$$

So a server on port 443 can serve thousands of clients at once — each connection has a different source IP/port.

---

# 2. Link Layer

The link layer moves frames between devices on the **same local network** (a LAN segment, Wi-Fi cell, or point-to-point link).

## 2.1 🟢 MAC addresses and switches

- A **MAC address** is a 48-bit hardware address, written `AA:BB:CC:DD:EE:FF`. The first 3 bytes are the vendor (**OUI**), the last 3 are assigned by the vendor.
- `ff:ff:ff:ff:ff:ff` is the **broadcast** address (everyone on the LAN). Addresses whose first byte has the lowest bit set (e.g. `01:00:5e:…`) are **multicast**.
- A **hub** repeats every frame to all ports. A **switch** learns which MAC lives on which port (the *MAC table*) and forwards frames only where needed. Unknown or broadcast destinations are **flooded**.
- A **VLAN** (802.1Q) splits one physical switch into several isolated broadcast domains by adding a 4-byte tag to the frame.

## 2.2 🔵 Ethernet frame

```d3
var W = 760, H = 270, x0 = 30, y0 = 62, h = 62;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var f = [["Preamble", "7 B", 74, "#e5e5e5"], ["SFD", "1 B", 44, "#e5e5e5"], ["Dest MAC", "6 B", 96, "#cfe3f7"], ["Source MAC", "6 B", 96, "#cfe3f7"], ["EtherType", "2 B", 72, "#d7efd0"], ["Payload (IP packet …)", "46–1500 B", 200, "#fff4d9"], ["FCS", "4 B", 56, "#f3d0e4"]];
svg.append("text").attr("x", W / 2).attr("y", 28).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Ethernet II frame");
var x = x0, pos = [];
f.forEach(function (d) {
  pos.push(x);
  svg.append("rect").attr("x", x).attr("y", y0).attr("width", d[2]).attr("height", h).attr("fill", d[3]).attr("stroke", "#555");
  svg.append("text").attr("x", x + d[2] / 2).attr("y", y0 + 28).attr("text-anchor", "middle").attr("font-size", 12).text(d[0]);
  svg.append("text").attr("x", x + d[2] / 2).attr("y", y0 + 46).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text(d[1]);
  x += d[2];
});
var endX = x;
function brace(a, b, y, label) {
  svg.append("path").attr("d", "M" + a + "," + (y - 6) + " V" + y + " H" + b + " V" + (y - 6)).attr("fill", "none").attr("stroke", "#444");
  svg.append("text").attr("x", (a + b) / 2).attr("y", y + 16).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#333").text(label);
}
brace(pos[0] + 2, pos[2] - 2, y0 + h + 14, "sync (hardware)");
brace(pos[2] + 2, endX - 2, y0 + h + 14, "Frame: 64 – 1518 bytes (preamble and SFD not counted)");
svg.append("text").attr("x", x0).attr("y", 200).attr("font-size", 12).attr("fill", "#444").text("EtherType: 0x0800 = IPv4 · 0x86DD = IPv6 · 0x0806 = ARP · 0x8100 = VLAN tag");
svg.append("text").attr("x", x0).attr("y", 222).attr("font-size", 12).attr("fill", "#444").text("MTU (max payload) = 1500 B · jumbo frames ≈ 9000 B · FCS = CRC-32 used to detect corruption");
svg.append("text").attr("x", x0).attr("y", 244).attr("font-size", 12).attr("fill", "#444").text("MAC example: AA:BB:CC:DD:EE:FF → AA:BB:CC = vendor (OUI), DD:EE:FF = device");
```

## 2.3 🔴 ARP — finding the MAC for an IP

To send an IP packet to a neighbour, a host needs that neighbour's MAC address. **ARP** (Address Resolution Protocol) asks the LAN: *"Who has IP x.x.x.x?"*

```d3
var W = 720, H = 330, xa = 150, xb = 570;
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
function msg(x1, y1, x2, y2, label, sub, c, dash) {
  svg.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2).attr("stroke", c).attr("stroke-width", 2).attr("stroke-dasharray", dash ? "6 4" : null).attr("marker-end", marker(c));
  var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  svg.append("text").attr("x", mx).attr("y", Math.min(y1, y2) - 8).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").attr("fill", c).text(label);
  if (sub) svg.append("text").attr("x", mx).attr("y", Math.max(y1, y2) + 16).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(sub);
}
function host(x, name, l2, l3) {
  svg.append("rect").attr("x", x - 85).attr("y", 14).attr("width", 170).attr("height", 48).attr("rx", 8).attr("fill", "#e3eefa").attr("stroke", "#444");
  svg.append("text").attr("x", x).attr("y", 33).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 13).text(name + " · " + l2);
  svg.append("text").attr("x", x).attr("y", 51).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#555").text(l3);
  svg.append("line").attr("x1", x).attr("y1", 62).attr("x2", x).attr("y2", H - 10).attr("stroke", "#999").attr("stroke-dasharray", "4 4");
}
host(xa, "Host A", "192.168.1.10", "MAC AA:AA:AA:AA:AA:01");
host(xb, "Host B", "192.168.1.20", "MAC BB:BB:BB:BB:BB:02");
msg(xa + 3, 105, xb - 3, 135, "① ARP Request  (broadcast ff:ff:ff:ff:ff:ff)", "Who has 192.168.1.20? Tell 192.168.1.10", "#2b6cb0");
msg(xb - 3, 185, xa + 3, 215, "② ARP Reply  (unicast)", "192.168.1.20 is at BB:BB:BB:BB:BB:02", "#c05621");
msg(xa + 3, 262, xb - 3, 292, "③ IP packet in an Ethernet frame to BB:BB:BB:BB:BB:02", "A caches the mapping in its ARP table", "#2e7d4f");
```

💡 The learned mapping is cached for a short time (often seconds to minutes). View it with `ip neigh` (Linux) or `arp -a` (Windows/macOS). ARP has **no authentication**, which is why *ARP spoofing* attacks exist on untrusted LANs. IPv6 replaces ARP with **Neighbor Discovery** (ICMPv6).

---

# 3. Internet Layer (IP)

IP moves **packets** from the source host to the destination host across many networks. It is **connectionless and best-effort**: packets may be lost, duplicated, delayed or reordered. Reliability, if needed, comes from TCP above.

## 3.1 🔵 IPv4 header

```d3
var W = 760, H = 365, x0 = 80, y0 = 50, bw = 20;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function header(x0, y0, bw, rows) {
  d3.range(32).forEach(function (i) { svg.append("text").attr("x", x0 + i * bw + bw / 2).attr("y", y0 - 6).attr("text-anchor", "middle").attr("font-size", 8).attr("fill", "#888").text(i); });
  var y = y0;
  rows.forEach(function (r) {
    var h = r.h || 40, x = x0;
    svg.append("text").attr("x", x0 - 8).attr("y", y + h / 2 + 4).attr("text-anchor", "end").attr("font-size", 10).attr("fill", "#777").text(r.by);
    r.f.forEach(function (f) {
      var w = f[1] * bw, showBits = !f[5] && w >= 110;
      svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("fill", f[2]).attr("stroke", "#555").attr("stroke-dasharray", f[3] ? "5 3" : null);
      svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + (showBits ? -1 : 4)).attr("text-anchor", "middle").attr("font-size", f[4] || 12).attr("fill", "#111").text(f[0]);
      if (showBits) svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + 13).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#666").text(f[1] + " bits");
      x += w;
    });
    y += h;
  });
  return y;
}
var C1 = "#cfe3f7", C2 = "#d7efd0", C3 = "#fde0c8", C4 = "#e2c9ee", C5 = "#f9d4d4", C6 = "#eeeeee";
svg.append("text").attr("x", 10).attr("y", 20).attr("font-weight", "bold").attr("font-size", 15).text("IPv4 header");
svg.append("text").attr("x", 10).attr("y", y0 - 20).attr("font-size", 10).attr("fill", "#888").text("byte offset ↓ · bit position →");
var yEnd = header(x0, y0, bw, [
  { by: "0–3", f: [["Version", 4, C1, 0, 11], ["IHL", 4, C1, 0, 11], ["DSCP", 6, C1, 0, 11], ["ECN", 2, C1, 0, 9], ["Total Length", 16, C1]] },
  { by: "4–7", f: [["Identification", 16, C2], ["Flags", 3, C2, 0, 10], ["Fragment Offset", 13, C2]] },
  { by: "8–11", f: [["TTL", 8, C3], ["Protocol", 8, C3], ["Header Checksum", 16, C3]] },
  { by: "12–15", f: [["Source IP Address", 32, C4]] },
  { by: "16–19", f: [["Destination IP Address", 32, C5]] },
  { by: "20–59", f: [["Options (if IHL > 5) + padding", 32, C6, 1]] }
]);
svg.append("text").attr("x", W / 2).attr("y", yEnd + 24).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("Minimum 20 bytes (IHL = 5) · maximum 60 bytes (IHL = 15) · IHL counts 32-bit words");
svg.append("text").attr("x", W / 2).attr("y", yEnd + 44).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("Flags: bit 0 reserved · bit 1 DF (don't fragment) · bit 2 MF (more fragments)");
```

| Field | Meaning |
|:--|:--|
| **Version** | `4` for IPv4 |
| **IHL** | Header length in 32-bit words (5 = 20 bytes) |
| **DSCP / ECN** | Quality-of-service class / congestion notification |
| **Total Length** | Header + data, max 65,535 bytes |
| **Identification, Flags, Fragment Offset** | Used to split and reassemble fragmented packets (offset in units of 8 bytes) |
| **TTL** | Time To Live — decremented by every router; at 0 the packet is dropped and an ICMP *Time Exceeded* is sent back (this stops routing loops) |
| **Protocol** | What is inside: `1` ICMP · `6` TCP · `17` UDP · `41` IPv6 · `47` GRE · `50` ESP · `89` OSPF |
| **Header Checksum** | Protects the header only; recomputed at every hop because TTL changes |
| **Source / Destination** | 32-bit addresses |

## 3.2 🔵 IPv4 addressing

An IPv4 address is 32 bits, written as four decimal bytes: `192.168.10.100`.

| Range | Purpose |
|:--|:--|
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` | **Private** (RFC 1918) — not routed on the Internet |
| `127.0.0.0/8` | Loopback (`127.0.0.1` = this machine) |
| `169.254.0.0/16` | Link-local (self-assigned when DHCP fails) |
| `100.64.0.0/10` | Carrier-grade NAT (ISP-internal) |
| `224.0.0.0/4` | Multicast |
| `255.255.255.255` | Limited broadcast |
| `0.0.0.0` | "Unspecified" / default route |
| `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` | Documentation examples |

Old *classful* addressing: Class A `1–126` (/8), B `128–191` (/16), C `192–223` (/24), D `224–239` multicast, E `240–255` reserved. Today everything uses **CIDR** (variable-length prefixes).

## 3.3 🔴 Subnetting and CIDR

**CIDR notation** `address/prefix` says how many leading bits identify the **network**; the remaining bits identify the **host** inside it.

$$
\text{usable hosts} = 2^{\,32-p} - 2
$$

(minus 2 because the all-zeros host is the *network address* and the all-ones host is the *broadcast address*.)

```d3
var ip = [192, 168, 10, 100], p = 26;
function bits(n) { return ("00000000" + n.toString(2)).slice(-8); }
var ipb = ip.map(bits).join("");
var maskb = d3.range(32).map(function (i) { return i < p ? "1" : "0"; }).join("");
var netb = d3.range(32).map(function (i) { return ipb[i] === "1" && maskb[i] === "1" ? "1" : "0"; }).join("");
var bcb = d3.range(32).map(function (i) { return i < p ? netb[i] : "1"; }).join("");
function dec(b) { return [0, 8, 16, 24].map(function (s) { return parseInt(b.slice(s, s + 8), 2); }).join("."); }
function num2dec(n) { return [24, 16, 8, 0].map(function (s) { return Math.floor(n / Math.pow(2, s)) % 256; }).join("."); }
var W = 950, H = 340, x0 = 130, cw = 19;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function xp(i) { return x0 + i * cw + Math.floor(i / 8) * 10; }
svg.append("text").attr("x", 20).attr("y", 24).attr("font-weight", "bold").attr("font-size", 15).text("192.168.10.100 / 26 — network bits vs. host bits");
function brace(a, b, y, label, c) {
  svg.append("path").attr("d", "M" + a + "," + (y + 6) + " V" + y + " H" + b + " V" + (y + 6)).attr("fill", "none").attr("stroke", c).attr("stroke-width", 2);
  svg.append("text").attr("x", (a + b) / 2).attr("y", y - 6).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", c).text(label);
}
brace(xp(0), xp(p - 1) + cw, 58, "network bits (" + p + ")", "#2b6cb0");
brace(xp(p), xp(31) + cw, 58, "host bits (" + (32 - p) + ")", "#c05621");
var rows = [["IP address", ipb, dec(ipb)], ["Subnet mask", maskb, dec(maskb)], ["Network ID", netb, dec(netb)], ["Broadcast", bcb, dec(bcb)]];
rows.forEach(function (r, ri) {
  var y = 72 + ri * 40;
  svg.append("text").attr("x", 20).attr("y", y + 19).attr("font-size", 12).text(r[0]);
  for (var i = 0; i < 32; i++) {
    svg.append("rect").attr("x", xp(i)).attr("y", y).attr("width", cw).attr("height", 28).attr("fill", i < p ? "#cfe3f7" : "#fde0c8").attr("stroke", "#888").attr("stroke-width", 0.6);
    svg.append("text").attr("x", xp(i) + cw / 2).attr("y", y + 19).attr("text-anchor", "middle").attr("font-size", 11).text(r[1][i]);
  }
  svg.append("text").attr("x", xp(31) + cw + 14).attr("y", y + 19).attr("font-size", 13).attr("font-weight", "bold").text(r[2]);
});
var nn = parseInt(netb, 2), bn = parseInt(bcb, 2);
svg.append("text").attr("x", 20).attr("y", 260).attr("font-size", 13).text("First host: " + num2dec(nn + 1) + "   ·   Last host: " + num2dec(bn - 1) + "   ·   Usable hosts: 2^" + (32 - p) + " − 2 = " + (Math.pow(2, 32 - p) - 2));
svg.append("text").attr("x", 20).attr("y", 284).attr("font-size", 13).attr("fill", "#444").text("Block size = 256 − 192 = 64  →  subnets of this size start at .0, .64, .128, .192");
svg.append("text").attr("x", 20).attr("y", 308).attr("font-size", 12).attr("fill", "#666").text("Rule: IP AND mask = network ID. A packet is delivered locally if the destination has the same network ID, otherwise it goes to the gateway.");
```

🧮 **Worked example: `192.168.10.100/26`**

| Step | Result |
|:--|:--|
| Mask for /26 | `255.255.255.192` (26 ones) |
| Block size in the interesting octet | $256 - 192 = 64$ |
| Which block holds `.100`? | $\lfloor 100/64 \rfloor \times 64 = 64$ → network `192.168.10.64` |
| Broadcast | next network − 1 = `192.168.10.127` |
| Usable range | `192.168.10.65` – `192.168.10.126` |
| Hosts | $2^6 - 2 = 62$ |

**CIDR cheat table**

| Prefix | Mask | Usable hosts | | Prefix | Mask | Usable hosts |
|:-:|:--|--:|:-:|:-:|:--|--:|
| /8 | 255.0.0.0 | 16,777,214 | | /26 | 255.255.255.192 | 62 |
| /12 | 255.240.0.0 | 1,048,574 | | /27 | 255.255.255.224 | 30 |
| /16 | 255.255.0.0 | 65,534 | | /28 | 255.255.255.240 | 14 |
| /20 | 255.255.240.0 | 4,094 | | /29 | 255.255.255.248 | 6 |
| /22 | 255.255.252.0 | 1,022 | | /30 | 255.255.255.252 | 2 |
| /23 | 255.255.254.0 | 510 | | /31 | 255.255.255.254 | 2 (point-to-point, RFC 3021) |
| /24 | 255.255.255.0 | 254 | | /32 | 255.255.255.255 | 1 (single host) |
| /25 | 255.255.255.128 | 126 | | | | |

💡 **Splitting a network:** borrowing $n$ host bits gives $2^n$ subnets. Example: split `192.168.1.0/24` into 4 subnets → borrow 2 bits → four `/26` networks: `.0`, `.64`, `.128`, `.192`.

## 3.4 🔴 Routing

A **router** keeps a *routing table*. For each packet it picks the **longest matching prefix** (most specific route); if nothing matches, the **default route** `0.0.0.0/0` is used.

| Destination | Next hop (gateway) | Interface | Type |
|:--|:--|:--|:--|
| `192.168.1.0/24` | — | eth0 | connected |
| `10.0.0.0/8` | `192.168.1.254` | eth0 | static |
| `10.1.0.0/16` | `192.168.1.253` | eth0 | static |
| `0.0.0.0/0` | `192.168.1.1` | eth0 | default |

A packet to `10.1.2.3` matches both `10.0.0.0/8` and `10.1.0.0/16`; the **/16 wins** because it is more specific. A packet to `8.8.8.8` matches only the default route.

- **Static routes** are configured by hand; **dynamic routing** protocols learn routes automatically: **OSPF**, **IS-IS** (inside an organisation, IGPs) and **BGP** (between organisations/ISPs; the glue of the Internet).
- At each hop the router decrements TTL, recomputes the header checksum, and rewrites the Ethernet header (new source/destination MAC) — **IP addresses stay the same end to end, MAC addresses change at every hop** (except with NAT).

## 3.5 🟢 ICMP and traceroute

**ICMP** (Internet Control Message Protocol, IP protocol 1) carries errors and diagnostics. It is how `ping` and `traceroute` work.

| Type | Code | Meaning |
|:-:|:-:|:--|
| 0 | 0 | Echo Reply (ping answer) |
| 3 | 0 / 1 / 3 / 4 | Destination Unreachable: network / host / port / **fragmentation needed and DF set** |
| 5 | — | Redirect (a better gateway exists) |
| 8 | 0 | Echo Request (ping) |
| 11 | 0 | **Time Exceeded** (TTL reached 0) |

`traceroute` sends probes with TTL = 1, 2, 3, … Each router that drops a probe replies with ICMP Time Exceeded, revealing its address:

```d3
var W = 800, H = 345;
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
var nodes = [{ n: "You", x: 80 }, { n: "R1", x: 260 }, { n: "R2", x: 440 }, { n: "R3", x: 620 }, { n: "Server", x: 740 }];
nodes.forEach(function (d) {
  svg.append("line").attr("x1", d.x).attr("y1", 52).attr("x2", d.x).attr("y2", H - 10).attr("stroke", "#ccc").attr("stroke-dasharray", "3 4");
  svg.append("rect").attr("x", d.x - 32).attr("y", 20).attr("width", 64).attr("height", 30).attr("rx", 6).attr("fill", d.n === "Server" ? "#d7efd0" : "#e3eefa").attr("stroke", "#444");
  svg.append("text").attr("x", d.x).attr("y", 40).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").text(d.n);
});
d3.range(1, 5).forEach(function (t) {
  var y = 85 + (t - 1) * 62, n = nodes[t], last = t === 4;
  svg.append("text").attr("x", 8).attr("y", y + 4).attr("font-size", 13).attr("font-weight", "bold").text("TTL = " + t);
  svg.append("line").attr("x1", nodes[0].x + 34).attr("y1", y).attr("x2", n.x - 34).attr("y2", y).attr("stroke", "#2b6cb0").attr("stroke-width", 2).attr("marker-end", marker("#2b6cb0"));
  var c = last ? "#2e7d4f" : "#c0392b";
  svg.append("line").attr("x1", n.x - 34).attr("y1", y + 16).attr("x2", nodes[0].x + 34).attr("y2", y + 16).attr("stroke", c).attr("stroke-width", 2).attr("stroke-dasharray", "6 4").attr("marker-end", marker(c));
  svg.append("text").attr("x", (nodes[0].x + n.x) / 2).attr("y", y + 33).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", c)
    .text(last ? "reply from the destination (Echo Reply / Port Unreachable)" : "ICMP Time Exceeded (type 11) from " + n.n + " — TTL hit 0");
});
```

## 3.6 🟢 Fragmentation, MTU and MSS

Every link has an **MTU** (maximum transmission unit); Ethernet's is **1500 bytes**. If a packet is bigger than the next link's MTU, IPv4 can **fragment** it (unless the **DF** flag is set), and the destination reassembles it. Fragmentation is slow and fragile, so modern stacks use **Path MTU Discovery**: send with DF set; a router that cannot forward replies with ICMP *Fragmentation Needed* (type 3, code 4) and the sender lowers its packet size.

$$
\text{MSS} = \text{MTU} - \text{IP header} - \text{TCP header} = 1500 - 20 - 20 = 1460 \text{ bytes}
$$

(For IPv6 the IP header is 40 bytes, so MSS = 1440.) ⚠️ Blocking all ICMP breaks Path MTU Discovery and can cause connections that "hang" on large transfers.

## 3.7 🟢 NAT

**NAT** (Network Address Translation) lets many private hosts share one public IP. The router rewrites the source address/port on the way out and remembers the mapping so replies can be translated back.

```d3
var W = 860, H = 325;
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
function box(x, y, w, h, fill, l1, l2) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("rx", 8).attr("fill", fill).attr("stroke", "#444").attr("stroke-width", 1.5);
  svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 - 2).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 13).text(l1);
  svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + 16).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#444").text(l2);
}
box(20, 85, 150, 60, "#e8f3e6", "Private host", "192.168.1.10 : 51000");
box(355, 60, 150, 110, "#fff4d9", "NAT router", "LAN 192.168.1.1");
svg.append("text").attr("x", 430).attr("y", 152).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#444").text("WAN 203.0.113.5");
box(690, 85, 150, 60, "#e3eefa", "Web server", "198.51.100.7 : 443");
function arrow(x1, x2, y, c, dash, l1, l2, above) {
  svg.append("line").attr("x1", x1).attr("y1", y).attr("x2", x2).attr("y2", y).attr("stroke", c).attr("stroke-width", 2).attr("stroke-dasharray", dash ? "6 4" : null).attr("marker-end", marker(c));
  var ty = above ? y - 24 : y + 16;
  svg.append("text").attr("x", (x1 + x2) / 2).attr("y", ty).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", c).text(l1);
  svg.append("text").attr("x", (x1 + x2) / 2).attr("y", ty + 12).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", c).text(l2);
}
arrow(174, 351, 100, "#2b6cb0", false, "src 192.168.1.10:51000", "dst 198.51.100.7:443", true);
arrow(509, 686, 100, "#2b6cb0", false, "src 203.0.113.5:62000", "dst 198.51.100.7:443", true);
arrow(686, 509, 130, "#2e7d4f", true, "src 198.51.100.7:443", "dst 203.0.113.5:62000", false);
arrow(351, 174, 130, "#2e7d4f", true, "src 198.51.100.7:443", "dst 192.168.1.10:51000", false);
svg.append("text").attr("x", 430).attr("y", 52).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#b03030").text("source address rewritten here");
svg.append("rect").attr("x", 245).attr("y", 200).attr("width", 370).attr("height", 100).attr("rx", 8).attr("fill", "#f7f7f7").attr("stroke", "#444");
svg.append("text").attr("x", 430).attr("y", 222).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 13).text("NAT translation table");
svg.append("text").attr("x", 430).attr("y", 246).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#666").text("inside (private)  ↔  outside (public)");
svg.append("text").attr("x", 430).attr("y", 268).attr("text-anchor", "middle").attr("font-size", 12).text("192.168.1.10 : 51000  ↔  203.0.113.5 : 62000");
svg.append("text").attr("x", 430).attr("y", 288).attr("text-anchor", "middle").attr("font-size", 12).text("192.168.1.11 : 49821  ↔  203.0.113.5 : 62001");
```

NAT using port translation is called **PAT** or NAT overload. Side effects: hosts behind NAT are not directly reachable from outside (port forwarding is needed), and some protocols embedding IPs in payloads need helpers. IPv6 has enough addresses to make NAT unnecessary.

## 3.8 🔵 IPv6

IPv6 uses **128-bit** addresses to solve IPv4 exhaustion. Its header is simpler: fixed 40 bytes, **no header checksum**, **no router fragmentation**, and optional features move into *extension headers*.

```d3
var W = 760, H = 345, x0 = 80, y0 = 50, bw = 20;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function header(x0, y0, bw, rows) {
  d3.range(32).forEach(function (i) { svg.append("text").attr("x", x0 + i * bw + bw / 2).attr("y", y0 - 6).attr("text-anchor", "middle").attr("font-size", 8).attr("fill", "#888").text(i); });
  var y = y0;
  rows.forEach(function (r) {
    var h = r.h || 40, x = x0;
    svg.append("text").attr("x", x0 - 8).attr("y", y + h / 2 + 4).attr("text-anchor", "end").attr("font-size", 10).attr("fill", "#777").text(r.by);
    r.f.forEach(function (f) {
      var w = f[1] * bw, showBits = !f[5] && w >= 110;
      svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("fill", f[2]).attr("stroke", "#555").attr("stroke-dasharray", f[3] ? "5 3" : null);
      svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + (showBits ? -1 : 4)).attr("text-anchor", "middle").attr("font-size", f[4] || 12).attr("fill", "#111").text(f[0]);
      if (showBits) svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + 13).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#666").text(f[1] + " bits");
      x += w;
    });
    y += h;
  });
  return y;
}
var C1 = "#cfe3f7", C2 = "#d7efd0", C3 = "#fde0c8", C4 = "#e2c9ee", C5 = "#f9d4d4";
svg.append("text").attr("x", 10).attr("y", 20).attr("font-weight", "bold").attr("font-size", 15).text("IPv6 header (40 bytes, fixed)");
var yEnd = header(x0, y0, bw, [
  { by: "0–3", f: [["Version", 4, C1, 0, 11], ["Traffic Class", 8, C1], ["Flow Label", 20, C1]] },
  { by: "4–7", f: [["Payload Length", 16, C2], ["Next Header", 8, C3], ["Hop Limit", 8, C3]] },
  { by: "8–23", h: 70, f: [["Source Address (128 bits)", 32, C4, 0, 13, 1]] },
  { by: "24–39", h: 70, f: [["Destination Address (128 bits)", 32, C5, 0, 13, 1]] }
]);
svg.append("text").attr("x", W / 2).attr("y", yEnd + 26).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("Next Header: 6 = TCP · 17 = UDP · 58 = ICMPv6 · 43 = routing ext. · 44 = fragment ext.");
svg.append("text").attr("x", W / 2).attr("y", yEnd + 46).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("Hop Limit = IPv4's TTL · Flow Label tags packets of one flow");
```

**Notation rules.** 8 groups of 4 hex digits. Drop leading zeros in a group; replace **one** run of all-zero groups with `::`.

| Full | Shortened |
|:--|:--|
| `2001:0db8:0000:0000:0000:ff00:0042:8329` | `2001:db8::ff00:42:8329` |
| `0000:0000:0000:0000:0000:0000:0000:0001` | `::1` (loopback) |

| Prefix | Type |
|:--|:--|
| `2000::/3` | Global unicast (routable on the Internet) |
| `fe80::/10` | Link-local (every interface has one; used by Neighbor Discovery) |
| `fc00::/7` (in practice `fd00::/8`) | Unique local (like IPv4 private ranges) |
| `ff00::/8` | Multicast (replaces broadcast) |
| `::1/128`, `::/128` | Loopback, unspecified |
| `2001:db8::/32` | Documentation |

Hosts get addresses by **SLAAC** (auto-config from Router Advertisements) or DHCPv6. A typical home site gets a `/48` or `/56`, and each LAN is a `/64`.

---

# 4. Transport Layer

The transport layer delivers data between **processes** using ports. The two classic protocols make opposite trade-offs.

## 4.1 🔵 UDP — fast and simple

UDP adds almost nothing to IP: ports, a length and a checksum. No connection, no ordering, no retransmission, no congestion control.

```d3
var W = 760, H = 255, x0 = 80, y0 = 50, bw = 20;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function header(x0, y0, bw, rows) {
  d3.range(32).forEach(function (i) { svg.append("text").attr("x", x0 + i * bw + bw / 2).attr("y", y0 - 6).attr("text-anchor", "middle").attr("font-size", 8).attr("fill", "#888").text(i); });
  var y = y0;
  rows.forEach(function (r) {
    var h = r.h || 40, x = x0;
    svg.append("text").attr("x", x0 - 8).attr("y", y + h / 2 + 4).attr("text-anchor", "end").attr("font-size", 10).attr("fill", "#777").text(r.by);
    r.f.forEach(function (f) {
      var w = f[1] * bw, showBits = !f[5] && w >= 110;
      svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("fill", f[2]).attr("stroke", "#555").attr("stroke-dasharray", f[3] ? "5 3" : null);
      svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + (showBits ? -1 : 4)).attr("text-anchor", "middle").attr("font-size", f[4] || 12).attr("fill", "#111").text(f[0]);
      if (showBits) svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + 13).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#666").text(f[1] + " bits");
      x += w;
    });
    y += h;
  });
  return y;
}
svg.append("text").attr("x", 10).attr("y", 20).attr("font-weight", "bold").attr("font-size", 15).text("UDP header (8 bytes)");
var yEnd = header(x0, y0, bw, [
  { by: "0–3", f: [["Source Port", 16, "#cfe3f7"], ["Destination Port", 16, "#cfe3f7"]] },
  { by: "4–7", f: [["Length", 16, "#d7efd0"], ["Checksum", 16, "#fde0c8"]] },
  { by: "8+", h: 50, f: [["Data (application payload)", 32, "#eeeeee", 1, 12, 1]] }
]);
svg.append("text").attr("x", W / 2).attr("y", yEnd + 24).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("Length = header + data · Checksum optional in IPv4, mandatory in IPv6 · max payload 65,507 B over IPv4");
```

Used where speed or low latency matters more than perfect delivery, or where the application handles loss itself: **DNS, DHCP, NTP, VoIP/video calls, online games, QUIC / HTTP/3**. UDP also supports broadcast and multicast.

## 4.2 🔵 TCP header

TCP provides a **reliable, ordered, byte-stream** connection with flow and congestion control.

```d3
var W = 840, H = 420, x0 = 90, y0 = 50, bw = 22;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function header(x0, y0, bw, rows) {
  d3.range(32).forEach(function (i) { svg.append("text").attr("x", x0 + i * bw + bw / 2).attr("y", y0 - 6).attr("text-anchor", "middle").attr("font-size", 8).attr("fill", "#888").text(i); });
  var y = y0;
  rows.forEach(function (r) {
    var h = r.h || 40, x = x0;
    svg.append("text").attr("x", x0 - 8).attr("y", y + h / 2 + 4).attr("text-anchor", "end").attr("font-size", 10).attr("fill", "#777").text(r.by);
    r.f.forEach(function (f) {
      var w = f[1] * bw, showBits = !f[5] && w >= 110;
      svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("fill", f[2]).attr("stroke", "#555").attr("stroke-dasharray", f[3] ? "5 3" : null);
      svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + (showBits ? -1 : 4)).attr("text-anchor", "middle").attr("font-size", f[4] || 12).attr("fill", "#111").text(f[0]);
      if (showBits) svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + 13).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#666").text(f[1] + " bits");
      x += w;
    });
    y += h;
  });
  return y;
}
var C1 = "#cfe3f7", C2 = "#d7efd0", C3 = "#fde0c8", C4 = "#e2c9ee", C5 = "#f9d4d4", C6 = "#eeeeee";
svg.append("text").attr("x", 10).attr("y", 20).attr("font-weight", "bold").attr("font-size", 15).text("TCP header (20–60 bytes)");
var yEnd = header(x0, y0, bw, [
  { by: "0–3", f: [["Source Port", 16, C1], ["Destination Port", 16, C1]] },
  { by: "4–7", f: [["Sequence Number", 32, C2]] },
  { by: "8–11", f: [["Acknowledgment Number", 32, C2]] },
  { by: "12–15", f: [["Data Offset", 4, C3, 0, 10], ["Reserved", 4, C6, 0, 10], ["CWR", 1, C5, 0, 8], ["ECE", 1, C5, 0, 8], ["URG", 1, C5, 0, 8], ["ACK", 1, C5, 0, 8], ["PSH", 1, C5, 0, 8], ["RST", 1, C5, 0, 8], ["SYN", 1, C5, 0, 8], ["FIN", 1, C5, 0, 8], ["Window Size", 16, C4]] },
  { by: "16–19", f: [["Checksum", 16, C3], ["Urgent Pointer", 16, C3]] },
  { by: "20–59", f: [["Options (MSS, Window Scale, SACK, Timestamps …)", 32, C6, 1, 12, 1]] },
  { by: "60+", h: 44, f: [["Data (application payload)", 32, "#fff4d9", 1, 12, 1]] }
]);
svg.append("text").attr("x", W / 2).attr("y", yEnd + 26).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("Data Offset = header length in 32-bit words (5 – 15) · Window Size = how many bytes the receiver can accept");
svg.append("text").attr("x", W / 2).attr("y", yEnd + 46).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("Flags: SYN open · ACK acknowledge · FIN close · RST abort · PSH deliver now · URG urgent · CWR/ECE congestion notification");
```

| Field | Meaning |
|:--|:--|
| **Sequence number** | Byte-stream position of the first data byte in this segment (starts at a random *ISN*). `SYN` and `FIN` each consume one sequence number |
| **Acknowledgment number** | The **next byte expected** from the other side (cumulative ACK) — valid when `ACK` is set |
| **Window size** | Receiver's free buffer space (flow control). With the **Window Scale** option the effective window can reach about 1 GB |
| **Options** | `MSS` (kind 2), `Window Scale` (3), `SACK permitted` (4), `SACK` (5), `Timestamps` (8) |

## 4.3 🔴 Three-way handshake (opening a connection)

Before any data flows, both sides agree on initial sequence numbers (**ISN**) and options.

```d3
var W = 720, H = 385, xc = 170, xs = 560;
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
function msg(x1, y1, x2, y2, label, sub, c) {
  svg.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2).attr("stroke", c).attr("stroke-width", 2.2).attr("marker-end", marker(c));
  var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  svg.append("text").attr("x", mx).attr("y", Math.min(y1, y2) - 8).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").attr("fill", c).text(label);
  if (sub) svg.append("text").attr("x", mx).attr("y", Math.max(y1, y2) + 16).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(sub);
}
function life(x, name) {
  svg.append("rect").attr("x", x - 50).attr("y", 10).attr("width", 100).attr("height", 30).attr("rx", 6).attr("fill", "#e3eefa").attr("stroke", "#444");
  svg.append("text").attr("x", x).attr("y", 30).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text(name);
  svg.append("line").attr("x1", x).attr("y1", 40).attr("x2", x).attr("y2", H - 10).attr("stroke", "#999").attr("stroke-dasharray", "4 4");
}
function state(x, y, t, anchor, c) { svg.append("text").attr("x", x).attr("y", y).attr("text-anchor", anchor).attr("font-size", 12).attr("font-weight", "bold").attr("fill", c || "#7a3a99").text(t); }
life(xc, "Client"); life(xs, "Server");
state(xc - 10, 75, "CLOSED", "end"); state(xs + 10, 75, "LISTEN", "start");
msg(xc + 3, 95, xs - 3, 135, "① SYN   seq = x", "client picks a random ISN x", "#2b6cb0");
state(xc - 10, 135, "SYN_SENT", "end");
msg(xs - 3, 188, xc + 3, 228, "② SYN + ACK   seq = y, ack = x + 1", "server picks ISN y, acknowledges x", "#c05621");
state(xs + 10, 193, "SYN_RCVD", "start");
msg(xc + 3, 275, xs - 3, 315, "③ ACK   seq = x + 1, ack = y + 1", "", "#2e7d4f");
state(xc - 10, 280, "ESTABLISHED", "end", "#2e7d4f"); state(xs + 10, 320, "ESTABLISHED", "start", "#2e7d4f");
svg.append("text").attr("x", (xc + xs) / 2).attr("y", 360).attr("text-anchor", "middle").attr("font-size", 13).attr("fill", "#444").text("data can now flow in both directions");
```

💡 The handshake costs **1 round-trip time (RTT)** before the first data byte. Packets ① and ② also negotiate **MSS, window scale, SACK and timestamps**. If the server's port is closed it answers ① with `RST` ("Connection refused"); if a firewall silently drops ①, the client just retries and eventually times out.

## 4.4 🔴 Closing a connection

Each direction is closed independently, so a normal close takes **four** segments (`FIN` and `ACK` each way). A segment with `RST` aborts immediately.

```d3
var W = 720, H = 425, xc = 170, xs = 560;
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
function msg(x1, y1, x2, y2, label, sub, c) {
  svg.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2).attr("stroke", c).attr("stroke-width", 2.2).attr("marker-end", marker(c));
  var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  svg.append("text").attr("x", mx).attr("y", Math.min(y1, y2) - 8).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").attr("fill", c).text(label);
  if (sub) svg.append("text").attr("x", mx).attr("y", Math.max(y1, y2) + 16).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(sub);
}
function life(x, name) {
  svg.append("rect").attr("x", x - 90).attr("y", 10).attr("width", 180).attr("height", 30).attr("rx", 6).attr("fill", "#e3eefa").attr("stroke", "#444");
  svg.append("text").attr("x", x).attr("y", 30).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 13).text(name);
  svg.append("line").attr("x1", x).attr("y1", 40).attr("x2", x).attr("y2", H - 10).attr("stroke", "#999").attr("stroke-dasharray", "4 4");
}
function state(x, y, t, anchor, c) { svg.append("text").attr("x", x).attr("y", y).attr("text-anchor", anchor).attr("font-size", 12).attr("font-weight", "bold").attr("fill", c || "#7a3a99").text(t); }
life(xc, "Client (active close)"); life(xs, "Server (passive close)");
state(xc - 10, 68, "ESTABLISHED", "end", "#2e7d4f"); state(xs + 10, 68, "ESTABLISHED", "start", "#2e7d4f");
msg(xc + 3, 92, xs - 3, 130, "① FIN   seq = u", "client has no more data to send", "#2b6cb0");
state(xc - 10, 110, "FIN_WAIT_1", "end");
msg(xs - 3, 169, xc + 3, 207, "② ACK   ack = u + 1", "", "#c05621");
state(xs + 10, 174, "CLOSE_WAIT", "start"); state(xc - 10, 212, "FIN_WAIT_2", "end");
svg.append("text").attr("x", (xc + xs) / 2).attr("y", 236).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#777").text("(server may still send data here — half-close)");
msg(xs - 3, 262, xc + 3, 300, "③ FIN   seq = v", "server is done too", "#c05621");
state(xs + 10, 269, "LAST_ACK", "start");
msg(xc + 3, 340, xs - 3, 378, "④ ACK   ack = v + 1", "", "#2b6cb0");
state(xc - 10, 345, "TIME_WAIT", "end"); state(xs + 10, 385, "CLOSED", "start", "#555");
svg.append("text").attr("x", xc + 10).attr("y", 408).attr("text-anchor", "start").attr("font-size", 12).attr("fill", "#555").text("client waits 2×MSL, then CLOSED");
```

💡 **TIME_WAIT** (about 60 s on Linux) lets late duplicate segments from the old connection die out and makes sure the final ACK can be re-sent. Many TIME_WAIT sockets on a busy client/server simply mean many short connections — usually harmless.

## 4.5 🔴 TCP state machine

Every TCP endpoint is always in one of these states. Blue = typical **client** path, green = typical **server** path.

```d3
var W = 800, H = 690;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var B = "#2b6cb0", G = "#2e7d4f";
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
var NW = 124, NH = 36;
var N = {
  CLOSED: { x: 400, y: 40, c: "#e5e5e5" }, LISTEN: { x: 140, y: 130, c: "#d7efd0" }, SYN_SENT: { x: 660, y: 130, c: "#cfe3f7" },
  SYN_RCVD: { x: 400, y: 215, c: "#d7efd0" }, ESTABLISHED: { x: 400, y: 300, c: "#ffe08a" },
  FIN_WAIT_1: { x: 140, y: 390, c: "#cfe3f7" }, CLOSE_WAIT: { x: 660, y: 390, c: "#d7efd0" },
  FIN_WAIT_2: { x: 140, y: 480, c: "#cfe3f7" }, CLOSING: { x: 400, y: 480, c: "#e2c9ee" }, LAST_ACK: { x: 660, y: 480, c: "#d7efd0" },
  TIME_WAIT: { x: 270, y: 570, c: "#cfe3f7" }, CLOSED2: { x: 400, y: 645, c: "#e5e5e5" }
};
function clip(c, o) {
  var dx = o.x - c.x, dy = o.y - c.y;
  var t = Math.min(dx !== 0 ? (NW / 2 + 2) / Math.abs(dx) : Infinity, dy !== 0 ? (NH / 2 + 2) / Math.abs(dy) : Infinity);
  return { x: c.x + dx * t, y: c.y + dy * t };
}
var E = [
  ["CLOSED", "LISTEN", "passive open", G, -40, -6], ["CLOSED", "SYN_SENT", "active open / send SYN", B, 45, -6],
  ["LISTEN", "SYN_RCVD", "rcv SYN / send SYN+ACK", G, -30, 24], ["SYN_SENT", "ESTABLISHED", "rcv SYN+ACK / send ACK", B, 85, 0],
  ["SYN_RCVD", "ESTABLISHED", "rcv ACK", G, 32, 3], ["ESTABLISHED", "FIN_WAIT_1", "close / send FIN", B, -55, -12],
  ["ESTABLISHED", "CLOSE_WAIT", "rcv FIN / send ACK", G, 55, -14], ["FIN_WAIT_1", "FIN_WAIT_2", "rcv ACK", B, 34, 3],
  ["FIN_WAIT_1", "CLOSING", "rcv FIN / send ACK", B, 45, -14], ["FIN_WAIT_2", "TIME_WAIT", "rcv FIN / send ACK", B, -48, 6],
  ["CLOSING", "TIME_WAIT", "rcv ACK", B, 38, 6], ["TIME_WAIT", "CLOSED2", "2×MSL timeout", B, -45, 8],
  ["CLOSE_WAIT", "LAST_ACK", "close / send FIN", G, 42, 3], ["LAST_ACK", "CLOSED2", "rcv ACK", G, 45, 0]
];
E.forEach(function (e) {
  var a = N[e[0]], b = N[e[1]], p = clip(a, b), q = clip(b, a);
  svg.append("line").attr("x1", p.x).attr("y1", p.y).attr("x2", q.x).attr("y2", q.y).attr("stroke", e[3]).attr("stroke-width", 2).attr("marker-end", marker(e[3]));
  var mx = (p.x + q.x) / 2 + e[4], my = (p.y + q.y) / 2 + e[5];
  svg.append("text").attr("x", mx).attr("y", my).attr("text-anchor", "middle").attr("font-size", 11).attr("stroke", "#fff").attr("stroke-width", 4).attr("stroke-linejoin", "round").attr("fill", "#fff").text(e[2]);
  svg.append("text").attr("x", mx).attr("y", my).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", e[3]).text(e[2]);
});
Object.keys(N).forEach(function (k) {
  var n = N[k];
  svg.append("rect").attr("x", n.x - NW / 2).attr("y", n.y - NH / 2).attr("width", NW).attr("height", NH).attr("rx", 18).attr("fill", n.c).attr("stroke", "#444").attr("stroke-width", 1.6);
  svg.append("text").attr("x", n.x).attr("y", n.y + 5).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", "bold").text(k === "CLOSED2" ? "CLOSED" : k);
});
svg.append("line").attr("x1", 20).attr("y1", 24).attr("x2", 60).attr("y2", 24).attr("stroke", B).attr("stroke-width", 3);
svg.append("text").attr("x", 68).attr("y", 28).attr("font-size", 12).text("client / active side");
svg.append("line").attr("x1", 20).attr("y1", 46).attr("x2", 60).attr("y2", 46).attr("stroke", G).attr("stroke-width", 3);
svg.append("text").attr("x", 68).attr("y", 50).attr("font-size", 12).text("server / passive side");
```

| State | Meaning |
|:--|:--|
| `CLOSED` | No connection |
| `LISTEN` | Server waiting for a SYN |
| `SYN_SENT` | Client sent SYN, waiting for SYN+ACK |
| `SYN_RCVD` | Server got SYN, sent SYN+ACK, waiting for ACK (a flood of these = possible **SYN flood**) |
| `ESTABLISHED` | Normal data transfer |
| `FIN_WAIT_1/2` | We sent FIN; waiting for ACK / for the peer's FIN |
| `CLOSE_WAIT` | Peer closed; our app has not closed yet (many of these = an application bug leaking sockets) |
| `LAST_ACK` | We sent our FIN after the peer's; waiting for its ACK |
| `CLOSING` | Both sides sent FIN at the same time |
| `TIME_WAIT` | Waiting 2×MSL before fully closing |

## 4.6 🔴 Reliability: ACKs, retransmission and RTO

TCP numbers every byte. The receiver sends **cumulative ACKs** ("I have everything up to byte N−1"). The sender keeps a timer; if no ACK arrives before the **RTO** (retransmission timeout) it resends.

- **Fast retransmit:** 3 duplicate ACKs for the same number mean a segment was probably lost → resend immediately, without waiting for the timer.
- **SACK:** the receiver reports which ranges it *did* get, so only the real holes are retransmitted.
- **Checksum** detects corrupted segments (they are dropped, then retransmitted).

**RTO estimation** (RFC 6298). From each RTT sample $R$:

$$
\text{RTTVAR} \leftarrow (1-\beta)\,\text{RTTVAR} + \beta\,\lvert \text{SRTT} - R \rvert, \qquad
\text{SRTT} \leftarrow (1-\alpha)\,\text{SRTT} + \alpha R, \qquad
\text{RTO} = \text{SRTT} + 4\,\text{RTTVAR}
$$

with $\alpha = \tfrac18$, $\beta = \tfrac14$. The first sample sets $\text{SRTT}=R$, $\text{RTTVAR}=R/2$.

🧮 **Example.** First sample $R=100$ ms → SRTT = 100, RTTVAR = 50, RTO = 300 ms. Next sample $R=120$ ms:
RTTVAR = 0.75·50 + 0.25·|100−120| = 42.5 ms; SRTT = 0.875·100 + 0.125·120 = 102.5 ms; RTO = 102.5 + 4·42.5 = **272.5 ms**. (The RFC suggests a floor of 1 s; Linux uses 200 ms.) After each timeout the RTO is **doubled** (exponential backoff).

## 4.7 🔴 Flow control — the sliding window

**Flow control** stops a fast sender from overwhelming a slow receiver. The receiver advertises its free buffer in the **window** field; the sender may have at most that many unacknowledged bytes in flight.

```d3
var W = 720, H = 375, bw = 44, bh = 40, bx = 30;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function row(y, una, nxt, wnd, title) {
  svg.append("text").attr("x", bx).attr("y", y - 62).attr("font-weight", "bold").attr("font-size", 13).text(title);
  for (var i = 1; i <= 14; i++) {
    var c = i < una ? "#bfe5bf" : i < nxt ? "#ffe08a" : i < una + wnd ? "#bcd8f5" : "#e5e5e5";
    svg.append("rect").attr("x", bx + (i - 1) * bw).attr("y", y).attr("width", bw).attr("height", bh).attr("fill", c).attr("stroke", "#666");
    svg.append("text").attr("x", bx + (i - 1) * bw + bw / 2).attr("y", y + 25).attr("text-anchor", "middle").attr("font-size", 13).text(i);
  }
  var xs = bx + (una - 1) * bw, xe = bx + (una + wnd - 1) * bw;
  svg.append("path").attr("d", "M" + xs + "," + (y - 8) + " V" + (y - 18) + " H" + xe + " V" + (y - 8)).attr("fill", "none").attr("stroke", "#2b6cb0").attr("stroke-width", 2);
  svg.append("text").attr("x", (xs + xe) / 2).attr("y", y - 26).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#2b6cb0").text("send window = " + wnd + " segments");
  var xn = bx + (nxt - 1) * bw;
  svg.append("line").attr("x1", xs).attr("y1", y + bh + 16).attr("x2", xs).attr("y2", y + bh + 3).attr("stroke", "#444").attr("stroke-width", 2);
  svg.append("text").attr("x", xs + 6).attr("y", y + bh + 30).attr("text-anchor", "end").attr("font-size", 10).text("SND.UNA");
  svg.append("line").attr("x1", xn).attr("y1", y + bh + 16).attr("x2", xn).attr("y2", y + bh + 3).attr("stroke", "#444").attr("stroke-width", 2);
  svg.append("text").attr("x", xn - 6).attr("y", y + bh + 30).attr("text-anchor", "start").attr("font-size", 10).text("SND.NXT");
}
row(105, 4, 7, 6, "Before: segments 1–3 acknowledged, 4–6 sent but not yet ACKed");
row(255, 6, 7, 6, "After the ACK for 4–5 arrives: the window slides right (it can also grow)");
[["#bfe5bf", "acknowledged"], ["#ffe08a", "sent, awaiting ACK"], ["#bcd8f5", "may be sent now"], ["#e5e5e5", "outside window"]].forEach(function (l, i) {
  svg.append("rect").attr("x", 30 + i * 170).attr("y", 345).attr("width", 16).attr("height", 16).attr("fill", l[0]).attr("stroke", "#666");
  svg.append("text").attr("x", 52 + i * 170).attr("y", 358).attr("font-size", 12).text(l[1]);
});
```

**Window and throughput.** The sender can never push more than one window per round trip:

$$
\text{throughput} \le \frac{\text{window}}{\text{RTT}}
$$

🧮 A classic 65,535-byte window on a 50 ms path gives at most $65{,}535 \times 8 / 0.05 \approx 10.5$ Mbit/s — no matter how fast the link is. To fill a pipe you need a window ≥ the **bandwidth-delay product**:

$$
\text{BDP} = \text{bandwidth} \times \text{RTT} = 100\ \text{Mbit/s} \times 0.05\ \text{s} = 5\ \text{Mbit} = 625{,}000\ \text{bytes}
$$

That is why the **Window Scale** option exists. A receiver advertising window 0 ("zero window") pauses the sender, which then probes periodically.

## 4.8 🔴 Congestion control

**Congestion control** protects the *network* (flow control protects the receiver). The sender keeps a **congestion window** `cwnd`, and may have at most $\min(\text{cwnd}, \text{rwnd})$ bytes in flight.

| Phase | What happens |
|:--|:--|
| **Slow start** | Start small (initial window ≈ 10 MSS). `cwnd` **doubles every RTT** (+1 MSS per ACK) until it reaches `ssthresh` |
| **Congestion avoidance** | Grow **linearly**: +1 MSS per RTT |
| **3 duplicate ACKs** (mild loss) | Fast retransmit; `ssthresh = cwnd/2`, `cwnd = ssthresh` (fast recovery) |
| **Timeout** (severe loss) | `ssthresh = cwnd/2`, `cwnd = 1 MSS`, back to slow start |

This "additive increase, multiplicative decrease" (**AIMD**) produces the TCP **sawtooth**:

```d3
var W = 720, H = 395, m = { l: 55, r: 25, t: 52, b: 50 };
var N = 34, ymax = 26;
var cw = 1, ss = 16, state = 0, pts = [];
for (var t = 0; t <= N; t++) {
  pts.push({ t: t, c: cw, s: ss });
  if (state === 0 && cw >= 20) { ss = Math.floor(cw / 2); cw = ss; state = 1; }
  else if (state === 1 && cw >= 16) { ss = Math.floor(cw / 2); cw = 1; state = 2; }
  else if (cw < ss) { cw = Math.min(cw * 2, ss); }
  else { cw += 1; }
}
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLinear().domain([0, N]).range([m.l, W - m.r]);
var sy = d3.scaleLinear().domain([0, ymax]).range([H - m.b, m.t]);
svg.append("text").attr("x", W / 2).attr("y", 22).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("TCP congestion window (Reno-style) over time");
svg.append("line").attr("x1", sx(0)).attr("x2", sx(N)).attr("y1", sy(0)).attr("y2", sy(0)).attr("stroke", "#333");
svg.append("line").attr("x1", sx(0)).attr("x2", sx(0)).attr("y1", sy(0)).attr("y2", sy(ymax)).attr("stroke", "#333");
d3.range(0, N + 1, 5).forEach(function (v) { svg.append("text").attr("x", sx(v)).attr("y", sy(0) + 16).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(v); });
d3.range(0, ymax, 4).forEach(function (v) {
  svg.append("line").attr("x1", sx(0)).attr("x2", sx(N)).attr("y1", sy(v)).attr("y2", sy(v)).attr("stroke", "#eee");
  svg.append("text").attr("x", sx(0) - 8).attr("y", sy(v) + 4).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#555").text(v);
});
svg.append("text").attr("x", W / 2).attr("y", H - 10).attr("text-anchor", "middle").attr("font-size", 12).text("time (RTT rounds)");
svg.append("text").attr("transform", "translate(16," + (H / 2) + ") rotate(-90)").attr("text-anchor", "middle").attr("font-size", 12).text("cwnd (MSS)");
svg.append("path").datum(pts).attr("d", d3.line().curve(d3.curveStepAfter).x(function (d) { return sx(d.t); }).y(function (d) { return sy(d.s); })).attr("fill", "none").attr("stroke", "#999").attr("stroke-width", 2).attr("stroke-dasharray", "6 4");
svg.append("path").datum(pts).attr("d", d3.line().x(function (d) { return sx(d.t); }).y(function (d) { return sy(d.c); })).attr("fill", "none").attr("stroke", "#2b6cb0").attr("stroke-width", 3);
svg.selectAll(null).data(pts).enter().append("circle").attr("cx", function (d) { return sx(d.t); }).attr("cy", function (d) { return sy(d.c); }).attr("r", 2.5).attr("fill", "#2b6cb0");
svg.append("line").attr("x1", sx(1)).attr("x2", sx(3)).attr("y1", 32).attr("y2", 32).attr("stroke", "#2b6cb0").attr("stroke-width", 3);
svg.append("text").attr("x", sx(3.4)).attr("y", 36).attr("font-size", 12).text("cwnd");
svg.append("line").attr("x1", sx(7)).attr("x2", sx(9)).attr("y1", 32).attr("y2", 32).attr("stroke", "#999").attr("stroke-width", 2).attr("stroke-dasharray", "6 4");
svg.append("text").attr("x", sx(9.4)).attr("y", 36).attr("font-size", 12).text("ssthresh");
function mark(tx, cy, lx, ly, text, c) {
  svg.append("circle").attr("cx", sx(tx)).attr("cy", sy(cy)).attr("r", 5).attr("fill", c);
  svg.append("line").attr("x1", sx(tx)).attr("y1", sy(cy)).attr("x2", sx(lx) - 3).attr("y2", sy(ly) + 4).attr("stroke", c);
  svg.append("text").attr("x", sx(lx)).attr("y", sy(ly)).attr("font-size", 12).attr("fill", c).text(text);
}
mark(8, 20, 9.4, 22.8, "3 dup ACKs → ssthresh = cwnd/2 = 10, cwnd = 10", "#c05621");
mark(15, 16, 16.4, 18, "timeout → ssthresh = 8, cwnd = 1 MSS", "#c0392b");
svg.append("text").attr("x", sx(0.3)).attr("y", sy(12)).attr("font-size", 12).attr("fill", "#2e7d4f").text("slow start");
svg.append("text").attr("x", sx(4.6)).attr("y", sy(13.5)).attr("font-size", 12).attr("fill", "#2e7d4f").text("congestion avoidance");
svg.append("text").attr("x", sx(20)).attr("y", sy(4.5)).attr("font-size", 12).attr("fill", "#2e7d4f").text("slow start → avoidance");
```

**Algorithms in practice.** **CUBIC** is the default on Linux, Windows and macOS (loss-based, scales well on fast long-distance links). **BBR** (Google) estimates bandwidth and RTT instead of reacting to loss. **ECN** lets routers signal congestion without dropping packets. A rough model of loss-limited throughput (Mathis): $\text{throughput} \approx \dfrac{\text{MSS}}{\text{RTT}}\cdot\dfrac{1.22}{\sqrt{p}}$, where $p$ is the packet loss rate — even 1 % loss hurts a lot.

## 4.9 🔵 TCP vs UDP

| | **TCP** | **UDP** |
|:--|:--|:--|
| Connection | Connection-oriented (handshake) | Connectionless |
| Reliability | ACKs, retransmission, checksums | None (checksum only) |
| Ordering | Guaranteed, in-order byte stream | None; message boundaries preserved |
| Flow / congestion control | Yes | No (app's job) |
| Header size | 20 – 60 bytes | 8 bytes |
| Speed / latency | Slower start (handshake, slow start) | Minimal overhead |
| Broadcast / multicast | No | Yes |
| Typical uses | Web, email, SSH, file transfer, databases | DNS, DHCP, VoIP, streaming, games, QUIC |

---

# 5. Application Layer

## 5.1 🔵 Common protocols and ports

| Port | Proto | Service | Notes |
|:-:|:-:|:--|:--|
| 20 / 21 | TCP | FTP data / control | Plaintext; prefer SFTP/FTPS |
| 22 | TCP | **SSH** / SFTP / SCP | Encrypted remote shell and file transfer |
| 23 | TCP | Telnet | Plaintext — avoid |
| 25 | TCP | SMTP | Server-to-server mail; 587 = submission, 465 = SMTPS |
| 53 | UDP/TCP | **DNS** | UDP for normal queries, TCP for large answers/zone transfers |
| 67 / 68 | UDP | **DHCP** server / client | |
| 69 | UDP | TFTP | |
| 80 | TCP | **HTTP** | |
| 110 / 995 | TCP | POP3 / POP3S | |
| 123 | UDP | NTP | Time sync |
| 143 / 993 | TCP | IMAP / IMAPS | |
| 161 / 162 | UDP | SNMP / traps | |
| 389 / 636 | TCP | LDAP / LDAPS | |
| 443 | TCP/UDP | **HTTPS** (TLS), HTTP/3 over QUIC | |
| 445 | TCP | SMB | Windows file sharing |
| 853 | TCP | DNS over TLS | DoH uses 443 |
| 3306 / 5432 / 6379 | TCP | MySQL / PostgreSQL / Redis | Do not expose to the Internet |
| 3389 | TCP | RDP | Remote Desktop |

## 5.2 🔴 DNS — names to addresses

The **Domain Name System** is a distributed database that maps names like `www.example.com` to IP addresses. Your device asks a **recursive resolver** (ISP, `1.1.1.1`, `8.8.8.8`), which walks the hierarchy for you:

```d3
var W = 930, H = 480;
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
var cols = [
  { x: 90, a: "Your device", b: "(stub resolver)", c: "#e8f3e6" }, { x: 290, a: "Recursive resolver", b: "(ISP / 1.1.1.1)", c: "#fff4d9" },
  { x: 490, a: "Root server", b: "( . )", c: "#e3eefa" }, { x: 680, a: "TLD server", b: "( .com )", c: "#e3eefa" }, { x: 835, a: "Authoritative NS", b: "(example.com)", c: "#e3eefa" }
];
cols.forEach(function (d) {
  svg.append("rect").attr("x", d.x - 70).attr("y", 10).attr("width", 140).attr("height", 48).attr("rx", 8).attr("fill", d.c).attr("stroke", "#444");
  svg.append("text").attr("x", d.x).attr("y", 30).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 12).text(d.a);
  svg.append("text").attr("x", d.x).attr("y", 47).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(d.b);
  svg.append("line").attr("x1", d.x).attr("y1", 58).attr("x2", d.x).attr("y2", H - 40).attr("stroke", "#aaa").attr("stroke-dasharray", "4 4");
});
var steps = [
  [0, 1, "① www.example.com  A ?", "#2b6cb0"], [1, 2, "② www.example.com  A ?", "#2b6cb0"], [2, 1, "③ referral: ask the .com TLD servers (NS)", "#c05621"],
  [1, 3, "④ www.example.com  A ?", "#2b6cb0"], [3, 1, "⑤ referral: ask ns1.example.com (NS)", "#c05621"], [1, 4, "⑥ www.example.com  A ?", "#2b6cb0"],
  [4, 1, "⑦ answer: A 203.0.113.10, TTL 300", "#2e7d4f"], [1, 0, "⑧ answer: 203.0.113.10 (cached until TTL expires)", "#2e7d4f"]
];
steps.forEach(function (s, i) {
  var y = 100 + i * 42, x1 = cols[s[0]].x, x2 = cols[s[1]].x, d = x2 > x1 ? 1 : -1;
  svg.append("line").attr("x1", x1 + 4 * d).attr("y1", y).attr("x2", x2 - 4 * d).attr("y2", y).attr("stroke", s[3]).attr("stroke-width", 2).attr("marker-end", marker(s[3]));
  svg.append("text").attr("x", (x1 + x2) / 2).attr("y", y - 7).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", s[3]).text(s[2]);
});
svg.append("text").attr("x", W / 2).attr("y", H - 14).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("The resolver caches every answer until its TTL expires — repeat lookups skip steps ② – ⑦.");
```

| Record | Meaning | Example |
|:--|:--|:--|
| **A** / **AAAA** | Name → IPv4 / IPv6 address | `example.com. A 203.0.113.10` |
| **CNAME** | Alias to another name | `www → example.com.` |
| **MX** | Mail servers (with priority) | `10 mail.example.com.` |
| **NS** | Name servers of the zone | `ns1.example.com.` |
| **TXT** | Free text (SPF, DKIM, verification) | `"v=spf1 …"` |
| **PTR** | Reverse lookup (IP → name) | `10.113.0.203.in-addr.arpa.` |
| **SOA** | Zone authority info (serial, timers) | |
| **SRV**, **CAA** | Service location, allowed certificate authorities | |

**TTL** controls how long answers may be cached. Lookups use **UDP/53**, falling back to **TCP/53** for large responses; encrypted variants are **DoT (853)** and **DoH (443)**.

## 5.3 🔴 DHCP — automatic configuration (DORA)

**DHCP** hands a new host its IP address, mask, gateway, DNS servers and a **lease** time. The client has no address yet, so it starts with broadcasts (client port 68, server port 67).

```d3
var W = 760, H = 425, xc = 170, xs = 590;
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
function msg(x1, y1, x2, y2, label, sub, c) {
  svg.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2).attr("stroke", c).attr("stroke-width", 2.2).attr("marker-end", marker(c));
  var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  svg.append("text").attr("x", mx).attr("y", Math.min(y1, y2) - 8).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").attr("fill", c).text(label);
  svg.append("text").attr("x", mx).attr("y", Math.max(y1, y2) + 16).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(sub);
}
function life(x, name, sub) {
  svg.append("rect").attr("x", x - 70).attr("y", 10).attr("width", 140).attr("height", 44).attr("rx", 6).attr("fill", "#e3eefa").attr("stroke", "#444");
  svg.append("text").attr("x", x).attr("y", 29).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 13).text(name);
  svg.append("text").attr("x", x).attr("y", 45).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(sub);
  svg.append("line").attr("x1", x).attr("y1", 54).attr("x2", x).attr("y2", H - 10).attr("stroke", "#999").attr("stroke-dasharray", "4 4");
}
life(xc, "New client", "no IP yet (0.0.0.0)"); life(xs, "DHCP server", "192.168.1.1");
msg(xc + 3, 90, xs - 3, 120, "D  DISCOVER  (broadcast)", "0.0.0.0:68 → 255.255.255.255:67 · \"any DHCP server out there?\"", "#2b6cb0");
msg(xs - 3, 176, xc + 3, 206, "O  OFFER", "\"you may use 192.168.1.50 for 24 h\"", "#c05621");
msg(xc + 3, 262, xs - 3, 292, "R  REQUEST  (broadcast)", "\"I accept 192.168.1.50 from server 192.168.1.1\"", "#2b6cb0");
msg(xs - 3, 348, xc + 3, 378, "A  ACKNOWLEDGE", "lease confirmed + mask, gateway, DNS", "#2e7d4f");
svg.append("text").attr("x", xc).attr("y", 408).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#2e7d4f").attr("font-weight", "bold").text("configures 192.168.1.50 /24");
svg.append("text").attr("x", xs).attr("y", 408).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("renew at 50 % of lease (T1)");
```

DHCP options include subnet mask (1), router/gateway (3), DNS servers (6) and lease time (51). The client renews at 50 % of the lease and rebinds at 87.5 %. If no server answers, many systems fall back to a `169.254.x.x` link-local address.

## 5.4 🟢 HTTP and HTTPS

**HTTP** is a text-based request/response protocol. A request has a method, a path, headers and an optional body; the response has a status code, headers and a body.

```
GET /index.html HTTP/1.1          →   HTTP/1.1 200 OK
Host: example.com                     Content-Type: text/html
User-Agent: curl/8.0                  Content-Length: 1256
Accept: */*
                                      <html> … </html>
```

| Methods | Meaning |
|:--|:--|
| `GET` | Read a resource (safe, idempotent) |
| `POST` | Create / submit data |
| `PUT` / `PATCH` | Replace / partially update |
| `DELETE` | Remove |
| `HEAD` / `OPTIONS` | Headers only / allowed methods (CORS preflight) |

| Status class | Examples |
|:--|:--|
| **1xx** informational | `101` Switching Protocols |
| **2xx** success | `200` OK · `201` Created · `204` No Content |
| **3xx** redirect | `301` Moved Permanently · `302` Found · `304` Not Modified |
| **4xx** client error | `400` Bad Request · `401` Unauthorized · `403` Forbidden · `404` Not Found · `429` Too Many Requests |
| **5xx** server error | `500` Internal Error · `502` Bad Gateway · `503` Unavailable · `504` Gateway Timeout |

| Version | Transport | Key idea |
|:--|:--|:--|
| HTTP/1.1 | TCP | Text protocol, keep-alive; one request at a time per connection (head-of-line blocking) |
| HTTP/2 | TCP + TLS | Binary framing, **many multiplexed streams** on one connection, header compression |
| HTTP/3 | **QUIC over UDP** | Streams are independent (no TCP head-of-line blocking), handshake and TLS combined, connection migration |

**HTTPS = HTTP inside TLS.** TLS gives **confidentiality** (encryption), **integrity** and **authentication** (the server proves its identity with a certificate). **TLS 1.3** needs 1 RTT for a full handshake and supports 0-RTT resumption.

## 5.5 🧮 Putting it together: anatomy of one web request

What happens when you open `https://www.example.com` for the first time? Every protocol above plays a part: DNS (UDP), TCP handshake, TLS handshake, then HTTP. With **QUIC / HTTP/3** the transport and TLS handshakes merge, saving a round trip.

```d3
var W = 760, H = 430;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLinear().domain([0, 220]).range([290, 720]);
var groups = [
  { t: "HTTPS over TCP + TLS 1.3  (HTTP/1.1 or HTTP/2)", y: 82, bars: [["DNS lookup", 20, "#cfe3f7"], ["TCP handshake (1 RTT)", 50, "#d7efd0"], ["TLS 1.3 handshake (1 RTT)", 50, "#fde0c8"], ["HTTP request + response", 80, "#fff4d9"]] },
  { t: "HTTPS over HTTP/3  (QUIC over UDP)", y: 262, bars: [["DNS lookup", 20, "#cfe3f7"], ["QUIC + TLS 1.3 handshake (1 RTT)", 50, "#d7efd0"], ["HTTP request + response", 80, "#fff4d9"]] }
];
svg.append("text").attr("x", 10).attr("y", 24).attr("font-weight", "bold").attr("font-size", 15).text("Time to first response");
svg.append("text").attr("x", 10).attr("y", 42).attr("font-size", 12).attr("fill", "#555").text("assumes RTT = 50 ms · DNS resolver 20 ms away · server processing 30 ms");
d3.range(0, 221, 50).forEach(function (v) {
  svg.append("line").attr("x1", sx(v)).attr("x2", sx(v)).attr("y1", 56).attr("y2", H - 36).attr("stroke", "#eee");
  svg.append("text").attr("x", sx(v)).attr("y", H - 20).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(v + " ms");
});
groups.forEach(function (g) {
  svg.append("text").attr("x", 10).attr("y", g.y).attr("font-weight", "bold").attr("font-size", 13).attr("fill", "#333").text(g.t);
  var t0 = 0;
  g.bars.forEach(function (b, i) {
    var y = g.y + 12 + i * 30;
    svg.append("text").attr("x", 20).attr("y", y + 17).attr("font-size", 12).text(b[0]);
    svg.append("rect").attr("x", sx(t0)).attr("y", y).attr("width", sx(b[1]) - sx(0)).attr("height", 24).attr("rx", 4).attr("fill", b[2]).attr("stroke", "#555");
    svg.append("text").attr("x", sx(t0 + b[1]) + 6).attr("y", y + 17).attr("font-size", 11).attr("fill", "#444").text(b[1] + " ms");
    t0 += b[1];
  });
  svg.append("text").attr("x", 20).attr("y", g.y + 12 + g.bars.length * 30 + 18).attr("font-size", 13).attr("font-weight", "bold").attr("fill", "#b03030").text("Total ≈ " + t0 + " ms before the page starts arriving");
});
```

💡 **Why it matters:** latency is dominated by *round trips*, not bandwidth. Tricks to cut them: DNS caching, **keep-alive / connection reuse**, TLS session resumption (0-RTT), a nearby **CDN**, and HTTP/3.

---

# 6. Troubleshooting and Tools

## 6.1 🟢 Work up the layers

When "the network is broken", test from the bottom up and stop at the first failure:

| # | Layer | Question | Quick test |
|:-:|:--|:--|:--|
| 1 | Physical / link | Is the cable / Wi-Fi up? | Link light, `ip link` |
| 2 | Link | Can I see my neighbours? | `ip neigh`, `arp -a` |
| 3 | IP (local) | Do I have a valid IP, mask, gateway? | `ip addr`, `ip route` |
| 4 | IP (gateway) | Can I reach my router? | `ping <gateway>` |
| 5 | IP (internet) | Can I reach a public IP? | `ping 1.1.1.1` |
| 6 | DNS | Do names resolve? | `dig example.com`, `nslookup` |
| 7 | Transport | Is the port reachable? | `nc -zv host 443`, `curl -v` |
| 8 | Application | Does the service answer correctly? | `curl -i`, check logs |

If step 5 works but 6 fails → DNS problem. If 6 works but 7 fails → firewall / service down / wrong port.

## 6.2 🔵 Command cheat sheet

| Task | Linux / macOS | Windows |
|:--|:--|:--|
| Show addresses | `ip addr` (`ifconfig`) | `ipconfig /all` |
| Show routes | `ip route` (`netstat -rn`) | `route print` |
| Neighbour / ARP table | `ip neigh` / `arp -a` | `arp -a` |
| Ping | `ping -c 4 host` | `ping -n 4 host` |
| Trace route | `traceroute host` / `mtr host` | `tracert host` |
| Listening sockets & owners | `ss -tulpn` | `netstat -ano` |
| DNS lookup | `dig example.com A +short` | `nslookup example.com` |
| Check a TCP port | `nc -zv host 443` | `Test-NetConnection host -Port 443` |
| HTTP request with details | `curl -v https://example.com` | `curl.exe -v …` |
| TLS certificate / handshake | `openssl s_client -connect example.com:443` | same (if OpenSSL installed) |
| Packet capture | `sudo tcpdump -i eth0 -nn 'tcp port 443'` | Wireshark |

Handy **tcpdump / BPF filters**: `host 10.0.0.5` · `port 53` · `tcp[tcpflags] & tcp-syn != 0` · `icmp` · `src net 192.168.1.0/24`. Save to a file with `-w capture.pcap` and open it in Wireshark.

Handy **Wireshark display filters**: `ip.addr == 10.0.0.5` · `tcp.flags.syn == 1 && tcp.flags.ack == 0` · `tcp.analysis.retransmission` · `dns` · `tls.handshake` · `http.request`.

⚠️ Capture and scan only networks you own or are explicitly authorised to test. Tools such as `nmap` (for example `nmap -sn 192.168.1.0/24` for host discovery) are legitimate for administration on your own network.

## 6.3 🔴 Reading the symptoms

| Symptom | Likely cause |
|:--|:--|
| `Connection refused` | Host reachable, but nothing listens on that port (server answered `RST`) |
| `Connection timed out` | Packets silently dropped — firewall, wrong IP, routing problem, host down |
| `No route to host` / ICMP Unreachable | No route, or a router/host reports the destination unreachable |
| `Name or service not known` | DNS failure (typo, resolver unreachable, missing record) |
| Works for small data, hangs on large | MTU / MSS problem; ICMP "fragmentation needed" blocked |
| Slow transfers, many retransmissions | Packet loss, congestion, bad Wi-Fi, duplex mismatch |
| Many `SYN_RCVD` on a server | SYN flood or overloaded server |
| Many `CLOSE_WAIT` | Application is not closing its sockets |
| Many `TIME_WAIT` | Lots of short-lived connections (normal; consider keep-alive) |
| Can reach IP but not name | DNS only |
| Can reach LAN but not Internet | Wrong gateway / NAT / ISP outage |

---

# 7. Quick Reference

## 7.1 🔵 Header and size cheat table

| Item | Size |
|:--|:--|
| Ethernet header / FCS | 14 B / 4 B |
| Ethernet MTU (max payload) | 1500 B (jumbo ≈ 9000 B) |
| IPv4 header | 20 – 60 B |
| IPv6 header | 40 B (fixed) |
| TCP header | 20 – 60 B |
| UDP header | 8 B |
| ICMP header | 8 B |
| MSS over IPv4 / IPv6 (Ethernet) | 1460 B / 1440 B |
| Max IPv4 packet | 65,535 B |

## 7.2 🔵 Formulas at a glance

| Topic | Formula |
|:--|:--|
| Usable hosts in a /p subnet | $2^{32-p} - 2$ |
| Block size (interesting octet) | $256 - \text{mask octet}$ |
| Network ID | $\text{IP} \;\text{AND}\; \text{mask}$ |
| MSS | $\text{MTU} - \text{IP hdr} - \text{TCP hdr}$ |
| Throughput bound | $\text{window}/\text{RTT}$ |
| Bandwidth-delay product | $\text{bandwidth} \times \text{RTT}$ |
| RTO | $\text{SRTT} + 4\,\text{RTTVAR}$ |
| SRTT / RTTVAR update | $(1-\tfrac18)\text{SRTT} + \tfrac18 R$ · $(1-\tfrac14)\text{RTTVAR} + \tfrac14\lvert\text{SRTT}-R\rvert$ |
| Loss-limited throughput | $\dfrac{\text{MSS}}{\text{RTT}}\cdot\dfrac{1.22}{\sqrt p}$ |

## 7.3 💡 Ten things to remember

1. **MAC** addresses work on one link; **IP** addresses work end to end; **ports** pick the process.
2. IP is best-effort — **TCP** adds reliability, **UDP** does not.
3. Routers choose the **longest prefix match**; the default route is `0.0.0.0/0`.
4. TTL stops loops; `traceroute` abuses it to map the path.
5. TCP opens with **SYN → SYN+ACK → ACK** and closes with **FIN/ACK** in each direction.
6. Flow control protects the **receiver** (window); congestion control protects the **network** (`cwnd`).
7. Throughput ≤ window / RTT — big pipes need big windows.
8. DNS (UDP/53) turns names into IPs; DHCP (UDP 67/68) hands out addresses.
9. NAT shares one public IP among many private hosts; IPv6 removes the need for it.
10. Debug bottom-up: link → IP → gateway → DNS → port → application.

## 7.4 🟢 Glossary

| Term | Meaning |
|:--|:--|
| Packet / frame / segment | PDU at the Internet / link / transport layer |
| MTU | Largest frame payload a link can carry |
| MSS | Largest TCP payload per segment |
| RTT | Round-trip time |
| TTL / Hop Limit | Max routers a packet may cross |
| ISN | Initial sequence number of a TCP connection |
| ACK | Acknowledgement |
| SACK | Selective acknowledgement |
| cwnd / rwnd | Congestion window / receiver window |
| BDP | Bandwidth-delay product |
| CIDR | Classless prefix notation (`/24`) |
| NAT / PAT | Address (and port) translation |
| ARP / NDP | IPv4 / IPv6 neighbour discovery |
| DORA | DHCP Discover-Offer-Request-Acknowledge |
| TLS | Transport Layer Security (encryption for TCP/QUIC) |
| QUIC | UDP-based, encrypted, multiplexed transport used by HTTP/3 |

---

## © Copyright

**TCP/IP Cheatsheet — Detailed Edition**

Copyright © 2026 **Abdul Wahab Junaid** ([@aw-junaid](https://github.com/aw-junaid)). All rights reserved.

| | |
|:--|:--|
| 👤 Author | Abdul Wahab Junaid — Offensive Security Researcher · Quantum Cryptography Analyst · Network Engineer |
| 🐙 GitHub | <https://github.com/aw-junaid> |
| 🌐 Website & blog | <https://awjunaid.com> |
| 💼 LinkedIn | <https://www.linkedin.com/in/aw-junaid> |
| 📫 Contact | <awjunaid@proton.me> |

The text, formulas, worked examples and D3.js diagrams in this document may not be copied, redistributed or republished without permission from the author. When sharing or quoting, please credit **Abdul Wahab Junaid** and link back to <https://github.com/aw-junaid>.

<p align="center"><sub>Made with ❤️ by <a href="https://github.com/aw-junaid">aw-junaid</a> · <a href="https://awjunaid.com">awjunaid.com</a></sub></p>