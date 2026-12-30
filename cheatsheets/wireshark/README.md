# Wireshark Filters

> [!NOTE]
> Defensive edition adapted from the supplied security material.

## Wireshark Filters

### **Basic Filter Syntax**

**Comparison Operators:**
- `eq` or `==` : Equal to
- `ne` or `!=` : Not equal to
- `gt` or `>` : Greater than
- `lt` or `<` : Less than
- `ge` or `>=` : Greater than or equal to
- `le` or `<=` : Less than or equal to

**Logical Operators:**
- `and` or `&&` : Logical AND
- `or` or `||` : Logical OR
- `xor` or `^^` : Logical XOR
- `not` or `!` : Logical NOT

### **Common Filters**

**Ethernet/MAC Address:**
```bash
eth.addr == aa:bb:cc:dd:ee:ff
eth.dst == aa:bb:cc:dd:ee:ff
eth.src == aa:bb:cc:dd:ee:ff
```

**IP Address:**
```bash
ip.addr == 192.168.1.1
ip.src == 192.168.1.1
ip.dst == 192.168.1.1
ip.addr == 192.168.1.0/24          # Subnet filter

# IPv6
ipv6.addr == ::1
```

**TCP Ports:**
```bash
tcp.port == 80
tcp.srcport == 80
tcp.dstport == 80
tcp.port >= 1 and tcp.port <= 1024   # Well-known ports
```

**TCP Flags:**
```bash
tcp.flags.syn == 1
tcp.flags.ack == 1
tcp.flags.push == 1
tcp.flags.reset == 1
tcp.flags.fin == 1
tcp.flags.urg == 1

# SYN scan detection
tcp.flags.syn == 1 and tcp.flags.ack == 0
```

**UDP Ports:**
```bash
udp.port == 53
udp.srcport == 53
udp.dstport == 53
```

## Read the result

Open a saved capture and apply one filter at a time. The status bar shows both the total and displayed packet counts. Clearing a display filter restores the original view without changing the capture.

A SYN packet without an acknowledgement can be the first step of an ordinary connection. Check the following packets for the reply and final acknowledgement before interpreting it as unusual activity.

| Question | Display filter |
| --- | --- |
| Which packets have a TCP reset? | `tcp.flags.reset == 1` |
| Which DNS packets are responses? | `dns.flags.response == 1` |
| Which IPv4 packets used the loopback address? | `ip.addr == 127.0.0.1` |
