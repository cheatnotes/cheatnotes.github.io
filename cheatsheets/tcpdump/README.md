# tcpdump

## Record packets and decode a PCAP

Use an interface you are authorized to monitor. Replace `eth0` with the interface name on your machine. Packet captures can contain private information. Keep them access-controlled.

```bash
tcpdump -i eth0 -XX -w out.pcap
```

The `-w` option writes raw packet data. The saved file does not contain the printed hex and ASCII view. Stop a live capture with Ctrl+C.

### Save only the readable output

```bash
tcpdump -i eth0 -XX > out.txt
```

### Keep both the PCAP and the readable output

```bash
tcpdump -i eth0 -w out.pcap
tcpdump -r out.pcap -XX > out.txt
```

## Match a destination and port

```bash
tcpdump -i eth0 'tcp and dst host 2.2.2.2 and dst port 80'
```

This selects TCP traffic going to port 80 at that destination. To include either direction for port 80, use the following filter.

```bash
tcpdump -i eth0 'host 2.2.2.2 and port 80'
```

## Exclude sources on the local subnet

```bash
tcpdump -i eth0 -tttt 'dst host 192.168.1.22 and not src net 192.168.1.0/24'
```

The destination belongs to the local subnet. An unqualified subnet exclusion would discard every matching packet. Limit the exclusion to the source address. The `-tttt` option includes the date and time.

## Show ICMP echo replies

```bash
tcpdump -i eth0 'icmp[icmptype] == icmp-echoreply'
```

Include both echo requests and replies when comparing the two directions.

```bash
tcpdump -i eth0 'icmp and (icmp[icmptype] == icmp-echo or icmp[icmptype] == icmp-echoreply)'
```

## Record 50 DNS packets

```bash
tcpdump -i eth0 -c 50 -tttt 'udp and port 53'
```

This stops after 50 matching UDP packets. To save a capture instead, use the following command.

```bash
tcpdump -i eth0 -c 50 -w dns_50.pcap 'udp and port 53'
```

## Useful additions

### Keep numeric addresses and ports

```bash
tcpdump -i eth0 -nn
```

### Use the default large snapshot length

```bash
tcpdump -i eth0 -s 0 -w full.pcap
```

### Display ASCII for TCP port 80

```bash
tcpdump -i eth0 -n -A 'tcp port 80'
```

This prints captured packet contents individually. It does not reconstruct a stream or decrypt encrypted traffic.

### Read a capture offline

```bash
tcpdump -r out.pcap
```
