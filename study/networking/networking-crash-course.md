<!--
Source: networking-crash-course.html
Title: Networking Crash Course | TechToday
Description: Networking crash course in 30 topics: Basic covers layers, latency, Ethernet, Wi-Fi, IPv4/CIDR, ARP, routing, DHCP, NAT, IPv6, UDP, TCP, DNS, HTTP, TLS, firewalls and troubleshooting; Advanced covers VLANs, STP, MTU, OSPF, BGP/RPKI, anycast, congestion control, HTTP/2, QUIC/HTTP/3, WebSockets, DNSSEC, PKI, load balancers, CDNs, VPNs, Zero Trust, cloud/Kubernetes networking, packet capture, capacity planning and a complete cheat sheet.
Theme-color: #0b0d10
Stylesheets: networking-study.css, ../../site-header.css
Scripts: networking-crash-diagrams.js, networking-crash-viz.js, networking-study.js
Back-href: networking-courses.html
Back-label: Networking Courses
Footer: Networking Crash Course
-->

Navigation: [TechToday](../../index.html) · [← Networking Courses](networking-courses.html)

<a id="networking-crash-course"></a>

# Networking

Updated on 31 Dec 2026

A network moves data between machines as small packets, and networking is the stack of agreed rules that gets every packet to the right machine, program, and byte order. This crash course covers the entire subject quickly in **30 topics** — **15 Basic** for everyday mental models, addresses, transport, names, web security and troubleshooting, and **15 Advanced** for VLANs, MTU, OSPF/BGP, congestion control, HTTP/2 & HTTP/3, DNSSEC, PKI, load balancers, CDNs, VPNs, cloud/Kubernetes networking, packet capture, network design and a complete cheat sheet — following one concrete small business, **Lantern Cycles** (Harbour Street shop, Mill Lane workshop, and `www.lanterncycles.example` hosted on Ubuntu 24.04 / Linux 6.18). Want every protocol edge case and deep dive? Pair any topic with the full [Networking Course](networking-course.html).

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

*Unit 1 — The Big Picture and Local Links*

1. [Networking in One Picture](#1-networking-in-one-picture)
2. [Bandwidth, Latency, Jitter and Packet Loss](#2-bandwidth-latency-loss)
3. [Ethernet, MAC Addresses, Switches and Wi-Fi](#3-ethernet-switches-wifi)

*Unit 2 — IP Addresses, Subnets and Routing*

4. [IPv4 Addresses, CIDR and Subnetting](#4-ipv4-cidr-subnetting)
5. [ARP, Default Gateway and Routing Tables](#5-arp-gateway-routing)
6. [DHCP and NAT](#6-dhcp-and-nat)
7. [IPv6 Essentials](#7-ipv6-essentials)

*Unit 3 — Transport: Ports, UDP and TCP*

8. [Ports, Sockets and UDP](#8-ports-sockets-udp)
9. [TCP: Handshake, Reliability and Teardown](#9-tcp-basics)

*Unit 4 — Names, the Web, Security and Everyday Tools*

10. [DNS: Turning Names into Addresses](#10-dns-basics)
11. [HTTP: Requests, Responses and Caching](#11-http-basics)
12. [TLS and HTTPS: Encryption and Identity](#12-tls-https-basics)
13. [Firewalls and Packet Filtering Basics](#13-firewall-basics)
14. [End-to-End: Opening a Web Page](#14-opening-a-web-page)
15. [Everyday Network Troubleshooting](#15-everyday-troubleshooting)

**Advanced**

*Unit 5 — Switching, IP Internals and Internet Routing*

16. [VLANs, Spanning Tree and Link Aggregation](#16-vlans-stp-lag)
17. [MTU, Path MTU Discovery, Fragmentation and ICMP](#17-mtu-fragmentation-icmp)
18. [Interior Routing (OSPF) and Internet Routing (BGP)](#18-ospf-and-bgp)
19. [Multicast, Anycast and Gateway Redundancy](#19-multicast-anycast-redundancy)

*Unit 6 — Transport Internals, Congestion and Modern Web Protocols*

20. [TCP Flow Control, Congestion Control and Bufferbloat](#20-tcp-congestion-bufferbloat)
21. [HTTP/2, QUIC and HTTP/3](#21-http2-quic-http3)
22. [WebSockets, SSE and Real-Time Protocols](#22-realtime-websockets-sse)
23. [DNS in Depth: DNSSEC, DoT/DoH and Operations](#23-dns-security-and-ops)
24. [TLS 1.3 Internals, PKI and Certificates in Operation](#24-tls-pki-operations)

*Unit 7 — Infrastructure, Security, Cloud, Packet Capture and Cheat Sheet*

25. [Proxies, Load Balancers and CDNs](#25-proxies-load-balancers-cdns)
26. [VPNs, Tunnels, Network Attacks and Zero Trust](#26-vpns-attacks-zero-trust)
27. [Data-Centre, Cloud VPC and Kubernetes Networking](#27-datacentre-cloud-k8s)
28. [Packet Capture and the Linux Network Stack](#28-packet-capture-linux-stack)
29. [Network Design, Capacity and Availability](#29-network-design-availability)
30. [Cheat Sheet](#30-cheat-sheet)

---

<a id="basic"></a>

## Basic

The everyday foundation: how packets travel from cables and Wi-Fi across IP routers, how UDP and TCP carry conversations, how DNS, HTTP and TLS power the web, and how to diagnose common faults fast.

<a id="unit-1"></a>

## Unit 1 — The Big Picture and Local Links

Where it fits: the end-to-end map of the Internet and the bottom two layers (cables, radio, Ethernet frames and switches) that move bits across a single hop.

---

<a id="1-networking-in-one-picture"></a>

## 1. Networking in One Picture

### Theory

- **Core model** `5 layers (App -> Link -> Physical)` <!-- great -->
- **Switching** `Packet switching (shared links)` <!-- good -->
- **Tested on** `Ubuntu 24.04 · Linux 6.18.65 · iproute2 6.1.0` <!-- ok -->

A computer network exists to move data between separate machines over shared links without reserving a dedicated wire for every conversation. Instead of holding a circuit open like an old phone line, the Internet uses **packet switching**: data is sliced into small packets, each stamped with headers so independent switches and routers can pass it hop by hop.

1. **Five practical layers** (the TCP/IP model, which maps cleanly to the 7-layer OSI model by folding Session and Presentation into Application):
   1. **Layer 5 — Application** (HTTP, DNS, TLS): what programs want to say (`GET /bikes.json`).
   2. **Layer 4 — Transport** (TCP, UDP, QUIC): picks the program via a **port** and optionally guarantees ordered delivery.
   3. **Layer 3 — Network** (IPv4, IPv6, ICMP): picks the destination machine across different networks via an **IP address**.
   4. **Layer 2 — Link** (Ethernet, Wi-Fi): moves a **frame** across one local hop using a **MAC address**.
   5. **Layer 1 — Physical** (copper, fibre, radio): turns bits into electrical voltages, light pulses, or radio waves.
2. **Encapsulation** wraps data like nested envelopes on the way down (Application data → Transport **segment** → IP **packet** → Link **frame** → bits) and strips one header per layer on the way up.
3. **Devices by layer**: a **switch** operates at Layer 2 inside one local network (LAN); a **router** operates at Layer 3 connecting separate networks. A home "router" combines a switch, router, Wi-Fi access point, and firewall in one box.

#### The Running Example: Lantern Cycles

Every topic in this crash course follows **Lantern Cycles**, a bicycle shop and workshop:

1. **Harbour Street shop LAN** (`192.168.10.0/24`): Asha's laptop (`192.168.10.37`), the till (`192.168.10.20`), the printer (`192.168.10.50`), and the shop router (`192.168.10.1` inside, `198.51.100.7` outside), plus Guest Wi-Fi (`192.168.20.0/24`).
2. **Mill Lane workshop** (`192.168.30.0/24`, public `198.51.100.99`): Bilal's repair site 3 km away, connected via VPN.
3. **NorthLine ISP** (`AS64500`, first router `198.51.100.1`) carries shop traffic (100 Mbps down / 20 Mbps up) to **Quayside Hosting** (`AS64510`, border router `192.0.2.2`, server LAN `203.0.113.0/24`), which hosts `www.lanterncycles.example` at `203.0.113.10` (~24 ms round trip). Chen handles IT; Dora is a customer booking from her phone.

> **Diagram:** `net-one-picture` — Networking in One Picture: Lantern Cycles end-to-end across the 5 layers. Asha's laptop (L5-L1) → Shop Switch (L2) → Shop Router (L3) → NorthLine ISP → Quayside Hosting → Web Server `203.0.113.10`.

> **Analogy** 🎬
>
> **Picture it — a parcel inside nested envelopes**
>
> Your letter is HTTP; the apartment number is the TCP port; the street address is the IP address; the van's next-depot sticker is the MAC address. Each sorting office swaps only the outer van sticker while leaving the street address and letter untouched.

> **Interactive animation:** `t01-encapsulation`

Every command in this course was verified on **Ubuntu 24.04 LTS (Linux 6.18.65, iproute2 6.1.0, curl 8.5.0, dig 9.18.39, OpenSSL 3.0.13, Python 3.12.16)**. Here is a first real check of local interfaces and routes on a Linux host:

```bash
# Inspect network interfaces and default route (verified on Linux 6.18.65)
ip -br addr
# lo               UNKNOWN        127.0.0.1/8 ::1/128
# enp0s3           UP             192.168.0.2/30 fe80::ff:fe00:1/64

ip route show
# default via 192.168.0.1 dev enp0s3
# 192.168.0.0/30 dev enp0s3 proto kernel scope link src 192.168.0.2
```

- **Strength — Layered independence.** Swapping copper Ethernet for Wi-Fi (Layer 2) never requires rewriting HTTP or TCP.
- **Weakness — Best-effort foundation.** The IP layer drops, duplicates, or reorders packets without warning; higher layers must cope.

> **Warning**
>
> Do not confuse **OSI Layer 5–7** with real Internet protocols. In practice, engineers talk about **L2** (switching/MAC), **L3** (IP/routing), **L4** (TCP/UDP ports), and **L7** (HTTP/DNS/TLS application traffic).

Go deeper: [What a Network Is](networking-course.html#1-what-is-a-network) and [Packets and Layers](networking-course.html#2-packets-and-layers) in the full course.

### Questions

1. Which header changes at every router hop, and which stays unchanged?

```text
Asha's laptop (192.168.10.37) sends an HTTP GET to www.lanterncycles.example (203.0.113.10) across three routers (ignoring NAT for a moment).
Which address fields are rewritten at each router, and why?
```

#### 1. L2 MAC Changes Per Hop; L3 IP Stays End-to-End **L2 vs L3**

A router strips the incoming Layer 2 frame header, checks the Layer 3 destination IP against its routing table, decrements IP TTL by 1, and wraps the packet in a brand-new Layer 2 frame addressed to the next hop's MAC. Only NAT ([topic 6](#6-dhcp-and-nat)) rewrites IP addresses at a boundary.

1. **Changes every hop**: Source MAC (becomes the router's egress interface) and Destination MAC (becomes the next router or final host's MAC).
2. **Stays unchanged end-to-end**: Destination IP (`203.0.113.10`) and TCP/HTTP payload.

---

<a id="2-bandwidth-latency-loss"></a>

## 2. Bandwidth, Latency, Jitter and Packet Loss

### Theory

- **Bandwidth** `bits/sec capacity` <!-- great -->
- **Latency (RTT)** `ms round-trip time` <!-- good -->
- **BDP** `Bandwidth × RTT` <!-- ok -->

People say "the network is slow" for four completely different physical reasons. Knowing which metric is hurting tells you whether you need a wider pipe, a closer server, or a cleaner link.

1. **Bandwidth (link capacity)**: the maximum rate a link can push bits onto the wire, measured in bits per second (Mbps, Gbps). It is the *width* of the pipe.
2. **Throughput**: the actual useful payload rate your app gets after headers, retransmissions, and sharing the link with other traffic. Throughput is always less than or equal to bandwidth.
3. **Latency**: the time for one packet to cross the network; **RTT (Round-Trip Time)** is the time there and back. Total one-way delay is the sum of four parts:
   1. **Propagation delay**: distance divided by signal speed (~200,000 km/s in fibre → ~5 ms per 1,000 km one way, ~10 ms RTT). You cannot beat the speed of light.
   2. **Transmission delay**: packet size divided by bandwidth (`1,500 B × 8 / 100 Mbps = 0.12 ms`).
   3. **Queuing delay**: time spent waiting in router buffers when a link is busy — the biggest variable source of spikes.
   4. **Processing delay**: microseconds for a router to inspect headers and pick an output port.
4. **Jitter**: variation in packet arrival times. A steady 40 ms link feels smooth for video calls; a link swinging between 20 ms and 140 ms stutters.
5. **Packet loss**: percentage of packets dropped by full queues or corrupted on noisy Wi-Fi. Even 1% loss cripples TCP throughput because TCP treats loss as congestion ([topic 20](#20-tcp-congestion-bufferbloat)).
6. **Bandwidth-Delay Product (BDP)**: `Bandwidth × RTT` equals how many bytes can be "in flight" on the wire at once. For Lantern Cycles (`100 Mbps`, `24 ms` RTT), `BDP = 100,000,000 × 0.024 / 8 = 300,000 bytes` (300 KB). If TCP cannot keep 300 KB in flight, the 100 Mbps line sits partly idle.

> **Diagram:** `net-latency-bdp` — Bandwidth Is Pipe Width; Latency Is Pipe Length; BDP Is Volume in Flight. 100 Mbps × 24 ms RTT = 300 KB in flight; 4 delay components stacked.

> **Analogy** 🎬
>
> **Picture it — a motorway**
>
> Bandwidth is the number of lanes; propagation latency is the distance between cities; queuing delay is a traffic jam at a tollbooth; jitter is cars arriving in clumps instead of evenly spaced. Adding more lanes (upgrading 100 Mbps to 1 Gbps) never shortens a 200 ms ocean crossing.

> **Interactive animation:** `t02-bdp-pipe`

```bash
# Measure live loopback RTT with ping (Linux 6.18.65)
ping -c 2 127.0.0.1
# PING 127.0.0.1 (127.0.0.1) 56(84) bytes of data.
# 64 bytes from 127.0.0.1: icmp_seq=1 ttl=64 time=0.068 ms
# 64 bytes from 127.0.0.1: icmp_seq=2 ttl=64 time=0.043 ms
# rtt min/avg/max/mdev = 0.043/0.055/0.068/0.012 ms
```

- **Key idea:** Small chatty web pages are almost always **latency-bound** (number of round trips); huge backups and video downloads are **bandwidth-bound** (once TCP fills the BDP).

> **Warning**
>
> Watch the units: network speeds use **bits** per second (`Mbps`, base 10), while file sizes use **bytes** (`MB` or `MiB`, 8 bits per byte). A 100 Mbps link transfers at most `12.5 MB/s` before protocol overhead.

Go deeper: [Bandwidth, Latency and Loss](networking-course.html#3-bandwidth-latency-loss) and [Network Performance](networking-course.html#60-network-performance) in the full course.

### Questions

1. Upgrading Lantern Cycles from 100 Mbps to 1 Gbps — why didn't a 4-round-trip checkout page speed up?

```text
Lantern Cycles' checkout does 4 sequential round trips (DNS + TCP + TLS + HTTP) to a server 24 ms RTT away, transferring 40 KB total.
Compare total time on 100 Mbps vs 1 Gbps.
```

#### 1. Round Trips Dominate Small Transfers **96 ms vs 3.2 ms**

At 100 Mbps, transmitting 40 KB (`320,000 bits`) takes just `3.2 ms`. Upgrading to 1 Gbps trims transmission delay from `3.2 ms` to `0.32 ms`, saving under 3 ms — while the 4 round trips still cost `4 × 24 ms = 96 ms`. To make checkout faster, cut round trips (keep-alive, HTTP/2, TLS 1.3, CDN) rather than buying more bandwidth.

---

<a id="3-ethernet-switches-wifi"></a>

## 3. Ethernet, MAC Addresses, Switches and Wi-Fi

### Theory

- **MAC address** `48 bits (6 hex bytes)` <!-- great -->
- **Ethernet MTU** `1,500 B payload` <!-- good -->
- **Wi-Fi medium** `Half-duplex shared radio` <!-- ok -->

Before a packet can cross the Internet, it has to cross one local link — a copper cable into a switch or radio waves to a Wi-Fi access point. Layer 2 handles framing, local addressing, and sharing the physical medium.

1. **Ethernet frame**: wraps an IP packet with a 14-byte header (**Destination MAC**, **Source MAC**, **EtherType** such as `0x0800` for IPv4 or `0x86DD` for IPv6) and a 4-byte **FCS** (CRC checksum) at the end to detect corrupted bits. Maximum payload is **1,500 bytes** (MTU).
2. **MAC address**: a 48-bit hardware identifier written as six hex pairs (`00:00:5e:00:53:37` for Asha's laptop). The broadcast MAC `ff:ff:ff:ff:ff:ff` reaches every device on the same LAN. MAC addresses are flat (not hierarchical), so they only work inside one local network.
3. **How a switch works** (MAC learning table):
   1. When a frame arrives on port 1 from Asha's laptop (`:37`), the switch records `:37 -> port 1` in its MAC table (with an aging timer, typically 300 s).
   2. If the destination MAC (`:20`, the till) is in the table, the switch **forwards** the frame only out port 2.
   3. If the destination MAC is unknown — or is broadcast `ff:ff:ff:ff:ff:ff` — the switch **floods** the frame out every port *except* the one it came in on.
4. **Full-duplex switched Ethernet** lets both ends transmit and receive simultaneously on separate wire pairs — no collisions.
5. **Wi-Fi (IEEE 802.11)** shares one radio channel among all nearby stations, so it is **half-duplex**: only one device on a channel can transmit cleanly at a time.
   1. Stations use **CSMA/CA** (listen before talking, wait a random backoff, and require an explicit Layer 2 ACK for every unicast frame because radios cannot hear collisions while transmitting).
   2. **Bands**: `2.4 GHz` (longest range, only 3 non-overlapping 20 MHz channels: 1, 6, 11 — crowded), `5 GHz` (faster, shorter range, many channels), `6 GHz` (Wi-Fi 6E / Wi-Fi 7 `802.11be`, widest clean spectrum).
   3. **Security**: always use **WPA3-Personal** (SAE, resists offline dictionary attacks) or WPA2/WPA3 transition; never WEP or open Wi-Fi for staff devices.

> **Diagram:** `net-switch-mac-table` — Switch Self-Learning: Learn Source MAC, Forward Known Destination, Flood Unknown. Asha (`:37`, Port 1) → Switch MAC Table → Till (`:20`, Port 2) forwarded; unknown MAC flooded.

> **Analogy** 🎬
>
> **Picture it — a receptionist with a sticky-note directory**
>
> The first time someone walks in from Desk 1 wearing badge `:37`, the switch jots down `:37 = Desk 1`. If they hand a note for `:50` and `:50` is not in the book yet, the receptionist shouts it to every desk; once `:50` answers from Desk 3, future notes go straight there silently.

> **Interactive animation:** `t03-switch-learning`

```bash
# View link state and MAC addresses on Linux (verified on Linux 6.18.65)
ip -br link
# lo               UNKNOWN        00:00:00:00:00:00 <LOOPBACK,UP,LOWER_UP>
# enp0s3           UP             02:00:00:00:00:01 <BROADCAST,MULTICAST,UP,LOWER_UP>
```

- **Strength — Plug-and-play speed.** Switches learn topology automatically and forward frames in hardware at full wire rate.
- **Weakness — Broadcasts do not scale.** Every broadcast (like ARP) hits every device in the LAN, and accidental switch loops cause infinite broadcast storms ([topic 16](#16-vlans-stp-lag)).

> **Warning**
>
> One slow legacy device far from the Wi-Fi access point drags down the whole Wi-Fi channel: sending at 6 Mbps takes 10× more **airtime** per frame than sending at 60 Mbps, starving faster laptops on the same channel.

Go deeper: [Ethernet and MAC Addresses](networking-course.html#4-ethernet-and-mac), [Switches and the Local Network](networking-course.html#5-switches-and-lans) and [Wi-Fi Basics](networking-course.html#6-wifi-basics) in the full course.

### Questions

1. Asha plugs a brand-new printer (`00:00:5e:00:53:50`) into Port 3 of an empty shop switch. What happens on the first frame from Asha (`:37`, Port 1) to the printer?

```text
Initial switch MAC table: empty.
Port 1: Asha (:37) | Port 2: Till (:20) | Port 3: Printer (:50) | Port 4: Router (:01)
```

#### 1. Learn Source, Flood Unknown Destination, Then Unicast **2-Step Learning**

1. Frame arrives on Port 1 (`src=:37, dst=:50`). The switch learns `:37 -> Port 1`. Because `:50` is not in the table, it **floods** the frame out Ports 2, 3, and 4 (never back out Port 1).
2. Till and Router discard the frame because the destination MAC does not match theirs. The Printer replies (`src=:50, dst=:37`). The switch learns `:50 -> Port 3` and **unicasts** the reply straight out Port 1.

<a id="unit-2"></a>

## Unit 2 — IP Addresses, Subnets and Routing

Where it fits: Layer 3 sits above Ethernet and Wi-Fi — giving every host a hierarchical address so routers can forward packets across separate networks without knowing every MAC address on Earth.

---

<a id="4-ipv4-cidr-subnetting"></a>

## 4. IPv4 Addresses, CIDR and Subnetting

### Theory

- **Address size** `32 bits (~4.29B total)` <!-- great -->
- **Usable hosts** `2^(32 - prefix) - 2` <!-- good -->
- **Private ranges** `RFC 1918 (10/8, 172.16/12, 192.168/16)` <!-- ok -->

MAC addresses cannot route across the world because they have no hierarchy. **IPv4** gives every interface a 32-bit hierarchical address written as four decimal octets (`192.168.10.37`), split into a **network prefix** (which street) and a **host part** (which house).

1. **CIDR notation** (`192.168.10.0/24`) states how many leading bits belong to the network prefix (`24` bits → mask `255.255.255.0`), leaving `32 - 24 = 8` host bits.
2. **Subnet maths** for any `/p` subnet (`h = 32 - p` host bits):
   1. **Total addresses**: `2^h`.
   2. **Network address**: all host bits `0` (identifies the subnet itself, e.g. `192.168.10.0`).
   3. **Broadcast address**: all host bits `1` (reaches every host in the subnet, e.g. `192.168.10.255`).
   4. **Usable host addresses**: `2^h - 2` (for `/24`: `256 - 2 = 254`; for `/26`: `64 - 2 = 62`; exception: `/31` point-to-point router links use both addresses, RFC 3021, and `/32` names a single host).
3. **Why subnet?** Breaking a big block into smaller subnets isolates broadcast domains, separates security zones (Lantern Cycles keeps staff `192.168.10.0/24` separate from guest Wi-Fi `192.168.20.0/24`), and saves IPv4 addresses.
4. **Special IPv4 ranges** (IANA):
   1. **Private (RFC 1918)**: `10.0.0.0/8`, `172.16.0.0/12` (`172.16`–`172.31`), `192.168.0.0/16` — reusable inside any private network; dropped by public Internet routers.
   2. **Loopback**: `127.0.0.0/8` (`127.0.0.1` is "this machine").
   3. **Link-local (APIPA)**: `169.254.0.0/16` — self-assigned when DHCP fails.
   4. **CGNAT shared space (RFC 6598)**: `100.64.0.0/10` — used by ISPs between customer routers and carrier NAT.

> **Diagram:** `net-cidr-split` — CIDR Splits 32 Bits into Network Prefix and Host ID. `192.168.10.100/26` → 26 network bits (`192.168.10.64`) + 6 host bits (`.65`–`.126`, broadcast `.127`).

> **Analogy** 🎬
>
> **Picture it — postcode + house number**
>
> A `/24` is a big postcode with 254 houses; a `/26` splits that same street into 4 smaller blocks of 62 houses each. The first number names the block and the last number is the megaphone to the whole block, so neither is given to a house.

> **Interactive animation:** `t04-subnet-mask`

```bash
# Calculate subnet boundaries and supernet aggregation (verified on Python 3.12.16)
python3 -c '
import ipaddress
sub = ipaddress.ip_network("192.168.10.100/26", strict=False)
print(sub.network_address, "to", sub.broadcast_address, "usable:", sub.num_addresses - 2)
nets = [ipaddress.ip_network(f"10.20.{i}.0/24") for i in range(4)]
print("Summarised:", list(ipaddress.collapse_addresses(nets)))
'
# 192.168.10.64 to 192.168.10.127 usable: 62
# Summarised: [IPv4Network('10.20.0.0/22')]
```

- **Strength — Flexible sizing and route aggregation.** CIDR lets routers collapse contiguous subnets (`10.20.0.0/24`–`10.20.3.0/24`) into one `/22` route.
- **Weakness — Mask mismatch breaks reachability silently.** If Asha's laptop is misconfigured as `/25` while the router is `/24`, half the shop LAN becomes unreachable.

> **Warning**
>
> A `/26` block size is `64`, so valid `/26` network boundaries only start at `.0`, `.64`, `.128`, or `.192`. You cannot start a `/26` at `.50`.

Go deeper: [IPv4 Addresses and Subnet Masks](networking-course.html#7-ipv4-addresses) and [Subnetting with CIDR](networking-course.html#8-subnetting-cidr) in the full course.

### Questions

1. Chen configures a camera at `192.168.10.100/26`. What are its network address, broadcast address, and usable host range? Can it reach the till at `192.168.10.20` directly?

```text
Camera: 192.168.10.100/26
Till:   192.168.10.20/24
```

#### 1. Block Size 64 Places .100 Inside .64–.127 **62 Usable Hosts**

1. `/26` leaves `32 - 26 = 6` host bits → block size `2^6 = 64`.
2. Multiples of 64 are `0, 64, 128, 192`. Since `100` falls in `64..127`, the **network** is `192.168.10.64`, **broadcast** is `192.168.10.127`, and **usable range** is `192.168.10.65`–`192.168.10.126` (`62` hosts).
3. The camera thinks `.20` is *outside* its `/26` subnet and tries to send traffic to its default gateway instead of ARPing directly — causing asymmetric routing or complete failure.

---

<a id="5-arp-gateway-routing"></a>

## 5. ARP, Default Gateway and Routing Tables

### Theory

- **ARP scope** `Same L2 subnet only` <!-- great -->
- **Route lookup** `Longest-prefix match` <!-- good -->
- **Loop guard** `IP TTL decrements by 1/hop` <!-- ok -->

When Asha's laptop (`192.168.10.37/24`) wants to send an IP packet, it must answer two questions: *is the destination on my local subnet, and what MAC address goes on the Ethernet frame?*

1. **Same subnet vs off-subnet check**: the OS ANDs both its own IP and the destination IP with its subnet mask (`/24`).
   1. **Same subnet** (`192.168.10.50`, the printer): deliver directly. Use **ARP** to find `.50`'s MAC address.
   2. **Different subnet** (`203.0.113.10`, the web server): send the packet to the **default gateway** (`192.168.10.1`). Keep destination IP `203.0.113.10`, but set Ethernet destination MAC to the *router's* MAC (`00:00:5e:00:53:01`).
2. **ARP (Address Resolution Protocol, IPv4)**: broadcasts `"Who has 192.168.10.50? Tell 192.168.10.37"` to `ff:ff:ff:ff:ff:ff`. Only `.50` sends a unicast reply with its MAC. Both sides cache the mapping for a few minutes (`ip neigh show`).
3. **Routing table & Longest-Prefix Match (LPM)**: every host and router keeps a forwarding table of `prefix -> next-hop + interface`. When multiple routes match a destination IP, the router **always picks the most specific (longest `/prefix`) match**, regardless of table order. The default route `0.0.0.0/0` (prefix length 0) is the catch-all fallback.
4. **TTL (Time To Live)**: every IPv4 packet starts with a hop limit (default `64` on Linux). Each router subtracts `1`; if TTL hits `0`, the router drops the packet and sends **ICMP Time Exceeded** so routing loops cannot spin forever.

> **Diagram:** `net-arp-routing-lpm` — Same Subnet Uses ARP Direct; Off-Subnet Uses Default Gateway via Longest-Prefix Match. `192.168.10.50` → `/24` direct ARP; `203.0.113.10` → `0.0.0.0/0` via `192.168.10.1` MAC `:01`.

> **Analogy** 🎬
>
> **Picture it — office mailroom**
>
> If the recipient sits on your floor (same subnet), you walk straight to their desk (ARP). If they are in another city (off-subnet), you drop the envelope at the mailroom desk (default gateway) — you do not need to know the distant building's desk number.

> **Interactive animation:** `t05-arp-and-lpm`

```bash
# Inspect ARP/neighbour cache and test longest-prefix match (verified on Linux 6.18.65)
ip neigh show
# 192.168.0.1 dev enp0s3 lladdr 5a:c3:3c:28:67:08 STALE

python3 -c '
import ipaddress
routes = [("0.0.0.0/0","198.51.100.1"),("192.168.0.0/16","192.168.10.254"),("192.168.10.0/24","direct")]
for dst in ["192.168.10.50", "192.168.30.12", "203.0.113.10"]:
    ip = ipaddress.ip_address(dst)
    best = max([(ipaddress.ip_network(p), nh) for p, nh in routes if ip in ipaddress.ip_network(p)], key=lambda x: x[0].prefixlen)
    print(dst, "->", best[0], "via", best[1])
'
# 192.168.10.50 -> 192.168.10.0/24 via direct
# 192.168.30.12 -> 192.168.0.0/16 via 192.168.10.254
# 203.0.113.10 -> 0.0.0.0/0 via 198.51.100.1
```

- **Strength — Tiny host tables.** Asha's laptop needs only two routes (`192.168.10.0/24` and `0.0.0.0/0`) to reach the entire Internet.
- **Weakness — ARP is unauthenticated.** Any machine on the LAN can send fake ARP replies (**ARP spoofing**, [topic 26](#26-vpns-attacks-zero-trust)) to hijack local traffic.

> **Warning**
>
> A missing or wrong default gateway lets you ping the shop printer (`192.168.10.50`) while every Internet address fails with `Network is unreachable`.

Go deeper: [ARP and the Default Gateway](networking-course.html#9-arp-and-default-gateway) and [Routers and Routing Tables](networking-course.html#10-routers-and-routing-tables) in the full course.

### Questions

1. A router has routes `192.168.0.0/16 -> via A`, `192.168.10.0/24 -> via B`, `192.168.10.128/25 -> via C`, and `0.0.0.0/0 -> via D`. Where does a packet for `192.168.10.200` go?

```text
Destination IP: 192.168.10.200
Matching prefixes: 0.0.0.0/0, 192.168.0.0/16, 192.168.10.0/24, 192.168.10.128/25
```

#### 1. Longest-Prefix Match Picks /25 (via C) **Prefix 25 Wins**

All four routes match `192.168.10.200` (since `200` is between `128` and `255`), so the router picks the **longest prefix** (`/25`), forwarding via **C**. Route order in the table never overrides prefix length.

---

<a id="6-dhcp-and-nat"></a>

## 6. DHCP and NAT

### Theory

- **DHCP handshake** `DORA (UDP 67/68)` <!-- great -->
- **NAT/PAT** `Many private IPs -> 1 public IP` <!-- good -->
- **CGNAT range** `100.64.0.0/10 (RFC 6598)` <!-- ok -->

Nobody wants to hand-type IP addresses on every phone that walks into Lantern Cycles, and IPv4 only has ~4.3 billion addresses for tens of billions of devices. **DHCP** automates address assignment, and **NAT** lets an entire private LAN share one public IPv4 address.

1. **DHCP (Dynamic Host Configuration Protocol)** leases four essentials automatically: **IP address**, **subnet mask**, **default gateway**, and **DNS servers** (RFC 2131):
   1. **Discover**: new client broadcasts from `0.0.0.0:68` to `255.255.255.255:67` ("Anyone handing out IPs?").
   2. **Offer**: DHCP server (usually the shop router) proposes an unused IP (`192.168.10.37`) for a lease time (e.g. 24 hours).
   3. **Request**: client broadcasts acceptance so any other DHCP servers know the offer was taken.
   4. **ACK**: server confirms the lease. At 50% of the lease time (**T1**), the client unicasts a renewal.
2. **NAT / PAT (Port Address Translation)** runs on the shop router (`198.51.100.7`):
   1. When Asha (`192.168.10.37:47628`) connects to `203.0.113.10:443`, the router rewrites the **source IP** to `198.51.100.7` and picks a unique **source port** (e.g. `51204`), recording `(192.168.10.37:47628 <-> 198.51.100.7:51204)` in its NAT table.
   2. When the server replies to `198.51.100.7:51204`, the router looks up port `51204`, rewrites the destination back to `192.168.10.37:47628`, and forwards it onto the LAN.
3. **Why inbound connections fail behind NAT**: an unsolicited packet arriving at `198.51.100.7:8080` has no matching entry in the NAT table, so the router drops it unless you configure static **port forwarding** (DNAT) or use a VPN/relay.
4. **CGNAT (Carrier-Grade NAT)**: ISPs short on IPv4 put a *second* NAT layer in their core using `100.64.0.0/10` (RFC 6598), which breaks home port forwarding completely.

> **Diagram:** `net-dhcp-nat` — DHCP Assigns Private IPs (DORA); NAT/PAT Translates Them to One Public IP via Ports. Left: DORA 4-step exchange; Right: Asha `.37:47628` + Till `.20:47628` mapped to `198.51.100.7:51204` and `:51205`.

> **Analogy** 🎬
>
> **Picture it — hotel front desk + switchboard**
>
> DHCP is the reception desk handing you room key `10.37` for 24 hours. NAT is the hotel switchboard: every guest calls out showing the hotel's single phone number, and the operator tracks extension numbers so replies ring the right room.

> **Interactive animation:** `t06-nat-translation`

```ini
# Example Linux nftables masquerade (SNAT/PAT) rule on the Lantern Cycles shop router
table ip nat {
    chain postrouting {
        type nat hook postrouting priority 100; policy accept;
        oif "wan0" ip saddr 192.168.10.0/24 masquerade
    }
}
```

- **Strength — Zero-touch onboarding and IPv4 longevity.** Hundreds of devices share one public IPv4 cleanly.
- **Weakness — Breaks end-to-end reachability.** Peer-to-peer apps (video calls, gaming) need STUN/TURN/ICE ([topic 22](#22-realtime-websockets-sse)), and a rogue DHCP server plugged into a LAN can hand out fake gateways and hijack traffic.

> **Warning**
>
> If your device shows an address in `169.254.x.x`, DHCP failed (no server reached or lease pool exhausted). Check the cable/Wi-Fi first, then the DHCP server's pool size.

Go deeper: [DHCP Basics](networking-course.html#11-dhcp-basics) and [NAT Basics](networking-course.html#12-nat-basics) in the full course.

### Questions

1. Both Asha (`192.168.10.37`) and the till (`192.168.10.20`) open HTTPS connections from source port `50000` to `203.0.113.10:443` at the exact same moment. How does the shop router keep their replies apart?

```text
Inside 1: 192.168.10.37:50000 -> 203.0.113.10:443
Inside 2: 192.168.10.20:50000 -> 203.0.113.10:443
Public IP: 198.51.100.7
```

#### 1. PAT Rewrites the Colliding Source Port **Distinct External Ports**

The router translates Asha to `198.51.100.7:50000`, sees `50000` is now taken for that destination, and translates the till to a free external port such as `198.51.100.7:50001`. Replies to `:50000` go to `.37`; replies to `:50001` go to `.20`.

---

<a id="7-ipv6-essentials"></a>

## 7. IPv6 Essentials

### Theory

- **Address size** `128 bits (3.4 × 10^38)` <!-- great -->
- **Header** `Fixed 40 bytes (no options)` <!-- good -->
- **Min MTU** `1,280 bytes (no router frag)` <!-- ok -->

IPv4 ran out of unallocated public space years ago. **IPv6** (RFC 8200) expands addresses to 128 bits so every device can have a globally routable address without NAT, while simplifying the packet header for faster routers.

1. **Notation & compression**: 8 groups of 4 hex digits separated by colons (`2001:0db8:0010:0000:0000:0000:0000:0010`). Two compression rules:
   1. Drop leading zeros in each group (`0db8` → `db8`, `0000` → `0`).
   2. Replace **one** longest contiguous run of all-zero groups with `::` → `2001:db8:10::10`. Never use `::` twice in one address (otherwise the length is ambiguous).
2. **Key address types**:
   1. **Global Unicast** (`2000::/3`): public routable addresses; standard LAN subnet is always **`/64`** (64-bit network prefix + 64-bit interface ID).
   2. **Link-Local** (`fe80::/10`): auto-configured on every IPv6 interface (`fe80::ff:fe00:1`); never routed off the local link; used for Neighbor Discovery and default gateways.
   3. **Unique Local (ULA)** (`fc00::/7`, usually `fd00::/8`): private internal equivalent of RFC 1918.
   4. **Loopback**: `::1/128`.
3. **No ARP and no broadcast**: IPv6 replaces ARP with **Neighbor Discovery Protocol (NDP, RFC 4861)** over **ICMPv6** using solicited-node multicast (so only the target host wakes up, not the whole LAN).
4. **SLAAC (Stateless Address Autoconfiguration, RFC 4862)**: a router sends periodic **Router Advertisements (RA)** announcing the `/64` prefix and gateway; hosts generate their own privacy-randomised 64-bit suffix and run Duplicate Address Detection (DAD) — no DHCP server required (though DHCPv6 exists for managed environments).
5. **Simpler header & no router fragmentation**: fixed 40-byte header (no header checksum, no router-side fragmentation — minimum path MTU is `1,280` bytes; senders must use Path MTU Discovery).
6. **Dual-stack & Happy Eyeballs (RFC 8305)**: networks run IPv4 and IPv6 side by side; modern browsers try IPv6 first and race IPv4 after ~250 ms if IPv6 stalls, so broken IPv6 never hangs the user.

> **Diagram:** `net-ipv6-anatomy` — IPv6 Splits 128 Bits Cleanly at /64 and Uses ICMPv6 NDP Instead of ARP. `2001:db8:10::10/64`: 48-bit site prefix + 16-bit subnet ID + 64-bit interface ID; SLAAC Router Advertisement flow.

> **Analogy** 🎬
>
> **Picture it — a fixed-format shipping label**
>
> IPv4 headers vary in length and routers had to repack boxes (fragmentation) on the fly. IPv6 enforces one fixed 40-byte label and tells senders: "measure the narrowest tunnel beforehand; routers only forward."

> **Interactive animation:** `t07-ipv6-slaac`

```bash
# Compress and expand an IPv6 address (verified on Python 3.12.16)
python3 -c '
import ipaddress
v6 = ipaddress.ip_address("2001:0db8:0000:0000:0000:0000:0000:0010")
print("Compressed:", v6.compressed)
print("Exploded:  ", v6.exploded)
'
# Compressed: 2001:db8::10
# Exploded:   2001:0db8:0000:0000:0000:0000:0000:0010
```

- **Strength — No NAT gymnastics and simpler routing.** End-to-end addressing returns, and `/64` subnets eliminate subnet-size guesswork.
- **Weakness — Blocking all ICMPv6 breaks IPv6 completely.** Unlike IPv4, where blocking ping merely hides diagnostics, blocking ICMPv6 kills Neighbor Discovery and Path MTU Discovery.

> **Warning**
>
> Because IPv6 removes NAT, every device on your LAN has a globally routable address. Your router's **stateful firewall** (not NAT!) is what blocks unsolicited inbound traffic — never assume IPv6 devices are hidden.

Go deeper: [IPv6 Basics](networking-course.html#13-ipv6-basics) and [Neighbour Discovery, SLAAC and DHCPv6](networking-course.html#38-ipv6-ndp-slaac-dhcpv6) in the full course.

### Questions

1. Compress `2001:0db8:0000:0042:0000:0000:0000:0001` cleanly. Why is `2001:db8::42::1` invalid?

```text
Full address: 2001:0db8:0000:0042:0000:0000:0000:0001
```

#### 1. Compress Only the Longest Zero Run (`2001:db8:0:42::1`) **One :: Only**

1. Drop leading zeros in each group: `2001:db8:0:42:0:0:0:1`.
2. Replace the longest run of zeros (the three `0` groups) with `::`: **`2001:db8:0:42::1`**.
3. Using `::` twice (`2001:db8::42::1`) is invalid because a parser cannot tell how many zero groups belong to the first `::` versus the second.

<a id="unit-3"></a>

## Unit 3 — Transport: Ports, UDP and TCP

Where it fits: IP gets a packet to the right machine; Layer 4 (Transport) delivers it to the right *program* via ports and decides whether to send raw datagrams (UDP) or guarantee a reliable, ordered byte stream (TCP).

---

<a id="8-ports-sockets-udp"></a>

## 8. Ports, Sockets and UDP

### Theory

- **Port range** `0–65,535 (16-bit)` <!-- great -->
- **Linux ephemeral** `32,768–60,999 (28,232)` <!-- good -->
- **UDP header** `8 bytes (minimal)` <!-- ok -->

One server at `203.0.113.10` can run a web server, SSH, and DNS at the same time. **Ports** let the operating system hand each incoming packet to the exact process waiting for it.

1. **Ports & 5-tuple**: a port is a 16-bit number (`0–65,535`):
   1. **Well-known ports (`0–1,023`)**: assigned to standard services (`22` SSH, `53` DNS, `80` HTTP, `443` HTTPS).
   2. **Registered (`1,024–49,151`)** and **Ephemeral (`32,768–60,999` on Linux 6.18)**: picked automatically by the client OS for outbound connections.
   3. A **socket** is an OS endpoint; every TCP connection is uniquely identified by its **5-tuple**: `(protocol, src IP, src port, dst IP, dst port)`. That is why millions of clients can connect to port `443` simultaneously — each has a different source IP/port.
2. **UDP (User Datagram Protocol, RFC 768)** adds only four 16-bit fields (8 bytes total: source port, destination port, length, checksum) on top of IP:
   1. **Connectionless**: no handshake — send packet 1 immediately (0 RTT setup).
   2. **Message-oriented**: each `send()` produces one datagram; boundaries are preserved.
   3. **Unreliable & unordered**: if a datagram is dropped or arrives late, UDP does nothing — no retransmissions, no flow control, no congestion control.
3. **When to use UDP (and when not)**:
   1. **Use UDP** for tiny single-packet request/replies (DNS, DHCP, NTP), live voice/video/gaming (where a 200 ms late retransmitted frame is useless), or when your app builds its own modern transport on top (QUIC, WireGuard).
   2. **Avoid raw UDP** when you need guaranteed ordered delivery of files, web pages, or database writes — you will end up poorly reinventing TCP.

> **Diagram:** `net-ports-udp` — 5-Tuple Demultiplexing & UDP's Minimal 8-Byte Header. Two connections from Asha `.37` to `203.0.113.10:443` vs `:53` routed to separate sockets; 8-byte UDP header beside 20-byte TCP header.

> **Analogy** 🎬
>
> **Picture it — sending postcards**
>
> UDP drops a postcard straight into the postbox with an apartment number (port) and walks away. It is fast and cheap, with zero setup — but postcards can arrive out of order or vanish in transit.

> **Interactive animation:** `t08-udp-demux`

```bash
# Live UDP send/receive on loopback using Node.js (verified on Node v22.23.5)
node -e '
const dgram = require("dgram");
const srv = dgram.createSocket("udp4");
srv.on("message", (msg, rinfo) => {
  console.log("UDP recv:", msg.toString(), "from", rinfo.address + ":" + rinfo.port);
  srv.close();
});
srv.bind(0, "127.0.0.1", () => {
  const cli = dgram.createSocket("udp4");
  cli.send("BIKE-42-OK", srv.address().port, "127.0.0.1", () => cli.close());
});
'
# UDP recv: BIKE-42-OK from 127.0.0.1:42528
```

- **Strength — Zero handshake delay and tiny overhead.** Ideal for latency-sensitive media and custom transports like QUIC.
- **Weakness — Easy to abuse for amplification DDoS.** Because UDP has no handshake, attackers spoof a victim's source IP to make open UDP servers blast huge replies at the victim ([topic 26](#26-vpns-attacks-zero-trust)).

> **Warning**
>
> Sending a UDP packet larger than the path MTU (`~1,472 B` payload on IPv4 Ethernet) causes IP fragmentation — if *any* fragment drops, the whole datagram is lost. Keep UDP payloads under `1,200` bytes.

Go deeper: [Ports and Sockets](networking-course.html#15-ports-and-sockets) and [UDP](networking-course.html#16-udp-basics) in the full course.

### Questions

1. Two browser tabs on Asha's laptop (`192.168.10.37`) both fetch `https://www.lanterncycles.example` (`203.0.113.10:443`) at once. Can both share the same local port?

```text
Tab 1 -> 203.0.113.10:443
Tab 2 -> 203.0.113.10:443
```

#### 1. Each Connection Gets a Distinct Ephemeral Source Port **Unique 5-Tuple**

No — if both used the same source port, their 5-tuples would be identical and the kernel could not tell which tab owns an incoming reply. The OS assigns two distinct ephemeral ports (e.g. `47628` and `47629`), so `(TCP, .37, 47628, .10, 443)` and `(TCP, .37, 47629, .10, 443)` demultiplex cleanly.

---

<a id="9-tcp-basics"></a>

## 9. TCP: Handshake, Reliability and Teardown

### Theory

- **Standard** `RFC 9293 (STD 7)` <!-- great -->
- **Setup cost** `1 RTT (3-way handshake)` <!-- good -->
- **Guarantee** `Reliable, ordered byte stream` <!-- ok -->

**TCP (Transmission Control Protocol, RFC 9293)** turns IP's unreliable packets into a clean, ordered, full-duplex stream of bytes between two programs.

1. **Three-way handshake (1 RTT before data)**:
   1. Client (`SYN-SENT`) sends **SYN** with a random initial sequence number (`seq = x`).
   2. Server (`SYN-RECEIVED`) replies **SYN-ACK** (`seq = y`, `ack = x + 1`).
   3. Client (`ESTABLISHED`) sends **ACK** (`ack = y + 1`) — and can immediately send the first application bytes (TLS ClientHello or HTTP GET).
2. **Sequence numbers & cumulative ACKs**: every byte sent has a sequence number. When the receiver sends `ack = 1501`, it means *"I have every byte cleanly up to 1500; send byte 1501 next."*
3. **Reliability & ordering**:
   1. If a segment arrives out of order, the receiver buffers it and sends **duplicate ACKs** (plus **SACK** ranges indicating what *did* arrive).
   2. If 3 duplicate ACKs arrive (**fast retransmit**) or the retransmission timer (**RTO**) expires, the sender resends only the missing bytes.
4. **Graceful teardown (4-way FIN) vs abrupt reset (RST)**:
   1. Because TCP is full-duplex, each side closes its half independently with `FIN` + `ACK`.
   2. The side that sends the *first* `FIN` enters **`TIME-WAIT`** for `2 × MSL` (**60 seconds** on Linux) so delayed stray packets from the old connection cannot corrupt a new connection reusing the same ports, and so the final `ACK` can be resent if lost.
   3. **`RST`** kills a connection immediately — typical when connecting to a closed port (`Connection refused`) or when a process crashes.

> **Diagram:** `net-tcp-handshake-teardown` — TCP Lifecycle: 3-Way Handshake (1 RTT), Byte-Stream ACKs, and 4-Way FIN with TIME-WAIT. Vertical lanes for Asha's laptop and `www.lanterncycles.example:443` showing SYN, SYN-ACK, ACK, data, FIN, and 60s TIME-WAIT.

> **Analogy** 🎬
>
> **Picture it — a numbered phone call with page receipts**
>
> Before dictating a contract, both people say "Can you hear me?" → "Yes, can you hear me?" → "Yes" (3-way handshake). Every page is numbered; if page 4 is missing, the listener repeats "Still waiting for page 4" until you resend it.

> **Interactive animation:** `t09-tcp-lifecycle`

```bash
# Inspect listening TCP sockets and Linux TCP teardown defaults (verified on Linux 6.18.65)
ss -tln
# State  Recv-Q Send-Q Local Address:Port Peer Address:Port
# LISTEN 0      0         127.0.0.53:53        0.0.0.0:*
# LISTEN 0      0         127.0.0.54:53        0.0.0.0:*

sysctl net.ipv4.tcp_fin_timeout net.ipv4.tcp_syn_retries net.ipv4.tcp_sack
# net.ipv4.tcp_fin_timeout = 60
# net.ipv4.tcp_syn_retries = 6
# net.ipv4.tcp_sack = 1
```

- **Strength — Rock-solid delivery across hostile networks.** Handles loss, reordering, duplication, and slow receivers automatically.
- **Weakness — Head-of-line blocking and setup latency.** One lost packet stalls delivery of *all* subsequent bytes on that connection until retransmitted, and every new connection pays 1 RTT before TLS even starts.

> **Warning**
>
> Seeing thousands of sockets in **`CLOSE-WAIT`** on a server is an **application bug** (your app forgot to call `close()` after the peer sent `FIN`). Seeing many sockets in **`TIME-WAIT`** on the side that initiates closes is normal TCP protection — reuse connections with keep-alive instead of disabling `TIME-WAIT`.

Go deeper: [TCP: Reliable Connections](networking-course.html#17-tcp-basics) and [TCP Header, Options and State Machine](networking-course.html#50-tcp-header-and-states) in the full course.

### Questions

1. Asha clicks a link and gets `Connection refused` instantly (in 24 ms). Five minutes later she tries another port and it hangs for 30 seconds (`Connection timed out`). What happened on the wire in each case?

```text
Case A: curl http://203.0.113.10:9000 -> fails in 24 ms ("Connection refused")
Case B: curl http://203.0.113.10:9001 -> hangs, then fails ("Connection timed out")
```

#### 1. RST Means Reached & Closed; Timeout Means Silently Dropped **RST vs Drop**

1. **Case A (Refused in 1 RTT)**: the `SYN` reached `203.0.113.10`, the server kernel saw nothing listening on port `9000`, and immediately replied with a **`TCP RST`**. The network path is healthy; the service is down or on the wrong port.
2. **Case B (Timed out)**: no reply came back at all — a firewall silently **dropped** the `SYN` (or the host/route is dead). Linux retransmitted `SYN` with exponential backoff (`tcp_syn_retries = 6`) until giving up.

---

<a id="unit-4"></a>

## Unit 4 — Names, the Web, Security and Everyday Tools

Where it fits: Layers 5–7 sit on top of UDP and TCP — translating human names (DNS), speaking the web's language (HTTP), encrypting and authenticating the wire (TLS), filtering unwanted packets (firewalls), and tying the whole stack together.

---

<a id="10-dns-basics"></a>

## 10. DNS: Turning Names into Addresses

### Theory

- **Ports** `UDP/TCP 53` <!-- great -->
- **Standard** `RFC 1034, 1035, 9499` <!-- good -->
- **Cache control** `Per-record TTL (seconds)` <!-- ok -->

Humans remember `www.lanterncycles.example`; routers only understand `203.0.113.10`. **DNS (Domain Name System)** is a globally distributed, cached hierarchy that maps names to IP addresses and service records.

1. **How resolution works** (when Asha's laptop asks for `www.lanterncycles.example` with a cold cache):
   1. Her OS checks local cache and `/etc/hosts`, then sends a **recursive query** to her configured **recursive resolver** (ISP, `1.1.1.1`, or `8.8.8.8`).
   2. The recursive resolver walks the tree iteratively: asks a **Root server** (`.`) → referred to `.example` **TLD server** → referred to Lantern Cycles' **Authoritative name server** (`ns1.quayside.example`) → gets `203.0.113.10` with a **TTL** (e.g. `300` seconds).
   3. The resolver caches the answer for 300 seconds and returns it to Asha's laptop. Every other customer using that resolver gets an instant cache hit for the next 5 minutes.
2. **Essential record types**:
   1. **`A`**: name → IPv4 address (`203.0.113.10`).
   2. **`AAAA`**: name → IPv6 address (`2001:db8:10::10`).
   3. **`CNAME`**: alias pointing to another canonical name (`shop.lanterncycles.example -> www.lanterncycles.example`). Never place a `CNAME` at the zone apex (`lanterncycles.example`) because it conflicts with `SOA`/`NS`.
   4. **`NS`**: delegates a zone to its authoritative name servers.
   5. **`MX`**: mail servers for a domain (with priority; lower number = tried first).
   6. **`TXT`**: arbitrary text — heavily used for domain verification and email anti-spoofing (SPF, DKIM, DMARC).
   7. **`PTR`**: reverse lookup (IP → name).
3. **Key response codes**: `NOERROR` (success — can still return 0 records, called **NODATA**), `NXDOMAIN` (the domain name does not exist), `SERVFAIL` (resolver failed, often broken authoritative server or DNSSEC mismatch).

> **Diagram:** `net-dns-resolution` — Recursive Resolver Walks Root → TLD → Authoritative, Then Caches by TTL. Asha's laptop → Recursive Resolver → (1) Root `.` → (2) TLD `.example` → (3) Auth `ns1.quayside` → `A 203.0.113.10 (TTL 300s)`.

> **Analogy** 🎬
>
> **Picture it — a librarian with a notebook**
>
> You ask the desk librarian (recursive resolver) for a phone number. They check their notebook (cache) first; if missing, they call the national directory (root), then the city directory (TLD), then the shop itself (authoritative), write the number down with an expiry time (TTL), and hand it to you.

> **Interactive animation:** `t10-dns-walk`

```dns
; Authoritative DNS zone snippet for lanterncycles.example
$TTL 300
@       IN SOA  ns1.quayside.example. hostmaster.lanterncycles.example. (
                2026123101 3600 900 1209600 300 )
@       IN NS   ns1.quayside.example.
www     IN A    203.0.113.10
www     IN AAAA 2001:db8:10::10
shop    IN CNAME www.lanterncycles.example.
@       IN MX   10 mail.lanterncycles.example.
```

- **Strength — Massive scale via aggressive caching.** Root servers handle the entire Internet without melting because resolvers cache referrals for hours or days.
- **Weakness — Slow migrations and stale caches.** Changing an IP with a 24-hour TTL (`86400`) leaves half your users hitting the old server all day unless you lower the TTL *before* switching.

> **Warning**
>
> **DNS is mostly UDP port 53, but never block TCP port 53.** Large replies (DNSSEC signatures, many TXT records) set the `TC` (truncated) flag and automatically retry over TCP.

Go deeper: [DNS: Names to Addresses](networking-course.html#18-dns-basics) and [DNS Records, Zones and Delegation](networking-course.html#62-dns-records-and-zones) in the full course.

### Questions

1. Chen moves `www.lanterncycles.example` from `203.0.113.10` to `203.0.113.50`, but forgets to lower the `A` record's `86400`s (24-hour) TTL beforehand. Why do some customers see the new site immediately while others still hit the old server 12 hours later?

```text
Old record: www.lanterncycles.example. 86400 IN A 203.0.113.10
Change made at 09:00 -> 203.0.113.50
```

#### 1. Resolvers Cache Until Their Remaining TTL Expires **Stale Cache Until TTL=0**

DNS has no global "flush cache" push. Any recursive resolver that looked up `www` at 08:00 cached `203.0.113.10` until 08:00 the next day, while a resolver with a cold cache fetches `203.0.113.50` immediately. Always drop TTL to `60`–`300` seconds at least 24 hours *before* a migration.

---

<a id="11-http-basics"></a>

## 11. HTTP: Requests, Responses and Caching

### Theory

- **Standard** `RFC 9110 (Semantics)` <!-- great -->
- **Ports** `80 (HTTP), 443 (HTTPS)` <!-- good -->
- **State** `Stateless (cookies/tokens add state)` <!-- ok -->

**HTTP (Hypertext Transfer Protocol, RFC 9110)** is the request/response language of the web and most APIs. Every request carries a method, target path, headers, and optional body; every response returns a 3-digit status code, headers, and optional body.

1. **Core methods & guarantees**:
   1. **`GET`**: fetch a resource. **Safe** (no state change) and **idempotent** (repeating it has the same effect) and cacheable.
   2. **`POST`**: create a resource or submit an action (booking a bike). Neither safe nor idempotent — retrying a `POST` can double-book unless you pass an idempotency key.
   3. **`PUT` / `DELETE`**: replace or delete a resource. Not safe, but **idempotent** (safe to retry on timeout).
   4. **`HEAD` / `OPTIONS`**: headers only / capability discovery (CORS preflight).
2. **Status code classes**:
   1. **`2xx` Success**: `200 OK`, `201 Created`, `204 No Content`.
   2. **`3xx` Redirection / Cache**: `301 Moved Permanently`, `302/307 Temporary`, `304 Not Modified` (use your cached copy).
   3. **`4xx` Client error**: `400 Bad Request`, `401 Unauthorized` (who are you?), `403 Forbidden` (known, not allowed), `404 Not Found`, `429 Too Many Requests`.
   4. **`5xx` Server error**: `500 Internal Server Error`, `502 Bad Gateway` (upstream unreachable/invalid), `503 Service Unavailable`, `504 Gateway Timeout`.
3. **Statelessness & persistence**: HTTP itself forgets you between requests; servers track sessions via `Set-Cookie` / `Cookie` or `Authorization: Bearer` headers. HTTP/1.1 keeps the underlying TCP socket open by default (`Connection: keep-alive`) so multiple requests avoid repeating TCP + TLS handshakes.
4. **HTTP Caching** (the fastest request is one you never send):
   1. **Freshness**: `Cache-Control: public, max-age=60` lets browsers and CDNs reuse the response for 60 seconds without touching the origin.
   2. **Validation**: once stale, the client sends `If-None-Match: "bikes-v4"` (the `ETag` fingerprint). If unchanged, the server replies `304 Not Modified` with an empty body — saving bandwidth.

> **Diagram:** `net-http-caching` — HTTP Request/Response Cycle with Cache-Control Freshness & ETag Validation. Request 1 → `200 OK` (`max-age=60, ETag "v4"`); within 60s → local cache hit; after 60s → `If-None-Match` → `304 Not Modified`.

> **Analogy** 🎬
>
> **Picture it — a restaurant chalkboard menu**
>
> `max-age=60` is a note saying "prices are good for the next hour — don't bother asking." After an hour, `If-None-Match: "bikes-v4"` asks "Still menu v4?" If yes, the waiter just nods (`304`) instead of reading the whole menu aloud again.

> **Interactive animation:** `t11-http-cache-flow`

```bash
# Live HTTP/1.x response with Cache-Control and ETag (verified with curl 8.5.0)
curl -sSi http://127.0.0.1:41289/bikes.json
# HTTP/1.0 200 OK
# Content-Type: application/json
# Cache-Control: public, max-age=60
# ETag: "bikes-v4"
# Content-Length: 39
#
# {"shop": "Lantern Cycles", "bikes": 14}
```

- **Strength — Simple, cacheable, universal.** Every proxy, CDN, browser, and CLI speaks HTTP cleanly.
- **Weakness — HTTP/1.1 head-of-line blocking.** Only one request/response can be in flight at a time per TCP connection, forcing browsers to open up to 6 parallel TCP connections per origin — solved by HTTP/2 and HTTP/3 ([topic 21](#21-http2-quic-http3)).

> **Warning**
>
> Never set `Cache-Control: public` on personalised responses (like Dora's booking receipt containing her email). Shared caches (CDNs/proxies) will serve Dora's receipt to the next visitor — use `Cache-Control: private, no-store` for sensitive data.

Go deeper: [HTTP Basics](networking-course.html#19-http-basics) and [HTTP Caching](networking-course.html#66-http-caching) in the full course.

### Questions

1. A payment proxy times out waiting for `POST /bookings` to reply. Should the proxy automatically retry the request? What about `GET /bikes.json` or `PUT /bikes/42/status`?

```text
1. GET  /bikes.json           (read catalogue)
2. POST /bookings             (charge card & create booking)
3. PUT  /bikes/42/status      (set status = "rented")
```

#### 1. Retry Idempotent Methods Only (`GET`, `PUT`); Guard `POST` with an Idempotency Key **Idempotency Rule**

1. **`GET` and `PUT`** are idempotent by RFC 9110: retrying after a timeout leaves the server in the same state, so automatic retry is safe.
2. **`POST`** is *not* idempotent: the first request may have already charged Dora's card before the response timed out. Never blindly retry `POST` unless the API enforces a client-generated `Idempotency-Key` header.

---

<a id="12-tls-https-basics"></a>

## 12. TLS and HTTPS: Encryption and Identity

### Theory

- **Standard** `TLS 1.3 (RFC 9846, Jul 2026)` <!-- great -->
- **Handshake** `1 RTT (on top of TCP)` <!-- good -->
- **Three guarantees** `Confidentiality, Integrity, Auth` <!-- ok -->

Plain HTTP crosses Wi-Fi, ISP routers, and hosting switches in cleartext — anyone along the path can read passwords or inject ads. **HTTPS** runs HTTP inside **TLS (Transport Layer Security)**, currently **TLS 1.3** (RFC 9846, which updated RFC 8446 and obsoleted TLS 1.2).

1. **Three security properties TLS provides**:
   1. **Confidentiality** (symmetric AEAD encryption like AES-GCM or ChaCha20-Poly1305): eavesdroppers see only ciphertext.
   2. **Integrity**: tampering with a single bit breaks the authentication tag and kills the connection.
   3. **Authentication**: an **X.509 certificate** signed by a trusted **Certificate Authority (CA)** proves you are talking to the real `www.lanterncycles.example`, not an impostor on coffee-shop Wi-Fi.
2. **How the TLS 1.3 handshake works in 1 RTT**:
   1. **ClientHello**: browser sends supported ciphers, the hostname via **SNI** (Server Name Indication, so one IP can host many sites), and its ephemeral **ECDHE key share** right in message 1.
   2. **ServerHello + Encrypted Extensions + Certificate + Finished**: server picks a cipher, sends its own ECDHE key share — both sides now derive the shared session keys — and immediately encrypts its certificate and signature proving it owns the private key matching `www.lanterncycles.example`.
   3. **Client Finished + HTTP GET**: browser verifies the certificate chain up to a root CA in its OS/browser trust store, checks the hostname (`SAN`) and expiry dates, and sends the encrypted HTTP request.
3. **Why both asymmetric and symmetric crypto?** Public-key crypto (ECDHE + RSA/ECDSA signatures) solves key exchange and identity without a pre-shared password, then hands off to fast symmetric encryption for bulk traffic.

> **Diagram:** `net-tls13-handshake` — TLS 1.3 Completes Key Exchange & Server Authentication in 1 RTT. ClientHello (+SNI, ECDHE share) → ServerHello + encrypted Cert/Verify/Finished → Client Finished + Encrypted HTTP GET.

> **Analogy** 🎬
>
> **Picture it — a passport check + mixing private paint**
>
> First, the server shows a government-stamped passport (CA-signed certificate) matching the domain name you typed. At the same time, both sides mix public and secret colours (ECDHE) to create a unique padlock key that even someone watching the whole exchange cannot reproduce.

> **Interactive animation:** `t12-tls-handshake`

```bash
# Generate and inspect a TLS leaf certificate's SAN and validity dates (verified on OpenSSL 3.0.13)
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 \
  -keyout /tmp/lc.key -out /tmp/lc.crt -days 90 -nodes \
  -subj "/CN=www.lanterncycles.example" \
  -addext "subjectAltName=DNS:www.lanterncycles.example,DNS:lanterncycles.example" 2>/dev/null
openssl x509 -in /tmp/lc.crt -noout -subject -ext subjectAltName -dates
# subject=CN = www.lanterncycles.example
# X509v3 Subject Alternative Name:
#     DNS:www.lanterncycles.example, DNS:lanterncycles.example
# notBefore=Dec 31 11:29:23 2026 GMT
# notAfter=Mar 31 11:29:23 2027 GMT
```

- **Strength — Fast, forward-secret by default.** TLS 1.3 drops weak ciphers, halves handshake latency vs TLS 1.2 (1 RTT vs 2 RTT), and guarantees that leaking a server's private key tomorrow cannot decrypt recorded past traffic.
- **Weakness — Operational outages from expiry or missing intermediates.** An expired cert or omitted intermediate certificate immediately blocks all browsers with a hard error.

> **Warning**
>
> HTTPS encrypts the **path, headers, cookies, and body** — it does **not** hide the destination IP address or the **SNI** hostname (unless Encrypted Client Hello / ECH is deployed). ISPs can still see *which domain* you connected to, just not which page you read.

Go deeper: [TLS and HTTPS Basics](networking-course.html#20-tls-https-basics) and [The TLS 1.3 Handshake in Depth](networking-course.html#70-tls-handshake-in-depth) in the full course.

### Questions

1. A browser connects to `https://www.lanterncycles.example` and fails with `ERR_CERT_COMMON_NAME_INVALID` even though the certificate is signed by a valid CA and has not expired. What is wrong?

```text
Requested URL: https://www.lanterncycles.example/bikes
Cert SAN:      DNS:lanterncycles.example
```

#### 1. The Certificate's SAN List Does Not Match the Requested Hostname **SAN Mismatch**

Modern browsers validate hostnames strictly against the **Subject Alternative Name (SAN)** extension. A cert covering only `lanterncycles.example` does **not** match `www.lanterncycles.example`. Re-issue the certificate with both `lanterncycles.example` and `www.lanterncycles.example` in SAN (or a wildcard `*.lanterncycles.example`).

<a id="13-firewall-basics"></a>

## 13. Firewalls and Packet Filtering Basics

### Theory

- **Posture** `Default-deny inbound` <!-- great -->
- **Modes** `Stateless vs Stateful (conntrack)` <!-- good -->
- **Linux engine** `nftables (replaces iptables)` <!-- ok -->

A **firewall** sits on a host or network boundary and decides whether each packet is allowed (`accept`), silently discarded (`drop`), or bounced back with an error (`reject`).

1. **Stateless packet filter** (e.g. cloud NACLs, router ACLs): evaluates every single packet in isolation against an ordered list of 5-tuple rules (`src IP, dst IP, proto, src port, dst port`). Because it has no memory, you must explicitly write *both* outbound rules and inbound return-traffic rules (for ephemeral ports `32768–60999`).
2. **Stateful firewall** (e.g. Linux `nftables` with `ct state`, cloud Security Groups, shop router firewall): tracks active connections in a **connection-tracking table (`conntrack`)**. When Asha opens an outbound HTTPS connection, the firewall automatically allows the matching return packets (`ct state established,related accept`) without opening ephemeral ports to the Internet.
3. **Default-deny inbound**: list only the ports a server intentionally exposes (e.g. `443` HTTPS and `22` SSH from admin IPs), and drop everything else at the bottom.
4. **DROP vs REJECT**:
   1. **`drop`** sends no reply — useful on public Internet perimeters so port scans stall, though it makes legitimate debugging slower (hangs until timeout).
   2. **`reject`** immediately returns ICMP Administratively Prohibited or TCP `RST` — much kinder inside internal LANs because apps fail fast instead of hanging for 30 seconds.
5. **L3/L4 Firewall vs L7 WAF**: a packet firewall inspects IPs and ports only (it cannot tell a good `GET /bikes` from a SQL injection attack on port 443); a **WAF (Web Application Firewall)** terminates TLS and inspects HTTP paths, headers, and bodies.

> **Diagram:** `net-stateful-firewall` — Stateful Firewall Checks conntrack First, Then Ordered Rules, Then Default Drop. Incoming packet → `established/related`? → Accept; else check port 443/22 rules → Default `drop`.

> **Analogy** 🎬
>
> **Picture it — a club bouncer with a hand-stamp list**
>
> A stateless bouncer checks ID and guest-list rules every time anyone walks in or out. A stateful bouncer remembers who walked out from inside (hand stamp = `conntrack`) and lets their reply right back in while blocking strangers at the door.

> **Interactive animation:** `t13-firewall-eval`

```ini
# Clean default-deny Linux nftables host firewall for www.lanterncycles.example
table inet filter {
    chain input {
        type filter hook input priority 0; policy drop;
        iif "lo" accept
        ct state established,related accept
        ip protocol icmp accept
        ip6 nexthdr icmpv6 accept
        tcp dport 443 accept
        tcp dport 22 ip saddr 198.51.100.7 accept
    }
}
```

- **Strength — Tiny rule sets, strong baseline.** Stateful tracking plus default-deny stops unpatched background services from accidentally being exposed.
- **Weakness — `conntrack` table exhaustion.** Under a flood of fake connections, a stateful firewall's state table can fill up and drop valid traffic ([topic 26](#26-vpns-attacks-zero-trust)).

> **Warning**
>
> **Rule order matters** — firewalls evaluate top to bottom and stop at the **first match**. Putting a broad `drop` above an `accept` silently shadows the allow rule. And never lock yourself out over SSH without `ct state established,related accept` first!

Go deeper: [Firewall Basics](networking-course.html#21-firewalls-basics) and [Firewalls in Depth](networking-course.html#76-firewalls-in-depth) in the full course.

### Questions

1. Chen adds a rule on `www.lanterncycles.example` allowing `tcp dport 443 accept` and sets the input chain policy to `drop`, forgetting `ct state established,related accept`. Inbound HTTPS works, yet `apt update` on the server hangs. Why?

```text
Outbound: server:48120 -> archive.ubuntu.com:443 (SYN)   [output policy: accept]
Inbound:  archive.ubuntu.com:443 -> server:48120 (SYN-ACK) [input policy: drop!]
```

#### 1. Return Packets Arrive on an Ephemeral Port and Hit Default Drop **Missing Established Rule**

The server's outbound `SYN` leaves freely, but the remote server's `SYN-ACK` comes back to destination port `48120` (not `443`). Without `ct state established,related accept`, the inbound `drop` policy kills every reply to the server's own outbound connections.

---

<a id="14-opening-a-web-page"></a>

## 14. End-to-End: Opening a Web Page

### Theory

- **Cold load** `~3 RTTs (DNS + TCP + TLS + HTTP)` <!-- great -->
- **Warm load** `1 RTT (reused conn) or 0 RTT (cache)` <!-- good -->
- **Layers used** `All 5 (Physical through HTTP)` <!-- ok -->

This topic stitches **Units 1–4** into one continuous trace: what actually crosses the wire when Dora sits in the Lantern Cycles shop on Wi-Fi (`192.168.10.37`) and opens `https://www.lanterncycles.example/bikes.json` with an empty cache?

1. **Step 1 — Get onto the local network (DHCP + ARP)**: if freshly joined, Dora's device runs DHCP (**DORA**) to get IP `192.168.10.37/24`, default gateway `192.168.10.1`, and DNS resolver. It runs **ARP** to learn the shop router's MAC (`00:00:5e:00:53:01`).
2. **Step 2 — Resolve the name (DNS, UDP 53)**: her browser sends a recursive DNS query for `www.lanterncycles.example`. The resolver walks Root → `.example` → `ns1.quayside.example` and returns `A 203.0.113.10` (TTL `300s`).
3. **Step 3 — Route & NAT + TCP 3-way handshake (1 RTT, ~24 ms)**:
   1. Her OS checks `203.0.113.10` against `192.168.10.0/24` (off-subnet) and wraps a TCP `SYN` (to port `443`) in an Ethernet frame addressed to the router's MAC.
   2. The shop router performs **SNAT/PAT** (`192.168.10.37:47628 -> 198.51.100.7:51204`) and forwards via NorthLine (`198.51.100.1`) → Quayside (`192.0.2.2`) → `203.0.113.10`.
   3. `SYN` → `SYN-ACK` → `ACK` completes in **1 RTT**.
4. **Step 4 — TLS 1.3 handshake (1 RTT, ~24 ms)**: browser sends `ClientHello` (with SNI `www.lanterncycles.example` and ECDHE share); server returns `ServerHello`, encrypted certificate, and `Finished`. Browser validates the cert chain and SAN.
5. **Step 5 — HTTP request & response (1 RTT, ~24 ms)**: browser sends encrypted `GET /bikes.json HTTP/1.1` (or HTTP/2); server sends `200 OK` with `Cache-Control: public, max-age=60` and the JSON body. Total cold-load time before first byte ≈ `DNS + 3 × RTT` (~100 ms); subsequent requests reuse the open TLS/TCP socket in **1 RTT** (24 ms).

> **Diagram:** `net-open-webpage-e2e` — Every Packet Behind One URL: DHCP/ARP → DNS → TCP (1 RTT) → TLS 1.3 (1 RTT) → HTTP GET (1 RTT). Sequence diagram from Dora's browser through Shop Router (NAT) and Resolver to `www.lanterncycles.example`.

> **Analogy** 🎬
>
> **Picture it — a relay race across 5 layers**
>
> DHCP gives you your track lane; DNS looks up the stadium address; IP + ARP drive you to the gate; TCP knocks and confirms the line is open; TLS checks IDs and locks the room; HTTP finally asks for the bikes list.

> **Interactive animation:** `t14-webpage-journey`

```bash
# Measure each phase (DNS, TCP connect, TLS, first byte) with curl -w
curl -sS -o /dev/null -w \
  "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s\n" \
  http://127.0.0.1:41289/bikes.json
# dns=0.000112s tcp=0.000384s tls=0.000000s ttfb=0.000918s
```

- **Strength — One mental model explains every browser error.** Every error message maps cleanly to one step in this chain (`DNS_PROBE_FINISHED_NXDOMAIN` = Step 2, `ERR_CONNECTION_TIMED_OUT` = Step 3, `ERR_CERT_DATE_INVALID` = Step 4, `502 Bad Gateway` = Step 5).
- **Weakness — Serial handshakes multiply latency on mobile links.** On a 120 ms cellular link, 3+ cold RTTs mean almost half a second before the first HTML byte arrives — motivating QUIC/HTTP/3 ([topic 21](#21-http2-quic-http3)).

> **Key idea**
>
> Keep this 5-step ladder memorised (**Link/IP → DNS → TCP → TLS → HTTP**). It is both the top interview question in networking and the exact troubleshooting checklist for production outages.

Go deeper: [What Happens When You Open a Web Page](networking-course.html#22-opening-a-web-page) in the full course.

### Questions

1. Dora gets `ERR_CONNECTION_RESET` on `https://www.lanterncycles.example`, while `ping 203.0.113.10` succeeds in 24 ms and `dig www.lanterncycles.example` returns `203.0.113.10`. Which step of the ladder failed, and which steps are already proven healthy?

```text
Proven healthy: Link/IP, Routing, NAT, DNS (all succeeded)
Symptom:        TCP/TLS connection abruptly reset by peer or middlebox
```

#### 1. Layers 1–3 and DNS Are Healthy; Fault Is at TCP/TLS or Firewall **Isolate Step 3–4**

Because `dig` resolved the right IP and `ping` got replies from `203.0.113.10`, Wi-Fi, DHCP, ARP, routing, NAT, and DNS all work. The failure is in **Step 3 or Step 4**: a firewall/proxy injecting a `TCP RST`, a server crashing during TLS handshake, or a TLS version/SNI rejection. Test next with `curl -v https://www.lanterncycles.example`.

---

<a id="15-everyday-troubleshooting"></a>

## 15. Everyday Network Troubleshooting

### Theory

- **Method** `Bottom-up layer isolation` <!-- great -->
- **Core CLI** `ip, ping, traceroute, ss, dig, curl` <!-- good -->
- **Rule #1** `Never guess; divide in half` <!-- ok -->

When a site "is down", beginners reboot routers or edit config files at random. Experienced engineers run five 2-second commands bottom-up through the layers to pinpoint the exact broken hop in under a minute.

1. **Step 1 — Local interface & IP (Layer 1–3)**: `ip -br addr` and `ip route show`. Check: is the link `UP`? Do I have a real IP (not `169.254.x.x`)? Is there a `default via ...` route?
2. **Step 2 — Gateway & remote IP reachability (ICMP)**: `ping -c 3 192.168.10.1` (shop gateway), then `ping -c 3 203.0.113.10` (remote IP).
   1. Gateway fails → Wi-Fi/cable/switch/ARP problem.
   2. Gateway succeeds, remote IP fails → ISP/routing/firewall problem; run `traceroute -n 203.0.113.10` (or `mtr`) to see *which hop* stops answering.
3. **Step 3 — Name resolution (DNS)**: `dig +short www.lanterncycles.example`. If IP ping works but the domain fails, it is 100% DNS (broken resolver, expired domain, or wrong `A` record).
4. **Step 4 — Listening port & TCP/TLS handshake**:
   1. On the server: `ss -tlnp` confirms the process is actually listening on `0.0.0.0:443` (not just `127.0.0.1:443`!).
   2. From the client: `curl -v https://www.lanterncycles.example` reveals DNS, TCP connect (`refused` vs `timed out`), TLS cert details, and HTTP status code in one shot.
5. **ICMP caveat**: a `* * *` hop in the middle of `traceroute` does **not** mean packet loss if later hops answer cleanly — many core routers simply deprioritise or drop ICMP Time Exceeded replies while still forwarding real traffic at full speed.

> **Diagram:** `net-troubleshoot-ladder` — 5-Step Bottom-Up Isolation Decision Tree: Find the Broken Layer Fast. `ip addr/route` → `ping gateway` → `ping remote IP` → `dig name` → `ss / curl -v` → exact culprit in green.

> **Analogy** 🎬
>
> **Picture it — binary search on a string of lights**
>
> Instead of replacing every bulb from memory, check the power outlet (interface), the extension cord (gateway), the address book (DNS), the doorbell (TCP port), and whether anyone is home (`ss -tlnp` / HTTP).

> **Interactive animation:** `t15-troubleshoot-flow`

```bash
# Quick 4-command bottom-up check on Linux 6.18.65
ip -br addr | head -n 2
# lo               UNKNOWN        127.0.0.1/8 ::1/128
# enp0s3           UP             192.168.0.2/30 fe80::ff:fe00:1/64

ip route get 203.0.113.10
# 203.0.113.10 via 192.168.0.1 dev enp0s3 src 192.168.0.2 uid 1001

ss -tln | head -n 3
# State  Recv-Q Send-Q Local Address:Port Peer Address:Port
# LISTEN 0      0         127.0.0.53:53        0.0.0.0:*
# LISTEN 0      0         127.0.0.54:53        0.0.0.0:*
```

- **Strength — Works identically on laptops, VMs, and containers.** Five built-in commands diagnose 90% of real outages.
- **Weakness — ICMP can be blocked.** When a cloud host blocks ping, test TCP directly with `nc -zv <host> 443` or `curl -v`.

> **Warning**
>
> One of the most common server bugs: your app works via `curl http://localhost:8080` on the server itself, yet fails from every other machine. Run `ss -tln` — if it shows `127.0.0.1:8080` instead of `0.0.0.0:8080` or `[::]:8080`, the app is bound only to loopback.

Go deeper: [ICMP, Ping and Traceroute](networking-course.html#14-icmp-ping-traceroute) and [Everyday Troubleshooting](networking-course.html#23-everyday-troubleshooting) in the full course.

### Questions

1. Asha says "the internet is down". Chen runs three tests on her laptop: `ping 192.168.10.1` succeeds (`0.4 ms`), `ping 203.0.113.10` succeeds (`24 ms`), `curl https://www.lanterncycles.example` fails with `Could not resolve host`. What is broken?

```text
Test 1: ping 192.168.10.1              -> OK (0.4 ms)
Test 2: ping 203.0.113.10              -> OK (24 ms)
Test 3: curl https://www.lanterncycles.example -> Could not resolve host
```

#### 1. DNS Resolution Failed (Layers 1–3 and Internet Connectivity Are Fine) **DNS Fault**

Because pinging `203.0.113.10` succeeded, Wi-Fi, gateway, NAT, and NorthLine ISP routing are all healthy. Only **DNS** is broken: check `/etc/resolv.conf` (wrong/dead resolver IP), test `dig @1.1.1.1 www.lanterncycles.example`, and verify UDP/TCP port 53 isn't blocked.

---

<a id="advanced"></a>

## Advanced

How real networks scale, stay fast, stay secure, and survive failures: switched fabrics, MTU mechanics, OSPF and BGP, TCP congestion control, HTTP/2 and QUIC/HTTP/3, DNSSEC, PKI, proxies/CDNs, VPNs, cloud and Kubernetes networking, packet capture, and capacity design.

<a id="unit-5"></a>

## Unit 5 — Switching, IP Internals and Internet Routing

Where it fits: going beneath the basic LAN and routing table of Units 1–2 to see how multi-segment switches prevent loops, how packets fit across tunnels, and how routers discover paths automatically across buildings and across the entire Internet.

---

<a id="16-vlans-stp-lag"></a>

## 16. VLANs, Spanning Tree and Link Aggregation

### Theory

- **VLAN tag** `IEEE 802.1Q (4 bytes, 12-bit ID)` <!-- great -->
- **Loop guard** `RSTP (802.1w, ~1s failover)` <!-- good -->
- **Bonding** `LACP (802.3ad / 802.1AX)` <!-- ok -->

A single flat switch puts the shop till, Asha's laptop, and random customer phones on Guest Wi-Fi into the same broadcast domain — one compromised phone could sniff or attack the till. Enterprise switching solves segmentation, loop safety, and link redundancy at Layer 2.

1. **VLANs (IEEE 802.1Q)**: split one physical switch into multiple isolated virtual LANs by inserting a 4-byte tag (containing a 12-bit VLAN ID, `1–4094`) into the Ethernet header.
   1. **Access port**: faces an end device (till on **VLAN 10** `192.168.10.0/24`; guest AP on **VLAN 20** `192.168.20.0/24`). Frames on the wire are untagged; the switch tags them internally.
   2. **Trunk port**: joins two switches (or a switch to the shop router) and carries *multiple* VLANs over one cable, keeping their 802.1Q tags intact.
   3. Devices on VLAN 10 and VLAN 20 **cannot talk directly** at Layer 2 — traffic must pass through a Layer 3 router (or L3 switch) where firewall rules enforce policy.
2. **Switching loops & Spanning Tree (RSTP, IEEE 802.1w)**:
   1. Ethernet frames have **no TTL**. If you plug two cables between two switches for redundancy without loop protection, a single broadcast frame circles forever, doubling into a **broadcast storm** that kills the LAN in milliseconds.
   2. **RSTP** elects one **Root Bridge** (lowest bridge ID) via BPDU messages and automatically puts redundant links into a **Blocking/Discarding** state, leaving a loop-free tree. If the active cable is cut, RSTP unblocks the backup link in ~1–2 seconds.
3. **Link Aggregation (LACP, IEEE 802.1AX)**: bundles 2–8 parallel cables between two switches (or a switch and a server) into one logical link. It gives **active-active redundancy** and higher *aggregate* bandwidth — though any single TCP flow is hashed onto one physical cable so packets stay in order.

> **Diagram:** `net-vlans-stp-lag` — 802.1Q Trunks Separate Staff (VLAN 10) & Guest (VLAN 20); RSTP Blocks Redundant Loops. Two switches joined by a trunk carrying VLAN 10 + 20, one RSTP-blocked backup link, and L3 router enforcing isolation.

> **Analogy** 🎬
>
> **Picture it — coloured wristbands on one shared bus**
>
> Access ports hand staff blue wristbands (VLAN 10) and guests orange wristbands (VLAN 20). Both ride the same trunk cable between switches, never mixing unless they go through the security gate (router). RSTP closes one bridge gate so traffic never drives in circles.

> **Interactive animation:** `t16-vlan-stp`

```bash
# Inspect 802.1Q VLAN sub-interfaces on a Linux router (iproute2 syntax)
ip -d link show type vlan
# 4: eth0.10@eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500
#     vlan protocol 802.1Q id 10 <REORDER_HDR>
# 5: eth0.20@eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500
#     vlan protocol 802.1Q id 20 <REORDER_HDR>
```

- **Strength — Strong L2 isolation and resilience without extra hardware.** One managed switch safely hosts staff, guests, VoIP, and cameras.
- **Weakness — STP wastes half your redundant links.** Modern data centres avoid large L2 STP domains altogether and run L3 ECMP routing instead ([topic 27](#27-datacentre-cloud-k8s)).

> **Warning**
>
> **VLAN mismatch on a trunk** (forgetting to allow VLAN 20 on an uplink, or mismatched native VLANs) causes silent black-holing or accidental VLAN hopping. Always tag all non-default VLANs explicitly on trunks.

Go deeper: [Switching Loops and Spanning Tree](networking-course.html#26-loops-and-spanning-tree), [VLANs and Trunks](networking-course.html#27-vlans-and-trunks) and [Link Aggregation](networking-course.html#28-link-aggregation-and-switch-hardening) in the full course.

### Questions

1. Chen bonds two 1 Gbps cables with LACP between the shop switch and a backup server. When Asha copies one single huge file via SCP, why does throughput top out at 1 Gbps instead of 2 Gbps?

```text
LACP bond: 2 × 1 Gbps links (2 Gbps total)
Traffic:   1 single TCP flow (192.168.10.37:51000 -> 192.168.10.80:22)
```

#### 1. LACP Hashes Each Flow to One Physical Link to Prevent Reordering **Per-Flow 1 Gbps Cap**

If LACP sprayed packets of the *same* TCP connection across both cables, packets would arrive out of order and trigger TCP duplicate ACKs and slowdowns. LACP hashes the flow (MAC/IP/port tuple) onto one member link, so one flow gets 1 Gbps while *two or more* concurrent flows use the full 2 Gbps.

---

<a id="17-mtu-fragmentation-icmp"></a>

## 17. MTU, Path MTU Discovery, Fragmentation and ICMP

### Theory

- **Ethernet MTU** `1,500 bytes` <!-- great -->
- **TCP MSS (IPv4/v6)** `1,460 B / 1,440 B` <!-- good -->
- **VPN / Tunnel MTU** `~1,420 B (WireGuard)` <!-- ok -->

Every link has a maximum payload size it can carry in one frame — its **MTU (Maximum Transmission Unit)**, normally **1,500 bytes** on Ethernet. When a packet crosses a tunnel (PPPoE, WireGuard, IPsec, VXLAN) that adds extra outer headers, the usable MTU shrinks (e.g. `1,420` bytes for WireGuard).

1. **MTU vs MSS**:
   1. **MTU** is the maximum Layer 3 IP packet size (`IP header + TCP header + data`).
   2. **MSS (Maximum Segment Size)** is the TCP payload size advertised during the `SYN` handshake: `MSS = MTU - IP header - TCP header`. On standard Ethernet: `1500 - 20 - 20 = 1,460 B` (IPv4) or `1500 - 40 - 20 = 1,440 B` (IPv6).
2. **Fragmentation**: splitting an oversized IP packet into pieces. In **IPv4**, routers *could* fragment packets unless the **`DF` (Don't Fragment)** flag is set (modern OSes set `DF=1` on almost all TCP traffic). In **IPv6**, routers **never** fragment — only the sender may. Fragmentation is fragile: losing one fragment loses the whole packet, and firewalls often drop non-first fragments because they lack TCP/UDP port headers.
3. **Path MTU Discovery (PMTUD)**:
   1. Sender transmits with `DF=1` at 1,500 B.
   2. When a tunnel router with MTU 1,420 B cannot fit the packet, it drops it and returns **ICMP Type 3 Code 4 ("Fragmentation Needed, Next-Hop MTU = 1420")** (or **ICMPv6 Packet Too Big**).
   3. Sender lowers its cached path MTU for that destination to 1,420 B and retransmits smaller segments.
4. **PMTUD Black Hole** — one of the sneakiest bugs in networking: if an overzealous firewall along the path **drops ICMP "Fragmentation Needed"**, small packets (ping, TCP SYN, TLS ClientHello) succeed, yet the moment a large certificate or data packet (1,500 B) is sent, the connection **stalls forever**! Fix: allow ICMP Type 3 Code 4 / ICMPv6 Type 2, and apply **TCP MSS clamping** on VPN routers (`1,420 - 40 = 1,380 B`).

> **Diagram:** `net-mtu-pmtud` — PMTUD Black Hole vs Working ICMP Next-Hop MTU Feedback. 1500 B packet hits 1420 B WireGuard tunnel → ICMP "Need Frag (MTU 1420)" → sender shrinks to 1420 B (green) vs blocked ICMP → silent stall (red).

> **Analogy** 🎬
>
> **Picture it — a low bridge ahead**
>
> Your delivery lorry is 1,500 mm tall (`DF=1`). At a 1,420 mm bridge (VPN tunnel), the bridge guard waves a sign saying "Max 1,420 mm!" (ICMP Fragmentation Needed) so you repack smaller vans. If a firewall hides that sign, your lorries keep crashing silently at the bridge while tiny motorbikes (`ping`, `SYN`) zip right through.

> **Interactive animation:** `t17-pmtud-tunnel`

```bash
# Test exact Path MTU using ping with Don't Fragment (-M do) on Linux
# Payload 1472 + 20 B IP + 8 B ICMP = 1500 B total packet
ping -c 1 -M do -s 1472 127.0.0.1 | head -n 2
# PING 127.0.0.1 (127.0.0.1) 1472(1500) bytes of data.
# 1480 bytes from 127.0.0.1: icmp_seq=1 ttl=64 time=0.039 ms
```

- **Strength — Zero fragmentation overhead when PMTUD works.** Every link runs at its largest clean packet size.
- **Weakness — Broken ICMP breaks large transfers while ping works.** Always suspect MTU whenever "small requests work but large uploads/TLS hang over VPN."

> **Warning**
>
> Never write a blanket `drop icmp` firewall rule. Always permit **ICMP Destination Unreachable / Fragmentation Needed** (IPv4 Type 3 Code 4) and **ICMPv6 Packet Too Big** (Type 2).

Go deeper: [The IPv4 Header, Fragmentation and Path MTU](networking-course.html#32-ipv4-header-fragmentation-mtu) and [ICMP in Depth](networking-course.html#34-icmp-in-depth) in the full course.

### Questions

1. Over Lantern Cycles' WireGuard VPN (MTU `1,420` bytes) to the Mill Lane workshop, Bilal can `ssh` in and run `ls`, but running `cat bigfile.log` freezes the terminal immediately. What is the TCP MSS limit, and why did `ls` work?

```text
WireGuard tunnel MTU: 1,420 bytes (IPv4 inside)
Small packets (SYN, keystrokes, short ls): ~60–200 bytes -> pass fine
Large packets (cat bigfile.log):           1,500 bytes   -> silently dropped
```

#### 1. PMTUD Black Hole — Clamp TCP MSS to 1,380 Bytes **1420 - 40 = 1380**

Small packets fit inside the 1,420-byte tunnel easily; `cat bigfile.log` sends full 1,500-byte packets with `DF=1` that get dropped at the tunnel while the ICMP "Fragmentation Needed" reply is blocked. Fix by permitting ICMP Type 3 Code 4 and clamping TCP MSS on the VPN router to `1420 - 20 (IPv4) - 20 (TCP) = 1,380` bytes.

---

<a id="18-ospf-and-bgp"></a>

## 18. Interior Routing (OSPF) and Internet Routing (BGP)

### Theory

- **Inside one org (IGP)** `OSPF (link-state, Dijkstra)` <!-- great -->
- **Between orgs (EGP)** `BGP-4 (RFC 4271, TCP 179)` <!-- good -->
- **Hijack defence** `RPKI ROAs (RFC 6811 / 9582)` <!-- ok -->

Static routes work for Lantern Cycles' tiny shop, but an ISP or enterprise with hundreds of routers cannot edit tables by hand whenever a fibre cut happens. Dynamic routing protocols split into two worlds: **inside** one organisation (IGP) and **between** independent organisations across the Internet (EGP).

1. **OSPF (Open Shortest Path First, RFC 2328) — Interior Gateway Protocol (IGP)**:
   1. **Link-state algorithm**: every router discovers its neighbours, floods Link-State Advertisements (LSAs) describing its links and bandwidth costs, builds an identical topology map of the network, and runs **Dijkstra's shortest-path algorithm** to compute loop-free routes.
   2. **Fast convergence**: when a link fails, routers flood one tiny LSA and recompute in under a second. Large networks split into **areas** anchored on backbone **Area 0**.
   3. Contrast with legacy **distance-vector** protocols (like RIP), which only tell neighbours "distance to X" and suffer slow convergence and count-to-infinity loops.
2. **BGP-4 (Border Gateway Protocol, RFC 4271) — Exterior Gateway Protocol (EGP)**:
   1. The glue of the entire Internet. Every independent network (ISP, cloud, CDN) is an **Autonomous System (AS)** with an ASN (NorthLine `AS64500`, Quayside Hosting `AS64510`).
   2. **Path-vector & policy-driven**: BGP runs over **TCP port 179** and advertises IP prefixes along with an **`AS_PATH`** (list of ASNs traversed, preventing loops) and policy attributes — not just shortest speed!
   3. **Best-path tie-breakers** (top four): highest **`LOCAL_PREF`** (business/outbound policy — prefer customer routes over free peers over paid transit) → shortest **`AS_PATH`** → lowest origin type → lowest **`MED`** (hint from a neighbour on which entry link to prefer).
   4. **eBGP** links different ASNs; **iBGP** distributes external routes inside one AS.
3. **BGP Security — Hijacks, Leaks and RPKI**:
   1. Classic BGP trusts every neighbour's announcements. A typo (**route leak**) or attacker (**BGP hijack**) announcing a more-specific prefix (e.g. `203.0.113.0/24` instead of `/23`) pulls global traffic away via longest-prefix match!
   2. **RPKI (Resource Public Key Infrastructure, RFC 6811 / 9582)**: prefix holders publish cryptographically signed **ROAs (Route Origin Authorizations)** stating which ASN may originate their prefix (and its `maxLength`). Routers validate announcements as **`Valid`**, **`Invalid`** (drop!), or **`NotFound`**.

> **Diagram:** `net-ospf-vs-bgp` — OSPF Optimises Shortest Link Cost Inside One AS; BGP Routes by Policy & AS_PATH Between ASes. Left: OSPF Area 0 topology (Dijkstra cost); Right: `AS64500` (NorthLine) ↔ `AS64510` (Quayside) eBGP + RPKI ROA check.

> **Analogy** 🎬
>
> **Picture it — GPS inside a campus vs airline alliances between countries**
>
> OSPF is a campus map where everyone knows every footpath and picks the fastest route. BGP is international flights between airlines: you choose routes by business contracts (`LOCAL_PREF`), fewest layovers (`AS_PATH`), and passport checks (`RPKI ROA`) rather than raw air miles.

> **Interactive animation:** `t18-bgp-rpki`

```ini
# FRRouting (FRR) eBGP peer snippet at Quayside Hosting (AS64510 -> NorthLine AS64500)
router bgp 64510
  neighbor 192.0.2.1 remote-as 64500
  address-family ipv4 unicast
    network 203.0.113.0/24
  exit-address-family
```

- **Strength — Scales to ~1 million global IPv4/IPv6 prefixes.** BGP's policy model lets 70,000+ independent networks interconnect without central control.
- **Weakness — Slow convergence and blast radius.** A bad BGP filter or wrong RPKI ROA `maxLength` can take an entire company off the global Internet in seconds.

> **Warning**
>
> Never publish an RPKI ROA with a `maxLength` shorter than the prefixes you actually announce (e.g. ROA `/23 maxLength 23` while announcing `/24`) — RPKI-validating transit providers will classify your own `/24` as **Invalid** and drop your traffic!

Go deeper: [OSPF and Interior Routing](networking-course.html#43-ospf), [BGP: Routing Between Networks](networking-course.html#44-bgp) and [Routing Security: Hijacks, Leaks and RPKI](networking-course.html#47-routing-security) in the full course.

### Questions

1. Quayside Hosting (`AS64510`) holds a valid ROA for `203.0.113.0/24` with `origin=AS64510, maxLength=24`. A rogue network `AS64999` accidentally announces `203.0.113.0/24` and `203.0.113.0/25` to NorthLine (`AS64500`). What happens with and without RPKI?

```text
ROA:        203.0.113.0/24 -> AS64510 (maxLength 24)
Rogue BGP:  203.0.113.0/25 -> AS64999
```

#### 1. Without RPKI the /25 Hijacks Traffic; With RPKI Both Rogue Routes Are Dropped as Invalid **ROV Drops Invalid**

1. **Without RPKI**: because `/25` is longer than `/24`, longest-prefix match sends half of Quayside's traffic to `AS64999`!
2. **With RPKI ROV**: NorthLine compares both announcements against the ROA. Both fail (wrong origin AS, and `/25` exceeds `maxLength=24`), so both are marked **`Invalid`** and dropped before entering the routing table.

---

<a id="19-multicast-anycast-redundancy"></a>

## 19. Multicast, Anycast and Gateway Redundancy

### Theory

- **4 delivery modes** `Unicast, Broadcast, Multicast, Anycast` <!-- great -->
- **Anycast users** `CDNs, DNS roots (1.1.1.1, 8.8.8.8)` <!-- good -->
- **First-hop HA** `VRRP (RFC 5798) + BFD` <!-- ok -->

Standard unicast connects one sender to one receiver, and a single router is a single point of failure. Networks use specialised addressing modes and virtual gateways to serve millions globally and survive hardware deaths seamlessly.

1. **The four IP delivery modes**:
   1. **Unicast** (1-to-1): normal web/API traffic (`192.168.10.37 -> 203.0.113.10`).
   2. **Broadcast** (1-to-all in subnet, IPv4 only): ARP, DHCP Discover; stops at routers.
   3. **Multicast** (1-to-subscribed-group, `224.0.0.0/4` IPv4 / `ff00::/8` IPv6): one stream sent once, replicated by switches/routers only to hosts that joined via **IGMP** (IPv4) or **MLD** (IPv6). Used for stock tickers, IPTV, and OSPF/NDP control traffic — rarely enabled across the public Internet.
   4. **Anycast** (1-to-nearest): dozens of servers in different cities announce the **exact same IP prefix** via BGP (for example `1.1.1.1` or a CDN edge). BGP naturally steers each user to the topologically closest healthy site — giving low latency, automatic failover, and DDoS absorption with zero special client support!
2. **First-Hop Gateway Redundancy (VRRP / HSRP)**:
   1. Hosts have only one default gateway IP (`192.168.10.1`). If that single router dies, the whole LAN loses Internet access.
   2. **VRRP (Virtual Router Redundancy Protocol)** pairs two physical routers (`.2` Master and `.3` Backup) that share one **Virtual IP** (`192.168.10.1`) and **Virtual MAC** (`00:00:5e:00:01:0a`).
   3. If the Master stops sending heartbeats (typically ~3 s, or **<150 ms** when paired with **BFD — Bidirectional Forwarding Detection**), the Backup takes over the Virtual IP and MAC automatically without any laptop reconfiguring.

> **Diagram:** `net-anycast-vrrp` — Anycast Routes Users to Nearest BGP Edge; VRRP Keeps One Virtual Gateway Alive. Left: Dora (London) → London PoP, User (Tokyo) → Tokyo PoP, same IP `203.0.113.10`; Right: R1 Master + R2 Backup sharing VIP `192.168.10.1`.

> **Analogy** 🎬
>
> **Picture it — a chain store phone number (Anycast) & a backup driver (VRRP)**
>
> Calling a national pizza hotline (Anycast) connects you to whichever branch is closest; if that branch closes, calls silently route to the next branch. VRRP is two pilots sharing one radio callsign (`192.168.10.1`): if Pilot 1 drops out, Pilot 2 answers on the exact same frequency.

> **Interactive animation:** `t19-anycast-vrrp`

```ini
# Keepalived VRRP config sharing virtual gateway 192.168.10.1 on Shop Router 1
vrrp_instance LANTERN_GW {
    state MASTER
    interface eth0
    virtual_router_id 10
    priority 150
    advert_int 1
    virtual_ipaddress {
        192.168.10.1/24
    }
}
```

- **Strength — Transparent high availability.** Clients never change IPs or DNS records during failover.
- **Weakness — Anycast + long-lived TCP risk.** If BGP flaps mid-connection and shifts a user to a different PoP, the new PoP has no TCP state and sends a `RST` — why Anycast works best with short HTTP/DNS flows or stateful edge load balancers that sync/consistent-hash flows.

> **Warning**
>
> **BGP "closest" means fewest AS hops / lowest policy cost — not necessarily shortest physical kilometres.** Poorly peered ISPs occasionally send Anycast users to another continent; test with `traceroute` and check peering at local Internet Exchange Points (IXPs).

Go deeper: [Multicast, Broadcast and Anycast](networking-course.html#40-multicast-broadcast-anycast) and [Gateway Redundancy and Fast Failure Detection](networking-course.html#49-first-hop-redundancy) in the full course.

### Questions

1. Why do global DNS resolvers (`1.1.1.1`, `8.8.8.8`) and root name servers rely on **Anycast** instead of returning a different IP per region via GeoDNS?

```text
Constraint: Root hints and client resolver configs store hardcoded IP addresses (like 1.1.1.1).
```

#### 1. Anycast Works Directly at Layer 3 Without Waiting on DNS TTLs **Zero-TTL Failover**

Clients configure `1.1.1.1` as a raw IP (you cannot use DNS to look up your DNS resolver!). With Anycast, BGP routes every query to the nearest live data centre, and if one facility goes offline, withdrawing its BGP route shifts traffic away in seconds rather than waiting for cached DNS TTLs to expire.

<a id="unit-6"></a>

## Unit 6 — Transport Internals, Congestion and Modern Web Protocols

Where it fits: zooming into Layers 4–7 from Units 3–4 — how TCP pushes links to full speed without collapsing the Internet, how HTTP/2 and QUIC/HTTP/3 eliminate head-of-line blocking, how real-time apps push data, and how DNS and TLS stay secure in production.

---

<a id="20-tcp-congestion-bufferbloat"></a>

## 20. TCP Flow Control, Congestion Control and Bufferbloat

### Theory

- **Send limit** `min(rwnd, cwnd)` <!-- great -->
- **Linux default CC** `CUBIC (RFC 9438, β = 0.7)` <!-- good -->
- **Linux default qdisc** `fq_codel (anti-bufferbloat)` <!-- ok -->

TCP must solve two separate speed limits: never overwhelm the *receiver's* RAM buffer (**flow control**) and never overwhelm the *network's* routers (**congestion control**). At every instant, the sender limits unacknowledged bytes in flight to `min(rwnd, cwnd)`.

1. **Flow control (`rwnd`)**: every TCP ACK carries the receiver's free buffer space (`rwnd`). With **TCP Window Scaling** (enabled by default on Linux), `rwnd` grows far beyond the original 64 KiB cap — crucial because a 64 KiB window on Lantern Cycles' 24 ms RTT caps throughput at just `21.85 Mbps` even on a 100 Mbps line!
2. **Congestion control (`cwnd`)**: the sender estimates safe network capacity dynamically:
   1. **Slow Start**: begins at `IW = 10` segments (~14.6 KB) and doubles `cwnd` every RTT until hitting `ssthresh` or packet loss.
   2. **CUBIC (RFC 9438, Linux/Windows/macOS default)**: on packet loss, cuts `cwnd` to **`0.7 × Wmax`** (gentler than classic Reno's `0.5`), then grows along a cubic curve — quickly approaching `Wmax`, flattening near saturation, then probing gently upward.
   3. **BBR (Bottleneck Bandwidth and RTT)**: instead of waiting for packet loss (which only happens *after* queues overflow), BBR continuously measures max delivery rate and min RTT, pacing packets at the exact bottleneck rate to keep queues nearly empty.
3. **Bufferbloat & AQM (`fq_codel` / ECN)**:
   1. Cheap routers with huge FIFO buffers let loss-based TCP (CUBIC) fill the queue completely before a single packet drops — turning a 24 ms link into a **500 ms lag spike** whenever someone uploads a backup!
   2. **Active Queue Management (`fq_codel`, Linux default)** isolates flows (so interactive pings/voice never sit behind a bulk upload) and drops or marks (**ECN — Explicit Congestion Notification**) packets early when queue sojourn time exceeds ~5 ms.
4. **TCP at scale**: a busy server needs enough **ephemeral ports** (`32768–60999` = 28,232 ports; at 60 s `TIME-WAIT`, max ~`470` new connections/s to one *single* `IP:port` unless pooling), a large listen backlog (`net.core.somaxconn = 4096`), and **connection pooling / keep-alive**.

> **Diagram:** `net-tcp-congestion` — Slow Start, CUBIC Loss-Based Sawtooth vs BBR Pacing & Bufferbloat. Chart comparing `cwnd` over time: exponential Slow Start → CUBIC `0.7×` drop & cubic curve vs steady BBR at BDP without filling router queues.

> **Analogy** 🎬
>
> **Picture it — pouring coffee without spilling**
>
> Flow control (`rwnd`) is watching how full your friend's mug is. Congestion control (`cwnd`) is watching the funnel neck so it doesn't overflow. Bufferbloat is using a gigantic bucket above a narrow spout: it never spills quickly, so every drop waits 500 ms in line.

> **Interactive animation:** `t20-cubic-vs-bbr`

```bash
# Inspect live Linux 6.18.65 congestion control, AQM qdisc, and scale limits
sysctl net.ipv4.tcp_congestion_control net.core.default_qdisc net.ipv4.ip_local_port_range net.core.somaxconn
# net.ipv4.tcp_congestion_control = cubic
# net.core.default_qdisc = fq_codel
# net.ipv4.ip_local_port_range = 32768	60999
# net.core.somaxconn = 4096
```

- **Strength — Fair sharing across millions of flows.** CUBIC and `fq_codel` keep the Internet stable without central coordination.
- **Weakness — Loss-based TCP mistakes Wi-Fi radio noise for congestion.** Even 1% wireless loss forces CUBIC to slash `cwnd` repeatedly, collapsing throughput on high-RTT links (where BBR shines).

> **Warning**
>
> Watch out for **Nagle's algorithm + Delayed ACK**: if a client sends two tiny `write()` calls before reading a reply, Nagle waits for an ACK while the server waits 40 ms to send a Delayed ACK — adding an artificial 40 ms stall to every RPC! Enable `TCP_NODELAY` for interactive/RPC sockets and write headers+body together.

Go deeper: [Congestion Control: Slow Start to CUBIC](networking-course.html#53-congestion-control), [BBR, ECN and Modern Congestion Control](networking-course.html#54-bbr-ecn-modern-cc) and [Queues, Bufferbloat and AQM](networking-course.html#55-queues-bufferbloat-aqm) in the full course.

### Questions

1. Lantern Cycles' shop line is `100 Mbps` with `24 ms` RTT. If an old embedded kiosk disables TCP Window Scaling (`rwnd` capped at `64 KiB`), what is its maximum possible single-connection throughput?

```text
Formula: Max throughput <= rwnd / RTT
rwnd = 65,536 bytes = 524,288 bits
RTT  = 0.024 seconds
```

#### 1. Capped at 21.85 Mbps — Barely One-Fifth of the 100 Mbps Line **BDP = 300 KB**

The line's BDP is `100,000,000 × 0.024 / 8 = 300,000 bytes` (300 KB), so the kiosk can only keep `65,536 / 0.024 × 8 ≈ 21.85 Mbps` in flight regardless of how fast the server is. Enabling TCP Window Scaling (`net.ipv4.tcp_window_scaling = 1`) lets `rwnd` grow past 300 KB to saturate the full 100 Mbps.

---

<a id="21-http2-quic-http3"></a>

## 21. HTTP/2, QUIC and HTTP/3

### Theory

- **HTTP/2** `RFC 9113 (multiplexed over TCP)` <!-- great -->
- **QUIC** `RFC 9000/9001 (UDP + built-in TLS 1.3)` <!-- good -->
- **HTTP/3** `RFC 9114 (zero cross-stream HOL)` <!-- ok -->

HTTP/1.1 forced browsers to open 6 parallel TCP connections per domain just to fetch CSS, JS, and images concurrently — wasting handshakes and sending repetitive uncompressed text headers on every request. **HTTP/2** and **HTTP/3 (over QUIC)** redesign the wire transport while keeping the exact same HTTP methods, status codes, and headers.

1. **HTTP/2 (RFC 9113, over TCP + TLS 1.3)**:
   1. **Binary framing & multiplexing**: splits messages into tagged frames (`HEADERS`, `DATA`) interleaved over **one single TCP connection** — dozens of requests run concurrently with no HTTP-level head-of-line blocking.
   2. **HPACK header compression**: shrinks repetitive headers (`User-Agent`, `Cookie`) using a stateful table.
   3. **Remaining flaw — TCP head-of-line (HOL) blocking**: because all HTTP/2 streams share *one* ordered TCP byte stream, losing a single packet for Stream 1 stalls delivery of Streams 2, 3, and 4 until TCP retransmits it!
2. **QUIC (RFC 9000 / 9001, over UDP port 443)**:
   1. Runs in user space over UDP so browsers and servers can evolve transport without waiting for OS kernels or rigid corporate middleboxes.
   2. **Built-in TLS 1.3**: combines transport + crypto handshake into **1 RTT** (or **0 RTT** on repeat visits), saving a full round trip compared to TCP + TLS 1.3 (2 RTTs).
   3. **Independent streams**: each stream has its own sequence space — losing a packet in Stream 1 **never blocks** Streams 2 or 3.
   4. **Connection migration**: identifies connections by a **Connection ID** (not the 4-tuple IP:port). When Dora walks out of Lantern Cycles from Wi-Fi onto 5G cellular, her download keeps streaming seamlessly without dropping the connection!
3. **HTTP/3 (RFC 9114)**: maps HTTP semantics onto QUIC streams and replaces HPACK with **QPACK** (designed for out-of-order delivery). Browsers discover HTTP/3 via the `Alt-Svc: h3=":443"` header or DNS `HTTPS` record.

> **Diagram:** `net-http-evolution` — HTTP/1.1 (6 Conns) → HTTP/2 (1 TCP, Still TCP HOL) → HTTP/3 over QUIC (Independent UDP Streams). Side-by-side comparison showing one lost packet stalling all streams in HTTP/2 vs only its own stream in HTTP/3.

> **Analogy** 🎬
>
> **Picture it — single-lane bridge vs multi-lane motorway**
>
> HTTP/1.1 opens 6 separate tollbooths. HTTP/2 merges everyone onto one fast single-lane bridge (multiplexed streams) — until one broken-down car (a lost TCP packet) stops every car behind it. QUIC/HTTP/3 gives each stream its own independent lane, so one flat tyre never delays the other lanes.

> **Interactive animation:** `t21-http2-vs-http3`

```http
# Server advertises HTTP/3 support on an HTTP/2 response (RFC 9114)
HTTP/2 200
content-type: application/json
alt-svc: h3=":443"; ma=86400
# Client upgrades subsequent requests to QUIC on UDP port 443
```

- **Strength — Faster page loads on mobile and lossy Wi-Fi.** Fewer handshake RTTs, zero cross-stream HOL blocking, and seamless Wi-Fi-to-cellular migration.
- **Weakness — UDP 443 is sometimes blocked or throttled.** Corporate firewalls occasionally block UDP 443, so clients automatically fall back to HTTP/2 over TCP 443, and QUIC uses slightly more server CPU than kernel-offloaded TCP.

> **Warning**
>
> Do not "domain shard" (`img1.`, `img2.`, `img3.`) on HTTP/2 or HTTP/3! Sharding was an HTTP/1.1 workaround that *hurts* HTTP/2 and HTTP/3 by forcing extra TLS handshakes and breaking header compression and congestion sharing.

Go deeper: [QUIC: A Transport Built on UDP](networking-course.html#58-quic), [HTTP/2](networking-course.html#67-http2) and [HTTP/3](networking-course.html#68-http3) in the full course.

### Questions

1. Dora is browsing `www.lanterncycles.example` on lossy train Wi-Fi (2% packet loss). Why can **HTTP/3** load a page with 20 assets noticeably faster than **HTTP/2** on the exact same link?

```text
Page:   1 HTML + 19 JS/CSS/image streams
Link:   2% random packet loss, 60 ms RTT
```

#### 1. QUIC Isolates Packet Loss to a Single Stream and Cuts Handshake RTTs **No Cross-Stream HOL**

1. **Setup**: QUIC completes transport + TLS 1.3 in 1 RTT (vs 2 RTT for TCP + TLS 1.3).
2. **During transfer**: under 2% loss, HTTP/2's single TCP connection freezes *all* 19 remaining assets every time any packet drops. In HTTP/3, a lost packet pauses only the single QUIC stream it belonged to while the other 19 streams finish rendering immediately.

---

<a id="22-realtime-websockets-sse"></a>

## 22. WebSockets, SSE and Real-Time Protocols

### Theory

- **One-way push** `SSE (Server-Sent Events over HTTP)` <!-- great -->
- **Full-duplex** `WebSocket (RFC 6455, Upgrade 101)` <!-- good -->
- **Audio/Video** `WebRTC (ICE/STUN/TURN + SRTP)` <!-- ok -->

Plain HTTP is client-initiated: the server cannot speak until asked. When Lantern Cycles wants live repair-status updates on the shop screen, live chat with customers, or a video bike-fit call, four patterns cover every real-time need.

1. **Polling / Long Polling**: client asks `GET /status` every N seconds (wasteful), or server holds the HTTP response open until an event arrives, then client immediately reconnects (simple fallback, noisy headers).
2. **Server-Sent Events (SSE)**: plain HTTP response with `Content-Type: text/event-stream` kept open so the server pushes UTF-8 text events (`data: ...`) one way to the browser.
   1. Works natively over HTTP/2 and HTTP/3, traverses every proxy cleanly, and browsers automatically reconnect with `Last-Event-ID`.
   2. Best choice for dashboards, AI token streaming, live order status, and notifications where the client rarely sends messages back.
3. **WebSocket (RFC 6455)**: starts as an HTTP/1.1 `Upgrade: websocket` request, switches (`101 Switching Protocols`) to a persistent, **full-duplex**, frame-based binary/text channel over the same TCP/TLS port (`443`).
   1. Minimal per-message framing overhead (2–14 bytes) and bidirectional messaging.
   2. Best choice for multiplayer games, collaborative editing, trading feeds, and bidirectional chat.
4. **WebRTC (Live Audio/Video & Peer-to-Peer across NAT)**:
   1. Uses **SRTP** (encrypted real-time media over UDP) — prioritising low latency over perfect retransmission.
   2. **NAT Traversal (ICE)**: **STUN** discovers each peer's public NAT IP:port so they attempt direct UDP hole punching; if strict corporate/symmetric NAT blocks direct packets, **TURN** relays encrypted media through a public server.

> **Diagram:** `net-realtime-compare` — Choosing Real-Time Push: SSE (Server→Client HTTP), WebSocket (Full-Duplex 101), WebRTC (UDP P2P via STUN/TURN). Three vertical strips comparing direction, transport, NAT traversal, and best use case.

> **Analogy** 🎬
>
> **Picture it — radio broadcast vs walkie-talkie vs direct phone call**
>
> **SSE** is a radio broadcast (server talks, browser listens, auto-tunes back in on disconnect). **WebSocket** is an open two-way walkie-talkie over TCP. **WebRTC** is a live video call over UDP that skips late frames instead of freezing the screen.

> **Interactive animation:** `t22-ws-sse-flow`

```http
# WebSocket handshake: HTTP/1.1 Upgrade -> 101 Switching Protocols (RFC 6455)
GET /ws/repairs HTTP/1.1
Host: www.lanterncycles.example
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Sec-WebSocket-Version: 13

# Server accepts and switches the TCP socket from HTTP to bidirectional frames
HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
```

- **Strength — Instant low-latency updates without polling loops.** Saves mobile battery and server CPU compared to 1-second HTTP polling.
- **Weakness — Stateful connections complicate scaling.** A load balancer cannot trivially rotate a live WebSocket mid-stream; you must tune proxy idle timeouts (`proxy_read_timeout`), send periodic ping/pong heartbeats, and fan out messages across servers via a broker (e.g. Redis Pub/Sub).

> **Warning**
>
> Do not default to WebSockets for one-way server updates (like live repair status or LLM streaming) — **SSE** is simpler, multiplexes over HTTP/2, and gives you automatic reconnection out of the box.

Go deeper: [WebSocket, SSE and Real-Time Channels](networking-course.html#69-websocket-sse-realtime) and [NAT Traversal](networking-course.html#36-nat-in-depth) in the full course.

### Questions

1. Lantern Cycles wants (A) a live wallboard in the shop showing repair queue updates and (B) a live video consultation between Bilal and a customer behind a strict office NAT. Which protocol fits each?

```text
Requirement A: One-way JSON updates from server to shop browser screen.
Requirement B: Live low-latency video/audio between two browsers behind NATs.
```

#### 1. SSE for the One-Way Wallboard; WebRTC (with STUN/TURN) for Video **Match Direction & Media**

1. **Requirement A → SSE**: server-to-client text updates only; zero extra protocol complexity and automatic reconnect on Wi-Fi hiccups.
2. **Requirement B → WebRTC**: runs over UDP/SRTP (no TCP stalls on lost video frames) and uses **ICE** (STUN direct hole-punching, falling back to a **TURN** relay when the office NAT is symmetric).

---

<a id="23-dns-security-and-ops"></a>

## 23. DNS in Depth: DNSSEC, DoT/DoH and Operations

### Theory

- **Authenticity** `DNSSEC (RFC 9364: RRSIG + DS)` <!-- great -->
- **Privacy** `DoT (:853), DoH (:443), DoQ (:853)` <!-- good -->
- **Negative cache** `SOA minimum TTL (RFC 2308)` <!-- ok -->

Classic UDP DNS has two security holes: anyone on the wire can **read** every domain you visit, and an attacker who injects a forged reply (**DNS cache poisoning**) can redirect `www.lanterncycles.example` to a phishing IP. Modern DNS fixes authenticity and privacy separately — do not confuse the two!

1. **DNSSEC (DNS Security Extensions, RFC 9364) — Authenticity, NOT Encryption**:
   1. Authoritative servers sign their record sets (`A`, `AAAA`, `MX`) with private keys, publishing the public key (`DNSKEY`) and signature (`RRSIG`).
   2. The parent zone (`.example`) stores a cryptographic hash (`DS` record) of the child's key, chaining all the way up to the single hardcoded **Root Trust Anchor**.
   3. A validating resolver checks the chain from Root → TLD → `lanterncycles.example`. If an attacker alters `203.0.113.10` in transit, verification fails and the resolver returns **`SERVFAIL`** instead of the poisoned IP.
2. **Encrypted DNS — Privacy on the Last Hop, NOT Authenticity**:
   1. **DoT (DNS over TLS, RFC 7858)**: dedicated TCP port `853`. Easy for enterprise firewalls to identify.
   2. **DoH (DNS over HTTPS, RFC 8484)**: wrapped in HTTPS on port `443`. Blends with normal web traffic, resistant to local snooping/blocking.
   3. **DoQ (DNS over QUIC, RFC 9250)**: UDP port `853` for faster handshakes and zero TCP HOL blocking.
   4. All three hide queries from your Wi-Fi/ISP — they do *not* stop a compromised authoritative server (that is DNSSEC's job).
3. **Production DNS operations**:
   1. **Negative caching**: even `NXDOMAIN` answers are cached by resolvers (bounded by the zone's `SOA` minimum field) — so querying a new subdomain *before* creating its record can briefly cache the missing state!
   2. **Split-horizon DNS**: internal shop devices resolve `pos.lanterncycles.example` to private `192.168.10.20`, while public resolvers do not expose internal records at all.
   3. **Dual authoritative NS**: always run at least two geographically diverse name servers (`ns1`, `ns2`) so one outage never takes your whole domain dark.

> **Diagram:** `net-dnssec-doh` — DNSSEC Proves Records Are Untampered (Chain to Root); DoH/DoT Encrypts Your Query to the Resolver. Left: Client —(DoH/DoT encrypted)—> Resolver; Right: Root Trust Anchor → DS → `.example` → DS → `DNSKEY` + `RRSIG` validating `A 203.0.113.10`.

> **Analogy** 🎬
>
> **Picture it — wax seal vs opaque envelope**
>
> **DNSSEC** is a wax seal from the author: anyone can read the postcard, yet nobody can fake the address written on it. **DoH/DoT** puts the postcard inside a sealed opaque envelope between you and the post office so nosy neighbours cannot see who you are writing to.

> **Interactive animation:** `t23-dnssec-chain`

```bash
# Check DNSSEC validation flag (+dnssec) or query an authoritative server directly
dig +short www.lanterncycles.example A
# (Example authoritative check syntax: dig @ns1.quayside.example www.lanterncycles.example +dnssec)
# When DNSSEC validates cleanly, the response header carries the "ad" (Authenticated Data) flag.
```

- **Strength — Closes both spoofing and passive surveillance.** Pairing DNSSEC + DoH/DoT hardens the Internet's phone book end to end.
- **Weakness — Broken DNSSEC signatures cause instant total outages.** Forgetting to update the parent `DS` record during a key rollover makes every validating resolver return `SERVFAIL` for your entire domain.

> **Warning**
>
> **DNSSEC does not encrypt DNS, and DoH/DoT does not authenticate DNS.** You need DoH/DoT for privacy between client and resolver, and DNSSEC to verify the record truly came from the domain owner.

Go deeper: [DNSSEC](networking-course.html#63-dnssec) and [Encrypted DNS and DNS at Scale](networking-course.html#64-encrypted-dns-and-operations) in the full course.

### Questions

1. After transferring `lanterncycles.example` to a new DNS provider, every customer gets `SERVFAIL` even though the new provider has the right `A` record (`203.0.113.10`). What did Chen forget to check?

```text
Authoritative server answers: A 203.0.113.10 (valid)
Public resolvers (1.1.1.1, 8.8.8.8): SERVFAIL
```

#### 1. Stale DNSSEC `DS` Record at the Registrar **Chain-of-Trust Mismatch**

The old DNS provider had DNSSEC enabled, leaving a `DS` record at the domain registrar pointing to the *old* provider's key. When the new provider serves unsigned records (or signs with a different key), validating resolvers see a broken chain of trust and return `SERVFAIL`. Always disable/remove the old `DS` record (or coordinate a key rollover) before switching DNS hosts.

---

<a id="24-tls-pki-operations"></a>

## 24. TLS 1.3 Internals, PKI and Certificates in Operation

### Theory

- **Forward secrecy** `Mandatory ECDHE in TLS 1.3` <!-- great -->
- **Automation** `ACME (Let's Encrypt, 90d/short)` <!-- good -->
- **Two-way auth** `mTLS (client + server certs)` <!-- ok -->

Understanding how TLS 1.3 works in production prevents certificate outages, misconfigured chains, and subtle replay bugs.

1. **Public Key Infrastructure (PKI) & Chain of Trust**:
   1. Your OS/browser ships with ~100–150 trusted **Root CA** certificates.
   2. Root CAs sign **Intermediate CAs** (keeping root keys offline in hardware vaults); Intermediate CAs sign your server's **Leaf certificate** (`www.lanterncycles.example`).
   3. Your server must send **Leaf + Intermediate(s)** (the `fullchain.pem`) during the handshake — never rely on clients already caching intermediates!
2. **Forward Secrecy & 0-RTT (RFC 9846)**:
   1. Every TLS 1.3 handshake generates fresh ephemeral Diffie-Hellman keys (**ECDHE**) and throws them away afterwards — stealing `privkey.pem` next year cannot decrypt recorded traffic from today.
   2. **0-RTT Early Data** lets returning clients send HTTP bytes on packet 1 using a session ticket — **danger**: 0-RTT data is vulnerable to **replay attacks**, so only allow it on strictly idempotent `GET` requests, never `POST /bookings`.
3. **Key TLS Extensions**:
   1. **SNI (Server Name Indication)**: tells the server which domain's certificate to pick when many sites share IP `203.0.113.10`.
   2. **ALPN (Application-Layer Protocol Negotiation)**: negotiates `h2` vs `http/1.1` inside the TLS handshake with zero extra round trips.
4. **Certificates in operation**:
   1. **ACME (Automated Certificate Management Environment, RFC 8555)**: tools like Certbot or Caddy prove domain control automatically (HTTP-01 or DNS-01 challenge) and renew free Let's Encrypt certs every ~60 days — eliminating human calendar reminders.
   2. **Certificate Transparency (CT)**: CAs publish every issued public cert to append-only public logs so domain owners spot unauthorised certs immediately; browsers reject certs missing CT proofs.
   3. **Revocation (CRL / OCSP)** is notoriously flaky on the open web, so the industry relies on **short-lived certificates** (47–90 days) and automated ACME renewal.
   4. **mTLS (Mutual TLS)**: *both* server and client present X.509 certificates — standard for service-to-service Zero Trust authentication ([topic 26](#26-vpns-attacks-zero-trust)).

> **Diagram:** `net-pki-chain` — X.509 Chain of Trust: Server Sends Leaf + Intermediate; Browser Anchors at Built-In Root CA. Leaf (`www.lanterncycles.example`, signed by R10) → Intermediate (R10, signed by ISRG Root X1) → Trusted Root Store + CT Log check.

> **Analogy** 🎬
>
> **Picture it — a notarised badge chain**
>
> You trust the national government (Root CA in your browser). The government authorises a regional office (Intermediate CA), which signs Lantern Cycles' business badge (Leaf cert). If Lantern Cycles forgets to hand you the regional office's letter (`fullchain.pem`), you cannot verify the link.

> **Interactive animation:** `t24-pki-verify`

```bash
# Verify a live server's TLS version, negotiated ALPN, and full certificate chain
# (standard OpenSSL 3.0.13 diagnostic command)
openssl s_client -connect www.lanterncycles.example:443 -servername www.lanterncycles.example -alpn h2 </dev/null 2>/dev/null | grep -E "Protocol|Cipher|ALPN|subject=|issuer="
# subject=CN = www.lanterncycles.example
# issuer=C = US, O = Let's Encrypt, CN = E6
# Protocol  : TLSv1.3
# Cipher    : TLS_AES_256_GCM_SHA384
# ALPN protocol: h2
```

- **Strength — Zero-touch automated HTTPS.** ACME + TLS 1.3 + HSTS (`Strict-Transport-Security`) give bank-grade transport security for free.
- **Weakness — Missing intermediates work on some browsers and fail on others.** Desktop Chrome may fetch missing intermediates via AIA, while `curl`, Go, Python, and Android fail hard with `unable to verify the first certificate`.

> **Warning**
>
> Never enable **TLS 1.3 0-RTT** globally on an API gateway without restricting it to safe, idempotent requests — an attacker on Wi-Fi can replay the encrypted 0-RTT packet twice and trigger duplicate `POST` payments!

Go deeper: [Certificates and PKI](networking-course.html#71-certificates-and-pki) and [TLS in Operation](networking-course.html#72-tls-in-operation) in the full course.

### Questions

1. `https://www.lanterncycles.example` opens fine in Asha's desktop browser, yet Lantern Cycles' mobile app and `curl` fail with `SSL certificate problem: unable to get local issuer certificate`. What is misconfigured on nginx?

```text
nginx config: ssl_certificate /etc/letsencrypt/live/.../cert.pem;  # leaf ONLY!
```

#### 1. Server Sent Leaf Certificate Without Intermediate CA (`fullchain.pem`) **Missing Intermediate**

Desktop browsers sometimes work around a missing intermediate using cached intermediates or AIA fetching, whereas `curl` and mobile TLS stacks require the server to present the full chain. Point `ssl_certificate` to **`fullchain.pem`** (leaf + intermediate) and reload nginx.

<a id="unit-7"></a>

## Unit 7 — Infrastructure, Security, Cloud, Packet Capture and Cheat Sheet

Where it fits: how real production networks put every layer together — load balancers and CDNs at the edge, VPNs and Zero Trust for security, spine-leaf fabrics and Kubernetes inside the cloud, packet capture to prove what is on the wire, capacity math, and a complete cheat sheet.

---

<a id="25-proxies-load-balancers-cdns"></a>

## 25. Proxies, Load Balancers and CDNs

### Theory

- **L4 vs L7 LB** `TCP/UDP flow vs HTTP path/host` <!-- great -->
- **Reverse proxy** `Terminates TLS, routes backends` <!-- good -->
- **CDN** `Anycast edge cache near users` <!-- ok -->

A single web server at `203.0.113.10` cannot handle a viral sale day, survive a hardware crash, or serve a customer in Tokyo at 24 ms RTT. **Proxies, load balancers, and CDNs** sit in front of your servers to scale, route, and cache traffic.

1. **Forward proxy vs Reverse proxy**:
   1. A **forward proxy** acts on behalf of *clients* (e.g. a corporate outbound filter hiding client IPs from external websites).
   2. A **reverse proxy** (nginx, Envoy, HAProxy) sits in front of *servers*: clients think they are talking to `www.lanterncycles.example`, while the reverse proxy terminates TLS, compresses responses, rate-limits abuse, and forwards requests to private backend app servers.
2. **Layer 4 vs Layer 7 Load Balancers**:
   1. **L4 Load Balancer** (e.g. AWS NLB, IPVS): routes by IP + port only, without decrypting TLS or reading HTTP. Ultra-fast, million-connection scale, preserves client IP easily (or uses DSR — Direct Server Return), works for any TCP/UDP protocol (Postgres, gRPC, Redis).
   2. **L7 Load Balancer** (e.g. AWS ALB, nginx, Envoy): terminates TLS and reads HTTP headers/URLs. Can route `/api/*` to app servers and `/static/*` to object storage, strip bad requests, and perform HTTP health checks (`/healthz`) — removing dead backends automatically.
   3. Because an L7 proxy opens its *own* backend TCP connection, the app sees the proxy's IP as source; always pass the real client IP via **`X-Forwarded-For`** (or standard `Forwarded`) and trust it *only* from your own proxy!
3. **CDN (Content Delivery Network)**:
   1. A global fleet of reverse-proxy PoPs using **Anycast** ([topic 19](#19-multicast-anycast-redundancy)).
   2. Terminates TCP + TLS **close to the user** (cutting handshake RTT from 200 ms to 15 ms!), serves cacheable assets (`Cache-Control: public, max-age=...`) directly from edge RAM/SSD, and absorbs DDoS floods.
   3. On a cache miss, the edge fetches once from an **origin shield** / Lantern Cycles' origin server, collapsing thousands of simultaneous misses (**request coalescing**) into one origin request.

> **Diagram:** `net-lb-cdn` — CDN Edge Terminates TLS Near Dora; L7 Load Balancer Health-Checks & Routes to Backends. Dora → CDN PoP (Anycast, cache hit = 12 ms) → cache miss → L7 Reverse Proxy (`/api`, `/static`) → Healthy Backends (`app-1`, `app-2`; `app-3` drained).

> **Analogy** 🎬
>
> **Picture it — local corner branches + front-desk host**
>
> A **CDN** stocks popular bike brochures at local corner kiosks in every city so customers don't drive to headquarters. At headquarters, an **L7 load balancer** is the front-desk host checking which mechanics are free (`/healthz`) and sending repairs to the workshop and sales to the till.

> **Interactive animation:** `t25-cdn-lb-flow`

```ini
# Minimal nginx L7 reverse proxy + upstream load balancer for Lantern Cycles
upstream bikes_app {
    server 10.0.1.11:8080 max_fails=3 fail_timeout=15s;
    server 10.0.1.12:8080 max_fails=3 fail_timeout=15s;
    keepalive 32;
}
server {
    listen 443 ssl;
    server_name www.lanterncycles.example;
    location / {
        proxy_pass http://bikes_app;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

- **Strength — High availability, zero-downtime deploys, and global speed.** Rolling deployments drain one backend while the load balancer shifts traffic cleanly to healthy peers.
- **Weakness — `502` / `504` gateway errors and client-IP spoofing.** If backends crash or respond slower than `proxy_read_timeout`, the LB returns `502 Bad Gateway` or `504 Gateway Timeout`.

> **Warning**
>
> Never trust a raw incoming `X-Forwarded-For` header blindly for rate limiting or IP allowlists — any attacker can send `X-Forwarded-For: 198.51.100.7`. Configure your proxy to **append** `$remote_addr` and read the rightmost untrusted hop.

Go deeper: [Proxies and Load Balancers](networking-course.html#78-proxies-and-load-balancers) and [CDNs and the Edge](networking-course.html#79-cdns-and-the-edge) in the full course.

### Questions

1. During a sale, nginx logs `502 Bad Gateway` on 5% of requests and `504 Gateway Timeout` on 10% of requests. What is the concrete difference between `502` and `504`?

```text
Client -> nginx (L7 LB) -> app-1:8080 / app-2:8080
```

#### 1. 502 = Upstream Refused/Died; 504 = Upstream Hung Past Timeout **Refused vs Slow**

1. **`502 Bad Gateway`**: nginx connected (or tried to) and got an immediate failure — `Connection refused` (app crashed/restarting), `TCP RST` mid-response, or malformed HTTP.
2. **`504 Gateway Timeout`**: nginx connected fine, sent the request, and the backend stayed silent longer than `proxy_read_timeout` (e.g. slow DB lock or overloaded CPU). Fix the slow backend query before blindly raising timeouts.

---

<a id="26-vpns-attacks-zero-trust"></a>

## 26. VPNs, Tunnels, Network Attacks and Zero Trust

### Theory

- **Modern VPN** `WireGuard (UDP, ChaCha20, tiny)` <!-- great -->
- **Classic attacks** `ARP spoof, SYN flood, Amp DDoS` <!-- good -->
- **Modern model** `Zero Trust (mTLS + per-request auth)` <!-- ok -->

Lantern Cycles' Mill Lane workshop (`192.168.30.0/24`) needs private access to the Harbour Street shop (`192.168.10.0/24`) across the untrusted public Internet, while the public site faces automated scans and DDoS attacks every hour.

1. **VPNs & Encapsulation Tunnels**:
   1. A VPN wraps a private inner IP packet inside an encrypted outer packet routed over the public Internet, creating a virtual private link between sites (**site-to-site**) or a roaming laptop and the office (**remote access**).
   2. **WireGuard** (built into the Linux kernel): runs over UDP (default `51820`), uses modern fixed cryptography (Noise protocol, Curve25519, ChaCha20-Poly1305), ~4,000 lines of code, fast roaming, silent to port scans.
   3. **IPsec (IKEv2 + ESP, RFC 4301/7296)**: traditional enterprise standard for hardware routers and cloud VPN gateways; heavier configuration and negotiation.
   4. Remember **tunnel overhead**: outer IP + UDP + WireGuard headers eat 60–80 bytes, lowering tunnel MTU to `1,420` ([topic 17](#17-mtu-fragmentation-icmp)).
2. **Four classic network attacks & how networks defend**:
   1. **ARP Spoofing / MitM (LAN)**: attacker sends fake ARP replies claiming to be the gateway (`192.168.10.1`) to intercept LAN traffic. **Defence**: Dynamic ARP Inspection (DAI) on switches + end-to-end TLS everywhere.
   2. **SYN Flood (L4 DoS)**: attacker blasts thousands of spoofed TCP `SYN` packets, never sending the final `ACK`, exhausting the server's half-open SYN queue. **Defence**: Linux **SYN cookies** (`net.ipv4.tcp_syncookies = 1`), which encode handshake state inside the server's `SYN-ACK` sequence number using zero RAM until the real `ACK` arrives!
   3. **UDP Amplification DDoS (Volumetric)**: attacker spoofs the victim's IP when querying open UDP services (DNS, NTP, memcached) that send 50× larger replies at the victim. **Defence**: BCP 38 source-IP filtering by ISPs + **Anycast CDN scrubbing** to absorb bandwidth floods.
   4. **L7 HTTP Flood**: valid TLS/HTTP requests targeting expensive endpoints (`/search`). **Defence**: WAF, rate limiting, caching, and bot challenges at the CDN edge.
3. **Zero Trust Networking**:
   1. Old "castle-and-moat" networks trusted every device once it crossed the VPN/firewall — so one phished laptop could move laterally to the database.
   2. **Zero Trust** assumes the internal network is already hostile: **never trust by IP alone**. Authenticate and authorise *every* user, device, and microservice on every request (short-lived tokens + **mTLS** + least-privilege micro-segmentation).

> **Diagram:** `net-vpn-zero-trust` — WireGuard Tunnel Encapsulation & Zero Trust vs Flat Perimeter. Top: Inner packet (`192.168.30.12 -> 192.168.10.20`) encrypted inside outer UDP packet (`198.51.100.99 -> 198.51.100.7:51820`); Bottom: Flat castle-and-moat vs Zero Trust mTLS identity checks.

> **Analogy** 🎬
>
> **Picture it — an armoured courier van vs badge-swiping every door**
>
> A **VPN** puts your private shop parcels inside a locked armoured van driving down a public motorway. **Zero Trust** says: even once someone is inside the building, every room (database, till, admin API) still checks their personal ID badge (`mTLS` + token).

> **Interactive animation:** `t26-syn-flood-cookies`

```ini
# WireGuard site-to-site tunnel config at Harbour Street shop (wg0, MTU 1420)
[Interface]
Address = 10.99.0.1/30
ListenPort = 51820
MTU = 1420
PrivateKey = <shop-private-key>

[Peer]
# Mill Lane workshop router
PublicKey = <workshop-public-key>
Endpoint = 198.51.100.99:51820
AllowedIPs = 10.99.0.2/32, 192.168.30.0/24
PersistentKeepalive = 25
```

- **Strength — WireGuard + SYN cookies + Zero Trust cut attack surface dramatically.** Small cryptographic footprint and no implicit trust of flat LANs.
- **Weakness — VPNs are not magic anonymity or malware shields.** A VPN encrypts the tunnel hop, not an infected laptop inside your network.

> **Warning**
>
> In WireGuard, **`AllowedIPs`** does *two* jobs: it acts as both the outbound **routing selector** and the inbound **cryptographic source-IP filter**. Putting `0.0.0.0/0` sends *all* your Internet traffic through the tunnel (full-tunnel VPN); listing only `192.168.30.0/24` keeps normal web traffic local (split-tunnel).

Go deeper: [VPNs and Tunnels](networking-course.html#77-vpns-and-tunnels), [Network Attacks and DDoS Defence](networking-course.html#80-ddos-and-network-attacks) and [Zero Trust](networking-course.html#81-zero-trust-and-segmentation) in the full course.

### Questions

1. How do **SYN cookies** let a Linux server survive a 100,000-packet/sec TCP SYN flood without running out of memory?

```text
Attack: 100k forged SYN packets/s from spoofed IPs -> server SYN queue overflows
Linux:  net.ipv4.tcp_syncookies = 1
```

#### 1. Encode Handshake State into the SYN-ACK Sequence Number Statelesly **Zero Queue RAM**

When the SYN backlog fills, Linux stops allocating per-connection state for new SYNs. Instead it computes a cryptographic cookie from `(src IP, src port, dst IP, dst port, MSS, timestamp secret)` and sends it as the `SYN-ACK`'s initial sequence number. Spoofed attackers never send a valid `ACK`, costing zero RAM; legitimate clients return `ack = cookie + 1`, letting the kernel verify the cookie and allocate the real socket cleanly.

---

<a id="27-datacentre-cloud-k8s"></a>

## 27. Data-Centre, Cloud VPC and Kubernetes Networking

### Theory

- **DC fabric** `Spine-Leaf Clos + ECMP (L3)` <!-- great -->
- **Cloud VPC** `Public/Private subnets + IGW/NAT GW` <!-- good -->
- **K8s model** `Flat Pod IP + Service VIP (CNI/eBPF)` <!-- ok -->

Modern applications rarely sit on a single bare-metal box plugged into one switch. They run inside huge data-centre fabrics, cloud Virtual Private Clouds (VPCs), and Linux containers orchestrated by Kubernetes.

1. **Data-Centre Spine-Leaf Fabric**:
   1. Replaces old 3-tier STP trees (where Spanning Tree blocked half the cables!) with a flat **Clos** topology: every **Leaf** switch (top-of-rack) connects directly to every **Spine** switch at Layer 3 using **BGP** or OSPF.
   2. **ECMP (Equal-Cost Multi-Path)** hashes flows across *all* spine links simultaneously — every server is exactly 2 hops from any other server with predictable east-west latency and zero blocked cables.
   3. **Overlay networks (VXLAN / Geneve)** encapsulate virtual Layer 2/3 tenant packets inside UDP over the physical underlay so clouds can host thousands of isolated customers with overlapping `10.0.0.0/16` CIDR blocks.
2. **Cloud Virtual Networks (VPC / VNet)**:
   1. **Public subnet**: has a route `0.0.0.0/0 -> Internet Gateway (IGW)` and hosts public load balancers or bastions.
   2. **Private subnet**: has *no* direct IGW route (keeps app servers and databases off the public Internet); outbound updates route through a **NAT Gateway** in a public subnet.
   3. **Security Groups vs NACLs**: Security Groups attach to instances/ENIs and are **stateful** (allow-only); NACLs attach to subnets and are **stateless** (ordered allow + deny).
   4. **Private connectivity**: **VPC Peering**, **Transit Gateway**, and **PrivateLink** (private service endpoint) connect VPCs without crossing the public Internet.
3. **Container & Kubernetes Networking**:
   1. Every Linux container/Pod gets its own isolated **network namespace** (its own `eth0`, loopback, and routing table) wired to the host via a virtual cable (**`veth` pair**).
   2. **Kubernetes contract**: every Pod gets its own routable cluster IP, and any Pod can reach any other Pod across nodes without NAT (implemented by a **CNI plugin** such as Cilium/eBPF, Calico, or Flannel).
   3. Because Pod IPs are ephemeral (die on restart), a **Kubernetes `Service`** exposes a stable virtual IP (**`ClusterIP`**) and DNS name (`bikes-api.default.svc.cluster.local`), load-balanced to healthy Pods by **`kube-proxy`** (`nftables`/`IPVS`) or **eBPF**. **NetworkPolicies** restrict which Pods may talk to which.

> **Diagram:** `net-cloud-k8s-stack` — Spine-Leaf Fabric, Cloud VPC Public/Private Subnets, and Kubernetes Pod-to-Service Path. Three panels: Clos ECMP spine-leaf; VPC Public (ALB + NAT GW) → Private (App + DB); K8s `Service ClusterIP` → CNI/eBPF → Pod `veth` namespaces.

> **Analogy** 🎬
>
> **Picture it — a hotel with private corridors (VPC) and movable room extensions (K8s Service)**
>
> Public subnets are the hotel lobby (open to the street via IGW); private subnets are the staff floors behind keycard doors (Security Groups). Inside Kubernetes, Pods are temporary desks that move around, while a `Service` is the permanent department phone number that always rings whichever desks are currently staffed.

> **Interactive animation:** `t27-k8s-service-route`

```yaml
# Kubernetes Service exposing stable ClusterIP & DNS for ephemeral bikes-api Pods
apiVersion: v1
kind: Service
metadata:
  name: bikes-api
spec:
  selector:
    app: bikes-api
  ports:
    - port: 80
      targetPort: 8080
```

- **Strength — Software-defined isolation at massive scale.** Spinning up a private VPC, multi-AZ load balancer, or zero-trust K8s NetworkPolicy takes seconds of code instead of cabling racks.
- **Weakness — Extra encapsulation hops and CIDR overlaps.** Plan non-overlapping VPC CIDRs early (`10.10.0.0/16`, `10.20.0.0/16`) — overlapping private CIDRs make VPC peering and VPNs painful later!

> **Warning**
>
> By default, a new Kubernetes cluster allows **every Pod to talk to every other Pod** (including a compromised frontend Pod reaching your database Pod). Always add a default-deny `NetworkPolicy` and explicitly allow only required Pod-to-Pod ports.

Go deeper: [Data-Centre Networks](networking-course.html#82-data-centre-networks), [Cloud Virtual Networks](networking-course.html#83-cloud-networking) and [Container and Kubernetes Networking](networking-course.html#84-container-networking) in the full course.

### Questions

1. A database runs in a private VPC subnet (`10.0.2.0/24`) with a Security Group allowing inbound TCP `5432` from the app Security Group. Why can the app connect to the database without adding an outbound port-5432 reply rule on the database's Security Group?

```text
App SG -> DB SG (inbound TCP 5432 allowed)
DB SG outbound: default or minimal
```

#### 1. Cloud Security Groups Are Stateful **Automatic Return Path**

Just like `conntrack` on Linux ([topic 13](#13-firewall-basics)), cloud Security Groups automatically permit return traffic for any allowed inbound connection regardless of outbound rules. By contrast, a **stateless NACL** on the subnet *would* require explicit rules for both TCP `5432` and the return ephemeral port range (`1024–65535`).

---

<a id="28-packet-capture-linux-stack"></a>

## 28. Packet Capture and the Linux Network Stack

### Theory

- **Capture tools** `tcpdump (CLI) & Wireshark (GUI)` <!-- great -->
- **Live TCP metrics** `ss -ti (cwnd, rtt, retrans)` <!-- good -->
- **Kernel path** `NIC -> Ring -> Netfilter -> Socket` <!-- ok -->

Logs can lie, and dashboards average away microsecond spikes. The packets on the wire never lie. Knowing how to capture packets with **`tcpdump`** and read live kernel socket stats with **`ss`** lets you settle any "is it the network or the app?" argument in minutes.

1. **Inside the Linux packet path**:
   1. Frames arrive at the NIC → DMA into a **ring buffer** → kernel raises a **NAPI** poll (batching interrupts so 10 Gbps links don't freeze the CPU).
   2. Packet traverses **XDP / eBPF** (ultra-fast drop/redirect before allocating `sk_buff`), then **Netfilter (`nftables`)** and routing lookup, then TCP/UDP processing, into the **socket receive buffer (`rmem`)** where the app calls `recv()`.
2. **Reading `tcpdump` effectively**:
   1. Always add **`-n`** (skip slow DNS lookups that pollute output) and a **BPF filter** (`host 203.0.113.10 and port 443`) so you don't drown in noise. Save captures with `-w capture.pcap` to open in **Wireshark**.
   2. **TCP flag abbreviations** in `tcpdump`: `[S]` = SYN, `[S.]` = SYN-ACK, `[.]` = ACK, `[P.]` = PSH+ACK (data), `[F.]` = FIN+ACK, `[R]` = RST.
3. **Inspecting live TCP internals with `ss -ti`**: prints each active socket's real **`rtt`**, **`cwnd`**, **`retrans`**, congestion control (`cubic`/`bbr`), and send/receive queues (`Send-Q`/`Recv-Q`).
   1. Growing **`Recv-Q`** on a server socket means packets reached the kernel cleanly, yet your **application is too slow to read them** (app bottleneck, not the network!).
   2. Growing **`Send-Q`** + rising `retrans` means the **network or remote peer** cannot drain data fast enough.
4. **Six classic failure signatures** on the wire:
   1. **Immediate `[R]` after `[S]`**: port closed / service not listening (`Connection refused`).
   2. **Repeated `[S]` at 1s, 3s, 7s… with no reply**: firewall silent drop or dead route (`Timed out`).
   3. **`[S]` → `[S.]` → `[.]`, then silence on first 1,500 B packet**: PMTUD black hole ([topic 17](#17-mtu-fragmentation-icmp)).
   4. **TLS Alert (`certificate_unknown` / `handshake_failure`)**: cert expired, wrong SAN, missing intermediate, or protocol mismatch.
   5. **Slow transfer with high `retrans` and tiny `cwnd`**: packet loss or bufferbloat.
   6. **Fast TCP + TLS, then 5-second gap before HTTP `200`**: slow backend application/DB (network is innocent!).

> **Diagram:** `net-tcpdump-signatures` — Six Wire Signatures That Immediately Separate Network Faults from App Faults. Mini packet traces for Closed Port (`S -> R`), Silent Drop (`S, S, S`), MTU Black Hole (`1500B stall`), and Slow App (`GET -> 5s gap -> 200`).

> **Analogy** 🎬
>
> **Picture it — a CCTV camera at the shop door**
>
> When the kitchen blames the delivery driver and the driver blames the kitchen, `tcpdump` is the timestamped doorway camera: if the order entered the kitchen at `12:00:00.010` and the dish didn't come back until `12:00:05.010`, the network did its job in 10 ms — the bottleneck is inside the app!

> **Interactive animation:** `t28-packet-forensics`

```bash
# Common tcpdump capture command + live TCP socket inspection on Linux 6.18.65
# Capture HTTPS traffic to Lantern Cycles without DNS lookups:
# tcpdump -nn -i any 'host 203.0.113.10 and tcp port 443' -w lantern.pcap

# Sample tcpdump trace of a healthy 3-way handshake:
# 11:30:01.000100 IP 192.168.10.37.47628 > 203.0.113.10.443: Flags [S], seq 1001, win 64240, options [mss 1460]
# 11:30:01.024200 IP 203.0.113.10.443 > 192.168.10.37.47628: Flags [S.], seq 5001, ack 1002, win 65160, options [mss 1460]
# 11:30:01.024310 IP 192.168.10.37.47628 > 203.0.113.10.443: Flags [.], ack 5002, win 502

# Live Linux socket summary (verified on Linux 6.18.65):
ss -s | head -n 4
# Total: 67
# TCP:   2 (estab 0, closed 0, orphaned 0, timewait 0)
```

- **Strength — Definitive ground truth.** One 10-second `tcpdump` capture replaces hours of guessing.
- **Weakness — Encrypted payloads.** `tcpdump` shows TLS record headers, IPs, ports, timing, and TCP flags — not the encrypted HTTP URLs inside (unless capturing at the TLS-terminating proxy or logging session keys in a test lab).

> **Warning**
>
> Never run unfiltered `tcpdump` over an active SSH session without excluding port 22 (`not port 22`) — printing every captured packet over SSH generates new SSH packets, creating an infinite feedback storm!

Go deeper: [Packet Capture with tcpdump and Wireshark](networking-course.html#86-packet-capture), [The Linux Network Stack](networking-course.html#87-linux-network-stack) and [Troubleshooting Method](networking-course.html#88-troubleshooting-method) in the full course.

### Questions

1. Users complain `www.lanterncycles.example/search` is "super slow — the network must be broken." A `tcpdump` capture on the server shows `SYN` → `SYN-ACK` in `24 ms`, client `PSH+ACK` (request) at `t = 0.05s`, server `ACK` at `t = 0.05s`, and server `PSH+ACK` (HTTP response) at `t = 4.85s` with zero retransmissions. Is it the network?

```text
t = 0.00s: SYN         (client -> server)
t = 0.02s: SYN-ACK     (server -> client)  [RTT = 24 ms]
t = 0.05s: Request     (client -> server)
t = 0.05s: TCP ACK     (server -> client)  [kernel received immediately]
t = 4.85s: Response    (server -> client)  [4.80s server think time!]
```

#### 1. The Network Is Innocent — It Is a 4.8-Second Backend Application Delay **App Bottleneck**

The network delivered the handshake and request cleanly in `24 ms` with zero packet loss, and the server kernel acknowledged receipt immediately at `t = 0.05s`. The `4.80 s` gap before the response leaves the server is pure backend processing (e.g. an unindexed SQL query or slow upstream API). Profile the app, not the routers.

---

<a id="29-network-design-availability"></a>

## 29. Network Design, Capacity and Availability

### Theory

- **Availability** `MTBF / (MTBF + MTTR)` <!-- great -->
- **99.9% vs 99.99%** `43.2 min vs 4.32 min / 30d` <!-- good -->
- **Redundancy rule** `N + 1 (eliminate every SPOF)` <!-- ok -->

Good network design is simple arithmetic applied before launch: size links and servers for **peak load with headroom**, calculate your real **availability budget**, and remove every **Single Point of Failure (SPOF)**.

1. **Capacity planning (back-of-the-envelope)**:
   1. **Link sizing**: multiply peak concurrent users × average payload size × 8 bits/byte, then leave **30–50% headroom** so queues never saturate and trigger bufferbloat.
   2. **Server fleet (`N + 1`)**: if Lantern Cycles' sale day peaks at `600 req/s` and one server handles `250 req/s` cleanly, you need `ceil(600 / 250) = 3` servers for load + **1 spare** (`3 + 1 = 4`) so a single node failure or rolling deploy never drops below capacity.
2. **Availability & the "Nines"**:
   1. `Availability = Uptime / (Uptime + Downtime) = MTBF / (MTBF + MTTR)`.
   2. Downtime budget per **30-day month**:
      1. **`99.9%`** (three nines): **`43.2 minutes`** — achievable with a single region + automated failover.
      2. **`99.95%`**: **`21.6 minutes`**.
      3. **`99.99%`** (four nines): **`4.32 minutes`** — requires zero-downtime deploys, multi-AZ redundancy, automated health checks, and fast rollback (humans cannot wake up and fix a manual outage in 4 minutes!).
3. **Series vs Parallel reliability math**:
   1. **Components in series** (every piece must work: ISP × Router × Switch × Server): availabilities **multiply** — two `99.9%` parts in series drop to `0.999 × 0.999 = 99.80%`!
   2. **Components in parallel** (redundant pair: dual ISPs, VRRP routers, multi-AZ servers): failure probabilities multiply — two independent `99%` links in parallel reach `1 - (0.01 × 0.01) = 99.99%`!
4. **Eliminating Single Points of Failure (SPOFs)**:
   1. Dual ISPs (diverse physical paths, not two fibres in the same street duct!), redundant power supplies, VRRP/LACP switches, multi-AZ load balancers + databases, and **regularly tested failover** (an untested backup link is a broken backup link).

> **Diagram:** `net-design-availability` — Series Components Multiply Downtime; Parallel Redundancy Multiplies Reliability. Top: Single path (ISP × Router × Server = `99.7%`, SPOF); Bottom: Dual ISP + VRRP + N+1 servers (`99.99%`).

> **Analogy** 🎬
>
> **Picture it — chains vs ropes**
>
> Components in **series** are links in a chain: the chain is weaker than its weakest link. Components in **parallel** are strands in a braided rope: even if one strand snaps cleanly, the rope holds while you splice a new strand.

> **Interactive animation:** `t29-spof-failover`

```bash
# Calculate monthly downtime budgets and N+1 server sizing (verified on Python 3.12.16)
python3 -c '
for nines in [99.9, 99.95, 99.99]:
    mins = 30 * 24 * 60 * (1 - nines / 100)
    print(f"{nines}% -> {mins:.2f} min/30d")
'
# 99.9% -> 43.20 min/30d
# 99.95% -> 21.60 min/30d
# 99.99% -> 4.32 min/30d
```

- **Strength — Quantifies risk in dollars and minutes.** Lets teams justify dual ISPs or multi-AZ spend against real business downtime cost.
- **Weakness — Correlated failures break parallel math.** Two "redundant" ISPs sharing one underground conduit or two cloud servers using one shared primary database are *not* independent — one backhoe or bad migration kills both at once.

> **Warning**
>
> **Never design for five nines (`99.999%`, 26 seconds/month) unless the business actually needs and funds it.** Each extra nine roughly multiplies infrastructure complexity and cost while adding new failure modes of its own.

Go deeper: [Network Design, Capacity and Availability](networking-course.html#89-network-design) and [Case Study: The Lantern Cycles Sale-Day Outage](networking-course.html#90-case-study) in the full course.

### Questions

1. Lantern Cycles buys a second ISP link (`99.5%` uptime each) for the Harbour Street shop so the card till stays online if NorthLine goes down. Assuming independent outages, what is the combined ISP availability? What real-world mistake ruins that assumption?

```text
ISP A (NorthLine): 99.5% uptime (0.5% = 0.005 failure rate)
ISP B (Backup):    99.5% uptime (0.5% = 0.005 failure rate)
```

#### 1. Parallel Math Gives 99.9975% — Unless Both Share One Physical Path or One Router **Beware Correlated Failure**

1. **Independent parallel availability**: `1 - (0.005 × 0.005) = 1 - 0.000025 = 99.9975%` (~1 minute/month).
2. **Hidden SPOFs that break it**: both ISPs entering Harbour Street through the same damaged street duct, both plugged into a *single* shop router that loses power, or forgetting to test automatic failover (so the backup ISP's firewall/NAT rule was silently broken for months).

<a id="30-cheat-sheet"></a>

## 30. Cheat Sheet

### Theory

Everything in this crash course on one page so you can revise the entire Networking subject in minutes.

#### The Whole Subject at a Glance

**Basic — Unit 1: The Big Picture and Local Links**

1. [1. Networking in One Picture](#1-networking-in-one-picture) — 5 layers (App → Transport → IP → Link → Physical); packet switching encapsulates headers down and strips them up.
2. [2. Bandwidth, Latency, Jitter and Packet Loss](#2-bandwidth-latency-loss) — Bandwidth is pipe width, RTT is pipe length, `BDP = Bandwidth × RTT` is bytes in flight; small pages are latency-bound.
3. [3. Ethernet, MAC Addresses, Switches and Wi-Fi](#3-ethernet-switches-wifi) — 48-bit MACs route one hop; switches learn source MACs and flood unknown/broadcasts; Wi-Fi is half-duplex shared radio (CSMA/CA, WPA3).

**Basic — Unit 2: IP Addresses, Subnets and Routing**

4. [4. IPv4 Addresses, CIDR and Subnetting](#4-ipv4-cidr-subnetting) — 32-bit IPs split at `/prefix`; `2^(32-p) - 2` usable hosts; RFC 1918 private blocks (`10/8`, `172.16/12`, `192.168/16`).
5. [5. ARP, Default Gateway and Routing Tables](#5-arp-gateway-routing) — Same subnet ARPs directly; off-subnet goes to default gateway; routers pick **longest-prefix match** and decrement TTL.
6. [6. DHCP and NAT](#6-dhcp-and-nat) — DHCP DORA leases IP/mask/gateway/DNS; NAT/PAT maps many private hosts onto one public IP via source ports; CGNAT uses `100.64.0.0/10`.
7. [7. IPv6 Essentials](#7-ipv6-essentials) — 128-bit hex (`/64` LANs, one `::`), fixed 40 B header, ICMPv6 NDP + SLAAC replaces ARP/broadcast, never block ICMPv6.

**Basic — Unit 3: Transport: Ports, UDP and TCP**

8. [8. Ports, Sockets and UDP](#8-ports-sockets-udp) — 5-tuple demultiplexes processes; UDP adds an 8-byte header with zero handshake or reliability (DNS, QUIC, live media).
9. [9. TCP: Handshake, Reliability and Teardown](#9-tcp-basics) — RFC 9293: 3-way handshake (1 RTT), byte-stream sequence/ACK + SACK retransmissions, 4-way FIN teardown with 60s `TIME-WAIT`.

**Basic — Unit 4: Names, the Web, Security and Everyday Tools**

10. [10. DNS: Turning Names into Addresses](#10-dns-basics) — Recursive resolver walks Root → TLD → Authoritative and caches by TTL; `A`, `AAAA`, `CNAME`, `NS`, `MX`, `TXT`, `PTR`.
11. [11. HTTP: Requests, Responses and Caching](#11-http-basics) — RFC 9110 stateless request/response; `GET`/`PUT`/`DELETE` idempotent, `POST` not; `Cache-Control` freshness + `ETag`/`304` validation.
12. [12. TLS and HTTPS: Encryption and Identity](#12-tls-https-basics) — TLS 1.3 (RFC 9846) does 1-RTT ECDHE key exchange + CA-signed X.509 certificate verification (check SAN) + AEAD encryption.
13. [13. Firewalls and Packet Filtering Basics](#13-firewall-basics) — Default-deny inbound; stateful `conntrack` (`established,related`) auto-permits return traffic; top-down first-match rules.
14. [14. End-to-End: Opening a Web Page](#14-opening-a-web-page) — DHCP/ARP → DNS → TCP (1 RTT) → TLS 1.3 (1 RTT) → HTTP GET (1 RTT) = ~3 cold RTTs.
15. [15. Everyday Network Troubleshooting](#15-everyday-troubleshooting) — Isolate bottom-up: `ip addr/route` → `ping gateway` → `ping remote IP` → `dig` → `ss -tlnp` / `curl -v`.

**Advanced — Unit 5: Switching, IP Internals and Internet Routing**

16. [16. VLANs, Spanning Tree and Link Aggregation](#16-vlans-stp-lag) — 802.1Q tags isolate L2 broadcast domains across trunks; RSTP blocks loops; LACP bonds cables (per-flow hash).
17. [17. MTU, Path MTU Discovery, Fragmentation and ICMP](#17-mtu-fragmentation-icmp) — Ethernet MTU `1,500 B`, TCP MSS `1,460 B` (`1,380 B` inside 1,420 B WireGuard); blocked ICMP Frag Needed causes PMTUD black holes.
18. [18. Interior Routing (OSPF) and Internet Routing (BGP)](#18-ospf-and-bgp) — OSPF runs Dijkstra inside an AS; BGP-4 routes between ASes by `LOCAL_PREF` & `AS_PATH`; RPKI ROAs drop `Invalid` hijacks.
19. [19. Multicast, Anycast and Gateway Redundancy](#19-multicast-anycast-redundancy) — Anycast announces one IP from many BGP edges for nearest-PoP speed & DDoS absorption; VRRP + BFD protect the default gateway.

**Advanced — Unit 6: Transport Internals, Congestion and Modern Web Protocols**

20. [20. TCP Flow Control, Congestion Control and Bufferbloat](#20-tcp-congestion-bufferbloat) — In-flight bytes ≤ `min(rwnd, cwnd)`; CUBIC (RFC 9438, `β=0.7`) vs BBR pacing; `fq_codel` AQM defeats bufferbloat.
21. [21. HTTP/2, QUIC and HTTP/3](#21-http2-quic-http3) — HTTP/2 multiplexes over 1 TCP socket (still TCP HOL); QUIC (RFC 9000) over UDP adds built-in TLS 1.3, independent streams, and Connection ID migration.
22. [22. WebSockets, SSE and Real-Time Protocols](#22-realtime-websockets-sse) — SSE for one-way HTTP push, WebSocket (`101`) for full-duplex messaging, WebRTC (UDP/SRTP + ICE/STUN/TURN) for live audio/video.
23. [23. DNS in Depth: DNSSEC, DoT/DoH and Operations](#23-dns-security-and-ops) — DNSSEC authenticates records (`DNSKEY`/`RRSIG`/`DS`), DoH/DoT/DoQ encrypt client-to-resolver privacy; lower TTL before migrations.
24. [24. TLS 1.3 Internals, PKI and Certificates in Operation](#24-tls-pki-operations) — Serve `fullchain.pem` (leaf + intermediate), automate via ACME, watch 0-RTT replay risk, use mTLS for Zero Trust service identity.

**Advanced — Unit 7: Infrastructure, Security, Cloud, Packet Capture and Cheat Sheet**

25. [25. Proxies, Load Balancers and CDNs](#25-proxies-load-balancers-cdns) — L4 routes TCP/UDP fast; L7 terminates TLS, health-checks `/healthz`, routes paths; CDNs cache and terminate TLS at the Anycast edge.
26. [26. VPNs, Tunnels, Network Attacks and Zero Trust](#26-vpns-attacks-zero-trust) — WireGuard encrypts tunnels over UDP; SYN cookies defeat SYN floods; Zero Trust verifies identity (mTLS/tokens) on every request.
27. [27. Data-Centre, Cloud VPC and Kubernetes Networking](#27-datacentre-cloud-k8s) — Spine-leaf L3 ECMP eliminates STP; VPC separates public (IGW) vs private (NAT GW) subnets; K8s Services front ephemeral Pod IPs via CNI/eBPF.
28. [28. Packet Capture and the Linux Network Stack](#28-packet-capture-linux-stack) — `tcpdump -nn` + `ss -ti` settle network vs app blame immediately via wire flags (`[S]`, `[R]`, timing gaps, `Recv-Q`).
29. [29. Network Design, Capacity and Availability](#29-network-design-availability) — Size for peak + `N+1` spare; series availabilities multiply down, parallel redundancies multiply up; eliminate correlated SPOFs.

#### Syntax, Commands and Templates

```bash
# 1. Interfaces, IPs, routes, ARP cache (Linux iproute2)
ip -br link                              # link UP/DOWN and MAC addresses
ip -br addr                              # IPv4 and IPv6 addresses
ip route show                            # routing table (check default via)
ip route get 203.0.113.10                # exact route + source IP chosen for a target
ip neigh show                            # ARP / IPv6 Neighbor cache

# 2. Listening ports & live TCP metrics (ss)
ss -tlnp                                 # listening TCP sockets + process names
ss -ulnp                                 # listening UDP sockets
ss -ti dst 203.0.113.10                  # live cwnd, rtt, retrans, pacing for TCP flows

# 3. Reachability, path, and MTU testing
ping -c 4 203.0.113.10                   # RTT and packet loss
ping -c 2 -M do -s 1472 203.0.113.10     # test 1500-byte Path MTU (DF=1)
traceroute -n -q 1 203.0.113.10          # hop-by-hop path without DNS stalls

# 4. DNS lookups (dig)
dig +short www.lanterncycles.example A   # quick IPv4 answer
dig @1.1.1.1 www.lanterncycles.example +dnssec  # test against specific resolver + DNSSEC

# 5. HTTP timing & TLS certificate verification
curl -v https://www.lanterncycles.example/bikes.json
curl -sS -o /dev/null -w "dns=%{time_namelookup} tcp=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer}\n" https://www.lanterncycles.example/
openssl s_client -connect www.lanterncycles.example:443 -servername www.lanterncycles.example -alpn h2 </dev/null

# 6. Packet capture (always use -n and exclude SSH when remote!)
tcpdump -nn -i any 'host 203.0.113.10 and not port 22' -w capture.pcap
```

#### Numbers, Defaults and Limits

Confirmed from RFCs and Linux 6.18.65:

1. **MAC address**: `48 bits` (6 bytes); **IPv4**: `32 bits` (20 B min header); **IPv6**: `128 bits` (40 B fixed header, `/64` standard LAN, `1,280 B` minimum MTU).
2. **Ethernet MTU**: `1,500 B` → **TCP MSS**: `1,460 B` (IPv4) / `1,440 B` (IPv6); **WireGuard MTU**: `1,420 B` → MSS `1,380 B`.
3. **UDP header**: `8 B`; **TCP base header**: `20 B`; **Ports**: `0–65,535` (Linux ephemeral range `32,768–60,999` = `28,232` ports).
4. **Linux 6.18 defaults**: `tcp_congestion_control = cubic` (RFC 9438, `β = 0.7`), `default_qdisc = fq_codel`, `ip_default_ttl = 64`, `tcp_fin_timeout = 60 s`, `tcp_syn_retries = 6`, `somaxconn = 4096`, `tcp_sack = 1`, `tcp_window_scaling = 1`.
5. **Well-known ports**: `22` SSH, `53` DNS (UDP+TCP), `67/68` DHCP, `80` HTTP, `123` NTP, `179` BGP, `443` HTTPS / HTTP/3 (TCP+UDP) / DoH, `853` DoT/DoQ, `51820` WireGuard.
6. **Speed of light in fibre**: `~200,000 km/s` (`~5 ms` per 1,000 km one way, `~10 ms` RTT).
7. **Availability budgets (per 30-day month)**: `99.9%` = `43.2 min`, `99.95%` = `21.6 min`, `99.99%` = `4.32 min`, `99.999%` = `26 s`.

#### When You See X, Use Y

1. **Need to isolate staff vs guest devices on one switch** → **802.1Q VLANs** + L3 router/firewall ([topic 16](#16-vlans-stp-lag)).
2. **Need guaranteed ordered delivery** → **TCP** (or **QUIC**); **live voice/video or single-packet lookup** → **UDP** ([topic 8](#8-ports-sockets-udp), [topic 21](#21-http2-quic-http3)).
3. **Need one-way server-to-browser push** → **SSE**; **two-way low-latency chat/games** → **WebSocket**; **live audio/video P2P** → **WebRTC (ICE/STUN/TURN)** ([topic 22](#22-realtime-websockets-sse)).
4. **Need global low-latency edge + DDoS absorption from one IP** → **BGP Anycast CDN** ([topic 19](#19-multicast-anycast-redundancy), [topic 25](#25-proxies-load-balancers-cdns)).
5. **Need routing inside one organisation** → **OSPF**; **routing between organisations / ISPs** → **BGP-4 + RPKI** ([topic 18](#18-ospf-and-bgp)).
6. **Need fast site-to-site or remote VPN** → **WireGuard** (clamp MSS to `1,380`) ([topic 26](#26-vpns-attacks-zero-trust)).
7. **Need HTTP path routing & TLS termination** → **L7 Load Balancer**; **non-HTTP TCP/UDP at huge scale** → **L4 Load Balancer** ([topic 25](#25-proxies-load-balancers-cdns)).
8. **Need internal microservice security** → **Zero Trust (mTLS + per-request auth + K8s NetworkPolicy)** ([topic 26](#26-vpns-attacks-zero-trust), [topic 27](#27-datacentre-cloud-k8s)).

#### Easily Confused Terms

1. **Switch vs Router**: Switch forwards L2 frames inside one LAN by MAC; Router forwards L3 packets between networks by IP ([topic 1](#1-networking-in-one-picture)).
2. **Bandwidth vs Latency vs Throughput**: Bandwidth is link width (Mbps), latency is travel time (ms), throughput is actual achieved payload rate ([topic 2](#2-bandwidth-latency-loss)).
3. **Flow control (`rwnd`) vs Congestion control (`cwnd`)**: `rwnd` protects the *receiver's* buffer; `cwnd` protects the *network's* routers ([topic 20](#20-tcp-congestion-bufferbloat)).
4. **MTU vs MSS**: MTU is max IP packet (`1,500 B`); MSS is max TCP payload (`1,460 B` IPv4 / `1,440 B` IPv6) ([topic 17](#17-mtu-fragmentation-icmp)).
5. **FIN vs RST**: `FIN` is a polite half-close; `RST` kills the connection immediately ([topic 9](#9-tcp-basics)).
6. **TIME-WAIT vs CLOSE-WAIT**: `TIME-WAIT` is normal 60s cleanup on the side that closed first; `CLOSE-WAIT` piling up means the local app forgot to call `close()` ([topic 9](#9-tcp-basics)).
7. **DNSSEC vs DoH/DoT**: DNSSEC signs records for *authenticity* (still plaintext); DoH/DoT encrypts the client-to-resolver hop for *privacy* ([topic 23](#23-dns-security-and-ops)).
8. **NXDOMAIN vs NODATA**: `NXDOMAIN` means the domain name does not exist; `NODATA` (`NOERROR` + 0 answers) means the name exists, just not that record type ([topic 10](#10-dns-basics)).
9. **401 vs 403**: `401` means unauthenticated (who are you?); `403` means authenticated but forbidden ([topic 11](#11-http-basics)).
10. **502 vs 504**: `502 Bad Gateway` means upstream refused/crashed/invalid reply; `504 Gateway Timeout` means upstream was too slow to answer ([topic 25](#25-proxies-load-balancers-cdns)).
11. **Forward proxy vs Reverse proxy**: Forward acts for clients; Reverse sits in front of servers ([topic 25](#25-proxies-load-balancers-cdns)).
12. **Security Group vs NACL**: Security Group is stateful (instance-level, allow-only); NACL is stateless (subnet-level, ordered allow + deny) ([topic 27](#27-datacentre-cloud-k8s)).

#### Common Mistakes and Fixes

1. **Works on `localhost:8080`, unreachable from LAN** → Cause: app bound to `127.0.0.1` instead of `0.0.0.0` / `[::]`. Fix: check `ss -tlnp` and bind to all interfaces ([topic 15](#15-everyday-troubleshooting)).
2. **Ping and SSH connect over VPN, large files or TLS hang** → Cause: PMTUD black hole (ICMP Fragmentation Needed blocked). Fix: allow ICMP Type 3 Code 4 / ICMPv6 Type 2 and clamp TCP MSS to `1,380` ([topic 17](#17-mtu-fragmentation-icmp)).
3. **Browser works, `curl` / mobile app fails TLS verification** → Cause: server sends leaf `cert.pem` without intermediate CA. Fix: serve `fullchain.pem` ([topic 24](#24-tls-pki-operations)).
4. **Domain returns `SERVFAIL` right after changing DNS host** → Cause: stale DNSSEC `DS` record at registrar. Fix: remove or roll over `DS` cleanly before switching ([topic 23](#23-dns-security-and-ops)).
5. **Half of users still hit old server after DNS IP change** → Cause: high `86400`s TTL was not lowered beforehand. Fix: lower TTL to `60–300`s 24+ hours before cutover ([topic 10](#10-dns-basics)).
6. **Server outbound `apt` hangs after tightening firewall** → Cause: missing `ct state established,related accept` in input chain. Fix: place established/related allow rule at the top ([topic 13](#13-firewall-basics)).
7. **Slow 40 ms stall on small API calls** → Cause: Nagle's algorithm colliding with Delayed ACK. Fix: enable `TCP_NODELAY` and send headers+body together ([topic 20](#20-tcp-congestion-bufferbloat)).
8. **Host gets `169.254.x.x` IP** → Cause: DHCP failed (link down, VLAN mismatch, or exhausted DHCP pool). Fix: check link/VLAN and DHCP leases ([topic 6](#6-dhcp-and-nat)).

#### Also Good to Know

Minor areas summarised briefly, plus legacy technologies intentionally left out of the main topics:

1. **Email (SMTP `:25/:587`, IMAP `:993`)**: SMTP pushes mail between servers and from clients; IMAP syncs mailboxes. Prevent spoofing with three DNS records: **SPF** (allowed sender IPs), **DKIM** (cryptographic message signature), and **DMARC** (policy tying them together).
2. **SSH (`:22`) & SFTP**: encrypted remote shell and file transfer using public-key auth (`ed25519`); supports local/remote/SOCKS port forwarding and jump hosts (`ProxyJump`).
3. **NTP (`UDP 123`), SIP/RTP & MQTT/CoAP**: NTP keeps server clocks synced (critical for TLS cert validity and logs); SIP sets up VoIP calls carried over RTP; MQTT (TCP pub/sub) and CoAP (lightweight UDP) connect constrained IoT sensors.
4. **MPLS & Segment Routing**: label-switching techniques inside ISP and carrier WAN cores that steer traffic along engineered paths without full BGP lookups at every core router.
5. **QoS (DiffServ DSCP, Shaping vs Policing)**: marks priority traffic (voice/video) in IP headers; **shaping** smooths bursts by queuing excess packets, while **policing** drops or re-marks excess immediately.
6. **Cellular (5G) & LEO Satellite**: mobile networks handle high-speed handovers and variable radio latency; LEO constellations (like Starlink) cut satellite RTT from ~600 ms (geostationary) down to ~25–50 ms.
7. **Network Automation (SNMP, NETCONF/RESTCONF, gNMI)**: replaces manual CLI clicks on switches/routers with structured telemetry (gNMI/streaming metrics) and declarative API configuration.
8. **Legacy / Left Out (Deprecated or Obsolete)**:
   1. **Classful IPv4 (Class A/B/C)**: replaced by CIDR in 1993 (RFC 4632).
   2. **Ethernet Hubs & Token Ring**: half-duplex repeater hubs were completely replaced by switches.
   3. **RIP (v1/v2)**: hop-count distance vector replaced by OSPF/IS-IS in production.
   4. **SSL 2.0/3.0 & TLS 1.0/1.1**: formally deprecated by RFC 8996 due to cryptographic weaknesses; use TLS 1.3 (or 1.2 only for legacy compatibility).
   5. **Telnet & plain FTP**: send passwords in cleartext; replaced by SSH and SFTP.

#### Where to Go Next

1. **Go deeper on this site**: the full 94-topic [Networking Course](networking-course.html) (with the Lantern Cycles Sale-Day Outage case study, playbooks, and 334 worked questions) and the [Networking Courses catalog](networking-courses.html).
2. **Related TechToday courses**: [Operating Systems Crash Course](../os/os-crash-course.html) (sockets, kernel I/O, containers), [Web Security Courses](../web-security/web-security-courses.html), [Web Performance Courses](../web-performance/web-performance-courses.html), [Distributed Communication Patterns](../distributed-communication-patterns/distributed-communication-patterns-courses.html), [High Level Design](../hld/hld-courses.html), and [DevOps Courses](../devops/devops-courses.html).
3. **Authoritative specifications & references used for this course**:
   1. [RFC 9293 — TCP](https://www.rfc-editor.org/rfc/rfc9293) and [RFC 9438 — CUBIC](https://www.rfc-editor.org/info/rfc9438/).
   2. [RFC 9846 — TLS 1.3](https://www.rfc-editor.org/rfc/rfc9846.html) (July 2026, obsoleting RFC 8446).
   3. [RFC 9110 — HTTP Semantics](https://httpwg.org/specs/rfc9110.html), [RFC 9113 — HTTP/2](https://www.rfc-editor.org/rfc/rfc9113.html), [RFC 9000 — QUIC](https://www.rfc-editor.org/rfc/rfc9000), and [RFC 9114 — HTTP/3](https://www.rfc-editor.org/info/rfc9114/).
   4. [RFC 9499 — DNS Terminology](https://www.rfc-editor.org/info/rfc9499/) and [RFC 9364 — DNSSEC](https://www.rfc-editor.org/info/rfc9364/).
   5. [RFC 8200 — IPv6](https://datatracker.ietf.org/doc/html/rfc8200), [RFC 4271 — BGP-4](https://datatracker.ietf.org/doc/html/rfc4271), and [RFC 6811 — RPKI Origin Validation](https://www.rfc-editor.org/info/rfc6811/).
   6. [Linux kernel ip-sysctl documentation](https://docs.kernel.org/networking/ip-sysctl.html) and [ip(8) / ss(8) manual pages](https://man7.org/linux/man-pages/man8/ip.8.html).
   7. [Computer Networks: A Systems Approach](https://book.systemsapproach.org/) (Peterson & Davie) and [MDN HTTP Guide](https://developer.mozilla.org/en-US/docs/Web/HTTP).
