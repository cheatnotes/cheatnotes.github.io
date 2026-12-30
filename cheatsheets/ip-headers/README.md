# IP Packet Headers

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## Internet Protocol (IP) Fundamentals

**IPv4 Packet Structure:**
- **Version (4 bits):** 4 for IPv4
- **IHL (4 bits):** Header length in 32-bit words (minimum 5)
- **Type of Service (8 bits):** QoS/differentiated services
- **Total Length (16 bits):** Entire packet length (up to 65535 bytes)
- **Identification (16 bits):** Fragment identification
- **Flags (3 bits):** DF (Don't Fragment), MF (More Fragments)
- **Fragment Offset (13 bits):** Fragment position in original packet
- **TTL (8 bits):** Time to Live (max hops)
- **Protocol (8 bits):** Upper layer protocol (TCP=6, UDP=17, ICMP=1)
- **Header Checksum (16 bits):** Error checking for header
- **Source Address (32 bits):** Sender IP
- **Destination Address (32 bits):** Receiver IP
- **Options (variable):** Security, routing, timestamp options

**IPv6 Enhancements:**
- **128-bit addresses:** 3.4×10^38 addresses
- **Simplified header:** Fixed 40 bytes, fewer fields
- **Extension headers:** Fragmentation, authentication, etc.
- **No checksum:** Relies on upper layer checksums
- **Flow labeling:** QoS without transport info
- **Neighbor Discovery:** Replaces ARP with ICMPv6

**IPv6 Address Types:**
- **Global Unicast:** 2000::/3 (internet-routable)
- **Unique Local:** FC00::/7 (site-local, like IPv4 private)
- **Link-Local:** FE80::/10 (local link only)
- **Multicast:** FF00::/8 (multicast groups)
- **Anycast:** Multiple interfaces share address

## Reading a packet capture

Start with the version field. For IPv4, multiply IHL by four to obtain the header length in bytes. A packet with IHL 5 and total length 84 contains 64 bytes after its IP header. For IPv6, follow the next-header fields through any extensions before identifying the transport protocol.
