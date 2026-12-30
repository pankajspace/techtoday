<!--
Source: networking-course.html
Title: Networking Course | TechToday
Description: A complete, non-coding Networking course: Basic covers packets and layers, Ethernet and Wi-Fi, IPv4 addresses and subnetting, ARP, routing, DHCP, NAT, IPv6, ping and traceroute, ports, UDP, TCP, DNS, HTTP, TLS, firewalls and everyday troubleshooting; Advanced covers spanning tree and VLANs, Wi-Fi internals, IP in depth, OSPF and BGP, TCP reliability and congestion control, QUIC, DNSSEC, HTTP/2 and HTTP/3, certificates, email, VPNs, load balancers, CDNs, data-centre and cloud networks, packet capture and network design.
Theme-color: #0b0d10
Stylesheets: networking-study.css, ../../site-header.css
Scripts: networking-diagrams.js, networking-viz.js, networking-study.js
Back-href: networking-courses.html
Back-label: Networking Courses
Footer: Networking Course
-->

Navigation: [TechToday](../../index.html) · [← Networking Courses](networking-courses.html)

<a id="networking-course"></a>

# Networking

A network carries data between machines as small packets, and networking is the set of rules that gets each packet to the right place and makes sense of it when it arrives. The whole course follows one small business, **Lantern Cycles**, a bicycle repair and rental shop with a shop network, a second workshop site and a hosted website, and every command shown was run for real on a lab copy of that network (Ubuntu 24.04 LTS, Linux kernel 6.18). There is no programming here: you read explanations, pictures, real command output and worked problems. Start with **Basic** (19 topics) for the everyday picture and tools, then continue to **Advanced** (7 topics) for how each protocol works inside, how it fails and how real networks are built. Expand any topic, solution or animation to explore step by step.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [What a Network Is](#1-what-is-a-network)
2. [Packets and Layers](#2-packets-and-layers)
3. [Bandwidth, Latency and Loss](#3-bandwidth-latency-loss)
4. [Ethernet and MAC Addresses](#4-ethernet-and-mac)
5. [Switches and the Local Network](#5-switches-and-lans)
6. [Wi-Fi Basics](#6-wifi-basics)
7. [IPv4 Addresses and Subnet Masks](#7-ipv4-addresses)
8. [Subnetting with CIDR](#8-subnetting-cidr)
9. [ARP and the Default Gateway](#9-arp-and-default-gateway)
10. [Routers and Routing Tables](#10-routers-and-routing-tables)
12. [NAT and Private Addresses](#12-nat-basics)
13. [IPv6 Basics](#13-ipv6-basics)
14. [ICMP, Ping and Traceroute](#14-icmp-ping-traceroute)
15. [Ports and Sockets](#15-ports-and-sockets)
16. [UDP](#16-udp-basics)
17. [TCP: Reliable Connections](#17-tcp-basics)
19. [HTTP Basics](#19-http-basics)
20. [TLS and HTTPS Basics](#20-tls-https-basics)
21. [Firewall Basics](#21-firewalls-basics)

**Advanced**

25. [Ethernet in Depth](#25-ethernet-in-depth)
29. [Wi-Fi in Depth](#29-wifi-in-depth)
30. [Wi-Fi Security and Roaming](#30-wifi-security-and-roaming)
33. [Address Planning: VLSM, Aggregation and Special Ranges](#33-address-planning)
37. [IPv6 Addressing and Header in Depth](#37-ipv6-addressing-in-depth)
39. [Running IPv4 and IPv6 Together](#39-dual-stack-and-transition)
53. [Congestion Control: Slow Start to CUBIC](#53-congestion-control)

---

<a id="basic"></a>

## Basic

The everyday toolkit: how machines on one network and across the Internet find each other and talk, from cables and Wi-Fi up to a secure web page. After Basic you can read an IP address and a routing table, explain what DNS, TCP, HTTP and TLS each do, and find the usual faults with a handful of commands.

<a id="unit-1"></a>

## Unit 1 — How Networks Work

What a network is made of, how data is cut into packets and wrapped in layers, and how machines on one local network reach each other by cable and by Wi-Fi.

---

<a id="1-what-is-a-network"></a>

## 1. What a Network Is

### Theory

- **Smallest network** `2 devices, 1 link` <!-- good -->
- **Laptop to website here** `about 24 ms there and back` <!-- ok -->
- **The promise of the Internet** `best effort, no guarantee` <!-- bad -->

A **network** is a set of devices joined so that they can send data to each other. It exists so that one machine can use what another machine has: a web page, a file, a printer, a card payment service.

Five ideas carry the whole subject.

1. **Devices and links.** A network is made of devices and the connections between them.
2. **Addresses.** Every device that receives data needs an address, so that others can name it.
3. **Forwarding.** A device in the middle reads the address and passes the data one step closer.
4. **Shared links.** Data is cut into small pieces, so many conversations can take turns on one link.
5. **Agreed rules.** Both sides follow the same **protocol**: a written rule for what to send and how to answer.

#### The Parts: Hosts, Links, Switches and Routers

1. A **host** is a device that runs programs for people and uses the network: a laptop, a phone, a till, a web server. A host is also called an **end system**.
2. A **link** joins two devices directly: a copper cable, a glass fibre or a radio channel such as Wi-Fi.
3. A **switch** joins devices inside one local network. It passes data on by the local hardware address, called the **MAC address** ([topic 5](#5-switches-and-lans)).
4. A **router** joins different networks. It passes data on by the **IP address**, the address that works across networks ([topic 10](#10-routers-and-routing-tables)).
5. A **LAN** (local area network) covers a room, a building or a campus and is run by its owner. A **WAN** (wide area network) covers long distances, often over lines rented from a telecom company.

A box at home marked "router" is often a switch, a router, a Wi-Fi access point and a firewall in one case. Count the jobs, not the boxes.

```text
Lantern Cycles, Harbour Street shop
Hosts:    Asha's laptop 192.168.10.37, till 192.168.10.20, printer 192.168.10.50
Switch:   joins the laptop, the till and the router
Router:   192.168.10.1 inside, 198.51.100.7 outside
Links:    cables in the shop, one Internet line (100 Mbps down, 20 Mbps up)
```

#### The Lantern Cycles Network

Every topic in this course uses one small business. **Lantern Cycles** repairs and rents bicycles. Its website, `www.lanterncycles.example`, takes bookings.

1. **The people.** Asha owns the shop. Bilal is the mechanic. Chen helps with IT and fixes faults. Dora is a customer who books from her phone.
2. **The shop** on Harbour Street has a staff LAN `192.168.10.0/24` (the `/24` means the first three numbers are the same for every device on it) and a separate guest Wi-Fi `192.168.20.0/24`.
3. **The workshop** on Mill Lane, 3 km away, is a second small site with the LAN `192.168.30.0/24` and the public address `198.51.100.99`.
4. **The ISP** (Internet service provider) is NorthLine. Its first router is `198.51.100.1`.
5. **The hosting provider** is Quayside Hosting, network `203.0.113.0/24`. It runs the website at `203.0.113.10`, the name servers and the mail server.
6. **The core** is the long link between NorthLine and the hosting side. The router at its far end, `192.0.2.2`, belongs to Quayside Hosting. It is their **border router**: the one where their network starts.

> **Diagram:** `d01-lantern-map` — The Whole Lantern Cycles Network on One Map. Shop LAN → shop router → NorthLine → core → hosting.

The addresses come from ranges reserved for documentation, and the names end in `.example`. They never reach a real company.

The command outputs were produced in a lab: a copy of this network built on one Linux machine, with delay added to the long links. The course was written in December 2026 and tested on these versions. Other versions can print slightly different text.

```text
Ubuntu            24.04 LTS (24.04.5)
Linux kernel      6.18
iproute2 (ip, ss) 6.1.0
ping (iputils)    20240117
traceroute        2.1.5
curl              8.5.0
dig (BIND)        9.18.39
tcpdump           4.99.4
OpenSSL           3.0.13
nginx             1.24.0
```

#### Client and Server

1. A **server** is a program that waits for requests and answers them.
2. A **client** is a program that starts the conversation and asks for something.
3. The words name **roles in one conversation**, not types of machine. The same computer can be a client in one conversation and a server in another.
4. A server must be easy to find, so it keeps a known address and a known **port**, a number that picks the program on that machine ([topic 15](#15-ports-and-sockets)). Web servers use port `80` for HTTP and `443` for HTTPS.
5. A client uses a temporary port that its operating system picks.

Asha's laptop fetches a small file, the list of bikes, from the plain-text test site `kiosk.lanterncycles.example`:

```bash
# On Asha's laptop
curl -sS -o /dev/null \
  -w "%{http_code} %{size_download} bytes, sent from port %{local_port} \
to %{remote_ip} port %{remote_port}\n" \
  http://kiosk.lanterncycles.example/bikes.json
# 200 274 bytes, sent from port 47628 to 203.0.113.10 port 80
```

The laptop used port `47628` this time. The server used port `80`, as always. `200` means the request succeeded.

> **Diagram:** `d01-client-server` — The Client Asks and the Server Answers. Laptop (client) → request → web server → answer → laptop.

> **Analogy** 🎬
>
> **Picture it — a parcel service**
>
> Draw two houses and a few sorting offices between them. Every parcel carries the full address of where it goes and where it came from. Each office reads the address and picks only the next van. The invariant: no office needs to know the whole journey, only the next step. Unlike a good parcel service, this one may lose a parcel without telling you.

> **Interactive animation:** `t01-request-path`

#### The Internet Is a Network of Networks

1. An **internet** (small i) is any set of separate networks joined by routers.
2. The **Internet** (capital I) is the global one that uses the IP protocols.
3. No single company owns it. Each network is run by its owner: a home, a shop, a university, an ISP, a hosting provider.
4. Your device connects only to its own network. It reaches the rest because routers pass data from network to network.
5. Hosts on the same network and on distant networks speak the same protocols.

You can see the chain of routers with `traceroute`. It lists the devices that data passes on the way ([topic 14](#14-icmp-ping-traceroute)).

```bash
# On Asha's laptop. -n shows numbers only, -q 1 sends one probe per step
traceroute -n -q 1 www.lanterncycles.example
# traceroute to www.lanterncycles.example (203.0.113.10), 30 hops max, 60 byte packets
#  1  192.168.10.1  0.095 ms
#  2  198.51.100.1  1.663 ms
#  3  192.0.2.2  23.300 ms
#  4  203.0.113.10  23.334 ms
```

1. Step 1 is the shop router, under 1 ms away.
2. Step 2 is NorthLine's first router.
3. Step 3 is Quayside's border router, across the long core link, so the time jumps to about 23 ms.
4. Step 4 is the web server itself.

Each time is a **round-trip time** (RTT): from sending until the answer is back.

> **Diagram:** `d01-network-of-networks` — Three Networks, Each With Its Own Owner. Shop LAN → NorthLine → Quayside Hosting.

#### Packet Switching and Circuit Switching

There are two ways to share a network.

1. **Circuit switching** reserves a path before anyone speaks. The capacity is yours until you hang up. The old analogue telephone network worked this way.
2. A reserved circuit gives steady delay. Capacity you do not use is wasted, and a new call can be refused when no circuit is free.
3. **Packet switching** cuts data into **packets**. Each packet has a **header** (control information, including the addresses) and a piece of the data.
4. A switch or router receives a whole packet, stores it, then sends it on. This is **store and forward**.
5. Links are shared on demand. If packets arrive faster than a link can send them, they wait in a queue. If the queue fills, packets are dropped. That is **congestion**.
6. The Internet uses packet switching. Its main gain is that an idle user costs nothing.

Here is the cutting, with real numbers. A 5 MB test file on the website is `5,242,880` bytes. On this connection one packet carries at most `1,448` bytes of file data.

```text
5,242,880 bytes ÷ 1,448 bytes per packet = 3,620.8
So at least 3,621 packets.
Laptop's counter during one download: 3,643 more packets received
(the extra packets include setting up and closing the connection)
```

> **Diagram:** `d01-circuit-vs-packet` — A Reserved Slot Sits Idle, a Shared Link Does Not. Same three users → fixed slots, or packets in turn.

#### Best Effort: What the Network Does Not Promise

The network layer of the Internet, **IP**, tries to deliver each packet. It promises nothing. A packet may be:

1. **Lost**, often because a queue was full.
2. **Damaged** on the way, and then thrown away.
3. **Duplicated**.
4. **Out of order**, arriving after a packet that was sent later.

Routers handle each packet on its own and keep no record of your conversation. This keeps them simple, and lets traffic take another path when a router fails.

Repair is the job of the two ends. **TCP**, a protocol that runs on the hosts, numbers the data, notices what is missing and sends it again ([topic 17](#17-tcp-basics)). Some programs prefer to skip what is lost, such as live voice ([topic 16](#16-udp-basics)).

In the lab, the core link was set to drop 10% of packets in each direction. `ping` sends small test messages and counts the replies:

```bash
# On Asha's laptop: 20 test messages, one every 0.2 s
ping -c 20 -i 0.2 www.lanterncycles.example
# PING www.lanterncycles.example (203.0.113.10) 56(84) bytes of data.
# 64 bytes from www.lanterncycles.example (203.0.113.10): icmp_seq=1 ttl=61 time=23.1 ms
# ...
# 64 bytes from www.lanterncycles.example (203.0.113.10): icmp_seq=11 ttl=61 time=23.4 ms
# 64 bytes from www.lanterncycles.example (203.0.113.10): icmp_seq=17 ttl=61 time=23.6 ms
# ...
# --- www.lanterncycles.example ping statistics ---
# 20 packets transmitted, 15 received, 25% packet loss, time 3839ms
# rtt min/avg/max/mdev = 23.136/23.584/23.827/0.212 ms
```

With 10% loss each way, a probe survives with a chance of 90% × 90% = 81%. So about 19% loss is expected on average. A short run of 20 can easily show more or less.

Numbers 12 to 16 never came back. Nobody sent an error message. The loss shows only as a gap.

> **Diagram:** `d01-best-effort` — Five of Twenty Probes Never Come Back. Replies 1–11 → gap 12–16 → replies 17–20.

#### Who Writes the Rules

Equipment from different makers works together because the rules are public. Three names are enough for now. [Topic 46](#46-how-the-internet-is-built) gives the detail.

1. **IETF** (Internet Engineering Task Force) writes Internet protocols such as IP, TCP and HTTP. It is open to anyone. It publishes documents called **RFCs**. Not every RFC is a standard.
2. **IEEE 802** writes local network standards, such as Ethernet (802.3) and Wi-Fi (802.11).
3. **IANA** keeps the master lists: top-level domain names, blocks of IP addresses, and protocol numbers such as ports. Five regional registries share out the addresses.

#### When to Use It & How to Approach Problems with It

The picture of hosts, links, switches and routers is your first tool for any fault.

1. **Draw the path.** Write every device between the two ends, with its address.
2. **Name the roles.** Which side is the client, and which is the server?
3. **Find the last good step.** Test near devices first, then farther ones: your router, the ISP router, the server.
4. **Separate "no path" from "some loss".** Nothing arriving points to a broken step. Some arriving points to loss or a full queue.
5. **Ask what is shared.** If only one device fails, look at that device and its link. If all fail, look at what they share.

```bash
# On Asha's laptop: the first device to test is the router, then the far end
ip route
# default via 192.168.10.1 dev eth0 proto dhcp src 192.168.10.37
# 192.168.10.0/24 dev eth0 proto kernel scope link src 192.168.10.37
```

The first line says: for anything outside the LAN, hand the packet to `192.168.10.1`. This is the **default gateway** ([topic 9](#9-arp-and-default-gateway)).

- **Strength — Any network can join.** A new network needs one link and a router, and no central owner has to rebuild anything.
- **Strength — Idle users cost nothing.** Packet switching lets a busy device use capacity that others leave free.
- **Weakness — No delivery promise.** Packets can be lost, delayed or reordered, so the ends must cope.
- **Weakness — No reserved share.** When many devices are busy at once, each gets less and queues grow.

> **Key idea**
>
> The middle of the network forwards packets one step at a time. The ends make the conversation reliable.

> **Tip**
>
> Before you run any command, draw the path on paper. Most first guesses fail because one device was forgotten.

> **Warning**
>
> No ping reply does not prove that a machine is down. A firewall may drop the test message on purpose. The Lantern Cycles shop router ignores pings from the Internet.

> **Interview**
>
> "What is the difference between a switch and a router?" A switch forwards inside one local network by MAC address. A router forwards between networks by IP address.

### Questions

1. Chen's three tests: where is the break?

Asha says the website is gone. Chen runs three tests on her laptop. The shop router answered an earlier ping.

```text
ping -c 2 198.51.100.1   → 2 received, 0% packet loss
ping -c 2 203.0.113.10   → From 198.51.100.1: Destination Net Unreachable
traceroute -n -q 1       → 1 192.168.10.1,  2 198.51.100.1 !N
```

#### 1. Restart the Shop Router **Wrong place**

The tempting move is to restart the box you can touch. The outputs already clear it: packets pass through it and reach NorthLine. A restart would cut the shop off for a while and change nothing.

#### 2. Walk the Path Step by Step **Break beyond 198.51.100.1**

Recognise this as a "where does it stop?" problem. Line up the devices in order and tick off each one that answers.

```bash
# On Asha's laptop
ping -c 2 198.51.100.1
# 64 bytes from 198.51.100.1: icmp_seq=1 ttl=63 time=2.85 ms
# 64 bytes from 198.51.100.1: icmp_seq=2 ttl=63 time=2.83 ms
# ...
# 2 packets transmitted, 2 received, 0% packet loss, time 1001ms
ping -c 2 203.0.113.10
# From 198.51.100.1 icmp_seq=1 Destination Net Unreachable
# From 198.51.100.1 icmp_seq=2 Destination Net Unreachable
# ...
# 2 packets transmitted, 0 received, +2 errors, 100% packet loss, time 1002ms
traceroute -n -q 1 -m 5 203.0.113.10
# traceroute to 203.0.113.10 (203.0.113.10), 5 hops max, 60 byte packets
#  1  192.168.10.1  0.158 ms
#  2  198.51.100.1  2.885 ms !N
```

1. The LAN and the shop line work, because `198.51.100.1` answers.
2. The error comes **from** `198.51.100.1`. NorthLine's router says it has no way to the destination network.
3. `!N` in traceroute means the same: network unreachable.
4. The fault is beyond the shop. Chen reports it to NorthLine with these three outputs.

> **Interactive animation:** `t01-q-where`

2. Loss on the path: will the download be broken?

The core link drops 10% of packets in each direction. A ping shows `25% packet loss`. Asha then downloads the 5 MB file `big.bin`. Without loss it took `0.61` seconds. What arrives, and how long does it take?

#### 1. The File Arrives Damaged **Confuses IP with TCP**

It is easy to think that 25% lost probes mean a file with holes. That is true of IP alone. The download runs over TCP, which sends missing data again.

#### 2. Follow Both Layers **Complete but slow**

Ask two questions: what does the network promise, and what do the ends add?

```bash
# On Asha's laptop, with loss on the core link
curl -s --cacert root.pem -o big.bin -w "%{http_code} %{size_download} bytes in %{time_total} s\n" \
  https://www.lanterncycles.example/big.bin
# 200 5242880 bytes in 52.415330 s
```

(`root.pem` is the certificate of the lab's own certificate authority.)

1. All `5,242,880` bytes arrived, so TCP replaced every lost piece.
2. The time rose from `0.61` s to `52.4` s, about 86 times longer.
3. Waiting to notice a loss and send again costs time. TCP also slows down when it sees loss ([topic 53](#53-congestion-control)).
4. The fix is to find the lossy link. Downloading again only repeats the wait.

Loss is random, so your numbers will differ.

> **Interactive animation:** `t01-q-loss`

3. Reserve a slice for every device, or share the line?

The shop has 12 staff devices, up to 30 guest devices and 3 tills: `45` devices. The line brings `100` Mbps down. Asha wants to download a 5 MB file while the others are quiet. Compare a fixed reserved share for each device with sharing on demand.

#### 1. Reserve an Equal Slice **About 19 seconds**

This is circuit thinking: nobody can take your part. Recognise the cost by asking what happens to a slice whose owner is quiet.

1. Each slice is `100 ÷ 45 = 2.22` Mbps.
2. The file is `5,242,880 × 8 = 41,943,040` bits.
3. Time is `41.9 ÷ 2.22 = 18.9` seconds.
4. The other 44 slices stay empty all that time.

#### 2. Share on Demand **About 0.4 seconds**

This is packet switching: whoever has packets to send uses the line.

1. Asha is alone, so she can use up to `100` Mbps.
2. Time is `41.9 ÷ 100 = 0.42` seconds, before setup and headers.
3. If all 45 download at once and the line splits evenly, each gets `2.22` Mbps, the same as a slice.
4. Sharing is never a promise. A till that must always have capacity needs priority rules ([topic 56](#56-qos)).

> **Interactive animation:** `t01-q-share`

---

<a id="2-packets-and-layers"></a>

## 2. Packets and Layers

### Theory

- **Layers on the Internet** `4: application, transport, internet, link` <!-- good -->
- **Headers on one data frame here** `66 bytes` <!-- ok -->
- **Largest IP packet on normal Ethernet** `1500 bytes` <!-- ok -->

A **layer** is one job in the work of moving data, done by its own set of rules. Each layer adds a small label, called a **header**, in front of what it was given. The layer at the same level on the other side reads that label and removes it. Layering exists so that one part can change without rebuilding the rest: your browser works the same on a cable and on Wi-Fi.

1. **One job per layer.** A layer solves one problem and leaves the others alone.
2. **Each layer uses the one below.** It hands its data down and does not care how the lower layer moves it.
3. **Equals talk to equals.** The transport layer on your laptop talks, through its header, to the transport layer on the server.
4. **Down adds, up removes.** The sender wraps the data in headers. The receiver unwraps them in the opposite order.
5. **The inside stays closed.** A layer treats everything it receives from above as **payload** (the content being carried).

#### The Two Models Side by Side

Two maps of the layers are in daily use. The **TCP/IP model** describes how the Internet is built. Its specification for hosts, [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122), has four layers. The **OSI model** is an older reference model with seven layers. Its protocols did not become popular, but people still use its numbers to talk.

1. **Application** (TCP/IP) covers OSI layers 7, 6 and 5: application, presentation and session. It holds the rules of a program, such as HTTP or DNS.
2. **Transport** is OSI layer 4. It delivers data to the right program. **TCP** adds reliability and **UDP** does not.
3. **Internet** is OSI layer 3, the network layer. **IP** carries a packet from one host to another, across many networks.
4. **Link** covers OSI layers 2 and 1: data link and physical. It moves data across one direct connection, such as one cable or one radio channel.

Many books teach **five layers**: they split the link layer into a data link part and a physical part. That version is a teaching aid, not an official standard.

```text
Spoken shorthand      OSI number   Example at Lantern Cycles
"a layer 2 problem"       2        the till's frames do not reach the switch
"a layer 3 problem"       3        the laptop has no route to 203.0.113.10
"a layer 4 problem"       4        port 443 on the web server does not answer
"a layer 7 problem"       7        the booking page returns an error
```

> **Diagram:** `d02-two-models` — Seven OSI Layers Fit Into Four TCP/IP Layers. OSI 7, 6, 5 → application; 4 → transport; 3 → internet; 2, 1 → link.

#### Going Down: Encapsulation

**Encapsulation** means wrapping the data of one layer inside the unit of the layer below. Take one real request. Asha's laptop asks the test site `kiosk.lanterncycles.example` for the bike list over plain HTTP.

1. **Application.** The browser or `curl` writes an HTTP request of `100` bytes: `GET /bikes.json` and a few header lines ([topic 19](#19-http-basics)).
2. **Transport.** TCP puts a header in front, with the source port and the destination port `80`. Here the header is `32` bytes: 20 basic bytes and 12 bytes of options. Together: `132` bytes.
3. **Internet.** IP adds `20` bytes, with the source address `192.168.10.37` and the destination `203.0.113.10`. Together: `152` bytes.
4. **Link.** Ethernet adds `14` bytes: destination MAC, source MAC and a type field. Together: `166` bytes.
5. **On the wire.** The network card adds a `4` byte check value at the end (**FCS**, frame check sequence). It also sends an 8 byte start pattern and leaves a 12 byte pause before the next frame. Captures normally show none of these.

The unit at each step has its own name:

1. **Message** or data: what the application wrote. This is the everyday textbook use of the word.
2. **Segment**: a TCP header and its data. With UDP the unit is called a **datagram**.
3. **Packet**: an IP header and everything inside it. The exact RFC word for a whole one is **IP datagram**.
4. **Frame**: a link header, the packet, and usually a check value at the end.
5. **Bits**: the signals on the cable or the radio.

In daily speech people say "packet" for any of these. When you diagnose a fault, use the exact word.

> **Diagram:** `d02-encapsulation` — Each Layer Puts One More Header in Front. 100 bytes of HTTP → 132 segment → 152 packet → 166 frame.

> **Analogy** 🎬
>
> **Picture it — a letter inside envelopes**
>
> Draw a note, put it in an envelope with a room name, put that in one with a street address, and put that in a mail sack for the next post office. Each office opens the sack and uses a new one for the next leg. The envelope with the street address stays closed around the note. The invariant: every handler reads only its own label.

> **Interactive animation:** `t02-down-up`

#### Going Up: How the Receiver Knows What Is Inside

**Decapsulation** is the reverse walk. The receiver removes one header at a time. But after it removes a header, how does it know what comes next? Every header carries a field that says so.

1. The Ethernet **type** field: `0x0800` means an IPv4 packet follows. `0x0806` means an ARP message ([topic 9](#9-arp-and-default-gateway)).
2. The IP **protocol** field: `6` means TCP, `17` means UDP.
3. The **destination port**: it picks the program. Port `80` is the web server's HTTP, port `53` is DNS ([topic 15](#15-ports-and-sockets)).

This choosing of the right receiver is called **demultiplexing**: many conversations arrive on one cable, and these fields sort them.

> **Diagram:** `d02-demux` — Each Header Names Who Gets the Rest. Type 0x0800 → protocol 6 → port 80 → the web server program.

The same idea shows up when the laptop first pings the website with an empty neighbour list. Here `-e` makes `tcpdump` print the link header:

```bash
# On Asha's laptop, second terminal: start this capture first
tcpdump -nn -e -t -i eth0 "arp or icmp or port 53"
# (some lines cut; the output appears when the ping below runs)
# 00:00:5e:00:53:37 > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has
#     192.168.10.1 tell 192.168.10.37, length 28
# 00:00:5e:00:53:01 > 00:00:5e:00:53:37, ethertype ARP (0x0806), length 42: Reply 192.168.10.1
#     is-at 00:00:5e:00:53:01, length 28
# 00:00:5e:00:53:37 > 00:00:5e:00:53:01, ethertype IPv4 (0x0800), length 85:
#     192.168.10.37.54714 > 192.168.10.1.53: 22567+ A? www.lanterncycles.example. (43)
# ...
# 00:00:5e:00:53:37 > 00:00:5e:00:53:01, ethertype IPv4 (0x0800), length 98:
#     192.168.10.37 > 203.0.113.10: ICMP echo request, id 23392, seq 1, length 64
# First terminal: forget the router's MAC address, then ping once
ip neigh flush dev eth0; ping -c 1 www.lanterncycles.example
```

1. **ARP** sits directly inside Ethernet. It has no IP header.
2. The **DNS** question is `43` bytes, inside 8 bytes of UDP, 20 of IP and 14 of Ethernet: `85` in all ([topic 18](#18-dns-basics)).
3. The **ping** uses **ICMP**, a helper protocol of IP with no ports ([topic 14](#14-icmp-ping-traceroute)).

#### Reading the Layers in a Real Frame

A capture tool shows the layers one by one. Here Asha's laptop records the fetch into a file, then `tshark` (the text version of Wireshark) opens the request.

```bash
# On Asha's laptop
tcpdump -w kiosk.pcap -i eth0 "tcp port 80" 2>/dev/null &
sleep 1; curl -s -o /dev/null http://kiosk.lanterncycles.example/bikes.json; sleep 1; kill %1
tshark -r kiosk.pcap -Y http.request -V 2>/dev/null
# (most lines cut)
# Frame 4: 166 bytes on wire (1328 bits), 166 bytes captured (1328 bits)
# Ethernet II, Src: ICANNIANADep_00:53:37 (00:00:5e:00:53:37), Dst: ... (00:00:5e:00:53:01)
#     Type: IPv4 (0x0800)
# Internet Protocol Version 4, Src: 192.168.10.37, Dst: 203.0.113.10
#     .... 0101 = Header Length: 20 bytes (5)
#     Total Length: 152
#     Time to Live: 64
#     Protocol: TCP (6)
# Transmission Control Protocol, Src Port: 45150, Dst Port: 80, Seq: 1, Ack: 1, Len: 100
#     1000 .... = Header Length: 32 bytes (8)
# Hypertext Transfer Protocol
#     GET /bikes.json HTTP/1.1\r\n
# ...
```

The same frame as raw bytes is written in **hexadecimal**, where two characters make one byte:

```bash
tcpdump -r kiosk.pcap -nn -t -XX "tcp[tcpflags] & tcp-push != 0 and dst port 80" 2>/dev/null
# IP 192.168.10.37.45150 > 203.0.113.10.80: Flags [P.], ... length 100: HTTP: GET /bikes.json HTTP/1.1
#   0x0000:  0000 5e00 5301 0000 5e00 5337 0800 4500  ..^.S...^.S7..E.
#   0x0010:  0098 9af7 4000 4006 9890 c0a8 0a25 cb00  ....@.@......%..
#   0x0020:  710a b05e 0050 e084 7711 8502 1937 8018  q..^.P..w....7..
#   0x0030:  003f 4ebc 0000 0101 080a 85b8 fd39 39a8  .?N..........99.
#   0x0040:  d182 4745 5420 2f62 696b 6573 2e6a 736f  ..GET./bikes.jso
# ...
```

1. `0000 5e00 5301` is the destination MAC, then `0000 5e00 5337` is the source MAC, then `0800` says "IPv4".
2. `45` starts the IP header: version 4, header length 5 × 4 = 20 bytes. `0098` is 152, the total length.
3. `40 06` means a time to live of `0x40` = 64 and protocol 6, TCP.
4. `c0a8 0a25` is `192.168.10.37` and `cb00 710a` is `203.0.113.10`.
5. `b05e` is port 45150 and `0050` is port 80.
6. `4745 5420` is the text `GET `. The application data starts here.

#### Which Device Reads How Far

A device needs to read only as far as its job requires. That is why you can say which layer a device "works at".

1. A **host** (laptop, till, web server) uses all the layers.
2. A **hub** is layer 1: it repeats bits out of every other port. Hubs are obsolete.
3. A **switch** is layer 2: it reads MAC addresses and forwards frames inside one LAN ([topic 5](#5-switches-and-lans)). A Wi-Fi access point also joins at layer 2.
4. A **router** is layer 3: it reads the IP destination and chooses the next step ([topic 10](#10-routers-and-routing-tables)).
5. A **firewall** usually judges by addresses and ports, layers 3 and 4. Some also inspect the application data ([topic 21](#21-firewalls-basics)).
6. A **load balancer** shares requests between servers, either at layer 4 (by port) or at layer 7 (by what the request says).

One box can do several jobs. The shop router routes, translates addresses and filters.

> **Diagram:** `d02-devices` — A Device Opens Only the Headers Its Job Needs. Laptop all layers → switch 2 → router 3 → router 3 → server all layers.

#### What Changes on the Way and What Does Not

Chen captures the same request at three places: inside the shop router, on its Internet side and at the web server.

```bash
# On the shop router, inside (lan0) and outside (wan0), then on the web server (eth0)
tcpdump -nn -e -v -t -i lan0 -c 1 "tcp dst port 80 and greater 120"
# 00:00:5e:00:53:37 > 00:00:5e:00:53:01, ... length 166: (... ttl 64, id 26521, ... length 152)
#     192.168.10.37.39112 > 203.0.113.10.80: Flags [P.], cksum 0x3492 (correct), ... length 100
tcpdump -nn -e -v -t -i wan0 -c 1 "tcp dst port 80 and greater 120"
# 00:00:5e:00:53:07 > 00:00:5e:00:53:a1, ... length 166: (... ttl 63, id 26521, ... length 152)
#     198.51.100.7.39112 > 203.0.113.10.80: Flags [P.], cksum 0xd524 (correct), ... length 100
tcpdump -nn -e -v -t -i eth0 -c 1 "tcp dst port 80 and greater 120"
# 00:00:5e:00:53:b2 > 00:00:5e:00:53:10, ... length 166: (... ttl 61, id 26521, ... length 152)
#     198.51.100.7.39112 > 203.0.113.10.80: Flags [P.], cksum 0xd524 (correct), ... length 100
```

1. **The frame is new on every link.** Each router removes the old link header and writes its own. So the MAC addresses change each time.
2. **The packet travels on.** The IP identification `26521` is the same everywhere, so it is the same packet.
3. **TTL goes down by one at each router.** TTL (time to live) is a hop counter: `64 → 63 → 61` after three routers. The IP header checksum is then computed again.
4. **This shop router also does NAT.** It replaces the private source address `192.168.10.37` with `198.51.100.7` ([topic 12](#12-nat-basics)).
5. **The data is untouched.** The `100` bytes of HTTP arrive as they left.

> **Diagram:** `d02-hop-changes` — MAC Addresses Change on Every Link, the Data Does Not. Shop LAN → NorthLine link → server link.

#### Where the Model Bends

Layers are a design tool, not a law. Know where they leak.

1. **NAT reaches two layers up.** TCP's checksum also covers the IP addresses. So a router that changes an address must change the TCP checksum: `0x3492` became `0xd524` above.
2. **Some protocols fit no single layer.** TLS, which encrypts web traffic, has been argued to be transport or presentation ([topic 20](#20-tls-https-basics)). ARP is usually called layer 2 by convention only.
3. **QUIC**, used by HTTP/3, runs over UDP and does the transport and encryption jobs together.
4. **Hiding information has a price.** [RFC 3439](https://www.rfc-editor.org/rfc/rfc3439) warns that layers can repeat each other's work, such as error recovery, and hide facts a lower layer needs.
5. **IP is the narrow waist.** Many link technologies sit below it and many applications above it. Changing IP itself is therefore slow and hard.
6. **Captures can mislead.** A network card may split or check data after the capture point. A capture on the sending host can then show oversized packets or "bad" checksums that never reach the wire.

#### When to Use It & How to Approach Problems with It

Layers turn "the network is broken" into a short list of smaller questions. Use them when you do not yet know where a fault is.

1. **Link:** is the cable or Wi-Fi up, and can you reach your own router?
2. **Internet:** can you reach the far host by IP address?
3. **Transport:** does the port answer, or is it refused or silent?
4. **Application:** what does the program say, such as an HTTP status code?

Recipe: take each piece of evidence, ask which layer had to work to produce it, and test just above the highest layer that works. A success at one layer shows that the layers under it worked on that path. A failure does not show which lower layer broke. [Topic 23](#23-everyday-troubleshooting) gives the commands.

- **Strength — Parts can be swapped.** Wi-Fi replaces a cable and the web page does not notice.
- **Strength — Shared words.** "Layer 3 fault" tells a colleague where to look.
- **Weakness — Overhead.** Every layer adds bytes and work: a 100 byte request grows to 166 before it leaves the laptop.
- **Weakness — Not a strict fit.** NAT, TLS and ARP cross the lines.

> **Key idea**
>
> Each layer adds its own header going down and reads only its own header coming up. Routers replace the link header on every hop, while the data inside travels on.

> **Tip**
>
> When you read a capture, work from the outside in: MAC addresses, then IP addresses, then ports, then the data.

> **Warning**
>
> A MAC address never tells you who the far end is. On a web request from the shop, the destination MAC is the shop router's, not the web server's.

> **Interview**
>
> "What happens to the headers when a packet crosses a router?" The link header is removed and a new one is written. The IP header stays, with a lower TTL and a new checksum, and NAT may also rewrite addresses or ports.

### Questions

1. How much of the traffic is the bike list?

Asha's laptop fetches `/bikes.json`, a file of `274` bytes. These are all the frames of that fetch. The columns are frame number, captured frame length, IP length and bytes of TCP data.

```text
tshark -r kiosk.pcap -T fields -e frame.number -e frame.len -e ip.len -e tcp.len
1    74    60    0
2    74    60    0
3    66    52    0
4   166   152  100     request
5    66    52    0
6   332   318  266     reply: HTTP headers
7    66    52    0
8   340   326  274     reply: the file
9    66    52    0
10   66    52    0
11   66    52    0
12   66    52    0
```

#### 1. Count the Data Frames Only **Too rosy: 33%**

It is tempting to add only the three frames that carry text: `166 + 332 + 340 = 838` bytes, so `274 ÷ 838 = 33%`. The nine other frames did cross the cable. TCP needs them to open, confirm and close the connection ([topic 17](#17-tcp-basics)).

#### 2. Count Every Frame and Every Extra Byte **About 16%**

Recognise an overhead question by asking "what had to be sent so that this could arrive?". Add all the frames, then add what the capture does not show.

1. All 12 frames: `1448` bytes captured. (It is chance that this equals the 1,448 data bytes that fit in one full packet.)
2. HTTP inside them: `100 + 266 + 274 = 640` bytes. Ethernet, IP and TCP headers are the other `808`.
3. The file alone is `274 ÷ 1448 = 19%` of the captured bytes.
4. Each frame also costs `4 + 8 + 12 = 24` bytes (check value, start pattern, pause). `12 × 24 = 288`.
5. On the wire: `1448 + 288 = 1736` bytes, and `274 ÷ 1736 = 16%`.

Small transfers are mostly overhead. A full-size frame carrying 1448 data bytes is about `94%` data on the wire.

> **Interactive animation:** `t02-q-overhead`

2. Is something changing our packets?

Chen compares two captures of one request: one on the shop LAN side of the router and one at the web server.

```text
                 shop LAN (lan0)          web server (eth0)
source MAC       00:00:5e:00:53:37        00:00:5e:00:53:b2
destination MAC  00:00:5e:00:53:01        00:00:5e:00:53:10
source IP        192.168.10.37            198.51.100.7
destination IP   203.0.113.10             203.0.113.10
TTL              64                       61
TCP checksum     0x3492                   0xd524
data             100 bytes, GET           100 bytes, GET
```

Which of these differences is a fault?

#### 1. Treat Every Difference as Damage **Wrong alarm**

Expecting the same bytes at both ends sounds careful. It is wrong: headers are meant to change on the way. Only the application data is expected to arrive unchanged here.

#### 2. Explain Each Field by Its Layer **No fault**

Go through the fields from the link layer upward and name who is allowed to change each one.

1. **MAC addresses:** link layer. They belong to one link, and there are several links on this path. Expected.
2. **TTL:** internet layer. `64 - 61 = 3` routers: the shop router, `198.51.100.1` and `192.0.2.2`. Expected.
3. **Source IP:** the shop router's NAT writes its public address. Expected.
4. **TCP checksum:** it covers the IP addresses, so it must change with them. Both captures mark it correct.
5. **Data:** the same 100 bytes. Nothing was altered.

> **Interactive animation:** `t02-q-compare`

3. Which layer is failing?

Dora says "the website is broken". Chen collects five results on Asha's laptop.

```text
ping -c 2 -q 203.0.113.10
# 2 packets transmitted, 2 received, 0% packet loss, time 1001ms
nc -vz -w 3 www.lanterncycles.example 80
# Connection to www.lanterncycles.example (203.0.113.10) 80 port [tcp/http] succeeded!
nc -vz -w 3 www.lanterncycles.example 8080
# nc: connect to www.lanterncycles.example (203.0.113.10) port 8080 (tcp) failed: Connection refused
nc -vz -w 3 www.lanterncycles.example 8443
# nc: connect to www.lanterncycles.example (203.0.113.10) port 8443 (tcp) timed out: Operation now in progress
curl -sS -o /dev/null -w "%{http_code}\n" --cacert root.pem https://www.lanterncycles.example/maintenance
# 503
```

(`root.pem` is the certificate of the lab's own certificate authority.) For each of the last three lines, say which layer reports the problem.

#### 1. Call It a Network Fault **Too vague**

"It does not work, so the network is down" ignores the first two results. They show that the path to the server is fine.

#### 2. Place Each Result on a Layer **Three different messages**

Ask what had to work for each message to appear, and who sent it.

1. **Ping answers:** link and internet layers work all the way to `203.0.113.10`.
2. **Port 80 succeeds:** the transport layer works, and a program is listening. The name was also turned into an address, so DNS answered.
3. **8080 refused:** transport layer. The server's operating system answered "no", usually because no program listens there.
4. **8443 timed out:** transport layer, but silence. Something dropped the attempt without answering, often a firewall ([topic 21](#21-firewalls-basics)).
5. **503:** application layer. Every layer below carried the request and the reply. The web server itself says the service is unavailable.

> **Interactive animation:** `t02-q-which-layer`

---

<a id="3-bandwidth-latency-loss"></a>

## 3. Bandwidth, Latency and Loss

### Theory

- **Units** `1 byte = 8 bits` <!-- great -->
- **Light in glass fibre** `about 5 µs per km` <!-- ok -->
- **Ping on a busy upload** `24 ms became 165 ms` <!-- bad -->

"The network is slow" can mean four different things. The link carries too little (**bandwidth**). Each answer takes too long to come back (**latency**). The delay keeps changing (**jitter**). Or some data never arrives (**packet loss**). Each one has its own cause and its own fix.

1. **Bandwidth is a rate.** It says how many bits per second a link can send.
2. **Latency is a time.** It says how long data takes to get there.
3. **More bandwidth does not shorten the distance.** It only pushes bits onto the link faster.
4. **The slowest link sets the limit.** A path is no faster than its narrowest part.
5. **Waiting lines cost time, then data.** A queue adds delay as it fills. When it is full, packets are dropped.

#### Bits, Bytes and the Units That Trip People Up

1. A **bit** is a single 0 or 1. A **byte** is 8 bits. Write `b` for bit and `B` for byte.
2. Links are sold in bits per second: `100 Mbps` means 100 million bits per second.
3. Files are measured in bytes. Many download tools show bytes per second, such as `MB/s`.
4. To turn Mbps into MB/s, divide by 8. So `100 Mbps` is `12.5 MB/s`.
5. Data rates use steps of 1,000: `1 kbps` = 1,000, `1 Mbps` = 1,000,000, `1 Gbps` = 1,000,000,000 bits per second.
6. File tools often use steps of 1,024. The exact names for those are KiB and MiB, but many tools print KB and MB.

```text
The test file big.bin on the Lantern Cycles website
Size:        5 × 1,048,576 = 5,242,880 bytes
In bits:     5,242,880 × 8 = 41,943,040 bits
At 100 Mbps: 41,943,040 ÷ 100,000,000 = 0.42 s
At 20 Mbps:  41,943,040 ÷  20,000,000 = 2.10 s
```

These times are the best case. They leave out headers and the time to set up the connection.

#### Bandwidth and Throughput

1. **Bandwidth** here means the bit rate of a link: what it can carry. (In radio and signal work the same word means a range of frequencies in hertz.)
2. **Throughput** is what you actually get, in data per second.
3. **Goodput** is the useful data that reaches the program. It does not count headers, or a piece that had to be sent twice.
4. The **bottleneck** is the slowest or most crowded link on the path. It sets the throughput.
5. A shared link is divided between those using it at that moment.
6. The shop line is `100 Mbps` down and `20 Mbps` up. The two directions are separate limits.

> **Diagram:** `d03-bottleneck` — The Narrowest Link Sets the Speed of the Whole Path. Laptop → 1 Gbps → shop router → 20 Mbps → NorthLine → 1 Gbps → server.

**iperf3** is a tool that measures throughput. It runs at both ends and sends test data for a few seconds. `-R` makes the far end send, so this is a download:

```bash
# On Asha's laptop: 3-second download test from the web server
iperf3 -c 203.0.113.10 -t 3 -R
# [ ID] Interval           Transfer     Bitrate         Retr
# [  5]   0.00-3.02   sec  36.1 MBytes   100 Mbits/sec   29             sender
# [  5]   0.00-3.00   sec  33.4 MBytes  93.3 Mbits/sec                  receiver
```

Read the `receiver` line: it is what arrived. The line is `100 Mbps`, and `93.3 Mbps` of data got through. The rest goes mostly on headers. On Ethernet, full-size TCP packets can carry at most about 94% of the link rate as data.

#### The Four Delays

A packet crosses one link at a time. At each step four delays add up.

1. **Processing delay.** The router reads the header and chooses where to send the packet. It is usually very small.
2. **Queuing delay.** The packet waits behind others for the same link. It changes from moment to moment.
3. **Transmission delay.** The time to push all the bits onto the link. It is the packet size divided by the link rate. It is also called serialisation delay.
4. **Propagation delay.** The time for a bit to travel along the link. It is the distance divided by the signal speed.

> **Diagram:** `d03-four-delays` — One Packet Pays Four Delays at Every Hop. Read header → wait in the queue → push bits out → travel along the fibre.

Take one `1,500`-byte packet leaving the shop on the `20 Mbps` upload line. Say three packets of the same size are ahead of it, and the next router is `200 km` away by fibre. The distance is only an example.

```text
Transmission: 12,000 bits ÷ 20,000,000 bits/s = 0.6 ms
Queuing:      3 packets ahead × 0.6 ms       = 1.8 ms
Propagation:  200 km × 5 µs per km           = 1.0 ms
Processing:   very small, left out
Total for this hop:                            3.4 ms
```

> **Interactive animation:** `t03-four-delays`

Transmission depends on size and rate. Propagation depends on distance and on the material. Signals travel at about 200,000 km per second in glass fibre, a little faster in copper.

> **Diagram:** `d03-send-vs-travel` — A Faster Link Shrinks Sending Time, Not Travel Time. Sending 1,500 bytes at three rates, against travelling two distances.

> **Analogy** 🎬
>
> **Picture it — a road with a toll gate**
>
> A convoy of cars is one packet. The gate lets cars through one by one: that is transmission. Each car then drives to the next town: that is propagation. A line at the gate is queuing. Draw a gate, a road and a town. More gates empty the convoy onto the road sooner, but the town does not move closer.

#### Latency and Round-Trip Time

1. **Latency** (or delay) is the time for data to cross the network one way.
2. **Round-trip time** (**RTT**) is there and back. `ping` measures it.
3. From Asha's laptop: under `1 ms` to the shop router and about `24 ms` to the website.
4. Distance puts a floor under RTT: about `10 ms` for every 1,000 km of fibre. Real paths are longer than a straight line.
5. A satellite in a high, fixed orbit (35,786 km up) has a floor of about `477 ms` there and back, before any other delay.

```bash
# On Asha's laptop: -c 10 sends ten probes, -i 0.2 sends one every 0.2 s
ping -c 10 -i 0.2 www.lanterncycles.example
# ...
# 10 packets transmitted, 10 received, 0% packet loss, time 1807ms
# rtt min/avg/max/mdev = 23.134/23.660/24.205/0.323 ms
```

One web request needs several round trips. Here the laptop fetches the small bike list, `274` bytes:

```bash
# On Asha's laptop: print how long after the start each step finished (seconds)
curl -s --cacert root.pem -o /dev/null -w "dns %{time_namelookup}  connect %{time_connect}  \
tls %{time_appconnect}  first byte %{time_starttransfer}  total %{time_total}\n" \
  https://www.lanterncycles.example/bikes.json
# dns 0.000588  connect 0.024337  tls 0.053602  first byte 0.077267  total 0.077312
```

(`root.pem` is the certificate of the lab's own certificate authority.) Connecting takes one round trip. Setting up encryption takes another. The request and the first byte of the answer take a third. That is `77 ms` for 274 bytes, and almost all of it is waiting.

#### Delay Under Load: the Queue

A router that receives data faster than it can send it keeps the extra in memory, the **queue**. A long queue means every new packet waits, including your small ones.

For this test the lab's shop router was set to send at only `20 Mbps`, like the real upload line. The laptop started a large upload and pinged the website during it:

```bash
# On Asha's laptop, while a 6-second upload runs (iperf3 -c 203.0.113.10 -t 6)
ping -c 10 -i 0.2 www.lanterncycles.example
# 64 bytes from www.lanterncycles.example (203.0.113.10): icmp_seq=1 ttl=61 time=327 ms
# 64 bytes from www.lanterncycles.example (203.0.113.10): icmp_seq=2 ttl=61 time=291 ms
# ...
# 64 bytes from www.lanterncycles.example (203.0.113.10): icmp_seq=10 ttl=61 time=168 ms
# 10 packets transmitted, 10 received, 0% packet loss, time 1805ms
# rtt min/avg/max/mdev = 163.598/196.707/327.498/57.263 ms, pipe 2
```

Before the upload the average was `23.8 ms`. No link got longer. The extra time was spent waiting in the router's queue. Queues that are too large and stay full are called **bufferbloat** ([topic 55](#55-queues-bufferbloat-aqm)).

> **Diagram:** `d03-queue-ping` — An Upload Fills the Queue and Every Ping Waits. Idle pings near 24 ms → upload starts → 327 ms → settles near 165 ms.

#### Jitter: Delay That Will Not Stay Still

1. **Jitter** is the variation in delay from one packet to the next. Standards prefer the name "delay variation".
2. The usual cause is a queue that grows and shrinks.
3. A file download does not care. A voice or video call does, because sound must play at an even pace.
4. Call programs hold packets for a moment in a **jitter buffer**, then play them evenly. A bigger buffer hides more jitter but adds delay.
5. In `ping`, look at the gap between `min` and `max`, and at `mdev`, a measure of spread.

```text
Website ping, calm path:    min 23.1  avg 23.7  max 24.2  mdev 0.3 ms
Website ping, jittery path: min 15.9  avg 24.4  max 37.8  mdev 6.1 ms
```

The averages are almost equal. A call on the second path would still be worse. The lab added random delay on the long link to produce it.

#### Packet Loss

1. **Loss** means a packet was sent and never arrived. Give it as a percentage.
2. The usual cause is a full queue that drops new packets.
3. A packet damaged on the way is thrown away, so it also counts as lost. This is rare on good cables and more common on radio links such as Wi-Fi.
4. TCP sends lost data again, so a file still arrives whole, only later ([topic 17](#17-tcp-basics)).
5. A live call does not wait for a resend. You hear a gap.

In the lab the long link was set to drop 5% of packets in each direction. **mtr** pings every router on the path, many times:

```bash
# On Asha's laptop: -r report, -n numbers only, -c 100 probes per hop
mtr -rn -c 100 -i 0.2 www.lanterncycles.example
# HOST: laptop                      Loss%   Snt   Last   Avg  Best  Wrst StDev
#   1.|-- 192.168.10.1               0.0%   100    0.1   0.1   0.0   0.1   0.0
#   2.|-- 198.51.100.1               0.0%   100    2.9   2.8   2.3   4.9   0.3
#   3.|-- 192.0.2.2                  7.0%   100   23.7  23.6  22.5  26.9   0.6
#   4.|-- 203.0.113.10               6.0%   100   23.4  23.7  22.7  26.8   0.7
```

1. Loss starts at hop 3 and is still there at the destination. That loss is real, and it begins between hop 2 and hop 3.
2. Loss on one middle hop that is gone at later hops usually means the router limits its own replies. Your data is not affected.
3. A probe and its reply both cross the bad link, so about `10%` should fail. Loss is random, so one run shows 6% or 7%.

> **Diagram:** `d03-loss-hops` — Real Loss Stays Until the Destination. Hops 1 and 2 at 0% → hop 3 at 7% → destination at 6%.

With this loss, the download of `big.bin` took `25.3 s` instead of `0.60 s`. All `5,242,880` bytes arrived.

#### When to Use It & How to Approach Problems with It

1. **Big transfer is slow?** Think throughput. Find the bottleneck and measure with `iperf3`.
2. **Small things feel slow** (pages, clicks, database queries)? Think RTT and the number of round trips. More bandwidth will not help much.
3. **Slow only when someone uploads or downloads?** Think queue. Compare `ping` idle and busy.
4. **Calls break up?** Look at jitter and loss, not at the speed test.
5. **Very slow with a fast line?** Look for loss with `mtr`.
6. **Recipe:** name the symptom, measure when idle, measure when busy, then change one thing and measure again.

A rough estimate for a transfer is: `time = round trips × RTT + size ÷ throughput`. For small data the first part wins. For big data the second part wins.

- **Strength — Four numbers, four causes.** Measuring them separately stops you from paying for the wrong fix.
- **Weakness — One moment only.** A quiet-hour test can miss a problem that appears every afternoon.
- **Best Practice — Keep a baseline.** Write down normal ping and throughput while all is well.
- **Anti-Pattern — Speed test as the only check.** It shows throughput and hides what a call or a click feels like.

> **Key idea**
>
> Bandwidth is how fast you can pour data in. Latency is how long it takes to come out the other end.

> **Tip**
>
> Check the capital B before any sum. `MB/s` and `Mbps` differ by a factor of 8.

> **Warning**
>
> `ping` uses small test messages of its own kind (ICMP). A network may drop, limit or favour them, so confirm a surprising result with a test of the real service.

> **Interview**
>
> "What is the difference between transmission delay and propagation delay?" Transmission is pushing the bits out: size ÷ rate. Propagation is the journey: distance ÷ signal speed.

### Questions

1. The line is 100 Mbps, but the download shows 8.8 MB/s

Asha downloads `big.bin` and reads the speed. She also asks how long a 3 GB video (3,000,000,000 bytes) will take to upload on the `20 Mbps` upload side.

```text
curl -s --cacert root.pem -o /dev/null \
  -w "%{size_download} bytes in %{time_total} s = %{speed_download} B/s\n" \
  https://www.lanterncycles.example/big.bin
5242880 bytes in 0.595415 s = 8805421 B/s
```

#### 1. Compare the Two Numbers Directly **Unit mistake**

`8.8` next to `100` looks like less than a tenth of what she pays for. The tool counts bytes and the line is sold in bits. Spot the trap by reading the unit before the number.

#### 2. Convert, Then Explain the Gap **70 Mbps, 20 minutes**

Put both numbers in the same unit first. Then ask what a single short download can lose.

1. `8,805,421 × 8 = 70,443,368` bits per second, so `70.4 Mbps`.
2. Headers take a share of the line, so data cannot reach `100 Mbps`.
3. The `0.60 s` includes connecting, encryption and a gentle start: TCP raises its speed step by step ([topic 53](#53-congestion-control)).
4. A longer `iperf3` download on the same line received `93.3 Mbps`. The line is fine.
5. The upload is `3,000,000,000 × 8 = 24,000,000,000` bits.
6. `24,000,000,000 ÷ 20,000,000 = 1,200 s`, which is **20 minutes** at the very best.

> **Interactive animation:** `t03-q-units`

2. Will a 1,000 Mbps line make the bike list appear faster?

A salesperson offers Lantern Cycles a line ten times faster. Asha's complaint is that the bike list feels slow. Use the measured timings.

```text
Fetch of /bikes.json (274 bytes)     total 77.3 ms
  connect done                             24.3 ms
  encryption ready                         53.6 ms
  first byte of the answer                 77.3 ms
Round trip to the website            about 24 ms
```

#### 1. Buy the Faster Line **Saves almost nothing**

Ten times the bandwidth sounds like ten times the speed. It only shortens transmission delay, and 274 bytes hardly have any.

1. At `100 Mbps` the body needs `2,192 ÷ 100,000,000 s`, about `22 µs`.
2. At `1,000 Mbps` it needs about `2 µs`.
3. The saving is about `20 µs` out of `77,000 µs`. Headers and setup messages add a few kilobytes, still under 1 ms.

#### 2. Count the Round Trips **Cut waiting instead**

Recognise a latency problem: tiny data, time close to a whole number of round trips.

1. `77.3 ms ÷ 24 ms` is a little over 3 round trips.
2. Reusing an open connection skips the first two, leaving about one round trip ([topic 65](#65-http-messages-and-connections)).
3. Caching skips the trip: `/bikes.json` may be reused for 300 seconds ([topic 19](#19-http-basics)).
4. A server or cache closer to the users shortens each trip ([topic 79](#79-cdns-and-the-edge)).

> **Interactive animation:** `t03-q-roundtrips`

3. The website crawls whenever the photo backup runs

Chen notices that pages are slow only while the shop's photos upload to a backup service. He pings the website before and during an upload on the `20 Mbps` line.

```text
Idle:      rtt min/avg/max/mdev = 23.283/23.752/24.377/0.376 ms         0% loss
Uploading: rtt min/avg/max/mdev = 163.598/196.707/327.498/57.263 ms     0% loss
```

#### 1. Blame the Website and Wait **Misses the pattern**

The pages are slow, so the server looks guilty. But the slowness starts and stops with the upload in the shop. A fault at the far end would not follow your own backup.

#### 2. Compare Idle With Busy **Queue at the upload**

This is the test for a full queue: same target, same commands, only the load differs.

1. RTT rose from about `24 ms` to about `165 ms` once the upload settled.
2. The extra is `165 − 24 = 141 ms` of waiting.
3. At `20 Mbps`, `0.141 × 20,000,000 = 2,820,000` bits are waiting, about `350 KB`.
4. No loss appears in the pings, so this is delay, not a broken link.
5. A page request leaves by the same upload direction, so it waits in the same queue.
6. Fixes: run the backup at night, limit its rate, or use a router with smarter queues ([topic 55](#55-queues-bufferbloat-aqm)).

> **Interactive animation:** `t03-q-queue`

---

<a id="4-ethernet-and-mac"></a>

## 4. Ethernet and MAC Addresses

### Theory

- **MAC address** `48 bits = 6 bytes` <!-- great -->
- **Standard MTU** `1500 bytes of payload` <!-- good -->
- **Frame size** `64 to 1518 bytes (untagged)` <!-- ok -->
- **A damaged frame** `is thrown away, not resent` <!-- bad -->

**Ethernet** is the set of rules for sending data over a cable inside a local network. It says what the cables and connectors are, how fast bits travel, and how those bits are grouped. The standards body IEEE publishes it as **802.3**, first in 1983.

A **frame** is one group of bytes that Ethernet carries: your data with a short label in front and a check value at the end.

1. **Everything travels in frames.** Every packet that leaves a cable port is put into a frame first.
2. **Every frame names two cards.** It carries the address of the receiver and the address of the sender.
3. **The address is a MAC address.** It is a 48-bit number that belongs to a network card, such as `00:00:5e:00:53:37`.
4. **A MAC address works on one local network only.** A router removes the old frame and builds a new one for the next link.
5. **Ethernet checks but does not repair.** A damaged frame is dropped. Something above Ethernet has to notice and send the data again.

> **Analogy** 🎬
>
> **Picture it — parcels inside one building**
>
> Each desk in an office has a number. A parcel carries "to desk", "from desk", a word about what is inside, and a seal that shows damage. The porter delivers inside this building only. For another building, the parcel goes to the post room, which writes a new label.
>
> What to draw: three desks, one porter, one post room. The invariant to track: the label on the outside names desks in this building, never a desk far away.

#### Cables, Ports and Speeds You Will See

1. **Twisted pair** is the common office cable. It holds pairs of copper wires twisted together to reduce interference. Its plug is usually called `RJ45`.
2. A copper link is at most **100 m** long, patch leads included. For longer runs, add a switch in between or use fibre.
3. The **category** printed on the cable says how much it can carry. `Cat5e` carries up to 2.5 Gbit/s. `Cat6` carries 1 Gbit/s for 100 m and 10 Gbit/s only up to 55 m. `Cat6A` carries 10 Gbit/s for the full 100 m.
4. **Optical fibre** carries light through glass. **Multimode** fibre is for short runs inside a building. **Single-mode** fibre is for long runs of many kilometres. Jackets are often orange or aqua for multimode and yellow for single-mode, but check the printing.
5. A fibre port on a switch usually takes a small plug-in module called a **transceiver**: `SFP` for 1 Gbit/s, `SFP+` for 10, `SFP28` for 25, `QSFP28` for 100. The modules at both ends must match each other and the fibre.

Speed names read as speed, then `BASE`, then the medium. `T` means twisted pair.

```text
100BASE-TX    100 Mbit/s   twisted pair ("Fast Ethernet")
1000BASE-T    1 Gbit/s     twisted pair ("gigabit")
10GBASE-T     10 Gbit/s    twisted pair
10GBASE-SR    10 Gbit/s    multimode fibre (up to 400 m on the OM4 grade)
10GBASE-LR    10 Gbit/s    single-mode fibre (up to 10 km)
```

The two ends of a copper link agree on speed and **duplex** by themselves. Full duplex means both ends can send at the same time. This agreement is called **auto-negotiation**. Leave it on at both ends. A gigabit copper link does not work without it. More in [topic 25](#25-ethernet-in-depth).

> **Diagram:** `d04-media` — Distance and Surroundings Pick the Cable. Up to 100 m: twisted pair → longer inside a building: multimode fibre → kilometres: single-mode fibre.

#### The Network Card and What Your Computer Shows

1. A **NIC** (network interface card) is the part that connects a device to a network. Today it is usually a chip on the main board.
2. The operating system calls each card an **interface** and gives it a name. In the lab, Asha's laptop calls it `eth0`.
3. The card puts frames on the cable and takes them off. It normally passes up only frames addressed to it, to everyone, or to a group it has joined.
4. Each card has its own MAC address. A laptop with a cable port and Wi-Fi therefore has two.

```bash
# On Asha's laptop
ip link show eth0
# 2: eth0@if12: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP
#     mode DEFAULT group default qlen 1000
#     link/ether 00:00:5e:00:53:37 brd ff:ff:ff:ff:ff:ff link-netnsid 0
```

Read it like this.

1. `UP` in the angle brackets means the interface is switched on. `LOWER_UP` means there is a working link underneath.
2. `mtu 1500` is the largest packet one frame may carry on this interface.
3. `link/ether` is the card's MAC address. `brd` is the broadcast address it uses.

The command `ethtool eth0` adds the speed. These lines are trimmed from the same laptop:

```bash
ethtool eth0
# Settings for eth0:
# ...
#   Speed: 10000Mb/s
#   Duplex: Full
#   Auto-negotiation: off
# ...
#   Link detected: yes
```

The lab cable is virtual, so these values describe software, not copper. On a real laptop with a gigabit link you expect `1000Mb/s`, `Full`, and auto-negotiation `on`.

#### The Frame: Five Fields

1. **Destination MAC**, 6 bytes. Who should take this frame. It comes first, so a receiver knows early whether to care.
2. **Source MAC**, 6 bytes. Who sent it.
3. **Type** (also called **EtherType**), 2 bytes. What the payload is. `0x0800` is IPv4, `0x0806` is ARP ([topic 9](#9-arp-and-default-gateway)), `0x86DD` is IPv6.
4. **Payload**, 46 to 1500 bytes. The data being carried, most often one IP packet.
5. **FCS** (frame check sequence), 4 bytes. A number calculated from all the bytes before it, using a method called CRC-32. The receiver calculates it again. If the two differ, the frame was damaged.

The `0x` in front means the number is written in **hexadecimal**: base 16, with digits `0` to `9` and `a` to `f`. One byte is always two such digits.

On a real cable, 8 bytes of start signal go before each frame, and a quiet gap of 12 byte-times follows it. They are not part of the frame.

> **Diagram:** `d04-frame` — A Frame Is Five Fields in a Fixed Order. Destination → source → type → payload → check value.

The option `-e` makes `tcpdump` print the frame's addresses and type. Here the till watches while Asha's laptop pings it:

```bash
# On the till, while the laptop runs: ping -c 1 192.168.10.20
tcpdump -nn -t -e -i eth0 arp or icmp
# ...
# 00:00:5e:00:53:37 > ff:ff:ff:ff:ff:ff,
#     ethertype ARP (0x0806), length 42: Request who-has 192.168.10.20 tell 192.168.10.37, length 28
# 00:00:5e:00:53:20 > 00:00:5e:00:53:37,
#     ethertype ARP (0x0806), length 42: Reply 192.168.10.20 is-at 00:00:5e:00:53:20, length 28
# 00:00:5e:00:53:37 > 00:00:5e:00:53:20,
#     ethertype IPv4 (0x0800), length 98:
#       192.168.10.37 > 192.168.10.20: ICMP echo request, id 31541, seq 1, length 64
# 00:00:5e:00:53:20 > 00:00:5e:00:53:37,
#     ethertype IPv4 (0x0800), length 98:
#       192.168.10.20 > 192.168.10.37: ICMP echo reply, id 31541, seq 1, length 64
# ...
```

Long lines are broken here to fit. Each frame starts with `source > destination`. The frame on the wire has the two in the other order. `length 98` is 14 bytes of header plus an 84-byte IP packet. The 4-byte FCS is not shown.

> **Interactive animation:** `t04-frame-journey`

#### Frame Sizes and the MTU

The **MTU** (maximum transmission unit) is the largest payload one frame may carry. On standard Ethernet it is **1500 bytes**.

1. The MTU counts the payload only. The frame around it adds 14 bytes of header and 4 bytes of FCS, so a full frame is **1518 bytes**.
2. The smallest frame is **64 bytes**, so the payload must be at least 46. A shorter payload gets filler bytes, called **padding**.
3. An ARP message is 28 bytes, so a real card adds 18 bytes of padding. The lab capture says `length 42` (14 + 28) because a virtual cable adds none.
4. Some networks allow **jumbo frames** with an MTU near 9000. Every device on the local path must be set up for it ([topic 25](#25-ethernet-in-depth)).
5. A switch does not cut a large frame into pieces. It drops a frame that is too big for its port.
6. A tag that marks a virtual network adds 4 bytes, giving 1522 ([topic 27](#27-vlans-and-trunks)).

> **Diagram:** `d04-sizes` — Short Payloads Are Padded and Long Ones Stop at 1500. 64-byte smallest frame → 1518-byte full frame.

You can test the limit with `ping`. The option `-M do` says "do not split this packet", and `-s` sets the data size. An IPv4 header is 20 bytes and an ICMP header is 8, so 1472 bytes of data make a packet of exactly 1500.

```bash
# On Asha's laptop
ping -c 1 -q -M do -s 1472 192.168.10.1
# PING 192.168.10.1 (192.168.10.1) 1472(1500) bytes of data.
# ...
# 1 packets transmitted, 1 received, 0% packet loss, time 0ms
# ...
ping -c 1 -M do -s 1473 192.168.10.1
# PING 192.168.10.1 (192.168.10.1) 1473(1501) bytes of data.
# ping: local error: message too long, mtu=1500
# ...
```

One byte more and the laptop's own interface refuses it. Nothing reached the cable.

#### MAC Addresses

A **MAC address** (media access control address) is 6 bytes, written as six pairs of hexadecimal digits: `00:00:5e:00:53:37`. Some systems use dashes instead of colons.

1. An address given by a maker usually starts with a 3-byte **OUI** (organisationally unique identifier). The IEEE sells it to an organisation. The maker numbers its own cards in the other 3 bytes.
2. Some blocks sold are smaller, with a longer prefix. So the first 3 bytes are a good hint about the maker, not proof.
3. `00:00:5e` belongs to IANA, the body that records Internet numbers. The addresses `00:00:5e:00:53:00` to `00:00:5e:00:53:ff` are set aside for examples, and this course uses them.
4. A MAC address is not proof of identity. Software can change it in one command.

```text
The Harbour Street shop
router   192.168.10.1     00:00:5e:00:53:01
till     192.168.10.20    00:00:5e:00:53:20
laptop   192.168.10.37    00:00:5e:00:53:37
```

A MAC address only has to mean something on its own local network. When the laptop pings the website `203.0.113.10`, the frame is not addressed to the web server's card. It is addressed to the shop router:

```bash
# On Asha's laptop: tcpdump while it runs ping -c 1 203.0.113.10
# (the laptop's neighbour cache was emptied first)
tcpdump -nn -t -e -i eth0 -c 2 "ether[0] & 1 = 1 or icmp"
# ...
# 00:00:5e:00:53:37 > ff:ff:ff:ff:ff:ff,
#     ethertype ARP (0x0806), length 42: Request who-has 192.168.10.1 tell 192.168.10.37, length 28
# 00:00:5e:00:53:37 > 00:00:5e:00:53:01,
#     ethertype IPv4 (0x0800), length 98:
#       192.168.10.37 > 203.0.113.10: ICMP echo request, id 31546, seq 1, length 64
# ...
```

The IP address is the far end of the journey. The MAC address is the next stop. [Topic 9](#9-arp-and-default-gateway) shows how the laptop learns that next stop.

#### One, All or Some: Unicast, Broadcast and Multicast

The first byte of a destination address says what kind it is.

1. **Unicast** means one card. The first byte is even: `00:00:5e:00:53:20`.
2. **Broadcast** means every card on the local network. The address is all ones: `ff:ff:ff:ff:ff:ff`. Switches send it out of every other port ([topic 5](#5-switches-and-lans)).
3. **Multicast** means a group of cards that asked to listen. The first byte is odd: `01:00:5e:…` for IPv4 groups, `33:33:…` for IPv6 groups.

A quick test uses the **second** hex digit. If it is odd, the address is a group. If it is `2`, `6`, `a` or `e`, it is a **locally administered** unicast address: somebody's software chose it, not the maker.

Phones and laptops often use such a chosen address on Wi-Fi. It is **randomised** so that the device cannot be followed from place to place. It can surprise you: a rule that knows the old address no longer matches.

> **Diagram:** `d04-first-byte` — The First Byte Tells What Kind of Address It Is. All ones → broadcast; odd → multicast; second digit 2, 6, a, e → chosen by software.

#### When a Frame Goes Wrong

1. A frame whose FCS does not match is dropped without a message. Ethernet sends no receipt and no resend.
2. Recovery happens higher up. TCP notices missing data and sends it again ([topic 17](#17-tcp-basics)). UDP does not ([topic 16](#16-udp-basics)).
3. A damaged cable, a dirty fibre plug or electrical noise makes damaged frames. The receiving side counts them.
4. A gigabit copper link needs all four wire pairs, while 100 Mbit/s needs two. A gigabit port that shows `100Mb/s` often has a damaged pair or a bad plug.
5. If someone fixes the speed and duplex at one end only, the ends can disagree about duplex. The link is up and ping works, but large transfers crawl. Set both ends back to automatic.

> **Diagram:** `d04-bad-frame` — A Damaged Frame Disappears Without a Word. Laptop sends → switch finds a wrong FCS and drops it → TCP on the laptop sends the data again.

The counters are on every Linux interface. These are from Asha's laptop in the lab, after only a few frames:

```bash
ip -s link show eth0
# ...
#     RX:  bytes packets errors dropped  missed   mcast
#           1570       9      0       0       0       0
#     TX:  bytes packets errors dropped carrier collsns
#           1388      11      0       0       0       0
```

`RX` is received and `TX` is sent. The counters only grow, so take two readings a minute apart. A number in `errors` that keeps rising points to the link, not to the website or the program.

#### When to Use It & How to Approach Problems with It

Reach for this topic when the fault is close to the cable: no link, a slow link, a device that is suddenly treated as a stranger.

1. **No connection at all?** Run `ip link`. No `UP`: the interface is switched off. `UP` but no `LOWER_UP`: check the plug, the cable and the far port.
2. **Slower than it should be?** Run `ethtool` and read `Speed` and `Duplex`. Then read the error counters twice.
3. **A rule, reservation or allow-list stopped working?** Compare the device's present MAC address with the recorded one.
4. **Small things work, large things hang?** Suspect the MTU, and test with `ping -M do`.
5. **Recipe:** link up, then speed, then errors, then addresses. Change one thing and test again.

- **Strength — One frame everywhere.** The same frame layout works at 100 Mbit/s and at 400 Gbit/s, on copper and on fibre.
- **Strength — Cheap and self-configuring.** You plug in a cable and the two ends agree on the speed.
- **Weakness — No delivery promise.** Lost and damaged frames are not reported or resent.
- **Weakness — Trusts what it is told.** The source address is whatever the sender writes.

> **Key idea**
>
> A frame takes your data one link further. Its MAC addresses name the two ends of that step, not the two ends of the whole journey.

> **Tip**
>
> Write down the MAC address and the wall port of each fixed device, such as the till and the printer. When one "vanishes", you know what to search for.

> **Warning**
>
> Do not use a list of allowed MAC addresses as your only lock. An address can be copied from a captured frame and set on another card.

> **Interview**
>
> "What is the difference between MTU and frame size?" The MTU is the largest payload, 1500 bytes. The frame adds 14 bytes of header and 4 of FCS, giving 1518.

### Questions


1. Which of these four addresses names one card?

Chen finds four destination addresses in a capture. For each one, say whether it is for one card, a group or everyone, and who chose it.

```text
A   ff:ff:ff:ff:ff:ff
B   01:00:5e:90:10:05
C   00:00:5e:00:53:37
D   f2:9c:4a:11:7d:03
```

#### 1. Read the First Byte **Two digits decide**

Do not compare the whole address with anything. First check for all `f`. Then look at the second hex digit: odd means a group, and `2`, `6`, `a` or `e` means a single card with a chosen address.

1. **A** is all ones, so it is broadcast: every card on the local network takes it.
2. **B** starts with `01`. The second digit `1` is odd, so it is multicast: a group.
3. **C** starts with `00`. The second digit `0` is even and is not `2`, `6`, `a` or `e`. It is one card, with an address from an assigned block.
4. **D** starts with `f2`. The second digit `2` means one card, with an address chosen by software, probably a randomised one.

> **Interactive animation:** `t04-q-kinds`

2. Asha's laptop lost its reserved address. Why?

The shop router gives Asha's laptop `192.168.10.37` every time, because the router has a **DHCP reservation**: a fixed address kept for one MAC address ([topic 11](#11-dhcp-basics)). Today the laptop has another address. Chen looks at the laptop and at the router's log.

```text
On Asha's laptop
$ ip -br link show eth0
eth0@if12        UP             f2:9c:4a:11:7d:03 <BROADCAST,MULTICAST,UP,LOWER_UP>
$ ip -br -4 addr show eth0
eth0@if12        UP             192.168.10.100/24
On the shop router (the lab's DHCP log, last two address grants)
$ grep -i dhcpack $LAB_RUN/log/dnsmasq.log | tail -2
... dnsmasq-dhcp[17]: 555564104 DHCPACK(lan0) 192.168.10.37 00:00:5e:00:53:37 laptop
... dnsmasq-dhcp[17]: 3879167067 DHCPACK(lan0) 192.168.10.100 f2:9c:4a:11:7d:03 laptop
```

#### 1. Blame the Address Server **Misses the cause**

It is tempting to say the router forgot the reservation and to restart it. But the router answered at once, with a valid address from its pool of `.100` to `.199`. That is what it should do for a card it does not know.

1. The link is `UP` and an address arrived, so the cable and the server both work.
2. Restarting the router would change nothing, because the laptop would present the same new MAC.

#### 2. Compare the MAC Addresses **Card looks new**

A reservation is tied to a MAC address, not to a name. Compare the two log lines: the name `laptop` is the same, the MAC is not.

1. The reservation is for `00:00:5e:00:53:37`.
2. The laptop now uses `f2:9c:4a:11:7d:03`.
3. The second hex digit is `2`, so software chose this address. A "private" or randomised MAC setting is the likely reason.
4. Fix: turn that setting off for the shop's own network, or record the new address in the reservation.
5. In the lab we set the address by hand to reproduce the fault.

> **Interactive animation:** `t04-q-reservation`

3. How many full frames fit through a 100 Mbps link each second?

Chen reads the laptop's counters, sends 100 large pings to the router, and reads them again.

```text
On Asha's laptop: counters before, the pings, counters after
$ ip -s link show eth0
...
    RX:  bytes packets errors dropped  missed   mcast
          5436      24      0       0       0       0
    TX:  bytes packets errors dropped carrier collsns
          5200      25      0       0       0       0
$ ping -c 100 -i 0.02 -q -s 1472 192.168.10.1
...
100 packets transmitted, 100 received, 0% packet loss, time 2452ms
...
$ ip -s link show eth0
...
    RX:  bytes packets errors dropped  missed   mcast
        156836     124      0       0       0       0
    TX:  bytes packets errors dropped carrier collsns
        156600     125      0       0       0       0
```

Find the size of each frame as counted. Then find how many such frames a real 100 Mbps link can carry per second.

#### 1. Divide by 1500 **Too optimistic**

This is the fast guess: 100,000,000 bits ÷ (1500 × 8) = 8,333 frames per second. It forgets that every frame brings extra bytes onto the wire. Use it only as an upper bound.

#### 2. Count Every Byte on the Wire **8,127 per second**

Start from the counters, then add what they leave out.

1. Sent bytes rose by 156,600 − 5,200 = 151,400. Sent packets rose by 125 − 25 = 100.
2. One frame is 151,400 ÷ 100 = **1,514 bytes**: 14 of header and 1,500 of payload.
3. A real wire also carries 4 bytes of FCS, 8 of start signal and a 12-byte gap: 1,514 + 4 + 8 + 12 = **1,538 bytes**.
4. In bits that is 1,538 × 8 = 12,304.
5. 100,000,000 ÷ 12,304 = **8,127 frames per second**.
6. Payload share: 1,500 ÷ 1,538 = 97.5%, so at most about 97.5 Mbps of the 100 is payload. IP and TCP headers come out of that payload too.

> **Interactive animation:** `t04-q-wire-bytes`

---

<a id="5-switches-and-lans"></a>

## 5. Switches and the Local Network

### Theory

- **What it reads** `the MAC addresses in each frame` <!-- good -->
- **Default table age in Linux** `300 s` <!-- ok -->
- **Unknown destination** `copied to every other port` <!-- bad -->

A **switch** is a box with several Ethernet ports that joins the devices of one local network. It reads the addresses on each **frame** (the unit Ethernet sends, see [topic 4](#4-ethernet-and-mac)) and sends the frame only where it needs to go. Nobody has to configure it for that: it learns by watching.

A few rules explain everything a switch does.

1. **It works with MAC addresses.** A MAC address is the 48-bit address of a network port. The switch does not need IP addresses to move a frame.
2. **It learns from the source address.** The sender's address tells the switch which port that sender is on.
3. **It decides by the destination address.** Known address: send to that one port.
4. **When in doubt, it floods.** To **flood** is to copy a frame to every port except the one it came in on.
5. **It forgets.** An address that stays silent is removed, so devices can move.

#### Hub and Switch

A **hub** is the older device that a switch replaced. You may still meet the word, so it helps to know the difference.

1. A hub repeats the incoming bits out of every other port. It reads no address.
2. All ports of a hub share one medium. If two devices send at once, the signals collide and both must try again. The area where this can happen is a **collision domain**.
3. A hub link is therefore **half duplex**: a device sends or receives, not both at the same moment.
4. A switch gives each port its own collision domain. A cable between a device and a switch port can run **full duplex**: both directions at once, with no collisions.
5. A switch can carry several conversations at the same time. The laptop can talk to the router while the till talks to the printer.
6. The Ethernet standard, IEEE 802.3, deprecated hubs (it calls them repeaters) in 2011.

> **Diagram:** `d05-hub-switch` — A Hub Repeats to Everyone, a Switch Chooses One Port. Laptop sends to the till: hub copies to three ports → switch sends to one.

```text
Example: the laptop sends one frame to the till, four ports in use
Hub:     copies sent = 3  (router, till, spare device)
Switch:  copies sent = 1  (till only), once it knows where the till is
```

#### How a Switch Learns and Decides

The switch keeps a list of "this MAC address was last seen on this port". This list is the **MAC address table** (vendors also call it the CAM table).

For every frame that arrives, the switch does two things in this order.

1. **Learn.** Read the source address. Write down "source is on the arrival port", or refresh the entry that is already there.
2. **Look up the destination.** Then pick one of four actions:
   - **Flood** if the destination is the **broadcast** address `ff:ff:ff:ff:ff:ff`, which means "everyone".
   - **Flood** if the address is not in the table. This is **unknown unicast** flooding. **Unicast** means a frame for one device.
   - **Forward** to one port if the table lists the address on another port.
   - **Filter** (throw away) if the table lists it on the port the frame came from. The destination already has it.

Multicast frames, addressed to a group, are also flooded unless the switch has a feature that tracks group members ([topic 40](#40-multicast-broadcast-anycast)).

> **Diagram:** `d05-decision` — Every Frame Gets One Learn Step and One Decision. Learn the source → group or unknown: flood; known elsewhere: forward; same port: filter.

The animation follows the Harbour Street shop switch. The router is on port 1, Asha's laptop on port 2, the till on port 3 and a spare device on port 4. The pictures shorten `00:00:5e:00:53:37` to `…53:37`.

> **Analogy** 🎬
>
> **Picture it — a new receptionist in an office building**
>
> On day one she knows nobody's desk. When a note arrives for an unknown name, she photocopies it to every desk. Each time someone hands her a note, she writes down the sender's desk. Draw a desk list that starts empty and fills from the sender line. The invariant: an entry only ever comes from something that person sent.

> **Interactive animation:** `t05-learning`

A switch usually receives the whole frame, checks its error-detection field (the FCS) and only then sends it. A damaged frame is dropped. This is **store and forward**. It costs a little time: a 1,518-byte frame takes about 121 µs to arrive at 100 Mbit/s and about 12 µs at 1 Gbit/s (computed). The faster variant, cut-through, is in [topic 25](#25-ethernet-in-depth).

#### The MAC Table and Ageing

1. In the lab, the shop switch is a Linux machine acting as a switch (a **bridge**), so the `bridge` command shows its table. A switch you buy shows the same facts on its own management page or command line.
2. Entries marked `permanent` are the switch's own addresses. The command below hides them, so you see only what was learned.
3. `dev port3` means "this address is behind port 3". `master br0` names the bridge that learned it.
4. **Ageing** removes an entry that has not been refreshed for a set time. The Linux bridge default is 300 seconds.
5. A device that moves to another port is relearned from its next frame. You do not wait for ageing.
6. The table has a limited size. When it is full, new addresses are not learned and their traffic is flooded. Attackers fill it on purpose (**MAC flooding**); the defence is in [topic 28](#28-link-aggregation-and-switch-hardening).

Here Asha's laptop pings the till. The table was emptied first.

```bash
# On the shop switch, before the ping: nothing learned yet, so no lines
bridge fdb show br br0 | grep -v permanent

# (on the laptop: ping -c 2 -q 192.168.10.20)

# On the shop switch, after the ping
bridge fdb show br br0 | grep -v permanent
# 00:00:5e:00:53:37 dev port2 master br0 
# 00:00:5e:00:53:20 dev port3 master br0 
```

To watch ageing, the lab switch was given a 10-second age (the value is in hundredths of a second). `-s` adds `used`, two ages in seconds: since the entry was last used, and since it was last updated.

```bash
# On the shop switch
ip link set br0 type bridge ageing_time 1000
bridge -s fdb show br br0 | grep -v permanent
# 00:00:5e:00:53:01 dev port1 used 3/3 master br0 
# 00:00:5e:00:53:37 dev port2 used 0/0 master br0 
# 00:00:5e:00:53:20 dev port3 used 0/0 master br0 
sleep 15; bridge -s fdb show br br0 | grep -v permanent
# (no lines: all three entries have aged out)
ip link set br0 type bridge ageing_time 30000   # back to 300 s
```

> **Diagram:** `d05-ageing` — Silence Removes an Entry, the Next Frame Brings It Back. Learned → 300 s of silence → removed → flooded once → learned again.

#### Watching Flooding Happen

You can see the difference between flooding and forwarding by listening on a port that is not part of the conversation. Here that is the spare device on port 4. It runs `tcpdump`, a program that prints the frames that reach its network card.

First the laptop's ARP cache and the switch table are both empty. **ARP** is the question "who has this IP address?" that finds a MAC address ([topic 9](#9-arp-and-default-gateway)). Then the laptop pings the till twice.

```bash
# On the device on port 4
tcpdump -nn -t -e -i eth0
# 00:00:5e:00:53:37 > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request
#     who-has 192.168.10.20 tell 192.168.10.37, length 28
# ...
# 1 packet captured
```

Long lines are wrapped here to fit. Port 4 saw one frame: the broadcast. The till's reply and all four ping frames went only between ports 2 and 3.

Next, the till's entry is deleted by hand with `bridge fdb del`, while the laptop still remembers the till's MAC address. The laptop pings three times.

```bash
# On the device on port 4
tcpdump -nn -t -e -i eth0
# 00:00:5e:00:53:37 > 00:00:5e:00:53:20, ethertype IPv4 (0x0800), length 98:
#     192.168.10.37 > 192.168.10.20: ICMP echo request, id 7907, seq 1, length 64
# ...
# 1 packet captured
```

The first request was flooded, so port 4 got a copy of a frame that was not for it. The till replied, the switch learned port 3 again, and requests 2 and 3 went only to the till.

#### The Broadcast Domain and the LAN

1. A **broadcast domain** is the set of devices that receive each other's broadcast frames.
2. Switches pass broadcasts on. Adding a switch makes the domain bigger.
3. A **router** does not pass them on. Each router port starts a new domain.
4. A **LAN** (local area network) is a network of one site or building that its owner runs. In this course, "the same LAN" means the same broadcast domain and, normally, one IP subnet ([topic 7](#7-ipv4-addresses)).
5. Every device in the domain must receive and check every broadcast. A very large domain spends capacity and processor time on that.

The laptop asks for `192.168.10.99`, an address that nobody has. A capture on the till shows the question. A capture on a guest device in the guest network `192.168.20.0/24` shows nothing, because the router is in between.

```bash
# On the laptop
arping -c 1 192.168.10.99
# Sent 1 probes (1 broadcast(s))
# Received 0 response(s)

# On the till: tcpdump -nn -t -e -i eth0 arp
# ... > ff:ff:ff:ff:ff:ff, ... Request who-has 192.168.10.99 (ff:ff:ff:ff:ff:ff) tell 192.168.10.37
# 1 packet captured

# On the guest device: the same tcpdump command
# 0 packets captured
```

> **Diagram:** `d05-broadcast-domain` — A Broadcast Reaches the Whole Switch and Stops at the Router. Laptop → switch → every staff port; the guest network hears nothing.

Two related problems belong to later topics. A cable loop lets broadcasts circle without end ([topic 26](#26-loops-and-spanning-tree)). A **VLAN** splits one switch into several broadcast domains ([topic 27](#27-vlans-and-trunks)).

#### Switch or Router

1. A switch works inside one network. A router moves data between networks ([topic 10](#10-routers-and-routing-tables)).
2. A switch looks at the MAC addresses. A router looks at the IP address.
3. A switch passes the frame on with its addresses unchanged. A router removes the frame and builds a new one for the next link.
4. A switch floods what it does not know. A router with no matching route drops the packet.

One ping from the laptop to the website shows the point. `-c 1` stops `tcpdump` after one frame.

```bash
# On the laptop
tcpdump -nn -t -e -c 1 -i eth0 icmp
# 00:00:5e:00:53:37 > 00:00:5e:00:53:01, ... 192.168.10.37 > 203.0.113.10: ICMP echo request

# On the web server
tcpdump -nn -t -e -c 1 -i eth0 icmp
# 00:00:5e:00:53:b2 > 00:00:5e:00:53:10, ... 198.51.100.7 > 203.0.113.10: ICMP echo request
```

On the laptop, the destination MAC is the shop router (`…53:01`), not the website. On the web server, both MACs belong to the last link. The source IP also changed, because the shop router does address translation ([topic 12](#12-nat-basics)). Routing alone would leave it as it was.

> **Diagram:** `d05-switch-router` — A Switch Keeps the Frame, a Router Writes a New One. Same MACs across the switch → new MACs after the router.

A home "router" usually has a router and a small switch in one case, often with Wi-Fi too. Its LAN ports are the switch.

#### The Switch You Buy

1. An **unmanaged switch** has no settings. You plug it in and it learns. It suits a small desk or office.
2. A **managed switch** can be configured, by a command line or a web page. It can show the MAC table and port counters.
3. A **layer 3 switch** is a switch that can also route between networks. The name comes from layer 3, the IP layer ([topic 2](#2-packets-and-layers)).
4. **Port mirroring** (Cisco calls it SPAN) makes a managed switch copy the traffic of one port to another port, where you can capture it.
5. A switch is best effort. When too many frames aim at one port, its queue fills and frames are dropped. Ethernet does not send them again.

#### When to Use It & How to Approach Problems with It

Think about switching when devices on the **same** network cannot reach each other, or reach each other only sometimes.

1. **One device unreachable on the LAN?** Check its link light and its port, then look for its MAC in the table. No entry means the switch has not heard from it within the ageing time.
2. **The MAC is on the wrong port?** Something else is using that address, or the cable was moved.
3. **One MAC jumps between ports?** Suspect two devices with the same address, or a loop.
4. **A capture shows nothing but broadcasts?** That is normal. A switch does not send you other people's unicast frames. Mirror the port, or capture on one of the two ends.
5. **Other networks unreachable, local ones fine?** The switch is probably not the problem. Look at the default gateway ([topic 9](#9-arp-and-default-gateway)).
6. **Recipe:** name the source and destination MAC, find both in the table, follow the frame port by port.

- **Strength — Works with no setup.** An unmanaged switch learns the network by itself.
- **Strength — Capacity per port.** Separate conversations do not wait for each other unless they share a port.
- **Weakness — Trusts every frame.** A switch believes whatever source address it sees.
- **Weakness — One big domain.** Plain switching sends every broadcast to everyone.

> **Key idea**
>
> A switch learns from the source and decides by the destination. If it cannot decide, it floods.

> **Tip**
>
> A table with no entry for a quiet device is not a fault. Ping the device from the same network, then look again.

> **Warning**
>
> Do not plug both ends of one cable into the same switch to "tidy it away". Without loop protection this can stop the whole LAN.

> **Interview**
>
> "How does a switch learn MAC addresses?" From the source address of each frame that arrives, never from the destination. Then say what it does with an unknown destination.

### Questions

1. Fill in the table of a freshly started switch

The shop switch has just restarted, so its table is empty. Port 1 is the router (`…53:01`), port 2 the laptop (`…53:37`), port 3 the till (`…53:20`), port 4 a spare device (`…53:99`). These five frames arrive, a few seconds apart. Which ports get each frame, and what does the table hold at the end?

```text
#1  in on port 2   source …53:37   destination ff:ff:ff:ff:ff:ff
#2  in on port 3   source …53:20   destination …53:37
#3  in on port 2   source …53:37   destination …53:01
#4  in on port 1   source …53:01   destination …53:37
#5  in on port 4   source …53:99   destination …53:20
```

#### 1. Learn From the Destination **Wrong table**

It is tempting to write down the address a frame is going to. But the switch has no idea where that address is: the frame came in from the other side. You can spot the error on frame 2, which would put the laptop on the till's port.

#### 2. Learn the Source, Then Look Up **9 copies sent**

Take the frames one at a time. First write down the source, then look up the destination. Never skip the order.

1. Frame 1: learn `…53:37` on port 2. Broadcast, so flood to ports 1, 3, 4 (3 copies).
2. Frame 2: learn `…53:20` on port 3. `…53:37` is known, so send to port 2 (1 copy).
3. Frame 3: refresh `…53:37`. `…53:01` is unknown, so flood to ports 1, 3, 4 (3 copies).
4. Frame 4: learn `…53:01` on port 1. Send to port 2 (1 copy).
5. Frame 5: learn `…53:99` on port 4. `…53:20` is known, so send to port 3 (1 copy).

```text
Table at the end            Copies sent: 3+1+3+1+1 = 9
…53:37  port 2              A hub would send 5 × 3 = 15
…53:20  port 3
…53:01  port 1
…53:99  port 4
```

> **Interactive animation:** `t05-q-table`

2. The till stops answering. What is wrong?

The till at `192.168.10.20` worked this morning. A new device was plugged into port 4, and now the laptop gets no reply. Chen reads the switch table and also captures on the port 4 device.

```text
On the shop switch:
# bridge fdb show br br0 | grep 53:20
00:00:5e:00:53:20 dev port4 master br0

On the laptop:
# ping -c 3 -W 1 192.168.10.20
3 packets transmitted, 0 received, 100% packet loss, time 2041ms

On the port 4 device (tcpdump -nn -t -e -i eth0, lines shortened):
00:00:5e:00:53:37 > 00:00:5e:00:53:20, IPv4: 192.168.10.37 > 192.168.10.20: echo request, seq 1
00:00:5e:00:53:37 > 00:00:5e:00:53:20, IPv4: 192.168.10.37 > 192.168.10.20: echo request, seq 2
00:00:5e:00:53:37 > 00:00:5e:00:53:20, IPv4: 192.168.10.37 > 192.168.10.20: echo request, seq 3
```

#### 1. Blame the Till's Cable **Misses the evidence**

A dead cable would explain the lost pings. It would not explain why the requests show up on port 4. A frame reaches port 4 only if the switch floods it or believes its destination lives there.

#### 2. Follow the MAC Address **Duplicate MAC**

The till is on port 3, yet the table says its address is on port 4. So the device on port 4 has sent a frame with the till's MAC as its source. This can happen with a copied virtual machine or a hand-set address.

1. The switch learned `…53:20` from the last frame that carried it as source: from port 4.
2. The laptop's requests are addressed to `…53:20`, so they go to port 4 only.
3. The device there has a different IP address and does not answer.
4. When the till next sends a frame, the entry jumps back to port 3 and the ping works again. So the fault comes and goes.

The lab confirmed step 4: after the till sent one ARP request, the same command showed `dev port3`, and the next ping got 2 replies of 2.

```bash
# On the till
arping -c 1 192.168.10.1
# Unicast reply from 192.168.10.1 [00:00:5E:00:53:01]  0.546ms
# On the shop switch
bridge fdb show br br0 | grep 53:20
# 00:00:5e:00:53:20 dev port3 master br0 
```

The fix is to give the new device its own address, or remove it. Changing the till's cable changes nothing.

> **Interactive animation:** `t05-q-duplicate`

3. Why does Chen's capture not show the till's traffic?

Chen wants to see what the till sends to the router. He plugs a laptop into the spare port 4, starts `tcpdump`, and waits. He sees ARP broadcasts from several devices, but not one frame between the till and the router. The till is taking card payments at that moment.

#### 1. Conclude the Till Is Silent **Wrong conclusion**

"I saw nothing, so nothing was sent" holds only if your port receives everything. On a switch it does not. An empty capture tells you about your port, not about the till.

#### 2. Work Out Where the Frames Go **Switch is working**

Ask which ports the switch would use for each frame.

1. Till to router: the router's MAC is known to be on port 1, so the frame goes to port 1 only.
2. Router to till: the till's MAC is known on port 3, so the frame goes to port 3 only.
3. Broadcasts are flooded, so port 4 gets them. This is what Chen saw.
4. A unicast frame reaches port 4 only if its destination is not in the table.

```text
Ways to see the till's traffic
1. Mirror port 3 to port 4 on a managed switch.
2. Capture on the till itself, if it can run a capture tool.
3. Capture on the router, on its inside interface.
```

Do not try to force flooding by filling the MAC table. That is an attack, it disturbs the shop, and protected switches block it.

---

<a id="6-wifi-basics"></a>

## 6. Wi-Fi Basics

### Theory

- **Bands you will meet** `2.4, 5 and 6 GHz` <!-- good -->
- **Clear 20 MHz channels at 2.4 GHz** `1, 6, 11` <!-- ok -->
- **The air** `shared by everyone on the channel` <!-- bad -->

**Wi-Fi** is a local network that uses radio instead of a cable. Its rules are the IEEE 802.11 standard. "Wi-Fi" itself is a brand name of the Wi-Fi Alliance, a group that certifies that products from different makers work together.

1. **An access point connects radio to cable.** Wireless devices talk to it, and it passes their data on to the wired network.
2. **A name picks the network.** You choose a network by its name, the **SSID**.
3. **One channel is shared.** On one channel, radios that can hear each other take turns.
4. **A radio cannot hear a collision while it sends.** So the receiver confirms each frame sent to it. No confirmation means try again.
5. **Radio goes through walls.** People outside the building may receive it, so the network must encrypt.

#### The Access Point and the Network Name

1. An **access point** (AP) is a radio on one side and an Ethernet port on the other. A home "router" often has an AP built in.
2. A **station**, or client, is any device that joins: Asha's laptop, Dora's phone.
3. The AP is a **bridge**. It moves frames between radio and cable using MAC addresses ([topic 5](#5-switches-and-lans)). It does not need to route.
4. The **SSID** is the network name, up to 32 bytes long. The shop uses `Lantern-Staff` and `Lantern-Guest`.
5. The **BSSID** is the hardware address of one network on one AP radio. It tells two APs with the same name apart.
6. Several APs with the same SSID and security settings, joined by cable to the same local network, act as one larger network. Your device moves between them. This movement is **roaming**, and your device decides when to do it.

```text
SSID    Lantern-Staff        the name a person picks from the list
BSSID   one per AP radio     the address a device actually talks to
AP      radio <-> cable      passes frames to the switch
```

> **Diagram:** `d06-ap-bridge` — The Access Point Joins Radio Devices to the Wired Network. Laptop and phone → radio → access point → cable → switch → router.

#### What Happens When You Join

1. **Find.** Your device listens for **beacons**, short announcements that an AP sends about every 102 ms. It can also send a probe, "who is there?".
2. **Ask to join.** It authenticates and then **associates**: the AP records it as one of its stations. The word "authenticate" here is only a first step; with WPA2 it checks nothing yet.
3. **Prove the password.** Both sides show that they know the secret, and make fresh keys for this connection. With WPA2 and WPA3 this ends in the **4-way handshake**, four short messages.
4. **Get an address.** Your device asks DHCP for an IP address ([topic 11](#11-dhcp-basics)).
5. **Maybe a portal page.** Some guest networks show a web page where you accept terms before traffic may pass. This is a **captive portal**.

The stage that fails tells you where to look.

1. The network is not in the list: wrong band for your device, out of range, or a hidden name.
2. It asks for the password again: the password proof failed.
3. "Connected, no internet": the radio is fine. Check the address, DNS, the portal and the Internet line.

#### Taking Turns on the Air

A cable port on a switch can send and receive at once. A Wi-Fi channel cannot. It works like a room where one person speaks at a time.

1. Before sending, a radio **listens**. If the channel is busy, it waits.
2. When the channel goes quiet, it waits a random short time. This makes it unlikely that two waiting radios start together.
3. It sends one **frame** (a block of data with addresses).
4. The receiver answers at once with a short **acknowledgement** (ACK).
5. No ACK means something went wrong. The sender waits longer on average and sends again. After several tries it gives up.

This method is called **CSMA/CA**: listen first, and try to avoid collisions. Frames sent to everyone get no ACK.

The ACK covers only the radio hop. It does not tell you that the data reached the website. That is still TCP's job ([topic 17](#17-tcp-basics)).

One special case is the **hidden node**. The laptop and the phone can both hear the AP, but not each other, perhaps because of a thick wall. Both think the channel is free, and their frames collide at the AP. The fix is usually a better AP position. [Topic 29](#29-wifi-in-depth) covers the other tools.

> **Interactive animation:** `t06-taking-turns`

> **Analogy** 🎬
>
> **Picture it — one walkie-talkie channel**
>
> Draw a base station and three people with walkie-talkies. Only one voice gets through at a time. Each person listens, waits a moment, speaks, and expects "copy". The invariant: two voices at once are both lost, and silence after speaking means say it again.

#### Bands and Channels

A **band** is a range of radio frequencies. A **channel** is one slice of a band.

1. **2.4 GHz** reaches farthest and passes walls better. It has little room. Microwave ovens and Bluetooth also use it.
2. **5 GHz** has much more room: at least 23 separate 20 MHz channels in much of the world. It reaches less far.
3. **6 GHz** adds more room again. Only Wi-Fi 6E and newer devices can use it, so no older devices crowd it. How much of the band is open depends on your country.
4. At 2.4 GHz, channel numbers are 5 MHz apart, but a network is about 20 MHz wide. So channels 1, 6 and 11 are the usual set that does not overlap.
5. Two networks on the **same** channel hear each other and take turns. They share the speed, but they understand each other.
6. Two networks on **partly overlapping** channels cannot read each other's frames well. They interfere, which is worse.
7. A **wider** channel (40, 80, 160 MHz) can be faster. It also leaves fewer separate channels and picks up more noise. At 2.4 GHz, stay at 20 MHz.

Which channels and how much power are allowed depends on the national regulator. On some 5 GHz channels the AP must watch for radar. It may listen for a minute or more before it starts, and it must move if it hears radar.

> **Diagram:** `d06-channels` — At 2.4 GHz Only Channels 1, 6 and 11 Stay Apart. Channel 1 → channel 6 → channel 11, with channel 3 overlapping two of them.

#### Wi-Fi Generations by Name

The Wi-Fi Alliance gives each generation a number. The standard itself has letters.

```text
Name       Standard    Year   Bands (GHz)    What it mainly brought
Wi-Fi 4    802.11n     2009   2.4, 5         several antennas
Wi-Fi 5    802.11ac    2013   5 only         wider channels
Wi-Fi 6    802.11ax    2021   2.4, 5         better sharing among many devices
Wi-Fi 6E   802.11ax    2021   adds 6         the 6 GHz band
Wi-Fi 7    802.11be    2025   2.4, 5, 6      several links at once
Wi-Fi 8    802.11bn    not yet ratified      reliability
```

1. New access points normally still serve older devices.
2. A connection uses only what **both** ends support. A Wi-Fi 7 AP does not make an old laptop newer.
3. The big number on the box is a sum of ideal radio rates. One device never gets all of it.
4. "5 GHz" on a Wi-Fi list is a radio band. "5G" on a phone means the fifth generation of mobile networks. They are unrelated.

#### Why Wi-Fi Is Slower and Less Steady Than Cable

1. **Shared air.** All devices on the channel take turns, including your neighbour's network on the same channel.
2. **Overhead.** Waiting times, ACKs and resends use time that carries none of your data.
3. **Distance and walls.** A weaker signal forces a slower, sturdier way of sending. The speed falls in steps.
4. **Slow devices take long turns.** The same bytes at a lower rate keep the channel busy for longer, and everyone else waits.
5. **Resends look like delay.** A lost frame is sent again, so one packet arrives quickly and the next one late. This variation is **jitter** ([topic 3](#3-bandwidth-latency-loss)).

Signal strength is measured in **dBm**. The values are negative, and closer to zero is stronger. Every 10 dB is a factor of ten in power. So `-40 dBm` is `35 dB` stronger than `-75 dBm`, about 3,000 times. A strong signal can still be slow if the channel is busy or noisy.

> **Diagram:** `d06-airtime` — One Slow Device Holds the Air Far Longer. Same 5 MB → 400 Mbps rate against 10 Mbps rate, without overhead.

To test whether the radio is the problem, ping your own router. That reply crosses only your local network. The lab for this course has no Wi-Fi, so this output is from a **cabled** connection. It shows what a calm link looks like.

```bash
# On Asha's laptop (cabled in the lab): the router, then the website
ping -c 20 -i 0.2 -q 192.168.10.1
# ...
# 20 packets transmitted, 20 received, 0% packet loss, time 3885ms
# rtt min/avg/max/mdev = 0.023/0.038/0.115/0.019 ms
ping -c 20 -i 0.2 -q www.lanterncycles.example
# ...
# 20 packets transmitted, 20 received, 0% packet loss, time 3818ms
# rtt min/avg/max/mdev = 22.730/23.701/28.309/1.145 ms
```

Over Wi-Fi, expect the first test to vary more. If it shows lost replies or large jumps to your **own** router, look at the radio before you blame the Internet provider.

On Windows, this command shows the current Wi-Fi connection. It was not run here.

```text
netsh wlan show interfaces
```

On Linux, `rfkill list` shows whether the radio is switched off by software or by a hardware switch. It was not run here either.

#### Passwords: WPA2 and WPA3 Personal

1. An **open** network has no password and no radio encryption. Anyone nearby can read what is not protected by HTTPS or a similar layer.
2. **WEP** and the first **WPA** are broken or deprecated. Do not use them.
3. **WPA2-Personal** uses one shared passphrase of 8 to 63 characters. It encrypts with AES. Its weak point: someone who records your joining handshake can then try passwords at home, as fast as their computers allow.
4. With WPA2-Personal, a person who knows the passphrase and recorded your handshake can also read your radio traffic.
5. **WPA3-Personal** replaces that exchange with **SAE**. Each guess needs a live try against the network. A password that leaks later does not unlock old recordings.
6. WPA3 also requires **protected management frames**, so that a stranger cannot easily forge "you are disconnected" messages.
7. A mixed WPA2 and WPA3 mode helps old devices join. It also keeps WPA2's weaknesses open for them.
8. Wi-Fi encryption ends at the AP. HTTPS still matters for the rest of the way.

> **Diagram:** `d06-wpa` — WPA3 Takes Away Offline Password Guessing. WPA2 recording → guess at home; WPA3 → one live try per guess.

Larger organisations use **WPA-Enterprise**: each person signs in with their own account, which can be removed alone. [Topic 30](#30-wifi-security-and-roaming) explains it.

#### Guest Networks

A **guest network** is a second SSID that leads to a separate network. Visitors get the Internet, not your tills and printer.

1. The shop's staff network is `192.168.10.0/24`. Guest Wi-Fi is `192.168.20.0/24` with the gateway `192.168.20.1`.
2. A second name alone separates nothing. The separation comes from a separate network and a **firewall** rule between the two ([topic 21](#21-firewalls-basics)).
3. Guests get their own password, which you can change without touching staff devices.

The lab has a wired stand-in for a guest device. The firewall rules behave as they would for a Wi-Fi guest.

```bash
# On a guest device, address 192.168.20.100
ping -c 2 -W 1 192.168.20.1
# ...
# 2 packets transmitted, 2 received, 0% packet loss, time 1011ms
ping -c 2 -W 1 192.168.10.20
# ...
# 2 packets transmitted, 0 received, 100% packet loss, time 1024ms
curl -sS -o /dev/null -w "%{http_code} %{size_download} bytes\n" \
  http://kiosk.lanterncycles.example/bikes.json
# 200 274 bytes
```

The guest reaches its gateway and a website, but not the till. That is the goal.

> **Diagram:** `d06-guest` — Guests Reach the Internet but Not the Till. Guest → router → Internet allowed; guest → staff network blocked.

#### Where to Put the Access Point

These are common working rules, not guarantees. Test where people really sit.

1. Put the AP near the middle of the area you want to cover, out in the open and fairly high.
2. Keep it away from metal shelving, thick walls, water tanks and microwave ovens. Walls, floors, people and metal all weaken the signal.
3. If one AP cannot cover the space, add a second one joined by **cable**, with the same SSID and security.
4. A wireless **extender** or a **mesh** reaches places without cables. The link between the boxes uses radio time too, so expect less speed than with a cable.
5. Maximum transmit power is not always best. The phone still answers with its own weak radio, so full bars do not prove a good link.
6. Cable the things that stay put: tills, desktop computers, the printer if you can.

#### When to Use It & How to Approach Problems with It

Use Wi-Fi for devices that move or cannot be cabled. Use cable where delay must stay steady.

1. **One device or all?** One device points to that device, its place or its age. All devices point to the AP, the channel or the line.
2. **Where does it fail?** Walk the joining stages: find, associate, password, address, internet.
3. **Near against far.** Test next to the AP, then in the bad spot. Good nearby and bad far away means coverage.
4. **Radio or line?** Ping your router, then a far host. Trouble already at the router is local.
5. **Quiet against busy.** Slow only at busy hours suggests shared air or a full Internet line. The shop line is 100 Mbps down and 20 Mbps up.

- **Strength — No cable to the device.** Phones, scanners and visitors can connect anywhere in range.
- **Strength — Cheap to extend.** One AP serves many devices without a port for each.
- **Weakness — Shared and variable.** Speed and delay depend on distance, walls and the neighbours.
- **Weakness — Reaches past your walls.** Anyone in range can try to connect or record.

> **Key idea**
>
> On Wi-Fi you buy airtime, not a private wire. Whatever makes a turn longer or a resend likelier slows everyone on the channel.

> **Tip**
>
> Change one thing at a time and measure from the same spot. A phone held differently can change the result.

> **Warning**
>
> Hiding the SSID and allowing only listed MAC addresses are not security. The name and addresses can be seen on the air, and an address can be copied. Many phones also use a random MAC address for each network.

> **Interview**
>
> "Why can Wi-Fi not detect collisions as old shared Ethernet did?" A radio's own signal drowns out others while it sends, and the collision happens at the receiver. So Wi-Fi waits for an ACK instead.

### Questions

1. The neighbours use channels 1 and 6. Which channel do you pick?

The shop's 2.4 GHz radio is slow. A scan shows a strong neighbour network on channel 1 and another on channel 6. All use 20 MHz channels. Your country allows channels 1 to 11.

#### 1. Pick the Gap at Channel 3 **Overlaps both neighbours**

Channel 3 looks like free space between 1 and 6. It is tempting when you treat channel numbers as separate rooms. Draw each channel 20 MHz wide and the mistake shows.

1. Channel 1 is centred on 2412 MHz, so it covers about 2402 to 2422 MHz.
2. Channel 3 is centred on 2422 MHz: about 2412 to 2432 MHz.
3. Channel 6 is centred on 2437 MHz: about 2427 to 2447 MHz.
4. Channel 3 overlaps channel 1 by 10 MHz and channel 6 by 5 MHz. It now disturbs both, and both disturb you.

#### 2. Pick Channel 11 **No overlap**

Think in blocks of 20 MHz, not in channel numbers. Look for a block that touches nobody.

1. Channel 11 is centred on 2462 MHz: about 2452 to 2472 MHz.
2. Channel 6 ends near 2447 MHz, so there is a gap.
3. Check 5 GHz too. Devices that support it usually find more room there.

> **Interactive animation:** `t06-q-channels`

2. An old tablet joins. Why does the laptop slow down?

Asha's laptop sends to the AP at a radio rate of `400` Mbps. An old tablet at the back of the shop manages only `10` Mbps. Each has `5 MB` (`41,943,040` bits) to send. These rates are made up for the sum. Ignore waiting times and ACKs.

#### 1. Split the Time by Device **Wrong model**

It is tempting to say each device gets half the channel, so the laptop runs at `200` Mbps. Wi-Fi shares **turns**, not speed. Devices with equal frame sizes get roughly equal numbers of turns, and a slow turn lasts much longer.

#### 2. Add Up the Airtime **About 4.3 seconds**

Work out how long each job keeps the channel busy, then add the times.

1. Laptop: `41.9 ÷ 400 = 0.105` s.
2. Tablet: `41.9 ÷ 10 = 4.19` s.
3. Total air time: `4.30` s.
4. The tablet uses about 97.6% of it.
5. Alone, the laptop would finish in `0.105` s. Taking one turn each with the tablet, it needs about `4.3` s.
6. Fixes: move the tablet closer, add an AP near the back, or cable or replace the slow device.

> **Interactive animation:** `t06-q-airtime`

3. A guest says the printer is broken. Is it?

Dora is on `Lantern-Guest` and cannot print to the printer at `192.168.10.50`. She can open websites. Her device has the address `192.168.20.100`. From the same guest network, a test to the till at `192.168.10.20` gives `0 received`.

#### 1. Restart the Printer **Not the cause**

The fault seems to be at the thing that does not work. But nothing shows that the printer is down. A staff device has not been tried yet.

#### 2. Compare Networks **Working as designed**

Read the addresses first. Dora is in `192.168.20.0/24`, and the printer is in `192.168.10.0/24`.

1. Websites work, so her Wi-Fi, address and Internet path work.
2. The till on the staff network does not answer either. The firewall keeps guests off that network.
3. So the guest network is doing its job. Test the printer from a staff device to check the printer itself.
4. If Dora must print, take the file and print it from a staff device. Do not open the whole staff network to guests.

---

<a id="unit-2"></a>

## Unit 2 — Addresses and Finding the Way

How every machine gets an IP address, how packets leave the local network and cross routers, and the helpers that make it work: ARP, DHCP, NAT and ICMP.

---

<a id="7-ipv4-addresses"></a>

## 7. IPv4 Addresses and Subnet Masks

### Theory

- **Address size** `32 bits` <!-- good -->
- **All possible values** `4,294,967,296` <!-- ok -->
- **Hosts in a /24** `254` <!-- good -->
- **A wrong mask** `some places work, others do not` <!-- bad -->

An **IPv4 address** is a 32-bit number that names one network interface, so that packets can be sent to it. An **interface** is one connection point of a device, such as an Ethernet port or a Wi-Fi radio. A **subnet mask** says how much of that number names the network and how much names the device.

1. **Addresses belong to interfaces, not to devices.** A device with two interfaces has two or more addresses. The shop router has `192.168.10.1` inside and `198.51.100.7` outside.
2. **Two parts.** The left bits name the network. The right bits name one host in it.
3. **The mask draws the line.** The same address with another mask belongs to another network.
4. **Same network means direct.** A host sends straight to addresses in its own network. It sends everything else to a router.
5. **Unique where it is used.** Two devices on one network must not share an address.

#### Thirty-Two Bits, Written as Four Numbers

1. A **bit** is one binary digit: `0` or `1`. An IPv4 address has 32 of them.
2. For people, the bits are cut into four groups of 8. A group of 8 bits is an **octet**.
3. Each octet is written as a decimal number from `0` to `255`, with dots between. This is **dotted decimal**.
4. The computer works with the 32 bits. The dots are only for reading.
5. `2³²` gives `4,294,967,296` values. That is fewer than the devices people want to connect. The central free pool ran out on 3 February 2011. The shortage is why private addresses and NAT ([topic 12](#12-nat-basics)) are so common, and why IPv6 ([topic 13](#13-ipv6-basics)) exists.

```text
Dotted decimal   192      .168      .10       .37
Binary           11000000  10101000  00001010  00100101
```

> **Diagram:** `d07-bits` — Asha's Address Is 32 Bits Read as Four Numbers. 192.168.10.37 → 32 bits, the first 24 name the network.

#### Turning Binary into Decimal and Back

1. Each of the 8 places in an octet has a fixed value: `128 64 32 16 8 4 2 1`, from left to right.
2. **Binary to decimal:** add the values of the places that hold a `1`.
3. **Decimal to binary:** go from left to right. If the place value fits into what is left, write `1` and subtract it. If it does not fit, write `0`.
4. All zeros is `0`. All ones is `128+64+32+16+8+4+2+1 = 255`.

```text
37 to binary
128 no, 64 no, 32 yes (5 left), 16 no, 8 no, 4 yes (1 left), 2 no, 1 yes (0 left)
result: 00100101

10101000 to decimal
128 + 32 + 8 = 168
```

> **Diagram:** `d07-places` — Add the Place Values That Hold a One. 00100101 → 32 + 4 + 1 → 37.

#### The Network Part, the Host Part and the Mask

1. An address has a **network part** (left) and a **host part** (right). All devices on one network have the same network part.
2. A **subnet mask** is 32 bits: a run of ones, then a run of zeros. A one means "this bit belongs to the network". A zero means "this bit belongs to the host".
3. The **prefix length** is the number of ones. `255.255.255.0` has 24 ones, so it is written `/24`. Both forms say the same thing.
4. To find the network, compare address and mask bit by bit. Keep a bit where the mask has `1`. Write `0` where the mask has `0`. This operation is called **AND**.
5. A mask octet of `255` keeps the whole octet. A mask octet of `0` clears it.

```text
/8    255.0.0.0         network 1 octet,  host 3 octets
/16   255.255.0.0       network 2 octets, host 2 octets
/24   255.255.255.0     network 3 octets, host 1 octet
/26   255.255.255.192   the line runs inside the last octet
```

The mask does not have to end at a dot. Take `192.168.10.100/26`. The last octet `100` is `01100100`, and the mask octet `192` is `11000000`. AND keeps the first two bits: `01000000`, which is `64`. The network is `192.168.10.64/26`. A quick method for such masks is [topic 8](#8-subnetting-cidr).

> **Diagram:** `d07-and` — The Mask Keeps the Network Bits and Clears the Rest. Address and mask → AND → network 192.168.10.0.

> **Analogy** 🎬
>
> **Picture it — a street address**
>
> Draw a street with numbered houses. The network part is the street name, and the host part is the house number. A letter for your own street you carry yourself. A letter for another street goes to the post office, which is the router. The mask says where the street name ends. Track one invariant: two devices are neighbours only when their network parts are equal.

> **Interactive animation:** `t07-local-or-not`

The laptop uses this test for every packet. You can ask it for the answer:

```bash
# On Asha's laptop: which way would a packet go?
ip route get 192.168.10.20
# 192.168.10.20 dev eth0 src 192.168.10.37 uid 0
#     cache
ip route get 203.0.113.10
# 203.0.113.10 via 192.168.10.1 dev eth0 src 192.168.10.37 uid 0
#     cache
```

The word `via` means "hand it to this router first". The first answer has no `via`, so the laptop sends to the till directly. How the laptop then finds the MAC address is [topic 9](#9-arp-and-default-gateway).

#### Network Address, Broadcast Address and Usable Hosts

1. The **network address** has all host bits `0`. It names the network itself: `192.168.10.0`.
2. The **broadcast address** has all host bits `1`. It means "every host on this network": `192.168.10.255`.
3. Neither one is given to a device. The **usable hosts** are the addresses in between.
4. With `h` host bits there are `2^h` addresses and, normally, `2^h − 2` usable ones.
5. A `/24` has 8 host bits: `256` addresses, `254` usable. A `/16` has `65,534` usable. A `/26` has `62`.
6. Very small networks have their own rules (`/31` and `/32`). See [topic 8](#8-subnetting-cidr).

```text
Shop staff LAN 192.168.10.0/24
network address     192.168.10.0
first usable        192.168.10.1      the router
DHCP pool           192.168.10.100 to 192.168.10.199
last usable         192.168.10.254
broadcast address   192.168.10.255
```

> **Diagram:** `d07-range` — A /24 Has 256 Addresses and 254 for Devices. Network address → hosts 1 to 254 → broadcast address.

The first usable address is often given to the router, but that is a habit, not a rule.

#### Addresses with Special Jobs

Some blocks are reserved. Recognising them saves time when you read output.

1. **Private addresses** (RFC 1918) are free to use inside your own network. Internet routers do not carry them. There are three blocks:
   - `10.0.0.0/8`
   - `172.16.0.0/12`, which is `172.16.0.0` to `172.31.255.255`
   - `192.168.0.0/16`
2. A **public address** is one that can be reached across the Internet. It must be unique in the world, and you get it from a provider.
3. **Loopback**, `127.0.0.0/8`, means "this device itself". `127.0.0.1` is the usual one. Such packets never leave the machine.
4. **Link-local**, `169.254.0.0/16`, is an address a device picks for itself. Routers do not forward it. It usually means that automatic configuration failed ([topic 11](#11-dhcp-basics)). Windows calls this **APIPA**.
5. **`0.0.0.0`** means "no address yet". In a routing table, `0.0.0.0/0` means "everything else", the default route.
6. **`255.255.255.255`** is a broadcast to the local network only.
7. **Documentation blocks** `192.0.2.0/24`, `198.51.100.0/24` and `203.0.113.0/24` are for examples. This course uses them as if they were public addresses.

> **Diagram:** `d07-special` — The First Numbers Tell You What Kind of Address It Is. Check loopback, link-local and private blocks, else public.

A test on the loopback address works even with every cable pulled out. It checks the machine's own network software, not the network.

```bash
# On Asha's laptop
ping -c 1 127.5.5.5
# PING 127.5.5.5 (127.5.5.5) 56(84) bytes of data.
# 64 bytes from 127.5.5.5: icmp_seq=1 ttl=64 time=0.015 ms
# ...
# 1 packets transmitted, 1 received, 0% packet loss, time 0ms
```

#### Static and Dynamic Addresses

1. A **static** address is typed into the device. It stays until a person changes it. It suits routers, servers and often printers and tills.
2. A **dynamic** address is lent by a server that speaks **DHCP** ([topic 11](#11-dhcp-basics)). The loan is a **lease** and it has an end time.
3. A **reservation** is a mix: DHCP always gives the same address to one device. Asha's laptop gets `192.168.10.37` this way.
4. A static address must be outside the DHCP pool. At the shop that means not `.100` to `.199`. Otherwise the server may lend the same address to someone else.
5. A working setup needs more than the address. It needs the mask, the default gateway (the router) and a DNS server ([topic 18](#18-dns-basics)).

#### Reading `ip addr`

`ip addr` lists every interface of a Linux machine with its addresses.

```bash
# On Asha's laptop
ip addr
# 1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
#     link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
#     inet 127.0.0.1/8 scope host lo
#        valid_lft forever preferred_lft forever
# 2: eth0@if12: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP group default qlen 1000
#     link/ether 00:00:5e:00:53:37 brd ff:ff:ff:ff:ff:ff link-netnsid 0
#     inet 192.168.10.37/24 brd 192.168.10.255 scope global dynamic eth0
#        valid_lft 43200sec preferred_lft 43200sec
```

1. `lo` is the loopback interface. `eth0` is the cable. The `@if12` and `link-netnsid` pieces come from the lab.
2. `UP` says the interface is switched on. `LOWER_UP` says the link under it works.
3. `link/ether` is the MAC address ([topic 4](#4-ethernet-and-mac)). `inet` is the IPv4 address with its prefix.
4. `brd` is the broadcast address of this network.
5. `scope host` means usable only inside this machine. `scope global` means usable beyond it. A private address also shows `global`.
6. `dynamic` marks a leased address. `valid_lft 43200sec` is the time left: 12 hours. A typed address shows `forever`.

`ip -br addr` gives one short line per interface. On Windows, `ipconfig /all` shows the address and mask (documented, not run here).

#### When to Use It & How to Approach Problems with It

Think about addresses and masks when "some things work and others do not", or when a new device cannot reach anything.

1. **Read the address.** Is there one at all? Does it start with `169.254`? Then ask why no lease arrived.
2. **Check the block.** Is it the network you expect for this cable or Wi-Fi name?
3. **Compare the mask** with a neighbour that works. They must match.
4. **Work out the two ends.** Apply the mask to your address and to the target. Equal means direct, different means through the gateway.
5. **Check the gateway** is inside your own network. A host cannot use a router it cannot reach directly.
6. **Check for duplicates** when a typed address falls inside a DHCP pool.

- **Strength — Short and readable.** Four small numbers can be read aloud over the phone.
- **Strength — One rule for location.** The mask alone separates near from far.
- **Weakness — Too few addresses.** Most home and office devices share public addresses through NAT.
- **Weakness — Silent mistakes.** A wrong mask gives no warning when you type it.

> **Key idea**
>
> An address alone does not say where a host is. The address and the mask together do.

> **Tip**
>
> When you report an address, report the prefix too. Say `192.168.10.20/24`, not only `192.168.10.20`.

> **Warning**
>
> `192.168.x.x` does not mean "my network". Millions of networks use the same private blocks. Two sites that both use `192.168.1.0/24` cannot be joined by a tunnel without renumbering or address translation.

> **Interview**
>
> "Is `172.32.0.1` private?" No. The block `172.16.0.0/12` ends at `172.31.255.255`.

### Questions

1. A workshop address arrives in binary

Bilal's notes show one address as bits, with the mask `255.255.255.0`. Write the address in dotted decimal. Then give the network address, the broadcast address and the number of usable hosts.

```text
11000000 10101000 00011110 01001101
```

#### 1. Add the Place Values **192.168.30.77 /24**

Recognise a conversion drill: take one octet at a time and write `128 64 32 16 8 4 2 1` above it. Then use the mask. A `255` octet is copied and a `0` octet is the host part.

1. `11000000` = 128 + 64 = `192`.
2. `10101000` = 128 + 32 + 8 = `168`.
3. `00011110` = 16 + 8 + 4 + 2 = `30`.
4. `01001101` = 64 + 8 + 4 + 1 = `77`.
5. The address is `192.168.30.77`, on the Mill Lane workshop LAN.
6. Host bits all `0` give the network `192.168.30.0`. All `1` give the broadcast `192.168.30.255`.
7. Usable hosts: `2^8 − 2 = 254`.

> **Interactive animation:** `t07-q-convert`

2. The till refuses its gateway

A new helper types the till's address by hand. Then adding the gateway fails. What is wrong?

```text
# On the till
ip addr add 192.168.20.20/24 dev eth0
ip route add default via 192.168.10.1
# Error: Nexthop has invalid gateway.
ip route
# 192.168.20.0/24 dev eth0 proto kernel scope link src 192.168.20.20
```

#### 1. Suspect the Router **Router is fine**

The error names the gateway, so it is tempting to restart the router. But the till sent nothing. It rejected the command by looking at its own address and mask.

#### 2. Compare the Two Network Parts **Typed the wrong network**

A gateway must be in your own network, so apply the till's mask to both addresses.

1. Till: `192.168.20.20` with `/24` gives network `192.168.20.0`.
2. Gateway: `192.168.10.1` with `/24` gives network `192.168.10.0`.
3. They differ, so the till has no direct way to the gateway.
4. `192.168.20.0/24` is the guest Wi-Fi. The till is on the staff cable and needs a `192.168.10.x` address: `192.168.10.20/24`.
5. With that address, the same gateway command is accepted.

3. The till reaches the website but not the workshop

The till can open the website. It cannot reach Bilal's bench `192.168.30.10`, although it could yesterday, and other shop devices still can. The shop and the workshop are joined by a tunnel through the two routers.

```text
# On the till
ping -c 2 192.168.30.10
# From 192.168.10.20 icmp_seq=1 Destination Host Unreachable
# From 192.168.10.20 icmp_seq=2 Destination Host Unreachable
# ...
# 2 packets transmitted, 0 received, +2 errors, 100% packet loss, time 1024ms
ip -4 -br addr show eth0
# eth0@if13        UP             192.168.10.20/16
ip route get 192.168.30.10
# 192.168.30.10 dev eth0 src 192.168.10.20 uid 0
#     cache
```

#### 1. Blame the Tunnel **Others still work**

The bench is at the other site, so the tunnel looks guilty. Two facts rule it out: other devices reach the bench, and the error comes `From 192.168.10.20`, the till itself.

#### 2. Ask What the Mask Calls Local **Mask too wide**

When only one host fails for one destination, work out how that host sorts the destination.

1. The mask is `/16`. The network part is only the first two octets, `192.168`.
2. `192.168.30.10` starts with `192.168`, so the till believes it is a neighbour.
3. `ip route get` confirms it: there is no `via`.
4. The till asks on its own cable for the owner of `192.168.30.10`. No one answers, because the bench is behind the router. So the till reports "unreachable" itself.
5. The website `203.0.113.10` is outside `192.168.0.0/16`, so it still goes through the gateway. That is why it works.
6. The fix is `/24`. Then `ip route get 192.168.30.10` shows `via 192.168.10.1`, and the ping succeeds.

```bash
# On the till, with the correct /24
ping -c 2 192.168.30.10
# 64 bytes from 192.168.30.10: icmp_seq=1 ttl=62 time=6.19 ms
# 64 bytes from 192.168.30.10: icmp_seq=2 ttl=62 time=6.04 ms
# ...
# 2 packets transmitted, 2 received, 0% packet loss, time 1001ms
```

> **Interactive animation:** `t07-q-wide-mask`

---

<a id="8-subnetting-cidr"></a>

## 8. Subnetting with CIDR

### Theory

- **The one formula** `block size = 2^(32 − prefix)` <!-- good -->
- **A /24 cut into /26** `4 subnets of 62 hosts` <!-- ok -->
- **Classic mistake** `two hosts, two different masks` <!-- bad -->

**Subnetting** means cutting one block of addresses into smaller blocks, called **subnets**. **CIDR** (Classless Inter-Domain Routing, RFC 4632) is the way to write those blocks: an address, a slash and a number, as in `192.168.30.64/26`. The number is the **prefix length**: how many of the 32 bits name the network. The bits that are left name the host. [Topic 7](#7-ipv4-addresses) explains the address and the mask.

1. **The slash counts network bits.** `/26` means 26 network bits and 6 host bits.
2. **A block is a power of two.** It holds `2^(32 − prefix)` addresses. A `/26` holds 64.
3. **A block starts on a multiple of its size.** A block of 64 can start at `.0`, `.64`, `.128` or `.192`, never at `.70`.
4. **Two addresses are usually reserved.** The first one names the subnet (the **network address**). The last one reaches every host in it (the **broadcast address**). `/31` and `/32` are the exceptions.
5. **One more bit halves the block.** A `/25` is half of a `/24`, and a `/26` is half of a `/25`.

#### The Slash and the Mask Say the Same Thing

1. A **subnet mask** writes the prefix as four numbers: the network bits are 1, the host bits are 0. `/26` is `255.255.255.192`.
2. The 1 bits are always together, on the left. So one octet of a mask can only be `0`, `128`, `192`, `224`, `240`, `248`, `252`, `254` or `255`.
3. An **octet** is one of the four numbers. Its bits are worth `128 64 32 16 8 4 2 1`.
4. To get the number of addresses, count the host bits: 6 host bits give `2^6 = 64`.

Learn these rows. They cover most daily work inside one octet.

```text
Prefix   Mask              Addresses   Usable hosts
/24      255.255.255.0        256          254
/25      255.255.255.128      128          126
/26      255.255.255.192       64           62
/27      255.255.255.224       32           30
/28      255.255.255.240       16           14
/29      255.255.255.248        8            6
/30      255.255.255.252        4            2
```

The same pattern repeats further left: `/16` is `255.255.0.0` with 65,536 addresses, and `/20` is `255.255.240.0` with 4,096.

> **Diagram:** `d08-slash` — A /26 Keeps 26 Bits for the Network. In 192.168.30.70/26 the first 26 bits pick the subnet .64 and the last 6 bits give host number 6.

#### The Block-Size Method: Find the Subnet of Any Address

You can do this in your head. Take `192.168.30.70/26`.

1. **Write the mask.** `/26` is `255.255.255.192`.
2. **Find the interesting octet:** the one that is neither 255 nor 0. Here it is the fourth, `192`.
3. **Get the block size:** `256 − 192 = 64`.
4. **Count in blocks:** `0, 64, 128, 192`.
5. **Round down.** The address has `70` there. The last block start that is not above 70 is `64`.
6. **Network address:** `192.168.30.64`.
7. **Broadcast address:** one less than the next block: `128 − 1 = 127`, so `192.168.30.127`.
8. **Usable hosts:** everything between, `.65` to `.126`.

Octets to the left of the interesting one stay as they are. Octets to the right become `0` in the network address and `255` in the broadcast address.

```text
Drills. Cover the right side and work each one out.
192.168.20.100/26   ->  network 192.168.20.64    broadcast 192.168.20.127
192.168.10.37/27    ->  network 192.168.10.32    broadcast 192.168.10.63
192.168.10.37/28    ->  network 192.168.10.32    broadcast 192.168.10.47
192.168.10.130/25   ->  network 192.168.10.128   broadcast 192.168.10.255
10.20.5.77/27       ->  network 10.20.5.64       broadcast 10.20.5.95
10.20.141.7/18      ->  network 10.20.128.0      broadcast 10.20.191.255
172.20.37.200/20    ->  network 172.20.32.0      broadcast 172.20.47.255
```

> **Diagram:** `d08-split` — The /24 Is Cut Into Four Blocks of 64. The address .70 falls in the second block, which runs from .64 to .127.

> **Interactive animation:** `t08-block-method`

> **Analogy** 🎬
>
> **Picture it — a street of numbered houses cut into equal sections**
>
> A street has houses 0 to 255, and every section has 64 houses. Draw one long line and cut it at 64, 128 and 192. To find the section of house 70, walk back to the nearest cut. The invariant: cuts sit only at multiples of the section size, so no section starts in the middle of another.

#### Splitting a /24 into Equal Subnets

1. **Borrow bits.** Each bit you move from the host part to the network part doubles the number of subnets.
2. **Count the subnets:** borrowed bits `n` give `2^n` subnets. A `/24` cut into `/26` borrows 2 bits and gives 4.
3. **Count the hosts:** host bits `h` give `2^h − 2` usable addresses. A `/26` gives `62`.
4. **One usable address goes to the gateway**, the router's address in that subnet. A `/26` has room for 61 other devices.
5. **You cannot have both.** More subnets always means fewer hosts in each.

```text
192.168.30.0/24 cut in three ways
Into 2 (/25):  .0    .128
Into 4 (/26):  .0    .64    .128    .192
Into 8 (/27):  .0    .32    .64     .96    .128    .160    .192    .224
```

> **Diagram:** `d08-halving` — Each Extra Bit Halves the Block. One /24 becomes two /25, then four /26.

Some old material says you must not use the first and the last subnet (here `.0/26` and `.192/26`). RFC 950 (1985) said so. RFC 1812 later called that restriction meaningless under CIDR, so all four are usable.

#### Same Subnet or Not? What the Machine Really Does

A host compares the destination with its own prefix. Inside the prefix, it sends straight to the destination. Outside it, it sends to a router ([topic 9](#9-arp-and-default-gateway)).

These two transcripts come from two spare Linux machines, `pc-a` and `pc-b`, joined by one cable. Their addresses are for practice only. `pc-b` has `192.168.30.100/26`. On `pc-a`:

```bash
ip addr add 192.168.30.70/26 brd + dev eth0
ip link set eth0 up
ip addr show eth0
# 2: eth0@if2: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP group default qlen 1000
#     link/ether 00:00:5e:00:53:1a brd ff:ff:ff:ff:ff:ff link-netnsid 0
#     inet 192.168.30.70/26 brd 192.168.30.127 scope global eth0
#        valid_lft forever preferred_lft forever
ip route
# 192.168.30.64/26 dev eth0 proto kernel scope link src 192.168.30.70
ping -c 3 -q 192.168.30.100
# ...
# 3 packets transmitted, 3 received, 0% packet loss, time 2053ms
ping -c 1 192.168.30.130
# ping: connect: Network is unreachable
```

1. `brd +` asks Linux to work out the broadcast address. It chose `.127`, as the method does.
2. Linux added the route `192.168.30.64/26` by itself. It is the block, not the address.
3. `.100` is inside the block, so it answers.
4. `.130` is outside. There is no router yet, so `pc-a` cannot send anything.

Give `pc-a` a gateway and ask which way each address would go.

```bash
ip route add default via 192.168.30.65
ip route get 192.168.30.100
# 192.168.30.100 dev eth0 src 192.168.30.70 uid 0
#     cache
ip route get 192.168.30.130
# 192.168.30.130 via 192.168.30.65 dev eth0 src 192.168.30.70 uid 0
#     cache
```

The word `via` is the whole difference. Without it the destination is a neighbour. With it, the packet goes to the router first.

#### The Small Blocks: /30, /31 and /32

A **point-to-point link** has exactly two ends, such as a cable between two routers.

1. **/30** has 4 addresses: network, two hosts, broadcast. The core link from NorthLine to the hosting side is `192.0.2.0/30`, with ends `.1` and `.2`.
2. **/31** has 2 addresses, and both are hosts (RFC 3021). There is no subnet broadcast. It uses half the addresses of a `/30`.
3. **/32** is one address. It names a single host, for example in a route to one machine.
4. Use `/31` only on links with two ends, and only when both devices support it.

```bash
# pc-a; pc-b has 192.0.2.7/31
ip addr flush dev eth0
ip addr add 192.0.2.6/31 dev eth0
ip route
# 192.0.2.6/31 dev eth0 proto kernel scope link src 192.0.2.6
ping -c 3 -q 192.0.2.7
# ...
# 3 packets transmitted, 3 received, 0% packet loss, time 2030ms
ip addr flush dev eth0
ip addr add 192.0.2.6/32 dev eth0
ping -c 1 192.0.2.7
# ping: connect: Network is unreachable
ip route add 192.0.2.7/32 dev eth0
ip route
# 192.0.2.7 dev eth0 scope link
```

A `/32` address brings no neighbours with it. You must add the route to the other end yourself. Linux prints a `/32` route without the `/32`.

> **Diagram:** `d08-small` — /30, /31 and /32 Side by Side. A /30 spends four addresses on a two-ended link, a /31 spends two, and a /32 is a single host.

#### Summarising Neighbours

**Summarising** is subnetting backwards. You replace several neighbouring blocks with one shorter prefix, so a router needs one route instead of many.

1. The blocks must be **contiguous**: no gaps between them.
2. Their number must be a power of two: 2, 4, 8 and so on.
3. The first block must start on a multiple of the total size.
4. Each doubling takes one bit off the prefix. Four `/24` make one `/22`.

```text
10.20.0.0/24  10.20.1.0/24  10.20.2.0/24  10.20.3.0/24   ->  10.20.0.0/22
10.20.1.0/24  10.20.2.0/24                               ->  no /23 holds both
```

A `/23` can start only at an even third number: 0 to 1, or 2 to 3. So `.1` and `.2` are next to each other but belong to different `/23` blocks.

One summary route covers every address inside it:

```bash
# pc-a, with 192.0.2.6/31 again
ip route add 10.20.0.0/22 via 192.0.2.7
ip route get 10.20.1.11
# 10.20.1.11 via 192.0.2.7 dev eth0 src 192.0.2.6 uid 0
#     cache
ip route get 10.20.2.21
# 10.20.2.21 via 192.0.2.7 dev eth0 src 192.0.2.6 uid 0
#     cache
ip route get 10.20.4.1
# RTNETLINK answers: Network is unreachable
```

> **Diagram:** `d08-summary` — Four Neighbouring /24 Blocks Become One /22. The blocks 10.20.0 to 10.20.3 share their first 22 bits.

Harder cases, and blocks of different sizes in one plan (**VLSM**), are in [topic 33](#33-address-planning).

#### A Subnet Plan for Lantern Cycles

Lantern Cycles gives each purpose its own `/24` inside the private range `192.168.0.0/16`.

```text
Purpose          Subnet             Gateway         Devices today
Shop staff       192.168.10.0/24    192.168.10.1    12 staff devices
Shop guests      192.168.20.0/24    192.168.20.1    up to 30
Workshop         192.168.30.0/24    192.168.30.1
Cameras          192.168.40.0/24                    4
Tills (later)    192.168.50.0/24                    3
```

1. **Why `/24` when fewer bits would do?** Private addresses are free, and the third number tells you the purpose at a glance.
2. **What is the smallest block that fits?** Count the devices plus one for the gateway. 30 guests need 31 addresses, so a `/27` (30 usable) is one short. Guests need a `/26`.
3. Four cameras need 5 addresses: a `/29` (6 usable). Three tills need 4: also a `/29`, with room for two more devices.
4. **Can one summary cover it all?** `192.168.0.0/18` runs from `192.168.0.0` to `192.168.63.255`, so it covers all five subnets.
5. **Can one summary cover only the shop?** No. The workshop's `30` sits in the middle of the shop's numbers. Giving each site its own range of numbers makes summaries easy later.

The guest, camera and till splits become separate networks with VLANs ([topic 27](#27-vlans-and-trunks)).

#### When to Use It & How to Approach Problems with It

1. **"Are these two hosts on the same network?"** Work out both network addresses, each with its own prefix, and compare.
2. **"Which subnet is this address in?"** Use the block-size method.
3. **"How big should this subnet be?"** Count devices, add the gateway, add growth, then take the next block that fits after removing 2.
4. **"One device cannot reach another nearby."** Run `ip addr` on both and compare the prefixes before anything else.
5. **"Too many routes."** Look for neighbouring blocks that start on a shared boundary.
6. **Recipe:** prefix → mask → block size → round down → next block minus 1.

- **Strength — Fits the need.** A block can be sized to the job and not wasted.
- **Strength — Short routes.** A well planned range can be one route.
- **Weakness — Rigid sizes.** Blocks are powers of two, so 31 addresses cost a block of 64.
- **Weakness — Painful to change.** Growing a subnet can mean renumbering devices or moving its neighbour.

> **Key idea**
>
> A prefix is a block that starts on a multiple of its own size. Find the block and every other answer follows.

> **Tip**
>
> Memorise `128 192 224 240 248 252` with their block sizes `128 64 32 16 8 4`. Each mask value plus its block size is 256.

> **Warning**
>
> The prefix is part of the address setting. A right address with a wrong prefix can work for some destinations and fail for others.

> **Interview**
>
> "How many hosts fit in a /27?" Say 30, explain the two reserved addresses, and mention that `/31` is the exception.

### Questions

1. Which subnet is 10.20.37.200/20 in?

Give the network address, the broadcast address and the number of usable hosts.

#### 1. Block Size **Seconds, no binary**

The prefix ends inside the third octet, so that is where you work. Get the block size from the mask, then round down.

1. `/20` is `255.255.240.0`. The interesting octet is the third.
2. Block size: `256 − 240 = 16`.
3. The blocks start at `0, 16, 32, 48`. The value `37` falls in the block that starts at `32`.
4. Network: `10.20.32.0`. Broadcast: `10.20.47.255` (the next block starts at 48).
5. Usable hosts: `2^12 − 2 = 4094`.

#### 2. Binary **Slower, proves it**

Write only the interesting octet in bits. Keep the network bits, then set the host bits to all 0 and then all 1.

```text
Third octet 37     0010 0101
Mask 240           1111 0000
Network bits kept  0010 0000  = 32
Host bits all 1    0010 1111  = 47
```

1. The fourth octet is all host bits: `0` in the network address, `255` in the broadcast address.
2. The result is the same: `10.20.32.0` to `10.20.47.255`.
3. The tempting wrong answer is `10.20.37.0` to `10.20.37.255`. That reads the address as if it were a `/24`.

> **Interactive animation:** `t08-q-find`

2. The ping gets no reply. What is wrong?

Two machines share one cable. `pc-a` has `192.168.30.70/24`. `pc-b` has `192.168.30.130/26`. Neither has a gateway. On `pc-a`:

```text
ping -c 2 -W 1 192.168.30.130
2 packets transmitted, 0 received, 100% packet loss, time 1029ms
ip neigh
192.168.30.130 dev eth0 lladdr 00:00:5e:00:53:f5 REACHABLE
Capture on pc-b:
ARP, Request who-has 192.168.30.130 tell 192.168.30.70, length 28
ARP, Reply 192.168.30.130 is-at 00:00:5e:00:53:f5, length 28
IP 192.168.30.70 > 192.168.30.130: ICMP echo request, id 31657, seq 1, length 64
IP 192.168.30.70 > 192.168.30.130: ICMP echo request, id 31657, seq 2, length 64
```

#### 1. Blame the Cable **Ruled out**

Total loss looks like a broken link. The output says otherwise: `pc-b` answered ARP (the question "who has this address?", [topic 9](#9-arp-and-default-gateway)) and received both echo requests. The path works from `pc-a` to `pc-b`.

#### 2. Compare the Prefixes **Masks disagree**

Requests arrive and no reply leaves, so ask how `pc-b` would send the reply.

1. `pc-a` uses `/24`. Its block is `.0` to `.255`, so `.130` looks like a neighbour.
2. `pc-b` uses `/26`. Block size 64, so its block is `.128` to `.191`.
3. `.70` is not in that block. `pc-b` needs a router to reach it and has none.
4. So `pc-b` drops its reply before it reaches the cable.
5. **Fix:** give both the same prefix. For one shared `/24`, set `pc-b` to `192.168.30.130/24`.

> **Interactive animation:** `t08-q-mismatch`

3. Cut the workshop LAN into equal subnets

As a planning exercise, Bilal wants to split `192.168.30.0/24` into separate subnets of one size. The groups are bench tools (40 devices), office (25) and visitors (20). He wants one spare subnet. Each subnet also needs a gateway address.

#### 1. Start from the Largest Group **Choose /26**

With equal sizes, the biggest group decides the size.

1. Bench tools need `40 + 1 = 41` addresses.
2. A `/27` has 30 usable: too small. A `/26` has 62: it fits.
3. A `/24` holds four `/26` blocks, which is three groups and one spare.

```text
Bench tools   192.168.30.0/26     hosts .1 to .62      gateway .1
Office        192.168.30.64/26    hosts .65 to .126    gateway .65
Visitors      192.168.30.128/26   hosts .129 to .190   gateway .129
Spare         192.168.30.192/26   hosts .193 to .254
```

#### 2. Start from the Number of Subnets **Breaks at five**

Suppose Bilal asks for five subnets. Counting subnets first gives `2^3 = 8` blocks of `/27`. Each has only 30 usable addresses, so the bench tools no longer fit. Equal sizes cannot do it inside one `/24`. You need blocks of different sizes ([topic 33](#33-address-planning)) or a second range.

---

<a id="9-arp-and-default-gateway"></a>

## 9. ARP and the Default Gateway

### Theory

- **ARP message** `28 bytes` <!-- great -->
- **Scope** `one local network only` <!-- ok -->
- **Off your network** `use the gateway's MAC` <!-- good -->
- **Weak spot** `no authentication` <!-- bad -->

Your program knows an IP address. The cable or the Wi-Fi radio delivers frames to a MAC address ([topic 4](#4-ethernet-and-mac)). **ARP** (Address Resolution Protocol, RFC 826) finds the MAC address that belongs to an IPv4 address on your own network. The **default gateway** is the router your computer hands a packet to when the destination is somewhere else.

1. **The mask decides first.** Your computer checks whether the destination is on its own network or not.
2. **Local means direct.** It asks for the destination's MAC address and sends the frame straight there.
3. **Remote means gateway.** It asks for the gateway's MAC address. The IP destination stays the far host.
4. **Answers are remembered.** The **neighbour cache** keeps IP-to-MAC pairs, so most packets need no question.
5. **MAC addresses last one hop.** Every router removes the old frame and builds a new one.
6. **ARP never crosses a router.** A request is a broadcast, and a router does not forward it.

#### Local or Remote: The Mask Decides

Asha's laptop is `192.168.10.37/24`. The `/24` says that the first 24 bits name the network ([topic 7](#7-ipv4-addresses)). For each destination the laptop does this:

1. Keep the network bits of its own address: `192.168.10`.
2. Keep the same number of bits of the destination.
3. Equal: the destination is **local** (also called on-link). Deliver directly.
4. Different: the destination is **remote**. Send to the gateway, `192.168.10.1`.

```text
own address       192.168.10.37   network 192.168.10.0
till              192.168.10.20   network 192.168.10.0    same       -> local
website           203.0.113.10    network 203.0.113.0     different  -> gateway
```

> **Diagram:** `d09-local-or-remote` — The Mask Picks Whom to Ask For. Destination → compare 24 bits → local: ARP for the destination; remote: ARP for the gateway.

Linux keeps the result of this rule in its routing table ([topic 10](#10-routers-and-routing-tables)). `ip route get` shows the decision for one address. On Asha's laptop:

```bash
ip route
# default via 192.168.10.1 dev eth0 proto dhcp src 192.168.10.37
# 192.168.10.0/24 dev eth0 proto kernel scope link src 192.168.10.37
ip route get 192.168.10.20
# 192.168.10.20 dev eth0 src 192.168.10.37 uid 0
#     cache
ip route get 203.0.113.10
# 203.0.113.10 via 192.168.10.1 dev eth0 src 192.168.10.37 uid 0
#     cache
```

The word `via` means "through a gateway". No `via` means "directly". The line that starts with `default` names the default gateway. Here DHCP handed it out (`proto dhcp`, [topic 11](#11-dhcp-basics)).

#### ARP: Who Has This Address?

ARP is a question and an answer on the local network.

1. The laptop sends a **request** to the broadcast MAC `ff:ff:ff:ff:ff:ff`: "who has `192.168.10.20`? Tell `192.168.10.37`."
2. The switch floods it, so every device on the network receives it ([topic 5](#5-switches-and-lans)).
3. Only the owner of `192.168.10.20` answers. The others drop it.
4. The **reply** goes back to the laptop alone (unicast): "`192.168.10.20` is at `00:00:5e:00:53:20`."
5. The request carries the asker's own IP and MAC. So the till learns the laptop's address from the question and does not have to ask back.

> **Diagram:** `d09-arp-exchange` — One Broadcast Question, One Private Answer. Laptop → everyone: who has .20? → till → laptop: it is at ..20 → the ping follows.

This is a real capture on the laptop, with an empty cache and one ping to the till. `-e` prints the MAC addresses. The `...` marks text cut out to shorten the lines.

```bash
tcpdump -nn -t -e -i eth0 "arp or icmp"      # and in a second terminal: ping -c 1 192.168.10.20
# 00:00:5e:00:53:37 > ff:ff:ff:ff:ff:ff, ...: Request who-has 192.168.10.20 tell 192.168.10.37, length 28
# 00:00:5e:00:53:20 > 00:00:5e:00:53:37, ...: Reply 192.168.10.20 is-at 00:00:5e:00:53:20, length 28
# 00:00:5e:00:53:37 > 00:00:5e:00:53:20, ...: 192.168.10.37 > 192.168.10.20: ICMP echo request, ...
# 00:00:5e:00:53:20 > 00:00:5e:00:53:37, ...: 192.168.10.20 > 192.168.10.37: ICMP echo reply, ...
```

The ARP message sits directly inside the Ethernet frame, with type `0x0806`. It has no IP header, so a router cannot route it. The capture shows 42 bytes: 14 of Ethernet header and 28 of ARP. On a real cable the frame is padded to the Ethernet minimum of 64 bytes, including the 4-byte check at the end.

> **Diagram:** `d09-arp-packet` — An ARP Message Holds Two Address Pairs. Types and lengths → operation (1 = request, 2 = reply) → sender MAC and IP → target MAC and IP.

IPv6 does not use ARP. It does the same job with Neighbor Discovery ([topic 38](#38-ipv6-ndp-slaac-dhcpv6)).

#### The Neighbour Cache

Asking before every packet would fill the network with broadcasts. So each device keeps a small table. On Linux you read it with `ip neigh`. Each entry has a state:

1. **INCOMPLETE**: the request is out and no answer has come yet.
2. **REACHABLE**: confirmed a short time ago. By default this lasts a random 15 to 45 seconds. Traffic such as a TCP acknowledgement can extend it.
3. **STALE**: not confirmed lately. It is still used. This is normal and is not a fault.
4. **DELAY**: a stale entry was just used. Linux waits 5 seconds for a sign of life.
5. **PROBE**: no sign came, so it asks the known MAC directly (up to 3 times by default).
6. **FAILED**: nobody answered.
7. **PERMANENT**: typed in by hand. It never expires and is never checked.

> **Diagram:** `d09-neigh-states` — An Entry Is Checked Only When You Use It Again. INCOMPLETE → REACHABLE → STALE → DELAY → PROBE → REACHABLE or FAILED.

You can watch this happen. The laptop pinged the till, waited 50 seconds, pinged again and waited 7 seconds:

```bash
ip neigh                      # straight after the first ping
# 192.168.10.20 dev eth0 lladdr 00:00:5e:00:53:20 REACHABLE
sleep 50; ip neigh
# 192.168.10.20 dev eth0 lladdr 00:00:5e:00:53:20 STALE
# 192.168.10.1 dev eth0 lladdr 00:00:5e:00:53:01 STALE
ping -c1 -q 192.168.10.20 | tail -2; ip neigh
# ...
# 192.168.10.20 dev eth0 lladdr 00:00:5e:00:53:20 DELAY
# 192.168.10.1 dev eth0 lladdr 00:00:5e:00:53:01 STALE
sleep 7; ip neigh
# 192.168.10.20 dev eth0 lladdr 00:00:5e:00:53:20 REACHABLE
# 192.168.10.1 dev eth0 lladdr 00:00:5e:00:53:01 STALE
```

`lladdr` means link-layer address, which is the MAC. The `.1` entry appeared because the router had sent its own ARP traffic to the laptop. A capture taken at the same time showed the check: about 5 seconds after the second ping, the laptop sent an ARP request to `00:00:5e:00:53:20` itself, not to the broadcast address. On Windows the command is `arp -a` (not run here).

#### Sending Through the Gateway

Now the laptop pings the website with an empty cache. It never asks for `203.0.113.10`.

```bash
tcpdump -nn -t -e -i eth0 "arp or icmp"      # second terminal: ping -c 1 203.0.113.10
# 00:00:5e:00:53:37 > ff:ff:ff:ff:ff:ff, ...: Request who-has 192.168.10.1 tell 192.168.10.37, length 28
# 00:00:5e:00:53:01 > 00:00:5e:00:53:37, ...: Reply 192.168.10.1 is-at 00:00:5e:00:53:01, length 28
# 00:00:5e:00:53:37 > 00:00:5e:00:53:01, ...: 192.168.10.37 > 203.0.113.10: ICMP echo request, ...
# 00:00:5e:00:53:01 > 00:00:5e:00:53:37, ...: 203.0.113.10 > 192.168.10.37: ICMP echo reply, ...
```

Read the third line with care, because it is the heart of this topic:

1. The **destination MAC** is the router, `00:00:5e:00:53:01`.
2. The **destination IP** is the website, `203.0.113.10`.
3. The frame says who takes the next step. The packet says where the journey ends.
4. One cache entry for the gateway serves every remote destination.

> **Analogy** 🎬
>
> **Picture it — a parcel and a courier's bag**
>
> The parcel has the final address written on it. The bag it travels in has a tag for the next depot only. At each depot someone opens the bag, reads the parcel, and puts it in a new bag. Draw one parcel and three bags. The invariant: the address on the parcel stays, the tag on the bag changes.

> **Interactive animation:** `t09-laptop-to-web`

#### What Changes Hop by Hop

The path to the website is `192.168.10.1` → `198.51.100.1` → `192.0.2.2` → `203.0.113.10`. The same echo request was captured on three machines:

```text
where captured    source MAC -> destination MAC   source IP -> destination IP     TTL
laptop            ..53:37 -> ..53:01              192.168.10.37 -> 203.0.113.10   64
shop router WAN   ..53:07 -> ..53:a1              198.51.100.7  -> 203.0.113.10   63
web server        ..53:b2 -> ..53:10              198.51.100.7  -> 203.0.113.10   61
(..53:xx is short for 00:00:5e:00:53:xx)
```

1. **Both MAC addresses change** on every link. They name the two ends of that link only.
2. **TTL** (time to live) goes down by 1 at each router: 64, then 61 after three routers.
3. **The destination IP does not change.**
4. **The source IP normally does not change either.** Here it does, once, because the shop router uses **NAT**: it swaps the private address for its public one ([topic 12](#12-nat-basics)).
5. The web server never sees the laptop's MAC. It sees the MAC of its own last router.

> **Diagram:** `d09-hop-by-hop` — New MAC Addresses on Every Link, Same Destination IP. Laptop → shop router → ISP routers → web server.

#### When Nobody Answers

The printer's address is `192.168.10.50`, but no printer is connected in this test network. The laptop asks three times, one second apart, and gives up:

```bash
ping -c 3 192.168.10.50
# From 192.168.10.37 icmp_seq=1 Destination Host Unreachable
# From 192.168.10.37 icmp_seq=2 Destination Host Unreachable
# From 192.168.10.37 icmp_seq=3 Destination Host Unreachable
# ...
ip neigh show 192.168.10.50
# 192.168.10.50 dev eth0 FAILED
```

The error comes **from your own address**. Your computer is telling you that it could not find a MAC address. Nothing left for the far host. Typical causes:

1. The device is off, unplugged or on a different network.
2. The gateway address is wrong. With `192.168.10.2` as gateway, `ip neigh` showed `192.168.10.2 dev eth0 FAILED`, while the till still answered.
3. The mask is too wide. The computer treats a remote address as local and asks for it in vain.
4. The mask is too narrow. With `/27`, the laptop's network is only `.32` to `.63`. The gateway `.1` is outside it, so Linux refused to add it:

```bash
ip route add default via 192.168.10.1
# Error: Nexthop has invalid gateway.
ping -c 1 192.168.10.20
# ping: connect: Network is unreachable
```

While a request is pending, the waiting packet is held. RFC 1122 says a host should keep at least the latest one and send it when the answer arrives. So the first packet is only a little late.

#### What ARP Cannot Check

ARP believes what it is told. It has no password and no signature.

1. **Spoofing:** a device on your network sends false replies and claims the gateway's address. Your traffic then goes to it. The attacker must be on the same local network. See [topic 80](#80-ddos-and-network-attacks).
2. **Gratuitous ARP:** a device announces its own address unasked, for example after a backup device takes over. See [topic 28](#28-link-aggregation-and-switch-hardening).
3. **Proxy ARP:** a router answers for an address on another network. It can hide a wrong mask. Also [topic 28](#28-link-aggregation-and-switch-hardening).
4. **Duplicate address:** two devices with one IP both answer, so the cached MAC may flip between them.

Encryption such as HTTPS ([topic 20](#20-tls-https-basics)) does not stop spoofing. It limits what the attacker can read or change.

#### When to Use It & How to Approach Problems with It

Think of ARP when a device cannot reach something, especially on its own network.

1. **Name the next hop.** Run `ip route get <address>`. With `via` it is the gateway, without it the destination itself.
2. **Check the neighbour entry** for that next hop with `ip neigh`. Ping first, so that there is something to read.
3. **FAILED or INCOMPLETE:** nobody answered. Check power, cable, Wi-Fi network, address and mask.
4. **A MAC that you do not expect:** compare it with the label or the device's own `ip link`. Think of a duplicate address, a manual entry or spoofing.
5. **The entry is good:** ARP has done its job. Look higher, at routing ([topic 10](#10-routers-and-routing-tables)) or the firewall ([topic 21](#21-firewalls-basics)).

- **Strength — Needs no setup.** Devices find each other with one question and one answer.
- **Strength — Cheap after the first packet.** The cache avoids a broadcast for each packet.
- **Weakness — No proof of identity.** Any device on the network can answer.
- **Weakness — Broadcast based.** Each request interrupts every device, one reason to keep networks small.

> **Key idea**
>
> The IP address says where the packet ends. The MAC address says who gets it next.

> **Tip**
>
> "Cannot reach the Internet" but the local devices answer? Read the gateway line in `ip route`, then the gateway's entry in `ip neigh`.

> **Warning**
>
> Do not treat `STALE` as a fault. Do not leave a hand-typed `PERMANENT` entry behind: it stays wrong after the device is replaced.

> **Interview**
>
> "A host sends to a server on another network. What are the destination MAC and IP of the first frame?" The gateway's MAC and the server's IP.

### Questions

1. Whom does the laptop ask for?

Asha's laptop is `192.168.10.37/24` with gateway `192.168.10.1`. Its cache is empty. It sends one packet to each of these: the till `192.168.10.20`, a phone `192.168.10.140`, a guest device `192.168.20.100`, and the name server `203.0.113.53`. Which address does each ARP request ask for?

#### 1. Ask for the Destination Every Time **Wrong for remote**

It is tempting to say "the laptop asks for the address it wants". That works for the till and the phone. It fails for the other two, because a broadcast never passes the router. Nobody would answer, and the packet would never leave.

#### 2. Compare the Mask First **Two requests differ**

Keep 24 bits of each destination and compare with `192.168.10`. Then name the next hop.

1. `.20`: `192.168.10` matches. Ask for `192.168.10.20`.
2. `.140`: matches. Ask for `192.168.10.140`.
3. `192.168.20.100`: `192.168.20` differs. Ask for `192.168.10.1`.
4. `203.0.113.53`: differs. Ask for `192.168.10.1`.
5. Sent in this order, step 4 needs no new request: the gateway is already in the cache.

That makes three requests for four packets: `.20`, `.140` and `.1`.

> **Interactive animation:** `t09-q-whom`

2. One network is unreachable, the rest works

Chen finds that Asha's laptop can open the website but cannot reach the guest device `192.168.20.100`. Someone typed the address by hand. This is what he sees.

```text
ip route
  default via 192.168.10.1 dev eth0
  192.168.0.0/16 dev eth0 proto kernel scope link src 192.168.10.37
ping -c 1 192.168.20.100
  From 192.168.10.37 icmp_seq=1 Destination Host Unreachable
ip neigh show 192.168.20.100
  192.168.20.100 dev eth0 FAILED
```

#### 1. Blame the Guest Device **Stops too early**

"Unreachable" suggests that the device is off. But look at who sent the error: `192.168.10.37`, the laptop itself. And there is a neighbour entry for an address on another network, which should never exist.

#### 2. Read the Prefix **Mask too wide**

A neighbour entry for a remote address means the computer believes it is local. Find the reason in the connected route.

1. The route says `192.168.0.0/16`, not `192.168.10.0/24`.
2. With `/16` only `192.168` is compared, so `192.168.20.100` looks local.
3. The laptop broadcasts for it. A capture showed three such requests and no reply.
4. The website still works: `203.0.113.10` is outside `/16`, so it goes to the gateway.
5. Fix: set the address back to `192.168.10.37/24`. Then the packet goes to `192.168.10.1`, and the router decides what may pass.

> **Interactive animation:** `t09-q-mask`

3. Nothing outside works, yet there is no error

Pings to `203.0.113.10` get no answer and no error message. The till answers. A capture on the laptop shows this.

```text
00:00:5e:00:53:37 > 00:00:5e:00:53:55, ...: 192.168.10.37 > 203.0.113.10: ICMP echo request, ..., seq 1, ...
00:00:5e:00:53:37 > 00:00:5e:00:53:55, ...: 192.168.10.37 > 203.0.113.10: ICMP echo request, ..., seq 2, ...
```

#### 1. Call the Internet Provider **Wrong end first**

Silence from a far host looks like an outside fault. But the capture already shows a problem on the first link, before any provider is involved.

#### 2. Check the Destination MAC **Bad cache entry**

The destination MAC must be the router's, `00:00:5e:00:53:01`. Here it is `..53:55`. No ARP request appears, so the laptop is not asking at all.

1. `ip neigh show 192.168.10.1` prints `dev eth0 lladdr 00:00:5e:00:53:55 PERMANENT`.
2. `PERMANENT` means somebody typed it. Linux will never check it.
3. The frames go to a MAC that no device has, so nothing replies.
4. Remove it: `ip neigh del 192.168.10.1 dev eth0`.
5. The next ping sends an ARP request, gets `00:00:5e:00:53:01`, and succeeds.

> **Interactive animation:** `t09-q-badmac`

---

<a id="10-routers-and-routing-tables"></a>

## 10. Routers and Routing Tables

### Theory

- **What it decides** `the next hop` <!-- great -->
- **Winning rule** `longest prefix` <!-- good -->
- **TTL cost per router** `at least 1` <!-- ok -->
- **No route found** `packet discarded` <!-- bad -->

A **router** is a device that joins different IP networks and passes packets from one to another. A **routing table** is its list of directions: for each block of destination addresses, where to send the packet next. A block is written as a **prefix**, such as `203.0.113.0/24` ([topic 8](#8-subnetting-cidr) explains the notation).

1. **A router sits in two or more networks.** It has one interface, with its own address, in each of them.
2. **It decides by the destination address.** The other fields rarely matter at this level.
3. **It decides only the next hop.** A **next hop** is the neighbouring router that gets the packet now. No router carries the whole path.
4. **The most specific route wins.** That is the route with the longest prefix that matches.
5. **No match, no delivery.** The router discards the packet and normally reports it to the sender.
6. **Every computer has a routing table too.** Your laptop uses the same rules to choose where its first packet goes.

#### What a Router Does

1. A switch passes frames inside one network. A router passes packets between networks.
2. At Lantern Cycles the shop router has the address `192.168.10.1` on the staff network, `192.168.20.1` on the guest Wi-Fi and `198.51.100.7` towards the Internet provider, NorthLine.
3. It has two jobs, and they have different names:
   - **Forwarding** is what happens to each packet: read the destination, look it up, send it out.
   - **Routing** is how the table gets filled: by hand, from the interfaces, or by programs that talk to other routers.
4. A packet from Asha's laptop to `www.lanterncycles.example` (`203.0.113.10`) crosses three routers: the shop router, NorthLine's router and the core router of Quayside Hosting.

```bash
# On Asha's laptop: list the routers on the way (-n numbers only, -q 1 one probe per hop)
traceroute -n -q 1 203.0.113.10
# traceroute to 203.0.113.10 (203.0.113.10), 30 hops max, 60 byte packets
#  1  192.168.10.1  0.198 ms
#  2  198.51.100.1  2.912 ms
#  3  192.0.2.2  24.746 ms
#  4  203.0.113.10  24.807 ms
```

The first three lines are routers. The last line is the web server itself. [Topic 14](#14-icmp-ping-traceroute) explains how `traceroute` finds them.

> **Diagram:** `d10-three-routers` — Three Routers Join Four Networks. Laptop → shop router → NorthLine (the ISP) → Quayside core router → web server.

> **Analogy** 🎬
>
> **Picture it — signposts at road junctions**
>
> A driver heading for a distant town does not know the whole road. At each junction a signpost says which way to turn for that region, and one sign says "all other places". Draw three junctions in a row, each with its own signpost. The invariant: every junction decides only its own turn, using the most exact sign it has.

> **Interactive animation:** `t10-hop-by-hop`

#### Reading a Routing Table

On Linux, `ip route` prints the table. This is Asha's laptop:

```bash
ip route
# default via 192.168.10.1 dev eth0 proto dhcp src 192.168.10.37
# 192.168.10.0/24 dev eth0 proto kernel scope link src 192.168.10.37
```

Read each line from left to right:

1. **Destination.** `192.168.10.0/24` is a block of addresses. `default` means every address, and is the same as `0.0.0.0/0`.
2. **`via`.** The next hop. A line without `via` means the destination is on the same network, so the packet goes straight to it.
3. **`dev`.** The interface the packet leaves through.
4. **`proto`.** Who added the line: `kernel` (from an interface address), `dhcp` (from the address server), or others. A line with no `proto` was added by hand or at start-up.
5. **`scope link`.** The destinations are directly reachable on this link.
6. **`src`.** The source address this machine normally puts in packets that use the line.

> **Diagram:** `d10-read-line` — Each Word of a Route Answers One Question. Destination → next hop → interface → who added it → source address.

You do not have to work out which line applies. Ask the machine. `ip route get` sends nothing; it only shows the decision.

```bash
ip route get 203.0.113.10
# 203.0.113.10 via 192.168.10.1 dev eth0 src 192.168.10.37 uid 0
#     cache
ip route get 192.168.10.20
# 192.168.10.20 dev eth0 src 192.168.10.37 uid 0
#     cache
```

The website goes `via` the router. The till, `192.168.10.20`, is local, so there is no `via`. The word `uid` is the user number that asked, and you can ignore `cache` here. [Topic 9](#9-arp-and-default-gateway) shows how the frame then reaches the next hop.

#### Where Routes Come From

1. **Connected routes.** When an interface gets an address such as `192.168.10.1/24`, Linux adds a route for `192.168.10.0/24` by itself. You see `proto kernel scope link`.
2. **Static routes.** A person, a script or a setting adds them. They do not change when the network changes elsewhere.
3. **The default route.** The route of last resort, with prefix length 0. It can be static or handed out by DHCP ([topic 11](#11-dhcp-basics)).
4. **Dynamic routes.** Routers learn them from each other with a routing protocol. The names to know are RIP and OSPF ([topic 42](#42-routing-algorithms), [topic 43](#43-ospf)) and BGP ([topic 44](#44-bgp)).

The shop router needs no list of the whole Internet. It knows its own networks and sends the rest to NorthLine:

```bash
# On the shop router
ip route
# default via 198.51.100.1 dev wan0
# 192.168.10.0/24 dev lan0 proto kernel scope link src 192.168.10.1
# 192.168.20.0/24 dev guest0 proto kernel scope link src 192.168.20.1
# 198.51.100.0/24 dev wan0 proto kernel scope link src 198.51.100.7
```

NorthLine's router has one static route towards the hosting network. This is how such a line is added and checked:

```bash
# On NorthLine's router, after the line had been removed for a test
ip route add 203.0.113.0/24 via 192.0.2.2
ip route
# 192.0.2.0/30 dev eth1 proto kernel scope link src 192.0.2.1
# 198.51.100.0/24 dev eth0 proto kernel scope link src 198.51.100.1
# 203.0.113.0/24 via 192.0.2.2 dev eth1
```

A next hop must be on a network you are already connected to. Linux refuses anything else:

```bash
# On Asha's laptop
ip route add 203.0.113.0/24 via 10.9.9.9
# Error: Nexthop has invalid gateway.
```

A route added with `ip route add` lasts until the machine restarts or the interface goes down. To keep it, you put it in the system's network configuration.

#### Longest-Prefix Match

Several lines can match one address. `203.0.113.10` matches `203.0.113.0/28`, `203.0.113.0/24` and `default`. The rule:

1. Keep only the lines whose prefix contains the destination.
2. Of those, take the longest prefix: `/28` beats `/24`, and `/24` beats `/0`.
3. The order of the lines on screen does not matter.
4. A `/32` names exactly one address, so it beats everything. It is called a **host route**.
5. If two lines have the same prefix, Linux takes the one with the lower `metric`, a preference number.

Besides normal routes, Linux has routes that refuse traffic. A `blackhole` route drops packets without a word. An `unreachable` route drops them and reports "host unreachable". You can watch the rule work with one of each kind:

```bash
# On Asha's laptop: drop the whole /24, but allow its first 16 addresses
ip route add blackhole 203.0.113.0/24
ip route add 203.0.113.0/28 via 192.168.10.1
ip route get 203.0.113.10 fibmatch
# 203.0.113.0/28 via 192.168.10.1 dev eth0
ip route get 203.0.113.20
# RTNETLINK answers: Invalid argument
```

`fibmatch` prints the table line that won. `.10` is inside `.0` to `.15`, so the `/28` wins. `.20` is outside, so only the blackhole `/24` and `default` match, and `/24` is longer. "Invalid argument" is how Linux tells a local program that it hit a blackhole.

> **Diagram:** `d10-longest` — The Longest Matching Prefix Wins. 203.0.113.10 takes the /28; 203.0.113.20 falls to the blackhole /24.

#### Hop by Hop: What Changes on the Way

Each router repeats the same steps:

1. Receive the packet and check the destination address.
2. Find the longest matching route.
3. Lower the **TTL** (time to live) by at least 1. TTL is a counter in the IP header that limits how many routers a packet may cross.
4. Update the header checksum, a number that detects damage to the header.
5. Put the packet in a new frame for the next link ([topic 9](#9-arp-and-default-gateway)).

The destination IP address stays the same all the way. The next hop's address is never written into the packet. The source address also stays, unless the router does address translation ([topic 12](#12-nat-basics)), as the shop router does. Watch one ping pass through the shop router:

```bash
# On the shop router, while the laptop runs: ping -c 1 203.0.113.10
tcpdump -nn -v -t -i any icmp
# lan0  In  IP (tos 0x0, ttl 64, id 37840, offset 0, flags [DF], proto ICMP (1), length 84)
#     192.168.10.37 > 203.0.113.10: ICMP echo request, id 855, seq 1, length 64
# wan0  Out IP (tos 0x0, ttl 63, id 37840, offset 0, flags [DF], proto ICMP (1), length 84)
#     198.51.100.7 > 203.0.113.10: ICMP echo request, id 855, seq 1, length 64
# wan0  In  IP (tos 0x0, ttl 62, id 41462, offset 0, flags [none], proto ICMP (1), length 84)
#     203.0.113.10 > 198.51.100.7: ICMP echo reply, id 855, seq 1, length 64
# lan0  Out IP (tos 0x0, ttl 61, id 41462, offset 0, flags [none], proto ICMP (1), length 84)
#     203.0.113.10 > 192.168.10.37: ICMP echo reply, id 855, seq 1, length 64
```

The request arrives with TTL 64 and leaves with 63. The reply arrives with 62, after two routers, and leaves with 61. That is why `ping` on the laptop shows `ttl=61`: the web server started at 64 and three routers each took 1.

> **Diagram:** `d10-ttl` — TTL Drops by One at Every Router. 64 → 63 → 62 → 61 on the way to the web server.

#### When the Table Has No Answer

Three messages tell you three different things. Test them with `ping`:

1. **The sender has no route.** The packet never leaves the machine.
2. **A router on the way has no route.** It sends back an ICMP message, a small error report ([topic 14](#14-icmp-ping-traceroute)).
3. **The TTL reaches zero.** The router discards the packet and reports "time exceeded".

```bash
# 1. On the laptop, after its default route was deleted
ping -c 1 203.0.113.10
# ping: connect: Network is unreachable

# 2. On the laptop, after NorthLine's router lost its route to 203.0.113.0/24
ping -c 2 203.0.113.10
# From 198.51.100.1 icmp_seq=1 Destination Net Unreachable
# From 198.51.100.1 icmp_seq=2 Destination Net Unreachable

# 3. On the laptop, starting with a TTL of only 2
ping -c 1 -t 2 203.0.113.10
# From 198.51.100.1 icmp_seq=1 Time to live exceeded
```

The address after `From` is the router that gave up. That is your best clue. Some networks send no report at all, and then you only see silence.

#### The Way Back, and the Forwarding Switch

A connection needs a route in **both** directions. Each direction is looked up on its own, and the two paths can differ.

1. A request can arrive perfectly while the reply has nowhere to go. You then see a timeout, with no error message.
2. A Linux machine forwards packets for others only when the setting `net.ipv4.ip_forward` is `1`. It is `0` by default.
3. With it off, you can ping the router itself, but nothing gets through it.

```bash
# On the shop router
sysctl net.ipv4.ip_forward
# net.ipv4.ip_forward = 0
```

With that value, the laptop's `ping 192.168.10.1` still got replies, while `ping 203.0.113.10` lost 100% of packets. The router itself could still ping the website. To switch forwarding on: `sysctl -w net.ipv4.ip_forward=1`.

> **Diagram:** `d10-way-back` — A Missing Return Route Looks Like Silence. Request arrives; the reply stops at the router that has no route back.

#### When to Use It & How to Approach Problems with It

Use the routing table when a machine reaches some addresses but not others.

1. **Nothing outside your own network works?** Look for the `default` line with `ip route`.
2. **One destination fails?** Run `ip route get` with that address. Check which next hop and interface it names.
3. **An error names a router?** Look at that router's table, not yours.
4. **Silence?** Suspect the way back, a forwarding switch or a firewall ([topic 21](#21-firewalls-basics)). Capture at the far end to see whether the request arrives.
5. **Recipe:** your route → the path with `traceroute` → the table of the last router that answered → the route back.

- **Strength — Small tables are enough.** A shop needs its own networks and one default route.
- **Strength — Each router is independent.** One table can be fixed or changed without rewriting the others.
- **Weakness — Static routes do not adapt.** If a link far away fails, the line stays and packets are lost.
- **Weakness — Tables must agree.** Two routers that point at each other make a loop.

> **Key idea**
>
> Every machine asks one question for each packet: which of my routes is the most specific match, and who is the next hop?

> **Tip**
>
> Run `ip route get` before you guess. It shows the machine's real decision, including rules you might overlook.

> **Warning**
>
> Adding or deleting a route on a remote router can cut your own connection to it. Check the route back to you before you change anything.

> **Interview**
>
> "A router has routes for `/16`, `/24` and default. Which one forwards the packet?" Say the longest matching prefix, and that the order of the list and the source of the route do not beat a longer prefix.

### Questions

1. Which line does each packet take?

A test machine has this table (Asha's laptop with three lines added). Say what happens to packets for `192.168.30.10`, `192.168.30.50`, `192.168.40.5` and `203.0.113.10`.

```text
default via 192.168.10.1 dev eth0
blackhole 192.168.0.0/16
192.168.10.0/24 dev eth0 scope link
192.168.30.0/24 via 192.168.10.1 dev eth0
unreachable 192.168.30.50
```

#### 1. Take the First Line That Matches **Wrong: default matches all**

It is tempting to read from the top, as with some firewall rules. `default` is first and matches every address, so every packet would go to `192.168.10.1`. No other line could ever be used. A routing table is not read that way.

#### 2. Take the Longest Matching Prefix **Order does not matter**

For each address, write down every prefix that contains it, then keep the longest. A line with no `/` is a single address, so it is a `/32`.

```bash
ip route get 192.168.30.10 fibmatch
# 192.168.30.0/24 via 192.168.10.1 dev eth0
ip route get 192.168.30.50 fibmatch
# RTNETLINK answers: No route to host
ip route get 192.168.40.5 fibmatch
# RTNETLINK answers: Invalid argument
ip route get 203.0.113.10 fibmatch
# default via 192.168.10.1 dev eth0 proto dhcp src 192.168.10.37
```

1. `192.168.30.10` matches `/0`, `/16` and `/24`. The `/24` wins: sent to `192.168.10.1`.
2. `192.168.30.50` also matches the `/32`. The `unreachable` line wins: "No route to host".
3. `192.168.40.5` matches `/0` and `/16`. The blackhole wins: dropped silently.
4. `203.0.113.10` matches only `default`.

> **Interactive animation:** `t10-q-longest`

2. Why does this traceroute repeat itself?

Chen tests the address `203.0.113.99` from Asha's laptop. `203.0.113.10` works normally.

```text
ping -c 2 203.0.113.99
From 198.51.100.1 icmp_seq=1 Time to live exceeded
From 198.51.100.1 icmp_seq=2 Time to live exceeded

traceroute -n -q 1 -m 8 203.0.113.99
 1  192.168.10.1  0.031 ms
 2  198.51.100.1  2.566 ms
 3  192.0.2.2  23.540 ms
 4  198.51.100.1  23.565 ms
 5  192.0.2.2  44.091 ms
 6  198.51.100.1  44.118 ms
 7  192.0.2.2  64.662 ms
 8  198.51.100.1  64.689 ms
```

#### 1. Blame the Server and Wait **Wrong place**

"No answer from the server" suggests the server is down. But the packet never gets near it. No server at `.99` sends "time to live exceeded"; a router does. Waiting changes nothing.

#### 2. Read the Repeating Hops **Routing loop**

The same two addresses alternate, so two routers hand the packet to each other. The time grows by about 21 ms on every second line: one more round trip over their link. Look at both tables for this one address.

```bash
# On the Quayside core router (192.0.2.2)
ip route get 203.0.113.99
# 203.0.113.99 via 192.0.2.1 dev eth0 src 192.0.2.2 uid 0
#     cache
ip route get 203.0.113.10
# 203.0.113.10 dev eth1 src 203.0.113.1 uid 0
#     cache
```

1. NorthLine sends all of `203.0.113.0/24` to the core router.
2. The core router has a stray `/32` for `.99` that points back to NorthLine. It beats the connected `/24`.
3. The packet bounces until its TTL of 64 runs out. The 64th router to handle it is NorthLine's, which explains the `From` address.
4. The fix is on the core router: `ip route del 203.0.113.99/32`.

> **Interactive animation:** `t10-q-loop`

3. The request arrives but no answer comes back

The website stops answering the shop. Chen runs `ping -c 2 -W 1 203.0.113.10` on Asha's laptop. Both packets are lost and no error appears. This is what he sees on the web server during the ping:

```text
tcpdump -nn -t -i eth0 icmp
IP 198.51.100.7 > 203.0.113.10: ICMP echo request, id 14128, seq 1, length 64
IP 203.0.113.10 > 198.51.100.7: ICMP echo reply, id 14128, seq 1, length 64
IP 203.0.113.1 > 203.0.113.10: ICMP net 198.51.100.7 unreachable, length 92
```

#### 1. Restart the Web Server **Server already answers**

The laptop sees silence, so the server looks dead. The capture disproves it: the server received the request and sent a reply. A restart changes nothing.

#### 2. Follow the Reply **Missing return route**

Read the third line. It comes from `203.0.113.1`, the core router's address on the hosting network. It says it cannot reach the net of `198.51.100.7`. The error goes to the web server, which sent the reply, so the laptop never hears of it.

```bash
# On the Quayside core router: add the missing line
ip route add 198.51.100.0/24 via 192.0.2.1
# Then on the laptop
ping -c 1 203.0.113.10
# 64 bytes from 203.0.113.10: icmp_seq=1 ttl=61 time=23.1 ms
```

1. Request: laptop → shop router → NorthLine → core router → web server. It arrives.
2. Reply: web server → core router. No route for `198.51.100.0/24`, so it is discarded there.
3. Add the route on the core router, then test from the laptop again.

> **Interactive animation:** `t10-q-return`

---

<a id="12-nat-basics"></a>

## 12. NAT and Private Addresses

### Theory

- **Private ranges** `3 blocks, reused everywhere` <!-- good -->
- **What NAT changes** `address and port` <!-- ok -->
- **Unsolicited inbound** `nowhere to go` <!-- bad -->
- **Linux idle UDP timer** `30 s` <!-- ok -->

**NAT** (Network Address Translation) means that a router rewrites addresses in packets as they pass through it. In a home or a small shop, the router lets many devices with private addresses share one public address. At Lantern Cycles, Asha's laptop is `192.168.10.37` inside the shop. The website sees it as `198.51.100.7`, the address of the shop router.

1. **Private addresses work only inside your own network.** Internet routers do not carry them.
2. **The router rewrites on the way out.** It replaces the private source address, and sometimes the source port, with its own.
3. **The router remembers each conversation.** It writes one entry in a table, and uses it to rewrite the replies back.
4. **No entry, no way in.** A new packet from outside matches nothing, so the router cannot tell which device it is for.
5. **Entries expire.** A conversation that stays quiet for too long is forgotten.

#### Why Private Addresses Exist

1. An IPv4 address is `32` bits long, so there are `4,294,967,296` of them in total. See [IPv4 addresses](#7-ipv4-addresses).
2. That is not enough for every phone, laptop and camera. The central pool (run by IANA) handed out its last large blocks on 3 February 2011.
3. RFC 1918 sets aside three **private** blocks that anyone may use without asking:
   - `10.0.0.0/8`, from `10.0.0.0` to `10.255.255.255`: `16,777,216` addresses.
   - `172.16.0.0/12`, from `172.16.0.0` to `172.31.255.255`: `1,048,576` addresses.
   - `192.168.0.0/16`, from `192.168.0.0` to `192.168.255.255`: `65,536` addresses.
4. A private address is unique only inside one network. Thousands of other shops also use `192.168.10.37`.
5. A **public** address must be unique on the whole Internet. Your Internet provider gives you one, or shares one with you.
6. Only the second block has an odd edge. `172.31.0.1` is private, but `172.32.0.1` is not.

```text
Harbour Street shop   inside 192.168.10.0/24   public 198.51.100.7
Mill Lane workshop    inside 192.168.30.0/24   public 198.51.100.99
Quayside Hosting      public 203.0.113.0/24    (the website is 203.0.113.10)
```

The `198.51.100.x` and `203.0.113.x` addresses are documentation addresses. In this course they play the part of public ones.

#### How the Router Rewrites a Packet

Every TCP or UDP packet carries a source address, a source **port** (a number from 0 to 65535 that names one conversation on a device), a destination address and a destination port. See [ports and sockets](#15-ports-and-sockets).

Here one request leaves the laptop. It is captured twice on the shop router: on the inside interface `lan0`, then on the outside interface `wan0`. The laptop uses source port `50000` so that you can follow it.

```bash
# on Asha's laptop
curl -s -o /dev/null --local-port 50000 http://kiosk.lanterncycles.example/bikes.json

# on the shop router, inside interface
tcpdump -nn -t -c 2 -i lan0 "tcp port 80"
# IP 192.168.10.37.50000 > 203.0.113.10.80: Flags [S], seq 1595396426, ...
# IP 203.0.113.10.80 > 192.168.10.37.50000: Flags [S.], seq 1542463345, ack 1595396427, ...

# on the shop router, outside interface
tcpdump -nn -t -c 2 -i wan0 "tcp port 80"
# IP 198.51.100.7.50000 > 203.0.113.10.80: Flags [S], seq 1595396426, ...
# IP 203.0.113.10.80 > 198.51.100.7.50000: Flags [S.], seq 1542463345, ack 1595396427, ...
```

1. Outbound, only the **source** changes: `192.168.10.37` becomes `198.51.100.7`.
2. Inbound, only the **destination** changes back: `198.51.100.7` becomes `192.168.10.37`.
3. The sequence number `1595396426` is the same on both sides. It is the same packet with a new address on it.
4. The router also recalculates the checksums (the error-detecting numbers in the IP and TCP headers), because the bytes they cover changed.
5. The server never learns the private address from these headers.

When the router changes addresses **and** ports to share one address, the standard name is **NAPT** (Network Address Port Translation). Many products call it **PAT**. Most people just say NAT. On Linux, the form that uses whatever address the outside interface has is called **masquerade**. This is the shop router's whole NAT setup:

```bash
# on the shop router
nft list table ip nat
# table ip nat {
#     chain postrouting {
#         type nat hook postrouting priority srcnat; policy accept;
#         ip saddr 192.168.10.0/24 oifname "wan0" masquerade
#         ip saddr 192.168.20.0/24 oifname "wan0" masquerade
#     }
# }
```

Read it as: after routing, if a packet comes from the staff LAN or the guest Wi-Fi and leaves by `wan0`, give it the router's address. The router has already chosen the way out. See [routing tables](#10-routers-and-routing-tables).

> **Diagram:** `d12-rewrite` — Only the Private End of the Packet Is Rewritten. Request: source changes going out → reply: destination changes coming back.

> **Analogy** 🎬
>
> **Picture it — the reception desk of an office block**
>
> Staff send letters with only a desk number on them. Reception crosses it out, writes the building's street address, and notes in a book which desk sent which reference. When a reply quotes the reference, reception looks in the book and takes it to the desk. Draw the desks, the reception book and one letter. The invariant: a letter gets in only if the book already has a line for it.

> **Interactive animation:** `t12-outbound`

#### The Translation Table

The router's memory is the **translation table**. Linux calls the feature that keeps it **connection tracking** (conntrack). After the request above, the till also asked for the same page, and it also chose source port `50000`.

```bash
# on the shop router (each entry is one line on screen; folded here)
conntrack -L -p tcp 2>/dev/null
# tcp  6 116 TIME_WAIT src=192.168.10.37 dst=203.0.113.10 sport=46228 dport=80
#      src=203.0.113.10 dst=198.51.100.7 sport=80 dport=46228 [ASSURED] mark=0 use=1
# tcp  6 117 TIME_WAIT src=192.168.10.37 dst=203.0.113.10 sport=50000 dport=80
#      src=203.0.113.10 dst=198.51.100.7 sport=80 dport=50000 [ASSURED] mark=0 use=1
# tcp  6 119 TIME_WAIT src=192.168.10.20 dst=203.0.113.10 sport=50000 dport=80
#      src=203.0.113.10 dst=198.51.100.7 sport=80 dport=15799 [ASSURED] mark=0 use=1
```

1. Each entry has **two halves**. The first `src= dst= sport= dport=` is the packet as the device sent it. The second is the reply the router expects.
2. `116` is the number of seconds left before the entry is deleted. `TIME_WAIT` is the TCP state after a finished connection (see [TCP](#17-tcp-basics)).
3. `[ASSURED]` means the router has seen traffic in both directions.
4. The router keeps the device's port when it can. The laptop kept `50000`.
5. The till's `50000` was already taken towards the same server and port, so the router gave it `15799`. Otherwise two replies would look identical.
6. `ping` has no ports. The router uses the **identifier** number inside the echo message in the same way:

```bash
# on the shop router, after "ping -c 2 -q 203.0.113.10" on the laptop
conntrack -L -p icmp 2>/dev/null
# icmp  1 29 src=192.168.10.37 dst=203.0.113.10 type=8 code=0 id=30144
#       src=203.0.113.10 dst=198.51.100.7 type=0 code=0 id=30144 mark=0 use=1
```

Entries do not live for ever. These are the timers on the shop router, which runs Linux:

```bash
# on the shop router
sysctl net.netfilter.nf_conntrack_udp_timeout net.netfilter.nf_conntrack_udp_timeout_stream
# net.netfilter.nf_conntrack_udp_timeout = 30
# net.netfilter.nf_conntrack_udp_timeout_stream = 120
sysctl net.netfilter.nf_conntrack_tcp_timeout_established net.netfilter.nf_conntrack_icmp_timeout
# net.netfilter.nf_conntrack_tcp_timeout_established = 432000
# net.netfilter.nf_conntrack_icmp_timeout = 30
```

1. A UDP exchange that is one question and one answer is kept for `30` seconds. A longer two-way UDP flow gets `120` seconds.
2. An open TCP connection is kept for `432000` seconds, which is 5 days.
3. Other NAT devices choose their own numbers. The standards ask for at least 2 minutes for UDP (RFC 4787) and 2 hours 4 minutes for idle TCP (RFC 5382). Linux's `30` seconds for UDP is below that.
4. Programs that must stay reachable send a small **keepalive** message before the timer runs out.
5. The table has a size limit. When it is full, new connections are dropped. See [NAT in depth](#36-nat-in-depth).

> **Diagram:** `d12-table` — Same Port Inside, Different Ports Outside. Laptop and till both use 50000 → router keeps one and changes the other → replies can be told apart.

#### Why Outbound Works and Inbound Does Not

1. A device inside sends first. That packet creates the entry.
2. The reply matches the entry, so the router knows where to send it.
3. A packet that someone outside sends first matches no entry. To the router it is addressed to the router itself.
4. To test this, run a small web server on the laptop (port `8000`) and call it from a machine on the Internet:

```bash
# on a machine outside the shop (203.0.113.10)
curl -sS -m 3 http://198.51.100.7:8000/
# curl: (28) Connection timed out after 3002 milliseconds
```

1. The laptop's server was running, but the request never reached it. The router's firewall dropped it silently.
2. This blocks many unwanted packets, but **NAT is not a firewall**. It is a side effect. A real firewall has rules that say what is allowed. See [firewall basics](#21-firewalls-basics).
3. NAT does nothing against trouble that an inside device starts itself, such as a phone that visits a bad site.

> **Diagram:** `d12-inbound` — A Packet Gets In Only When the Table Has a Line for It. Reply: entry found → delivered. New packet from outside: no entry → dropped.

#### Port Forwarding

**Port forwarding** is a fixed rule: "whatever arrives from outside on this port goes to that device". It lets you run a service behind NAT. It changes the **destination**, so it is also called **DNAT** (destination NAT). Masquerade changes the source.

You need two things on the shop router: the translation, and a firewall rule that lets the translated packet through.

```bash
# on the shop router
nft add chain ip nat prerouting '{ type nat hook prerouting priority dstnat; }'
nft add rule ip nat prerouting iifname "wan0" tcp dport 8000 counter dnat to 192.168.10.37:8000
nft insert rule inet filter forward iifname "wan0" ct status dnat accept

# on the machine outside the shop
curl -sS -m 3 http://198.51.100.7:8000/
# Lantern stock list
```

The captures on the router show the destination being rewritten:

```bash
# on the shop router, wan0 and then lan0
tcpdump -nn -t -c 1 -i wan0 "tcp dst port 8000"
# IP 203.0.113.10.59176 > 198.51.100.7.8000: Flags [S], seq 2908855073, ...
tcpdump -nn -t -c 1 -i lan0 "tcp dst port 8000"
# IP 203.0.113.10.59176 > 192.168.10.37.8000: Flags [S], seq 2908855073, ...
```

1. The source stays `203.0.113.10`, so the laptop's server log shows the real caller.
2. `insert` puts the accept rule **first**. `add` would put it last, behind the rule that drops everything from `wan0`.
3. Give the target device a fixed address, or a [DHCP reservation](#11-dhcp-basics). If its address changes, the rule points at the wrong machine.
4. On a home router the same job is a settings page: outside port, inside address, inside port, TCP or UDP.
5. Some devices ask the router to open ports by themselves, using **UPnP** or the newer **PCP** (Port Control Protocol). With UPnP this usually happens without any password, so malware can do it too. Turn it off if you do not need it.
6. The rule above works from outside only. A device inside the shop that calls `198.51.100.7:8000` is refused, because the rule matches `wan0`. Use the inside address, or see **hairpinning** in [NAT in depth](#36-nat-in-depth).

> **Diagram:** `d12-forward` — A Fixed Rule Sends Port 8000 to One Laptop. Caller → router:8000 → rewritten to 192.168.10.37:8000 → answer returns with the public address.

#### What Is My Public IP, and Carrier-Grade NAT

1. Your device only knows its private address. `ip -br addr` on the laptop shows `192.168.10.37/24`.
2. To learn the public one, ask a server which address it sees. That is all a "what is my IP" web page does.
3. You can watch it on the server side. This is the first packet of a laptop request arriving at the web server:

```bash
# on the web server
tcpdump -nn -t -c 1 -i eth0 "dst port 80 and tcp[tcpflags] == tcp-syn"
# IP 198.51.100.7.39098 > 203.0.113.10.80: Flags [S], seq 3999613279, ...
```

1. You can also read the router's outside address: `ip -br addr` on the shop router shows `wan0` with `198.51.100.7/24`. The two match, so there is one NAT.
2. Many providers do not have a public address for every customer. They run a second, large NAT of their own, called **CGNAT** (carrier-grade NAT).
3. The link between your router and the provider's NAT often uses `100.64.0.0/10`, from `100.64.0.0` to `100.127.255.255`. RFC 6598 reserves it for this. Do not use it for your own LAN.
4. The sign of CGNAT: your router's outside address is in `100.64.0.0/10` or a private block, or differs from what websites see.
5. With CGNAT, a port forward on your router is not enough. Outside packets stop at the provider's NAT, which you cannot configure.

```text
Dora's home (an example)
router outside address     100.72.14.9      inside 100.64.0.0/10
address a website sees     192.0.2.77       different
conclusion                 two NATs: hers, then the provider's
```

> **Diagram:** `d12-cgnat` — With Carrier-Grade NAT a Packet Is Translated Twice. Phone → home router (first NAT) → provider's NAT (second) → website sees the provider's address.

IPv6 has enough addresses for every device, so it does not need this sharing. You still need a firewall. See [IPv6 basics](#13-ipv6-basics).

#### When to Use It & How to Approach Problems with It

1. **"Nobody can reach my service from outside."** Compare the router's outside address with the address a website sees. If they differ, you are behind another NAT.
2. **"My port forward does not work."** Capture on the outside interface, then on the inside one. See where the packet stops. Read the rule counters.
3. **"A connection dies after a quiet spell."** Suspect an expired entry. Compare the quiet time with the NAT timer, and send keepalives more often than that.
4. **"Who did this?"** in a server log. One public address can stand for many devices. Note the time and the source port as well as the address.
5. **Recipe:** name the packet's four values (two addresses, two ports), decide who sent first, find the table entry, and check what each side of the router sees.

- **Strength — Saves addresses.** A whole shop uses one public address.
- **Strength — Inside stays unchanged.** A new provider changes the outside address only; the LAN plan stays.
- **Weakness — Hard to accept calls.** Every inbound service needs a rule, or help from a third party.
- **Weakness — State that can be lost.** If the router restarts, the table is empty and open connections break.
- **Best Practice — Forward little.** Open only the ports you need, to devices you keep updated.
- **Anti-Pattern — Treating NAT as security.** Write firewall rules that state what is allowed.

> **Key idea**
>
> NAT is a table. A packet from inside writes a line; a packet from outside needs a line that already exists.

> **Tip**
>
> Capture on both sides of the router. The outside capture shows public addresses, the inside one private addresses. The first place where the packet is missing is where to look.

> **Warning**
>
> Do not put a camera or an admin page on the Internet with a port forward. Anyone can reach it. Use a [VPN](#77-vpns-and-tunnels) instead.

> **Interview**
>
> "How can two laptops behind one router load the same website at once?" Say that the router keeps one table entry per conversation and changes a source port when two would collide.

### Questions


1. Two devices pick the same port

The till (`192.168.10.20`) and the laptop (`192.168.10.37`) both connect to `203.0.113.10` port `80` from source port `50000`. The laptop connects first. The router's table then holds these lines (folded):

```text
src=192.168.10.37 dst=203.0.113.10 sport=50000 dport=80
    src=203.0.113.10 dst=198.51.100.7 sport=80 dport=50000
src=192.168.10.20 dst=203.0.113.10 sport=50000 dport=80
    src=203.0.113.10 dst=198.51.100.7 sport=80 dport=15799
```

What source address and port does the server see for the till? A reply arrives for `198.51.100.7` port `15799`. Which device gets it?

#### 1. Assume the Port Is Kept **Two identical flows**

It is tempting to say that the server sees `198.51.100.7:50000` for both, because NAT "changes the address". Then count the values of each reply.

1. Laptop's reply: `203.0.113.10:80` to `198.51.100.7:50000`.
2. Till's reply: `203.0.113.10:80` to `198.51.100.7:50000`.
3. All four values are equal, so the router could not choose a device.

#### 2. Read the Second Half of Each Line **Till is 15799**

The second half of an entry is the reply the router expects. Its `dst` and `dport` are what the server saw as the source.

1. The till's line expects a reply to `198.51.100.7` port `15799`. So the server sees `198.51.100.7:15799`.
2. A reply to port `15799` matches only that line.
3. The router rewrites the destination to `192.168.10.20:50000`. The till never knows that its port was changed.
4. The laptop's port did not need a change, because it came first.

> **Interactive animation:** `t12-q-same-port`


2. The second answer never arrives

The laptop sends one UDP message from port `40000` to a test service on `203.0.113.10` port `9001`. The service answers about 1.5 seconds later (`reply 1`), and again 40 seconds after that (`reply 2`). The laptop shows only `reply 1`. These are the two captures on the shop router (seconds since the first packet):

```text
wan0   00.000  198.51.100.7.40000 > 203.0.113.10.9001   length 6
wan0   01.476  203.0.113.10.9001  > 198.51.100.7.40000  length 8
wan0   41.478  203.0.113.10.9001  > 198.51.100.7.40000  length 8
lan0   00.000  192.168.10.37.40000 > 203.0.113.10.9001  length 6
lan0   01.476  203.0.113.10.9001  > 192.168.10.37.40000 length 8
```

The router's UDP timer is `30` seconds. Where was `reply 2` lost, and why?

#### 1. Blame the Server or the Line **Wrong place**

`reply 2` is on `wan0` at `41.478`. So the server sent it and the Internet delivered it. Looking at the server or the provider cannot help.

#### 2. Compare Both Sides with the Timer **Entry had expired**

A packet that is on `wan0` but not on `lan0` was stopped by the router.

1. The last packet before it was at `01.476`. The quiet time is `41.478 − 01.476 = 40.0` seconds.
2. That is longer than `30` seconds, so the entry was already deleted.
3. With no entry, the packet counts as new and addressed to the router. The firewall drops it, and its `wan0` drop counter goes up.
4. The router's own list confirms it: the entry was there a few seconds after the start, and gone at about 36 seconds.

```bash
# on the shop router, a few seconds after the start
conntrack -L -p udp --dport 9001 2>/dev/null
# udp  17 28 src=192.168.10.37 dst=203.0.113.10 sport=40000 dport=9001
#      src=203.0.113.10 dst=198.51.100.7 sport=9001 dport=40000 mark=0 use=1
```

**Fix:** make the program send a keepalive every 20 to 25 seconds, so the entry is refreshed before `30` seconds pass.

> **Interactive animation:** `t12-q-timeout`


3. The port forward counts packets but still times out

Chen adds the translation rule, then adds the firewall rule with `nft add`. The caller outside still gets `Connection timed out`. The router shows:

```text
chain prerouting
  iifname "wan0" tcp dport 8000 counter packets 3 ... dnat to 192.168.10.37:8000
chain forward  (policy drop)
  ct state established,related accept
  ct state invalid drop
  iifname "lan0" oifname "wan0" accept
  iifname "guest0" oifname "wan0" accept
  iifname "wan0" counter packets 3 bytes 180 drop
  iifname "wan0" ct status dnat accept
```

What is wrong, and what one change fixes it?

#### 1. Change the Translation Rule **Already working**

The `prerouting` counter shows `3` packets, so the translation matched every attempt. Rewriting that rule changes nothing.

#### 2. Follow the Counters Down the Chain **Rule order**

Rules are tried from the top, and the first final answer wins.

1. The `drop` line for `wan0` has counted `3` packets, the same `3` that were translated.
2. The `accept` line sits below it, so no packet from `wan0` ever reaches it.
3. Put the accept rule above the drop:

```bash
# on the shop router
nft insert rule inet filter forward iifname "wan0" ct status dnat accept
# on the machine outside
curl -sS -m 3 http://198.51.100.7:8000/
# Lantern stock list
```

Delete the old line at the bottom afterwards, so that the rules say what they do.

> **Interactive animation:** `t12-q-forward`

---

<a id="13-ipv6-basics"></a>

## 13. IPv6 Basics

### Theory

- **Address size** `128 bits` <!-- great -->
- **Normal LAN** `/64` <!-- great -->
- **Link-local starts** `fe80::` <!-- ok -->
- **Broadcast** `none` <!-- ok -->

**IPv6** (Internet Protocol version 6) is the newer version of IP. It does the same job as IPv4: it gives devices addresses and carries packets between networks. Its addresses are four times as long, and a few habits change with that.

1. **An address has 128 bits.** IPv4 has 32. You write an IPv6 address in hexadecimal (digits `0–9` and `a–f`) with colons.
2. **A network normally uses a `/64`.** The first 64 bits name the network. The last 64 name one interface on it.
3. **An interface has several addresses at once.** At least a link-local one, and usually one or more global ones.
4. **A host can build its own address.** The router announces the network part, and the host adds the rest.
5. **IPv6 and IPv4 are separate protocols.** An IPv4-only device cannot talk to an IPv6-only device without a translator in between.

> **Analogy** 🎬
>
> **Picture it — a new telephone numbering plan**
>
> A town runs out of phone numbers, so it starts a second system with much longer ones. Draw two sets of wires into the same house: a short number on one, a long number on the other. The house also has an intercom that works only indoors (the link-local address). The invariant: an intercom call never leaves the house.

#### Why IPv6 Exists

1. IPv4 has `2^32` addresses: `4,294,967,296`. About 4.3 billion sounds like a lot, but the Internet has outgrown it.
2. The central pool of free IPv4 blocks ran out in February 2011. The regional registries, which hand addresses to providers, ran short in the years after.
3. [NAT](#12-nat-basics) lets many devices share one IPv4 address. It saves addresses, but the router must remember every connection, and outside hosts cannot reach in without extra setup.
4. IPv6 has `2^128` addresses, about `3.4 × 10^38`. There is room to give every network a large block of its own.
5. IPv6 also tidies some things up. The basic header has a fixed size of 40 bytes, routers never cut packets into pieces, and there is no broadcast. Details are in [topic 37](#37-ipv6-addressing-in-depth).

```text
IPv4   203.0.113.10        32 bits   written as 4 decimal numbers
IPv6   2001:db8:10::10    128 bits   written as up to 8 hex groups

Both lines are addresses of www.lanterncycles.example.
```

The address `2001:db8:…` comes from a range reserved for examples and books. Do not use it on a real network.

#### Writing and Shortening Addresses

1. The full form is **8 groups** of **4 hex digits**, separated by colons. One hex digit is 4 bits, so one group is 16 bits.
2. **Drop leading zeros** in each group. `0db8` becomes `db8`, and `0000` becomes `0`.
3. **Replace one run of all-zero groups with `::`**. Use it only once in an address, or nobody can tell how many zeros each one stands for.
4. Pick the **longest** run. If two runs are equally long, pick the first one.
5. Do not use `::` for a single zero group. Write `0`.
6. Write the letters in lower case. Rules 4 to 6 give the standard short form that tools print (RFC 5952). Tools still accept other legal spellings.
7. To expand, count the groups you can see. `::` stands for `8 − that count` groups of zeros.

```text
full     2001:0db8:000a:0000:0000:0000:0000:0001
short    2001:db8:a::1                             the shop router

full     2001:0db8:000a:0000:0200:5eff:fe00:5337
short    2001:db8:a:0:200:5eff:fe00:5337           one zero group: write 0

full     2001:0db8:0000:0000:0001:0000:0000:0001
short    2001:db8::1:0:0:1                         two equal runs: shorten the first
```

> **Diagram:** `d13-shorten` — Two Rules Turn 39 Characters Into 13. Full form → drop leading zeros → replace the longest zero run with `::`.

Where a port follows an address, put the address in square brackets: `https://[2001:db8:10::10]:443/`. Without them you could not tell where the address ends.

> **Warning**
>
> Only **leading** zeros may go. `000a` becomes `a`, but `00a0` becomes `a0`, not `a`. Dropping a trailing zero gives a different address.

#### Prefixes and the /64

1. A **prefix** is the front part of an address, the part that names a network. `/64` means the first 64 bits. It works like the prefix length in [IPv4 subnetting](#8-subnetting-cidr).
2. The other 64 bits are the **interface ID**. It names one network interface inside that network.
3. A LAN uses a `/64` whether it has 2 devices or 2,000. Automatic addressing on Ethernet needs exactly 64 bits of interface ID.
4. A `/64` holds `18,446,744,073,709,551,616` addresses. You do not count hosts when you plan IPv6. You count networks.
5. A site usually gets a shorter prefix, such as a `/56` or a `/48`, and cuts it into `/64` networks.
6. Lantern Cycles' shop has `2001:db8:a::/56`. The 8 bits between 56 and 64 number its networks: `2^8 = 256` of them.

```text
site prefix   2001:db8:a::/56          given to the shop
staff LAN     2001:db8:a::/64          network number 00
router        2001:db8:a::1            interface ID ::1
hosting       2001:db8:10::/48         a larger block at Quayside Hosting
```

> **Diagram:** `d13-prefix` — The Shop's Address Splits Into Three Parts. 56 bits for the site → 8 bits for the network → 64 bits for the interface.

#### Link-Local, Global and Other Kinds

1. A **global unicast** address can be routed across the Internet. *Unicast* means it names one interface. Today these start with `2` or `3` (the range `2000::/3`).
2. A **link-local** address starts with `fe80::`. Every IPv6 interface has one. It works only on its own **link** (the local network segment), and routers never forward it.
3. Every link uses the same `fe80::` prefix. So you must say which interface you mean, with `%` and its name: `fe80::200:5eff:fe00:5301%eth0`.
4. Hosts use the router's **link-local** address as their next hop, even to reach global addresses.
5. A **unique local** address (ULA, in practice starting with `fd`) is for private use inside your own sites. It is not routed on the Internet.
6. A **multicast** address starts with `ff` and means "everyone in this group". `ff02::1` is all nodes on the link; `ff02::2` is all routers. Multicast replaces broadcast.
7. `::1` is loopback (this machine itself), like `127.0.0.1`. `::` means "no address yet".

> **Diagram:** `d13-scopes` — A Link-Local Address Stops at the Router. The laptop reaches the router by either address; only the global address reaches the web server.

#### How a Host Gets an Address

**SLAAC** (stateless address autoconfiguration, said "slack") works like this. When an interface comes up, the host first makes a link-local address and checks that nobody else on the link has it. This check is **duplicate address detection**. The host then sends a **Router Solicitation** ("any router here?"). The router answers with a **Router Advertisement** (RA), which carries the prefix and says the host may build an address from it. The host joins the prefix to an interface ID of its own, checks for a duplicate again, and takes the RA's sender as its default router. No server has to remember who got what. Routers also repeat the RA now and then, without being asked.

> **Diagram:** `d13-slaac` — One Router Advertisement Gives the Laptop Its Address. Laptop asks → router sends prefix → laptop builds address and checks it.

> **Interactive animation:** `t13-slaac`

This machine cannot send IPv6, so the advertisement below was **written by hand** as bytes in the file `ra.hex` and then decoded. The decoding is real; the router never sent it. Run on Asha's laptop:

```bash
text2pcap -q ra.hex ra.pcap; tshark -r ra.pcap -O icmpv6 2>/dev/null
# ...
# Internet Protocol Version 6, Src: fe80::200:5eff:fe00:5301, Dst: ff02::1
# Internet Control Message Protocol v6
#     Type: Router Advertisement (134)
# ...
#     Router lifetime (s): 1800
# ...
#     ICMPv6 Option (Prefix information : 2001:db8:a::/64)
# ...
#         Flag: 0xc0, On-link flag(L), Autonomous address-configuration flag(A)
# ...
#         Valid Lifetime: 2592000 (30 days)
#         Preferred Lifetime: 604800 (7 days)
# ...
#     ICMPv6 Option (Recursive DNS Server 2001:db8:a::1)
```

1. The source is the router's link-local address. The destination `ff02::1` is every node on the link.
2. `Router lifetime 1800` means "use me as default router for 30 minutes". Each new RA restarts the count.
3. Flag `A` says "you may build an address from this prefix". Flag `L` says "addresses in it are on this link".
4. After the **preferred** lifetime an address is no longer used for new connections. After the **valid** lifetime it is removed.
5. The last option hands out a DNS server.

A second method, **DHCPv6**, has a server give out addresses or settings, a relative of [DHCP](#11-dhcp-basics). Both are covered in [topic 38](#38-ipv6-ndp-slaac-dhcpv6).

About the interface ID:

1. The classic way builds it from the MAC address. Split the MAC in half, put `ff:fe` in the middle, and flip one bit of the first byte (value `02`).
2. `00:00:5e:00:53:37` becomes `0200:5eff:fe00:5337`. The Linux kernel does this by default.
3. That exposes your MAC on every network you visit. Many systems therefore use a random-looking ID instead, stable or temporary. So do not expect to see your MAC.

#### No NAT, but Still a Firewall

1. There are enough global addresses for every device, so IPv6 does not need NAT to share one. The IETF, which writes the Internet standards, does not recommend NAT for IPv6.
2. A packet from the laptop keeps its own source address all the way to the web server.
3. NAT on an IPv4 home router also has a side effect: unasked connections from outside find no table entry and are dropped. IPv6 does not give you that for free.
4. You need a **stateful firewall** on the router: allow replies to connections started inside, and refuse new ones from outside unless you open them. See [firewall basics](#21-firewalls-basics).
5. Not every router filters IPv6 by default. Check yours.
6. Do not block all **ICMPv6** (the IPv6 control messages, a relative of [ICMP](#14-icmp-ping-traceroute)). Address setup, finding neighbours and learning the largest packet size all depend on it.

> **Diagram:** `d13-nat` — IPv6 Keeps the Address, and the Firewall Does the Guarding. IPv4 rewrites the source at the router; IPv6 does not.

#### Running Both: Dual Stack

**Dual stack** means a device runs IPv4 and IPv6 side by side, each with its own addresses, routes and firewall rules. DNS tells a client what a name offers: an `A` record holds an IPv4 address, and an `AAAA` record ("quad A") holds an IPv6 address. When both exist, a modern client normally tries IPv6 first. If the IPv6 attempt is slow, it starts an IPv4 attempt shortly after (about 250 ms is recommended) and uses whichever connects first. This is called **Happy Eyeballs**. It keeps users happy, and it can also hide a broken IPv6 setup. More is in [topic 39](#39-dual-stack-and-transition).

On Asha's laptop, asking DNS works even without IPv6 on the machine, because the question itself can travel over IPv4:

```bash
dig +noall +answer www.lanterncycles.example AAAA
# www.lanterncycles.example. 300    IN    AAAA    2001:db8:10::10
dig +noall +answer www.lanterncycles.example A
# www.lanterncycles.example. 300    IN    A    203.0.113.10
dig api.lanterncycles.example AAAA +noall +comments
# ...
# ;; flags: qr rd ra ad; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1
# ...
```

The website offers both. The name `api.lanterncycles.example` has `ANSWER: 0` for `AAAA`, so it is reachable over IPv4 only.

#### Reading `ip -6 addr`

`ip -6 addr show dev eth0` lists only the IPv6 addresses of one interface. The lab cannot run IPv6, so the block below is an **illustration written by hand**, not captured output. It shows how Asha's laptop could look after the advertisement above.

```text
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500
    inet6 2001:db8:a:0:200:5eff:fe00:5337/64 scope global dynamic mngtmpaddr
       valid_lft 2591987sec preferred_lft 604787sec
    inet6 fe80::200:5eff:fe00:5337/64 scope link
       valid_lft forever preferred_lft forever
```

1. `inet6` marks an IPv6 address. `inet` would be IPv4.
2. `/64` is the prefix length.
3. `scope global` is routable. `scope link` is link-local.
4. `dynamic` means the address has a limited lifetime, here learned from an RA.
5. `mngtmpaddr` lets the kernel make temporary addresses from this one, if that privacy feature is switched on.
6. `valid_lft` and `preferred_lft` are the seconds left. They count down until the next RA refreshes them.
7. Other words to look for: `temporary` (a short-lived random address), `tentative` (still being checked), `dadfailed` (someone else has it) and `deprecated` (not for new connections).

These command forms are for a machine that has IPv6. They were not run here:

```bash
ip -6 route show                                # look for a "default via fe80::..." line
ping -6 -c 3 fe80::200:5eff:fe00:5301%eth0      # the router, on this link
ping -6 -c 3 2001:db8:10::10                    # the web server, across networks
curl -6 https://www.lanterncycles.example/      # force IPv6 for one request
```

#### When to Use It & How to Approach Problems with It

1. **A name works for some people and not others?** Ask for both `A` and `AAAA`, then test each with `curl -4` and `curl -6`.
2. **The interface has only `fe80::`?** No usable RA arrived. Check the router and whether the host accepts RAs.
3. **There is a global address but nothing outside answers?** Check for a default route, then the router's firewall.
4. **An address shows `dadfailed`?** Two devices claim it. Find the other one.
5. **Recipe:** look at the addresses, look at the default route, ping the router's link-local, ping a far global address, then ask DNS. Stop at the first step that fails.
6. **Turning IPv6 on at a site:** ask the provider for a prefix, give each network one `/64`, write the firewall rules first, and keep IPv4 running beside it.

- **Strength — Room for everyone.** Each device can have its own global address, and each network its own `/64`.
- **Strength — Self-configuring.** A router advertisement is enough for hosts to get an address and a default route.
- **Weakness — Two things to run.** With dual stack you maintain and test two sets of addresses, routes and rules.
- **Weakness — Long addresses.** You rely on DNS names more, and typing mistakes are easy.

> **Tip**
>
> Several IPv6 addresses on one interface are normal. Ask "which scope is this one?" before you think something is wrong.

> **Key idea**
>
> Link-local is for the neighbours. Global is for everywhere else.

> **Interview**
>
> "Is IPv6 less safe because it has no NAT?" NAT was never the security tool. A stateful firewall gives the same "outbound only" rule without rewriting addresses.

### Questions

1. Write two addresses the short way

Give the standard short form of both addresses.

```text
A   2001:0db8:000a:0000:0000:0000:0000:0001
B   2001:0db8:00a0:0000:0001:0000:0000:0000
```

#### 1. Zeros First, Then One Run **Two passes**

You recognise this drill by the long runs of `0`. First clean each group, then look for the longest run of zero groups.

1. A, drop leading zeros: `2001:db8:a:0:0:0:0:1`.
2. A has one run of 4 zero groups. Result: `2001:db8:a::1`.
3. B, drop leading zeros: `2001:db8:a0:0:1:0:0:0`. The group `00a0` keeps its last zero.
4. B has a run of 1 zero group and a run of 3. Shorten the run of 3. Result: `2001:db8:a0:0:1::`.
5. Check B by counting: 5 groups are visible, so `::` stands for `8 − 5 = 3` groups.

> **Interactive animation:** `t13-q-shorten`

2. The laptop has an address but cannot reach the website

Asha types `ip -6 addr show dev eth0` on a network that should have IPv6. The website has an `AAAA` record. The lines below are an illustration.

```text
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500
    inet6 fe80::200:5eff:fe00:5337/64 scope link
       valid_lft forever preferred_lft forever
```

#### 1. It Has IPv6, So Blame the Server **Wrong layer**

The tempting reading is "there is an `inet6` line, so IPv6 works". The scope says otherwise. A `scope link` address never leaves the local network, and every interface makes one without any router.

#### 2. Find the Missing Advertisement **No global address**

Read the scope first. Only link-local means the host has no prefix, so look at the part that should deliver it.

1. No `scope global` line: the laptop took no prefix from any RA.
2. So it very likely has no IPv6 default route either. Confirm with `ip -6 route show`.
3. Ping the router's link-local address with `%eth0`. An answer shows that the link carries IPv6.
4. Then check the router: is it sending RAs with a `/64` prefix and flag `A`? Check too that the host accepts RAs.
5. Pages that also have an `A` record may still load over IPv4, which can hide the fault.

> **Interactive animation:** `t13-q-fe80`

3. Plan the shop's IPv6 networks

The shop has `2001:db8:a::/56`. The staff LAN already uses `2001:db8:a::/64`. You need networks for guests (up to 30 devices), 4 cameras and 3 tills. How large is each, and how many networks are left?

#### 1. Size Each Network to Its Devices **IPv4 habit**

In IPv4 you would give 4 cameras a small subnet. Doing the same here, such as a `/125` for the cameras, breaks automatic addressing, which needs a 64-bit interface ID.

#### 2. One /64 for Each Network **Count networks, not hosts**

Recognise a planning question by the site prefix. Count how many `/64` networks fit, then number them.

1. A `/56` holds `2^(64 − 56) = 256` networks of size `/64`.
2. The number sits in the last two hex digits of the fourth group, `00` to `ff`.
3. Staff is `2001:db8:a::/64` (number `00`).
4. Guests: `2001:db8:a:1::/64`. Cameras: `2001:db8:a:2::/64`. Tills: `2001:db8:a:3::/64`. These numbers are one sensible choice.
5. Left over: `256 − 4 = 252` networks.

---

<a id="14-icmp-ping-traceroute"></a>

## 14. ICMP, Ping and Traceroute

### Theory

- **ICMP's place** `IP protocol 1` <!-- great -->
- **Default ping** `56 data bytes, 84 on the wire` <!-- ok -->
- **Silence** `does not prove a host is down` <!-- bad -->

**ICMP** (Internet Control Message Protocol) is the network's way to send short notes about IP packets. A note can say "I am here", "I cannot deliver that", or "that packet ran out of hops". Two everyday tools are built on these notes: `ping` and `traceroute`.

1. **ICMP travels inside IP.** It is not TCP or UDP, and it has no port numbers.
2. **ICMP reports, it does not repair.** A router that drops your packet may tell you. Sending again is someone else's job.
3. **The report is not promised.** An ICMP message is an ordinary packet. It can be lost, limited or blocked.
4. **An error names its sender.** The source address of the note tells you which device complained.
5. **No errors about errors.** A device does not answer a failed ICMP error with another one, so complaints cannot multiply.

#### What an ICMP Message Holds

1. Every ICMP message starts with a **type** (1 byte), a **code** (1 byte) and a **checksum** (2 bytes, to spot damage).
2. The type says what kind of note it is. The code gives the detail inside that type.
3. **Type 8** is Echo Request and **type 0** is Echo Reply. This pair is `ping`.
4. **Type 3** is Destination Unreachable. Common codes are `0` network, `1` host, `3` port, `4` "too big and must not be split", and `13` "a filter forbids it".
5. **Type 11** is Time Exceeded. Code `0` means the packet's TTL ran out.
6. An echo message also carries an **identifier** and a **sequence number**. They match each reply to its request.
7. An error message carries a copy of the start of the packet that failed. That is how your computer knows which program to tell.

> **Diagram:** `d14-message` — A Ping Is 84 Bytes: IP Header, ICMP Header, Data. IP header (20) → ICMP type, code, checksum, identifier, sequence (8) → data (56).

This is a real ping seen on Asha's laptop with `tcpdump`, a tool that prints the packets on a link:

```bash
# On Asha's laptop, while ping -c 2 203.0.113.10 runs in another window
tcpdump -nn -t -v -i eth0 icmp
# IP (tos 0x0, ttl 64, id 25938, offset 0, flags [DF], proto ICMP (1), length 84)
#     192.168.10.37 > 203.0.113.10: ICMP echo request, id 64065, seq 1, length 64
# IP (tos 0x0, ttl 61, id 61423, offset 0, flags [none], proto ICMP (1), length 84)
#     203.0.113.10 > 192.168.10.37: ICMP echo reply, id 64065, seq 1, length 64
# ...
```

The request and the reply carry the same `id 64065` and `seq 1`. The first `length 84` is the whole IP packet. The `length 64` is the ICMP part: 8 header bytes and 56 data bytes.

Old types still appear in old books. **Source Quench** (type 4), once used to ask a sender to slow down, is deprecated: do not use it or rely on it. IPv6 has its own version, **ICMPv6** ([topic 38](#38-ipv6-ndp-slaac-dhcpv6)). The other types and codes are in [topic 34](#34-icmp-in-depth).

> **Analogy** 🎬
>
> **Picture it — the notes a postal service sends back**
>
> You post a card that says "are you there?". A friend posts it back. A sorting office that cannot deliver sends you a slip with its own name and a copy of your address line. Draw the offices in a row and one card with a number of stamps left. The invariant: every office removes one stamp, and the office that removes the last one writes to you.

#### Ping: Ask and Listen

1. `ping` sends an Echo Request and starts a clock.
2. Every device that speaks IPv4 must be able to answer with an Echo Reply (RFC 1122). A firewall may still stop the question or the answer.
3. The reply returns the same identifier, sequence number and data. `ping` stops the clock and prints the **round-trip time (RTT)**: out and back.
4. By default it sends one request per second until you press Ctrl+C.
5. The options you will use most:
   - `-c 4` sends four requests, then stops.
   - `-i 0.2` waits 0.2 seconds between requests.
   - `-W 1` waits at most 1 second for an answer when none arrives.
   - `-s 1000` sends 1000 data bytes instead of 56.
   - `-n` prints numbers only, and `-q` prints only the summary.
   - `-t 2` sets the TTL of the requests.
6. The exit status helps in scripts: `0` means replies came back, `1` means they did not (or fewer than asked by a deadline), `2` means another error.

On Windows the count option is `ping -n 4 host` (documented form, not run here).

#### How to Read Ping Output

```bash
# On Asha's laptop
ping -c 4 www.lanterncycles.example
# PING www.lanterncycles.example (203.0.113.10) 56(84) bytes of data.
# 64 bytes from www.lanterncycles.example (203.0.113.10): icmp_seq=1 ttl=61 time=23.1 ms
# 64 bytes from www.lanterncycles.example (203.0.113.10): icmp_seq=2 ttl=61 time=22.8 ms
# 64 bytes from www.lanterncycles.example (203.0.113.10): icmp_seq=3 ttl=61 time=23.6 ms
# 64 bytes from www.lanterncycles.example (203.0.113.10): icmp_seq=4 ttl=61 time=23.5 ms
#
# --- www.lanterncycles.example ping statistics ---
# 4 packets transmitted, 4 received, 0% packet loss, time 3006ms
# rtt min/avg/max/mdev = 22.796/23.244/23.551/0.309 ms
```

1. The first line shows that the name turned into `203.0.113.10` before anything was sent. If it did not, you have a DNS problem, not a ping problem ([topic 18](#18-dns-basics)).
2. `64 bytes` is the ICMP part of the reply: 56 data bytes and 8 header bytes.
3. `icmp_seq` counts the requests. A missing number is a lost request or a lost reply.
4. `ttl=61` is what is **left in the reply** when it arrives. **TTL** (time to live) is a number in the IP header that every router lowers by 1. Linux starts at 64 by default, so `64 − 61 = 3` routers.
5. `time` is the round trip in milliseconds (ms).
6. `packet loss` is the share of requests with no reply. `time 3006ms` is how long the whole run took.
7. `min/avg/max` are the fastest, average and slowest round trips. `mdev` is how far the times spread. A large `mdev` means the delay is unsteady.

> **Diagram:** `d14-reply-ttl` — The Reply Lost Three Steps of TTL on the Way Home. Web sends 64 → core router 63 → NorthLine 62 → shop router 61 → laptop.

The guess "64 minus what arrived" is only a guess. Other systems start at other numbers, such as 128 or 255. The way back may also differ from the way out.

#### When the Network Says No

Sometimes `ping` prints an error instead of a reply. Each line below was produced in the lab.

1. **`Destination Host Unreachable` from your own address.** The target is on your LAN and nothing answered your ARP question ([topic 9](#9-arp-and-default-gateway)). No echo request left the laptop.
2. **`Destination Host Unreachable` from a router.** The router reached the last network, but the host there did not answer it.
3. **`Destination Net Unreachable` from a router.** That router has no route to the destination network.
4. **`Time to live exceeded` from a router.** The TTL reached zero at that router.
5. **`Network is unreachable` with no "From".** Your own computer has no route. Nothing was sent. Check `ip route` ([topic 10](#10-routers-and-routing-tables)).
6. **No line at all, only loss.** A request or a reply vanished and nobody reported it.

```bash
# On Asha's laptop: the printer is not there
ping -c 3 192.168.10.50
# From 192.168.10.37 icmp_seq=1 Destination Host Unreachable
# From 192.168.10.37 icmp_seq=2 Destination Host Unreachable
# From 192.168.10.37 icmp_seq=3 Destination Host Unreachable
# ...
# 3 packets transmitted, 0 received, +3 errors, 100% packet loss, time 2032ms
# A network that NorthLine's router has no route to
ping -c 2 10.99.99.99
# From 198.51.100.1 icmp_seq=1 Destination Net Unreachable
# ...
# A request that is allowed only one hop
ping -c 1 -t 1 203.0.113.10
# From 192.168.10.1 icmp_seq=1 Time to live exceeded
# ...
```

> **Diagram:** `d14-who-says-no` — The "From" Address Tells You Who Complained. Laptop (no ARP answer) → shop router (TTL ran out) → NorthLine (no route) → core router (host silent).

Port Unreachable is the fifth common note. A host sends it when a UDP packet arrives for a port where nothing listens ([topic 15](#15-ports-and-sockets)). `traceroute` uses exactly this.

#### How Traceroute Uses the TTL

`traceroute` lists the routers between you and a destination. It asks no router for a list. It makes each one complain in turn.

1. It sends a probe with **TTL 1**. The first router lowers the TTL to 0, drops the probe and returns Time Exceeded.
2. The source address of that note is hop 1. The delay until it arrives is the time to hop 1.
3. It sends a probe with **TTL 2**. Router 1 passes it on with TTL 1, and router 2 complains.
4. It repeats with TTL 3, 4 and so on.
5. The destination does not forward the probe, so it does not send Time Exceeded. On Linux the probes are UDP to unlikely ports, starting at `33434`. The destination answers **Port Unreachable**, and `traceroute` stops.
6. The defaults: 3 probes per hop, at most 30 hops, up to 5 seconds of waiting for an answer, 16 probes in flight at once, 60-byte packets.

> **Diagram:** `d14-probes` — Each TTL Makes One More Router Speak. TTL 1 → shop router; TTL 2 → NorthLine; TTL 3 → core router; TTL 4 → web says port unreachable.

> **Interactive animation:** `t14-traceroute`

The capture shows the trick. Here `-q 1` sends one probe per hop and `-N 1` sends them one after another:

```bash
# On Asha's laptop: tcpdump while traceroute -n -q 1 -N 1 203.0.113.10 runs
tcpdump -nn -t -v -i eth0 "udp or icmp"
# IP (tos 0x0, ttl 1, id 8722, offset 0, flags [none], proto UDP (17), length 60)
#     192.168.10.37.44589 > 203.0.113.10.33434: UDP, length 32
# IP (tos 0xc0, ttl 64, id 33945, offset 0, flags [none], proto ICMP (1), length 88)
#     192.168.10.1 > 192.168.10.37: ICMP time exceeded in-transit, length 68
# ...
# IP (tos 0x0, ttl 4, id 8753, offset 0, flags [none], proto UDP (17), length 60)
#     192.168.10.37.55692 > 203.0.113.10.33437: UDP, length 32
# IP (tos 0xc0, ttl 61, id 61826, offset 0, flags [none], proto ICMP (1), length 88)
#     203.0.113.10 > 192.168.10.37: ICMP 203.0.113.10 udp port 33437 unreachable, length 68
# ...
```

The note is 88 bytes: 20 of IP header, 8 of ICMP header and the whole 60-byte probe quoted back.

#### Reading Traceroute and Its Stars

```bash
# On Asha's laptop: -n prints addresses without looking up names
traceroute -n 203.0.113.10
# traceroute to 203.0.113.10 (203.0.113.10), 30 hops max, 60 byte packets
#  1  192.168.10.1  0.039 ms  0.005 ms  0.004 ms
#  2  198.51.100.1  2.634 ms  2.624 ms  2.617 ms
#  3  192.0.2.2  23.227 ms  23.247 ms  23.243 ms
#  4  203.0.113.10  23.222 ms  23.216 ms  23.210 ms
```

1. Each line is one hop: number, address, then one time per probe.
2. Each time is a **full round trip** from you to that hop. It is not the time between two hops.
3. The jump from about 3 ms to about 23 ms shows that the long link is between hops 2 and 3.
4. `*` means no answer arrived in time for that probe. It does not say why.
5. A mark after a time gives a reason: `!N` network unreachable, `!H` host unreachable, `!X` forbidden by a filter.

Why a star appears:

1. The router does not send Time Exceeded, or limits how often it does.
2. A firewall drops the probe, or drops the answer.
3. The destination ignores this kind of probe.

The test is what happens **after** the star. In this run NorthLine's router was told to send no Time Exceeded notes:

```bash
# On Asha's laptop
traceroute -n 203.0.113.10
# ...
#  1  192.168.10.1  0.033 ms  0.005 ms  0.003 ms
#  2  * * *
#  3  192.0.2.2  22.785 ms  22.803 ms  22.799 ms
#  4  203.0.113.10  22.792 ms  22.785 ms  24.254 ms
```

Hop 3 answered, so packets pass through hop 2. Stars that continue to the end are different. Try another kind of probe:

1. `traceroute -I` sends ICMP echo requests.
2. `traceroute -T -p 443` sends TCP connection requests to port 443, which firewalls often allow for web servers.
3. Windows `tracert -d host` uses ICMP echo, so its result can differ from Linux (documented form, not run here).

> **Diagram:** `d14-stars` — Stars in the Middle and Stars to the End Mean Different Things. One star then answers: the path works. Stars to the end: something stops the probe or the answer.

#### What These Tools Do Not Tell You

`mtr` repeats a traceroute many times and counts the loss at each hop. In this run NorthLine's router was told to limit its notes:

```bash
# On Asha's laptop: report mode, numbers only, 20 rounds
mtr -rn -c 20 203.0.113.10
# HOST: laptop                      Loss%   Snt   Last   Avg  Best  Wrst StDev
#   1.|-- 192.168.10.1               0.0%    20    0.1   0.1   0.0   0.1   0.0
#   2.|-- 198.51.100.1              40.0%    20    2.5   2.8   2.4   4.1   0.5
#   3.|-- 192.0.2.2                  0.0%    20   25.8  23.4  22.7  25.8   0.7
#   4.|-- 203.0.113.10               0.0%    20   22.8  23.7  22.5  27.0   1.1
```

1. Hop 2 shows 40% loss, but hops 3 and 4 show 0%. Traffic **through** the router is fine. Only its own notes are limited.
2. Real loss starts at one hop and continues to the last line.
3. Routers commonly limit ICMP errors. Linux also does, by default.
4. **Ping fails, host may be fine.** Echo may be filtered. The Lantern Cycles shop router drops pings from the Internet.
5. **Ping works, service may be broken.** Ping tests no port and no application. Test the service itself ([topic 23](#23-everyday-troubleshooting)).
6. **Small pings work, large transfers may hang.** A normal ping is only 84 bytes.
7. **The list shows the way out only.** Replies can return by another path.

Blocking all ICMP is a bad security rule. It hides faults, and it can stop large transfers, because senders need the "too big" note ([topic 34](#34-icmp-in-depth)). Filter chosen types and limit their rate.

#### When to Use It & How to Approach Problems with It

1. **"The site is down."** Ping the router, then an address beyond it, then the name. The first step that fails points at the fault.
2. **"It is slow."** Compare `ping -c 20` to your router with one to the far host. Look at `avg`, `mdev` and loss.
3. **"Where does it stop?"** Run `traceroute -n`. Read the last hop that answers and any `!` mark.
4. **"One hop looks bad."** Run `mtr`. Believe loss only if it continues to the last hop.
5. **Recipe:** note the "From" address, note the message, check whether later hops or a real service still work, then change the probe type.
6. **Use something else** to test a port (`nc -zv host 443`), a web page (`curl`) or a name (`dig`).

- **Strength — Works almost everywhere.** `ping` needs nothing on the far side except a normal IP stack.
- **Strength — Points at a place.** An error or a hop list narrows the fault to one stretch of the path.
- **Weakness — Easily filtered.** Silence has many causes, so it proves little.
- **Weakness — Not the real traffic.** Routers and firewalls may treat probes differently from your web request.

> **Key idea**
>
> A reply proves that the path works for that small message. Silence proves only that no answer came back.

> **Tip**
>
> Run the tools while things work, and keep the output. A normal trace makes a broken one easy to read.

> **Warning**
>
> Never report "the provider is losing packets" from a middle hop alone. Check that the loss reaches the destination.

> **Interview**
>
> "How does traceroute work?" Say that it sends probes with TTL 1, 2, 3 and reads the address that returns each Time Exceeded. Then say how the last hop is recognised.

### Questions

1. Three pings fail. Three different faults?

Chen has three results. Each run shows `100% packet loss`.

```text
From laptop:  ping 192.168.10.50 → From 192.168.10.37: Destination Host Unreachable
From laptop:  ping 203.0.113.99  → From 192.0.2.2: Destination Host Unreachable
From web:     ping 198.51.100.7  → no error lines at all
```

`192.168.10.50` is the printer's address. `203.0.113.99` is an unused hosting address. `198.51.100.7` is the shop router's public address.

#### 1. Read Only the Loss Figure **Same number, three faults**

It is tempting to write "all three hosts are down". The loss figure is the same in all three runs, so it cannot tell them apart. You would also be wrong about the third: that router is up and drops pings from outside on purpose.

#### 2. Read Who Answered **Locates each fault**

Look at the "From" address before the message. Ask which device could know that fact.

1. `192.168.10.37` is the laptop itself. It asked for the printer with ARP and got no answer. Check that the printer is on and connected to the staff LAN.
2. `192.0.2.2` is the core router at Quayside Hosting. The request crossed the Internet line and the core link, then found no host. Check the address, then the server.
3. No note at all means silent dropping, on the way there or back. A firewall is one cause. Test with something the device should accept before you call it down.

> **Interactive animation:** `t14-q-who`

2. Two traces with stars. Which one is a fault?

Asha cannot be sure what the stars mean. Both traces go to `203.0.113.10`.

```text
Trace A                         Trace B (one probe per hop)
 1  192.168.10.1   0.033 ms      1  192.168.10.1   0.048 ms
 2  * * *                        2  198.51.100.1   2.409 ms
 3  192.0.2.2     22.785 ms      3  192.0.2.2     24.497 ms
 4  203.0.113.10  22.792 ms      4  *
                                 5  *   (and so on to the last hop tried)
```

#### 1. Blame the First Star **Wrong in trace A**

"Hop 2 is broken" feels natural. But the probes for hops 3 and 4 had to pass through hop 2, and they came back.

#### 2. Look Past the Star, Then Change the Probe **Finds the filter**

A star is a missing answer. Ask whether anything later answered. If nothing did, send a different kind of probe.

```bash
# On Asha's laptop, in the situation of trace B
traceroute -I -n -q 1 203.0.113.10
# ...
#  3  192.0.2.2  23.162 ms
#  4  203.0.113.10  23.158 ms
traceroute -T -p 443 -n -q 1 203.0.113.10
# ...
#  3  192.0.2.2  21.729 ms
#  4  203.0.113.10  22.926 ms
```

1. Trace A is not a path fault. Hop 2 stays silent but forwards.
2. In trace B the UDP probes get nothing from the last hop.
3. ICMP and TCP probes reach `203.0.113.10` at hop 4. The server is reachable.
4. So the UDP probes, or their answers, are filtered at or near the server. In the lab a rule on the web server dropped the UDP ports.

> **Interactive animation:** `t14-q-stars`

3. A trace bounces between two routers. Where does the ping die?

A wrong route was added for `203.0.113.99`. Asha runs these commands.

```text
ping -c 2 -W 1 203.0.113.99  → From 198.51.100.1 icmp_seq=1 Time to live exceeded
traceroute -n -q 1 -m 8 203.0.113.99
 1  192.168.10.1   0.046 ms
 2  198.51.100.1   2.620 ms
 3  192.0.2.2     22.913 ms
 4  198.51.100.1  22.929 ms
 5  192.0.2.2     43.283 ms
 6  198.51.100.1  43.300 ms
 7  192.0.2.2     63.846 ms
 8  198.51.100.1  63.858 ms
```

The ping starts with TTL 64. Explain the trace, and why the error comes from `198.51.100.1`.

#### 1. Raise the TTL **Loop stays**

"Time to live exceeded" can sound like the TTL was too small. No TTL is large enough here. A bigger number only lets the packet travel round more times.

#### 2. Count the Router Visits **Routing loop, 64th visit**

Addresses that repeat in turn mean two routers send the packet to each other. Count one TTL step for each visit.

1. Visit 1 is the shop router, `192.168.10.1`.
2. Visit 2 is NorthLine, `198.51.100.1`. Visit 3 is the core router, `192.0.2.2`.
3. After that they alternate: every even visit is NorthLine, every odd one the core router.
4. The TTL reaches 0 on visit 64. That is even, so NorthLine sends the note. This matches the ping.
5. The times grow by about 20 ms for each extra round over the 10 ms core link.
6. The fix is the wrong route at the core router, which points back to NorthLine. TTL only stops the packet from circling for ever.

> **Interactive animation:** `t14-q-loop`

---

<a id="unit-3"></a>

## Unit 3 — Conversations, Names and the Web

How programs talk over ports with UDP and TCP, how names become addresses, how a web page is fetched securely, and how to find a fault with a handful of commands.

---

<a id="15-ports-and-sockets"></a>

## 15. Ports and Sockets

### Theory

- **Port number** `16 bits, 0 to 65,535` <!-- ok -->
- **A connection is named by** `5 values` <!-- great -->
- **Linux client ports** `32768 to 60999` <!-- ok -->
- **Two listeners, one port** `refused by default` <!-- bad -->

An IP address gets a packet to the right computer. A **port** is a number that picks the right program on that computer. It travels in the header of [TCP](#17-tcp-basics) and [UDP](#16-udp-basics), the two common **transport protocols**. A **socket** is the operating system's record of one end of a conversation: a protocol, an address and a port that a program is using.

1. **Every TCP segment and UDP datagram carries two ports.** One says where it comes from, one where it goes.
2. **A server waits on a known port.** Clients must be able to find it without asking first.
3. **A client uses a temporary port.** Its operating system picks a free one.
4. **A reply swaps the two ends.** The destination of the request becomes the source of the answer.
5. **The invariant:** no two connections may have the same five values at the same time.

#### One Address, Many Programs

The web server of Lantern Cycles has the address `203.0.113.10`. Several programs on it use the network at once.

1. **nginx** (the web server program) waits on TCP port `80` for plain HTTP.
2. The same program waits on TCP port `443` for HTTPS, the encrypted form.
3. **iperf3** (a speed-test tool) waits on TCP port `5201`.

A packet arrives with destination address `203.0.113.10` and destination port `443`. The operating system reads the port and hands the data to nginx. Handing each arriving piece of data to the right socket is called **demultiplexing**. Without ports, one address could serve only one program.

> **Diagram:** `d15-demux` — The Port Number Picks the Program. A packet for 203.0.113.10 → port 443 → nginx, not iperf3.

TCP and UDP each have their own set of 65,536 port numbers. TCP port 53 and UDP port 53 are two different doors. Here a second program takes UDP port `80` on the web server while nginx holds TCP port `80`:

```bash
# On the web server. nc (netcat) is a small tool that can wait on a port or connect to one.
nc -u -l 80 &
ss -tuln "sport = :80"
# Netid State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
# udp   UNCONN 0      0            0.0.0.0:80        0.0.0.0:*
# tcp   LISTEN 0      511          0.0.0.0:80        0.0.0.0:*
```

`ss` (socket statistics) lists sockets. `-t` shows TCP, `-u` UDP, `-l` only waiting sockets and `-n` numbers instead of names. A waiting UDP socket shows `UNCONN` (unconnected), because UDP has no connections.

#### The Numbers to Know

**IANA** (the organisation that keeps the Internet's number lists) splits the port numbers into three ranges.

1. **System ports, `0` to `1023`.** Also called **well-known ports**. IANA assigns them to services.
2. **User ports, `1024` to `49151`.** Also called **registered ports**. IANA assigns these too.
3. **Dynamic ports, `49152` to `65535`.** Never assigned. They are meant for temporary use.

> **Diagram:** `d15-ranges` — Three Ranges, and Where Linux Takes Client Ports. 0–1023 system → 1024–49151 user → 49152–65535 dynamic; Linux clients use 32768–60999.

Learn these by heart. Each line is the port and the usual service.

```text
22   TCP        SSH, remote login           443  TCP, UDP  HTTPS (UDP: HTTP/3)
25   TCP        SMTP, mail between servers  587  TCP       mail submission
53   UDP, TCP   DNS                         993  TCP       IMAP with TLS
67   UDP        DHCP server                 3306 TCP       MySQL
68   UDP        DHCP client                 3389 TCP, UDP  Windows Remote Desktop
80   TCP        HTTP                        5432 TCP       PostgreSQL
123  UDP        NTP, clock setting          8080 TCP       alternative HTTP
```

1. A registered number is an agreement, not a lock. A web server can listen on `8080`, or on any free port.
2. Seeing port `443` in use does not prove that the traffic is HTTPS.
3. On Linux, only a privileged program (normally one run by the administrator, `root`) may listen below `1024` by default.

```bash
# On the web server, as the unprivileged user "nobody"
setpriv --reuid=nobody --regid=nogroup --clear-groups nc -l 81
# nc: Permission denied
```

The file `/etc/services` holds the names that tools print for numbers. Use `-n` with `ss` to see the numbers themselves.

#### The Client's Port Is Temporary

Asha's browser does not need a famous port. It only needs one that the server can reply to. The operating system takes a free one from a set range. Such a port is called an **ephemeral** (short-lived) port.

1. On Linux the default range is `32768` to `60999`. That is `60999 − 32768 + 1 = 28,232` ports.
2. Windows uses `49152` to `65535` by default. You can check with `netsh int ipv4 show dynamicport tcp` (Windows, not run here).
3. The next connection usually gets a different number, and the order is not simply 1, 2, 3.

```bash
# On Asha's laptop: the range, then two requests
cat /proc/sys/net/ipv4/ip_local_port_range
# 32768 60999
curl -s -o /dev/null -w "from port %{local_port} to port %{remote_port}\n" \
  http://kiosk.lanterncycles.example/bikes.json
# from port 45272 to port 80
# (the same command again)
# from port 45288 to port 80
```

In a capture, `tcpdump` writes the port as a fifth number after the address. Look how the reply swaps the two ends:

```bash
# On Asha's laptop, while it runs: dig +short www.lanterncycles.example
tcpdump -nn -t -i eth0 "port 53"
# IP 192.168.10.37.51493 > 192.168.10.1.53: 36167+ [1au] A? www.lanterncycles.example. (66)
# IP 192.168.10.1.53 > 192.168.10.37.51493: 36167$ 1/0/1 A 203.0.113.10 (98)
```

The question goes from `51493` to `53`. The answer goes from `53` to `51493`.

#### Five Values Name a Conversation

The operating system does not tell connections apart by one port. It uses five values together, often called the **5-tuple**:

1. The protocol (TCP or UDP).
2. The source IP address.
3. The source port.
4. The destination IP address.
5. The destination port.

If even one value differs, it is a different conversation. That is why one server port can serve many clients. Asha's laptop opens two connections to port `80` and one to port `443`. The till opens one to port `80`. This is the web server's view:

```bash
# On the web server
ss -tn
# State Recv-Q Send-Q Local Address:Port Peer Address:Port Process
# ESTAB 0      0       203.0.113.10:443  198.51.100.7:48722
# ESTAB 0      0       203.0.113.10:80   198.51.100.7:40998
# ESTAB 0      0       203.0.113.10:80   198.51.100.7:41004
# ESTAB 0      0       203.0.113.10:80   198.51.100.7:48860
```

1. `ESTAB` means established: the connection is open.
2. All four peers show the same address, `198.51.100.7`. That is the shop router's public address. The router replaces private addresses on the way out ([NAT](#12-nat-basics)).
3. The peer ports are all different, so the server can tell the four apart.
4. Port `48860` belongs to the till (`192.168.10.20`). The other three belong to the laptop. The router kept the numbers this time. It may have to change one if two devices pick the same.

> **Diagram:** `d15-five-tuple` — One Server Port, Three Connections. Protocol, server address and port are equal; the client's port differs.

> **Analogy** 🎬
>
> **Picture it — an office block with numbered desks**
>
> The IP address is the street address of the building. The port is the desk number inside. The help desk is always number 443, and many visitors can talk to it. Draw one building, one desk and three visitors, each holding a ticket with their own number. The invariant: no two tickets show the same visitor address and number for that desk.

> **Interactive animation:** `t15-demux`

#### Listening Sockets and Connected Sockets

A server program uses two kinds of TCP socket.

1. A **listening socket** waits for new clients. It has a local address and port, but no particular peer.
2. A **connected socket** is one conversation with one peer. All five values are filled in.
3. Each accepted client gets a new connected socket. The listening socket stays and keeps waiting.
4. The new socket keeps the **same** local port. The server does not move the client to another port.

> **Diagram:** `d15-listen-connected` — The Listener Stays, and Each Client Gets Its Own Socket. One listener on port 80 → connected sockets for 40998, 41004 and 48860.

```bash
# On the web server: who is waiting?
ss -tln
# State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
# LISTEN 0      4096         0.0.0.0:5201      0.0.0.0:*
# LISTEN 0      511          0.0.0.0:80        0.0.0.0:*
# LISTEN 0      511          0.0.0.0:443       0.0.0.0:*
```

1. `LISTEN` marks a listening socket. `0.0.0.0:*` as peer means "nobody in particular yet".
2. On a `LISTEN` line, `Send-Q` is the largest number of new connections that may wait for the program to accept them. `Recv-Q` is how many are waiting now. `0` is healthy.
3. Add `-p` to see the program. Run it as `root` to see other users' programs.

```bash
ss -tlnp "sport = :80"
# State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
# LISTEN 0      511          0.0.0.0:80        0.0.0.0:*
#     users:(("nginx",pid=11,fd=6),("nginx",pid=10,fd=6))
```

`pid` is the process number. Two nginx processes share this one listening socket. On Windows, `netstat -ano` shows ports with process numbers (not run here).

#### Which Address a Server Listens On

A listening socket has an address as well as a port. The address decides who can reach it.

1. `0.0.0.0` means every IPv4 address of this machine.
2. `127.0.0.1` is the **loopback** address: the machine talking to itself. Nobody outside can reach it.
3. A single address, such as `192.168.10.1`, accepts only traffic sent to that address.
4. For IPv6, `ss` writes `[::]` for every address and `[::1]` for loopback (not run here).

The shop router shows specific addresses. Its DNS program `dnsmasq` waits for the router itself, the staff network and the guest network, but not on the public address:

```bash
# On the shop router (output shortened to the UDP lines)
ss -tulnp
# Netid State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
# udp   UNCONN 0      0          127.0.0.1:53        0.0.0.0:*    users:(("dnsmasq",pid=17,fd=10))
# udp   UNCONN 0      0       192.168.10.1:53        0.0.0.0:*    users:(("dnsmasq",pid=17,fd=8))
# udp   UNCONN 0      0       192.168.20.1:53        0.0.0.0:*    users:(("dnsmasq",pid=17,fd=6))
# udp   UNCONN 0      0            0.0.0.0:67        0.0.0.0:*    users:(("dnsmasq",pid=17,fd=4))
# ... (TCP listeners on the same three addresses, port 53)
```

> **Diagram:** `d15-bind-address` — The Listening Address Decides Who Can Connect. On 127.0.0.1 the laptop is refused; on 0.0.0.0 it gets in.

> **Warning**
>
> Do not put a database or an admin page on `0.0.0.0` only because it is easy. If only programs on the same machine need it, use `127.0.0.1`. A [firewall](#21-firewalls-basics) is a second lock, not a reason to skip the first.

#### Address Already in Use

Normally only one socket can listen on a given protocol, address and port. A second program that asks gets an error.

```bash
# On the web server, where nginx already has port 80
nc -l 80
# nc: Address already in use
```

1. **Another program holds the port.** Find it with `ss -tlnp "sport = :80"`.
2. **A copy of your own program is still running.** An old start was never stopped.
3. **You restarted a server and old connections linger.** A closed TCP connection can stay in the state `TIME-WAIT` for a while ([topic 17](#17-tcp-basics)). Linux then holds the address unless the program sets an option called `SO_REUSEADDR`. Many server programs set it. The option never allows a second active listener.

A related message is about the client side. When every ephemeral port is already used towards one server address and port, a new connection fails with `Cannot assign requested address`. Question 3 shows it.

> **Key idea**
>
> A port is not a connection. One listening port can carry thousands of connections, because each one differs in the peer's address or port.

> **Interview**
>
> "How can a web server serve thousands of clients on port 443?" Name the five values. Then say that the listening socket stays, and each client gets its own connected socket on the same local port.

#### When to Use It & How to Approach Problems with It

Use ports to answer one question: is the right program waiting, and can you reach it?

1. **From the client, test the port:** `nc -zv -w 3 203.0.113.10 443`. `-z` connects without sending data, and `-w 3` gives up after 3 seconds.
2. **"succeeded"** means a program accepted the connection.
3. **"Connection refused"** means a refusal came back. Usually nothing listens on that address and port.
4. **"timed out"** means silence. Suspect a filter, a route or a machine that is down.
5. **On the server, run `ss -tlnp`.** Check three things: the port, the address and the program.
6. **For UDP, do not trust silence.** A quiet UDP port may be open, filtered or ignoring you ([topic 16](#16-udp-basics)).

- **Strength — One address, many services.** A small shop can run a website, mail and remote login on one public address.
- **Weakness — The number proves nothing.** Any program can use any free port, so a port rule does not tell you what the traffic is.
- **Best Practice — Listen as narrowly as the job allows.** Choose the address on purpose and write down which ports each server should have.
- **Anti-Pattern — Changing the port to hide a conflict.** Find out which program holds it first.

> **Tip**
>
> Compare `ss -tln` with your list of expected ports after every change. A port you did not expect is worth a question.

### Questions


1. The stock service works on the server but not from the laptop

Bilal has a new stock-list service. For this exercise, `nc` plays the service on port `8081` of the web server. On the server itself it answers:

```text
On the web server:  nc -zv 127.0.0.1 8081
                    Connection to 127.0.0.1 8081 port [tcp/tproxy] succeeded!
On Asha's laptop:   nc -zv -w 3 203.0.113.10 8081
                    nc: connect to 203.0.113.10 port 8081 (tcp) failed: Connection refused
On the web server:  ss -tln "sport = :8081"
                    LISTEN 0      1          127.0.0.1:8081      0.0.0.0:*
```

(`tproxy` is only the name that `/etc/services` has for 8081.) Why is the laptop refused?

#### 1. Blame the Firewall **Wrong turn**

A firewall is the first suspect for many people. Look at the shape of the failure. The laptop got an answer at once, and it was "refused". A firewall that drops packets gives silence and a time-out. A firewall can also reject, so do not rule it out yet. Read the server first, because that takes one command.

#### 2. Read the Local Address **Listening on loopback**

Recognise the pattern "works on the server, refused from outside". Then read the `Local Address` column.

1. The listener is on `127.0.0.1:8081`, not on `203.0.113.10` or `0.0.0.0`.
2. The server's own test used `127.0.0.1`, so it matched.
3. The laptop's request is addressed to `203.0.113.10:8081`. No socket matches that address and port.
4. The server answers with a reset, and `nc` reports "Connection refused".
5. Fix: configure the service to listen on `203.0.113.10` or `0.0.0.0`, but only if outsiders should reach it. Then test again from the laptop.

> **Interactive animation:** `t15-q-localhost`

2. A second web server will not start

Chen wants to try a new web server program on the web server. It must take port `80`. It stops at once with `Address already in use`. What do you do? For this exercise `nc -l 80` stands for the new program.

#### 1. Move to Another Port **Hides the question**

Starting it on `8081` will work, and for a private trial that may be fine. But customers' browsers go to port `80` for HTTP. You also still do not know what holds port `80`.

#### 2. Find the Owner, Then Decide **Evidence first**

The message means that a socket already listens there. Ask the system which program owns it.

```bash
nc -l 80
# nc: Address already in use
ss -tlnp "sport = :80"
# State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
# LISTEN 0      511          0.0.0.0:80        0.0.0.0:*
#     users:(("nginx",pid=11,fd=6),("nginx",pid=10,fd=6))
```

1. The owner is nginx, processes `10` and `11`. This is the live website.
2. Do not stop it on a working day without a plan.
3. For a trial, use a free port, or another machine.
4. To replace nginx for real, plan the swap: stop nginx, start the new program, test, and keep the way back.

> **Interactive animation:** `t15-q-in-use`

3. Some new connections fail although the server is fine

To see what running out of ports looks like, Chen shrinks the laptop's range to only two ports and opens two connections to the website. The third attempt fails. A connection to port `443` still works. Explain it, then say how many connections the normal range allows.

```text
Range on the laptop:   40000 to 40001
Open already:          40000 → 203.0.113.10:80
                       40001 → 203.0.113.10:80
```

#### 1. The Server Ran Out of Ports **Wrong end**

The server uses one port, `80`, for all its clients. It does not spend a new port per client. So the server is not the one that ran out. The error also appears on the laptop, before anything useful can be sent.

#### 2. Count the Five Values **Client ran out**

For one destination, the laptop can change only its own source port. Protocol, both addresses and the destination port are fixed.

```bash
# On Asha's laptop
nc -zvn -w 3 203.0.113.10 80
# nc: connect to 203.0.113.10 port 80 (tcp) failed: Cannot assign requested address
nc -zvn -w 3 203.0.113.10 443
# Connection to 203.0.113.10 443 port [tcp/*] succeeded!
nc -zvn -w 3 203.0.113.20 80
# Connection to 203.0.113.20 80 port [tcp/*] succeeded!
```

1. Towards `203.0.113.10:80` both source ports are taken, so no unused set of five values is left.
2. Port `443` changes the destination port, so the same source port can be used again.
3. `203.0.113.20` changes the destination address, which works for the same reason.
4. With the normal range, one client address can hold about `28,232` connections to one server address and port at once.
5. To reach `203.0.113.10` on both `80` and `443`, the limit counts separately for each.
6. The usual cure is to reuse connections instead of opening a new one each time. [Topic 57](#57-tcp-at-scale) goes deeper.

> **Interactive animation:** `t15-q-ports`

---

<a id="16-udp-basics"></a>

## 16. UDP

### Theory

- **Header** `8 bytes` <!-- great -->
- **Setup** `none` <!-- great -->
- **Delivery** `not promised` <!-- bad -->
- **Keeps** `message boundaries` <!-- ok -->

**UDP** (User Datagram Protocol) is the small transport protocol that carries **one message at a time** from a program on one computer to a program on another. Such a message with its header is a **datagram**. UDP adds [port numbers](#15-ports-and-sockets) and a check for damage to what IP already does, and very little else. It is defined in [RFC 768](https://www.rfc-editor.org/rfc/rfc768), from 1980.

1. **No connection.** A program sends its first datagram straight away. Nothing is agreed beforehand.
2. **No promises.** A datagram may be lost, arrive twice, or arrive after a later one.
3. **One send, one datagram.** The receiver gets the message whole, or does not get it.
4. **No pacing.** UDP does not slow down for a busy receiver or a full network.
5. **The program does the rest.** Waiting, repeating and ordering are its job, if it needs them.

#### The Eight-Byte Header

Every datagram starts with four fields of 2 bytes each.

1. **Source port.** Where a reply should go. A sender that wants no reply may put 0.
2. **Destination port.** Which program on the far computer gets the data.
3. **Length.** The size of the header **and** the data, in bytes. The smallest value is 8.
4. **Checksum.** A number computed from the header, the data and the two IP addresses. A receiver that gets a different result throws the datagram away.

Here is a real one. Asha's laptop sends the 14 bytes `2 bikes ready` plus a line end to port 9999 on the web server. `nc` (netcat) is a small tool that sends what you type to a port. `-u` means UDP, and `-w1` means stop after 1 second of quiet.

```bash
# on Asha's laptop
echo "2 bikes ready" | nc -u -w1 203.0.113.10 9999
# at the same time, on the web server
tcpdump -nn -t -vv -i eth0 "udp port 9999"
# IP (tos 0x0, ttl 61, id 49146, offset 0, flags [DF], proto UDP (17), length 42)
#     198.51.100.7.45611 > 203.0.113.10.9999: [udp sum ok] UDP, length 14
```

1. `proto UDP (17)` is the number in the IP header that says "a UDP datagram follows".
2. `length 42` is the whole IP packet: 20 bytes of IP header, 8 of UDP header and 14 of data.
3. `UDP, length 14` is the data only. The header's own Length field holds 8 + 14 = 22.
4. `udp sum ok` means the checksum matched.
5. The source is `198.51.100.7`, not the laptop, because the shop router uses [NAT](#12-nat-basics).

In IPv4 a sender may leave the checksum at 0, which means "not computed". In IPv6 the checksum is required, with narrow exceptions for tunnels. The checksum finds accidental damage. It does not stop someone from changing the data on purpose.

> **Diagram:** `d16-header` — The Whole UDP Header Is Four Numbers. Source port 45611 → destination port 9999 → length 22 → checksum, then 14 bytes of data.

#### No Connection and No Promises

**Connectionless** means that each datagram is handled alone. The sender does not know whether anyone is listening. The receiver keeps no record of what came before.

1. **Loss.** A full queue or a bad radio link drops a datagram. UDP does not notice.
2. **Disorder.** Two datagrams may take different times and swap places.
3. **Copies.** A datagram may be delivered twice.
4. **Boundaries are kept.** Two sends stay two datagrams. TCP would join them into one stream of bytes.

On Asha's laptop, two pieces of text are written 0.3 seconds apart. On the web server they arrive as two datagrams of 6 bytes each.

```bash
# on Asha's laptop
(printf "bike=2"; sleep 0.3; printf "&day=3") | nc -u -w1 203.0.113.10 9999
# on the web server
tcpdump -nn -t -i eth0 "udp port 9999"
# IP 198.51.100.7.38728 > 203.0.113.10.9999: UDP, length 6
# IP 198.51.100.7.38728 > 203.0.113.10.9999: UDP, length 6
```

> **Diagram:** `d16-boundaries` — UDP Keeps Your Message Edges and TCP Does Not. Two writes of 6 bytes → UDP: two datagrams of 6 → TCP: one stream of 12.

> **Analogy** 🎬
>
> **Picture it — postcards in a letter box**
>
> Each postcard carries its own address and a short, complete message. You post it without phoning first. Draw three cards, one lost on the way and two arriving in the wrong order. The invariant: a card is never half delivered, and nobody tells you which card is missing.

#### One Question, One Answer

A **DNS** lookup asks a server for the address that belongs to a name ([topic 18](#18-dns-basics)). The question and the answer each fit in one datagram. So UDP suits it well.

Asha's laptop asks the name server `203.0.113.53` for the address of `api.lanterncycles.example`. The tool `dig` sends the question. It is shown twice, over UDP and then over TCP with `+tcp`.

```bash
dig +noall +answer @203.0.113.53 api.lanterncycles.example
# api.lanterncycles.example. 60  IN  A  203.0.113.20
tcpdump -nn -ttttt -i eth0 port 53
# (second terminal)
# ...00.000000 IP 192.168.10.37.52603 > 203.0.113.53.53: 60401+ [1au] A? api.lanterncycles.example. (66)
# ...00.023867 IP 203.0.113.53.53 > 192.168.10.37.52603: 60401*- 1/2/3 A 203.0.113.20 (166)
```

1. There are 2 datagrams: a question of 66 bytes and an answer of 166 bytes.
2. The answer is there after 24 ms, which is one **round trip** (there and back).
3. With `+tcp`, the same lookup took 10 packets. [TCP](#17-tcp-basics) first opened a connection, and closed it at the end.
4. Over TCP the answer arrived after 47 ms: one round trip to connect and one to ask.

> **Diagram:** `d16-udp-vs-tcp` — One Lookup: 2 Packets over UDP, 10 over TCP. UDP answer at 24 ms; TCP handshake first, answer at 47 ms.

The price appears when a datagram is lost. UDP does nothing, so `dig` itself must notice. In the lab the server was told to drop the first question. `+time=1` makes `dig` wait 1 second, and `+tries=3` allows three attempts.

```bash
dig +tries=3 +time=1 +noall +answer @203.0.113.53 api.lanterncycles.example
# ;; communications error to 203.0.113.53#53: timed out
# api.lanterncycles.example. 60  IN  A  203.0.113.20
tcpdump -nn -ttttt -i eth0 port 53
# (second terminal)
# ...00.000000 IP 192.168.10.37.50108 > 203.0.113.53.53: 56457+ [1au] A? api.lanterncycles.example. (66)
# ...01.001266 IP 192.168.10.37.48958 > 203.0.113.53.53: 56457+ [1au] A? api.lanterncycles.example. (66)
# ...01.026923 IP 203.0.113.53.53 > 192.168.10.37.48958: 56457*- 1/2/3 A 203.0.113.20 (166)
```

The second question carries the same query number, `56457`, one second later. The lookup took about 1 second instead of 24 ms. One lost datagram cost the whole waiting time.

> **Interactive animation:** `t16-lookup`

#### Who Uses UDP

1. **DNS**, port 53. A short question and a short answer. It also uses TCP, for example when an answer is too long for UDP.
2. **DHCP**, ports 67 and 68 ([topic 11](#11-dhcp-basics)). A new device has no address yet, so it cannot open a TCP connection. It can send a datagram to everyone on the local network (a **broadcast**).
3. **Voice and video calls.** A sound that arrives late is useless. Skipping it is better than waiting for it.
4. **Online games.** The next position of a player replaces the old one, so an old one need not be sent again.
5. **QUIC**, on port 443. It is the transport under HTTP/3. It adds its own connections, repeats, ordering and encryption on top of UDP ([topic 58](#58-quic)).
6. **Time and monitoring.** NTP (clock setting, port 123) and SNMP (device monitoring, ports 161 and 162).

TCP and UDP have **separate port numbers**. TCP port 53 and UDP port 53 are two different doors. A firewall rule for one does not open the other.

#### What the Program Must Do Itself

A program that uses UDP decides which of these it needs. [RFC 8085](https://www.rfc-editor.org/rfc/rfc8085) is the guide for doing it well.

1. **A time limit.** Decide how long to wait for a reply.
2. **Repeats.** Send again, a limited number of times, and wait longer between tries.
3. **A request number.** Match each reply to its question, and spot a repeat.
4. **Order.** Number the datagrams if the order matters.
5. **Safe repeats.** A request that arrives twice must not act twice.
6. **Self-control.** Slow down when datagrams are being lost, or the program crowds out other traffic. A program with no replies at all should send at most one datagram every 3 seconds.

If you need all of these for a file or a booking, use TCP. It already does them.

A test tool can show what UDP leaves to you. `iperf3` sends a steady stream and counts what arrives. Here it is shaped like a voice call: 64 kbit/s in datagrams of 160 bytes. The lab was set to lose 5% of packets on the long link.

```bash
# on Asha's laptop
iperf3 -u -b 64K -l 160 -t 10 -c 203.0.113.10
# ...
# [ ID] Interval           Transfer     Bitrate         Jitter    Lost/Total Datagrams
# [  5]   0.00-10.00  sec  78.1 KBytes  64.0 Kbits/sec  0.000 ms  0/500 (0%)  sender
# [  5]   0.00-10.02  sec  73.6 KBytes  60.1 Kbits/sec  0.885 ms  29/500 (5.8%)  receiver
```

1. Read the **receiver** line. The sender cannot know what was lost.
2. 29 of 500 datagrams never arrived. Nobody sent them again.
3. 500 datagrams in 10 seconds is one every 20 ms. So 29 lost means about 0.58 seconds of sound missing (computed).
4. **Jitter** is how much the travel time varies from one datagram to the next. Here it is under 1 ms.

#### How Big May a Datagram Be?

1. The most the format allows over IPv4 is 65,507 bytes of data.
2. The practical limit is the **MTU** (maximum transmission unit), the largest packet a link carries. On Ethernet it is 1500 bytes.
3. That leaves 1500 − 20 (IP) − 8 (UDP) = **1472 bytes** of data.
4. A bigger datagram is cut into **fragments**, smaller IP packets. If one fragment is lost, the whole datagram is lost.
5. Many firewalls and NAT devices drop fragments. So keep datagrams within 1472 bytes, or less if the path has a smaller MTU.

On Asha's laptop, `dd` makes a block of exactly 1473 bytes, one more than fits:

```bash
dd if=/dev/zero bs=1473 count=1 status=none | nc -u -w1 203.0.113.10 9999
tcpdump -nn -t -v -i eth0 "host 203.0.113.10"
# (second terminal; the first two packets)
# IP (... id 18138, offset 0, flags [+], proto UDP (17), length 1500)
#     192.168.10.37.53851 > 203.0.113.10.9999: UDP, length 1473
# IP (... id 18138, offset 1480, flags [none], proto UDP (17), length 21)
#     192.168.10.37 > 203.0.113.10: ip-proto-17
```

`flags [+]` means "more fragments follow". The second packet has no port numbers, because the UDP header travels only in the first. [Topic 32](#32-ipv4-header-fragmentation-mtu) explains fragments.

> **Diagram:** `d16-fragment` — One Byte Too Many Makes Two Packets. 1473 bytes of data → packet of 1500 and packet of 21.

#### When Nothing Comes Back

UDP has no handshake, so a test of a UDP port is hard to read.

1. **A reply arrives.** The port is open and the service works.
2. **An ICMP "port unreachable" arrives.** No program listens there. **ICMP** is the helper protocol that reports network errors ([topic 14](#14-icmp-ping-traceroute)).
3. **Nothing arrives.** The datagram was lost, a firewall dropped it, or a program took it and chose not to answer.

In another run of the first example, nothing listened on port 9999. The server answered with ICMP:

```bash
tcpdump -nn -t -i eth0 "udp port 9999 or icmp"
# IP 198.51.100.7.42426 > 203.0.113.10.9999: UDP, length 14
# IP 203.0.113.10 > 198.51.100.7: ICMP 203.0.113.10 udp port 9999 unreachable, length 50
```

To see which UDP ports a computer listens on, run `ss -uln` on it. On the name server `ns1`:

```bash
ss -uln
# State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
# UNCONN 0      0      203.0.113.202:53        0.0.0.0:*
# UNCONN 0      0      203.0.113.201:53        0.0.0.0:*
# UNCONN 0      0       203.0.113.54:53        0.0.0.0:*
# UNCONN 0      0       203.0.113.53:53        0.0.0.0:*
```

`UNCONN` (not connected) is the normal state of a UDP server. There is no `LISTEN` state.

> **Diagram:** `d16-answers` — Three Things Can Come Back, and One Is Unclear. Reply → open; ICMP unreachable → closed; silence → unknown.

#### UDP or TCP?

1. **Setup.** UDP has none. TCP needs one round trip before data.
2. **Unit.** UDP carries separate messages. TCP carries a stream of bytes.
3. **Loss.** UDP leaves it to the program. TCP sends the data again.
4. **Order.** UDP gives no order. TCP keeps it.
5. **Pace.** UDP has no brake of its own. TCP slows down for the receiver and the network.
6. **One to many.** UDP can broadcast to a whole local network. TCP talks to exactly one peer.
7. **Header.** UDP uses 8 bytes. TCP uses 20 to 60.

UDP is not "faster" in every case. It skips the setup, but it does not make a link carry more. A large file over a poorly written UDP program can be slower and can harm other traffic.

#### When to Use It & How to Approach Problems with It

Choose UDP when a message is short and can be asked again, when late data is worthless, or when one message must reach many devices. Otherwise choose TCP, or a protocol built on UDP that already does the hard parts, such as QUIC.

1. **A UDP service gives no answer?** On the server, run `ss -uln`. Check that it listens on the right port and address.
2. **Listening, still silent?** Capture on the server. Does the question arrive? Does a reply leave?
3. **Question does not arrive?** Look for a firewall rule for **UDP** on that port, and for NAT on the way.
4. **Reply leaves but never arrives?** Capture on the client. Check the path back.
5. **Calls stutter?** Measure loss and jitter with `iperf3 -u`, not only ping.
6. **Small messages work, large ones fail?** Suspect the MTU and fragments.

- **Strength — No waiting to start.** The first datagram already carries the question.
- **Strength — Small and simple.** An 8-byte header, and a server keeps no connection for each client.
- **Weakness — Silent loss.** Nobody is told that a datagram vanished.
- **Weakness — Easy to fake.** No handshake checks the source address. Attackers use this to aim large replies at a victim.

> **Key idea**
>
> UDP delivers a message once, or not at all, and does not say which. Anything more is the program's work.

> **Tip**
>
> Test a UDP service with its own client, such as `dig` for DNS. Only a real reply proves that it works.

> **Warning**
>
> Never open a UDP service to the whole Internet if a small question gets a large answer. It can be used to flood others.

> **Interview**
>
> "Why does DNS use UDP?" One short question, one short answer, no setup. Then add that DNS also needs TCP for long answers.

### Questions

1. Read an eight-byte UDP header

A capture on the web server shows the start of a UDP header. The bytes are written in hexadecimal (base 16, where `a` to `f` stand for 10 to 15). Two hexadecimal digits make one byte.

```text
a5ba 270f 0016 0ccf
```

Which ports are used, and how many bytes of data follow the header?

#### 1. Read Length as Data Size **Off by eight**

The third pair is `0016`, which is 22. The tempting answer is "22 bytes of data". The Length field counts the header too.

#### 2. Split Into Four Fields **Two bytes each**

Cut the 8 bytes into four fields of 2 bytes. Turn each into an ordinary number, then subtract the header from the length.

```text
a5ba = 10×4096 + 5×256 + 11×16 + 10 = 42426   source port
270f =  2×4096 + 7×256 +  0×16 + 15 =  9999   destination port
0016 =                       1×16 + 6 =    22   length
0ccf                                           checksum
data = 22 − 8 = 14 bytes
```

1. The destination port is 9999, so this datagram goes to the program on that port.
2. The source port 42426 is a temporary one. A reply would be sent to it.
3. The data is 14 bytes: `2 bikes ready` and a line end.

> **Interactive animation:** `t16-q-header`

2. The test says "succeeded" but the service is dead

Chen tests a UDP port on the web server from Asha's laptop. A new service should listen on port 9998.

```text
$ nc -vzu -w3 203.0.113.10 9998
Connection to 203.0.113.10 9998 port [udp/*] succeeded!
```

The service never answers its clients. Is the port open?

#### 1. Believe the Word "succeeded" **False comfort**

`-z` tests without real data and `-v` reports the result. For TCP, "succeeded" means a handshake finished. UDP has no handshake, so here it only means that no error came back.

#### 2. Ask What Came Back **Silence proves nothing**

Capture on the client while you test. Look for a reply, an ICMP error, or nothing.

```bash
# on Asha's laptop, port 9998 and then port 9999
nc -vzu -w3 203.0.113.10 9999; echo "exit $?"
# exit 1
nc -vzu -w3 203.0.113.10 9998; echo "exit $?"
# Connection to 203.0.113.10 9998 port [udp/*] succeeded!
# exit 0
tcpdump -nn -ttttt -i eth0 "udp portrange 9997-9999 or icmp"
# (second terminal; some lines cut)
# ...00.000000 IP 192.168.10.37.39082 > 203.0.113.10.9999: UDP, length 1
# ...00.022985 IP 203.0.113.10 > 192.168.10.37: ICMP 203.0.113.10 udp port 9999 unreachable, length 37
# ...01.006868 IP 192.168.10.37.52099 > 203.0.113.10.9998: UDP, length 1
# ...02.007082 IP 192.168.10.37.52099 > 203.0.113.10.9998: UDP, length 1
# ...
```

1. Port 9999 got an ICMP error after 23 ms. Nothing listens there, and `nc` reports failure.
2. Port 9998 got nothing at all. `nc` reports success.
3. In the lab, a firewall rule on the web server drops port 9998. The service could not be reached.
4. Next step: capture on the server, then check the [firewall](#21-firewalls-basics) and `ss -uln`.

> **Interactive animation:** `t16-q-silence`

3. The till counts one sale twice

The till at `192.168.10.20` reports each sale to a stock program in one UDP datagram: "sold 1 inner tube". The program answers "saved". If no answer comes within 1 second, the till sends again. The stock is 12. One sale happens, the answer is lost, and the stock ends at 10. What went wrong, and how do you fix it?

#### 1. Remove the Repeat **Sales get lost**

Without the repeat, a lost answer does no harm. A lost **report** now vanishes, and the stock stays at 12. You trade counting twice for not counting.

#### 2. Number Each Sale **Safe to repeat**

The sender cannot tell a lost question from a lost answer. So it must repeat, and the receiver must recognise the repeat.

```text
till     -> program   sale 481: 1 inner tube
program: 481 is new, stock 12 -> 11, remember 481
program  -> till      saved 481            (lost)
till     -> program   sale 481: 1 inner tube   (after 1 s)
program: 481 already saved, stock stays 11
program  -> till      saved 481
```

1. Give each sale a number that never repeats.
2. The program stores the numbers it has handled.
3. A known number gets the same answer and changes nothing.
4. Limit the repeats, and keep unsent sales on the till if the link is down.
5. A sales record must not be lost, so TCP is a better fit here. The sale number is still needed: a connection can break after the sale is saved.

> **Interactive animation:** `t16-q-till`

---

<a id="17-tcp-basics"></a>

## 17. TCP: Reliable Connections

### Theory

- **Header** `20 to 60 bytes` <!-- ok -->
- **Setup** `1 round trip` <!-- ok -->
- **Delivers** `bytes, in order` <!-- great -->
- **Does not keep** `message boundaries` <!-- bad -->

**TCP** (Transmission Control Protocol) is the transport protocol that turns the unreliable delivery of IP packets into a **reliable, ordered stream of bytes** between two programs. IP may lose, repeat or reorder packets. TCP numbers the bytes, checks what arrived, and sends missing bytes again. Web pages, the Lantern Cycles booking API, email and SSH logins all rely on it. Its current specification is [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293).

1. **A connection comes first.** The two ends agree to talk before any data is delivered to the program.
2. **Every data byte has a number.** The number is called the **sequence number**.
3. **The receiver says what it needs next.** This reply is the **acknowledgement** (ACK).
4. **What is not acknowledged is sent again.** The sender keeps a copy until the ACK comes.
5. **Each direction is separate.** A connection is two byte streams, one each way, each with its own numbers.

A connection is identified by four values: your address and [port](#15-ports-and-sockets), and the other side's address and port. A piece of TCP with its header is a **segment**. [UDP](#16-udp-basics) sends single messages with none of these promises.

#### What TCP Promises and What It Does Not

1. **In order.** The program reads the bytes in the order in which they were written.
2. **No gaps and no repeats.** A lost segment is sent again. A second copy is thrown away.
3. **Damage is detected.** A **checksum** (a number computed from the content) lets the receiver drop a damaged segment.
4. **A slow receiver is not flooded.** The receiver states how much it can take. This is **flow control**.
5. **It cannot promise arrival.** If the path stays broken, TCP gives up and reports an error.
6. **It does not promise time.** A lost segment makes everything behind it wait.
7. **It does not keep message boundaries.** Two writes may arrive as one read, or one write as several reads.
8. **It does not prove the program acted.** An ACK means the other computer's TCP took the bytes. It does not mean the booking was saved.
9. **It does not hide or sign anything.** Privacy and identity are the job of [TLS](#20-tls-https-basics).

```text
The browser writes twice:   "bike=2"   then   "&day=3"      (6 + 6 bytes)
TCP carries one stream:     bike=2&day=3                    (12 bytes)
The server may read:        "bike=2&d" then   "ay=3"        (8 + 4 bytes)
```

So a program that uses TCP must mark where a message ends, for example with a length or a blank line.

> **Diagram:** `d17-byte-stream` — TCP Keeps the Byte Order, Not Your Message Edges. Two writes of 6 bytes → one stream of 12 bytes → reads of 8 and 4 bytes.

> **Analogy** 🎬
>
> **Picture it — a long roll of numbered tickets**
>
> You send a roll of tickets through the post, cut into strips. The receiver lays the strips out by number and writes back "send me number 101 next". Draw two people, a numbered roll and a reply card. The invariant: the reply always names the first ticket that is still missing.

> **Interactive animation:** `t17-life`

#### The Three-Way Handshake

Before data flows, the two sides exchange three segments. A segment with the **SYN** flag (synchronise) starts a connection. A **flag** is a one-bit marker in the header.

1. **SYN.** The client picks a starting number `x` and sends it.
2. **SYN, ACK.** The server picks its own starting number `y`. It acknowledges `x+1`.
3. **ACK.** The client acknowledges `y+1`. Both sides now have the connection **established**.

The starting number (the **initial sequence number**) is chosen so that outsiders cannot easily guess it. It is not zero. The SYN uses up one number, which is why the reply says `x+1`.

Why three steps and not two? Each side must send its starting number and have it confirmed. With two steps, the server's number would never be confirmed. An old, delayed SYN could also create a connection that nobody wants.

The SYN segments also announce **options**. The most visible one is **MSS** (maximum segment size), the most data one segment may carry to the sender of the option. On Ethernet it is normally 1460 bytes. See [topic 50](#50-tcp-header-and-states) for the other options.

> **Diagram:** `d17-handshake` — Three Segments Open a Connection. SYN with x → SYN, ACK with y and x+1 → ACK with y+1, then data.

#### Reading a Conversation in tcpdump

`tcpdump` prints one line for each segment. In the `Flags` field, `S` is SYN, `.` is ACK, `P` is **push** (hand this data to the program now), `F` is FIN (finished) and `R` is RST (reset).

Chen runs this on Asha's laptop while the laptop fetches the bike list over plain HTTP from `kiosk.lanterncycles.example`, so that the text is readable. The lines are shortened: `...` marks the cut parts.

```bash
tcpdump -nn -ttttt -i eth0 "host 203.0.113.10 and tcp port 80"
# ...00.000000 IP 192.168.10.37.39538 > 203.0.113.10.80: Flags [S], seq 2407636321, win 64240,
#     options [mss 1460,sackOK,TS val 3476763306 ecr 0,nop,wscale 10], length 0
# ...00.025135 IP 203.0.113.10.80 > 192.168.10.37.39538: Flags [S.], seq 1841089206,
#     ack 2407636322, win 65160, options [mss 1460,sackOK,TS val ...,nop,wscale 10], length 0
# ...00.025190 IP 192.168.10.37.39538 > 203.0.113.10.80: Flags [.], ack 1, win 63, ..., length 0
# ...00.025252 IP 192.168.10.37.39538 > 203.0.113.10.80: Flags [P.], seq 1:101, ack 1, ..., length 100
# ...00.049333 IP 203.0.113.10.80 > 192.168.10.37.39538: Flags [.], ack 101, ..., length 0
# ...00.049377 IP 203.0.113.10.80 > 192.168.10.37.39538: Flags [P.], seq 1:267, ack 101, ..., length 266
# ...00.049395 IP 192.168.10.37.39538 > 203.0.113.10.80: Flags [.], ack 267, ..., length 0
# ...00.049421 IP 203.0.113.10.80 > 192.168.10.37.39538: Flags [P.], seq 267:541, ..., length 274
# ...00.049424 IP 192.168.10.37.39538 > 203.0.113.10.80: Flags [.], ack 541, ..., length 0
# ...00.049565 IP 192.168.10.37.39538 > 203.0.113.10.80: Flags [F.], seq 101, ack 541, ..., length 0
# ...00.072990 IP 203.0.113.10.80 > 192.168.10.37.39538: Flags [F.], seq 541, ack 102, ..., length 0
# ...00.073014 IP 192.168.10.37.39538 > 203.0.113.10.80: Flags [.], ack 542, ..., length 0
```

1. The handshake is the first three lines. The server's answer arrives after 25 ms, one **round trip** (there and back).
2. After the handshake, tcpdump shows **relative** numbers: it subtracts the starting number, so data begins at 1.
3. `seq 1:101` means bytes 1 up to, but not including, 101. That is `length 100`.
4. `ack 101` means "I have everything before 101. Send 101 next."
5. The answer is 266 bytes of headers and then 274 bytes of bike list: `seq 1:267` and `seq 267:541`.
6. Everything, open to close, took about 73 ms.

> **Tip**
>
> Read the handshake first. If it is complete, the path and the port work, and your problem is higher up.

#### ACKs and Retransmission

1. An ACK is **cumulative**: one number covers all bytes before it.
2. An ACK that is lost often does no harm, because a later ACK covers the same bytes.
3. The sender starts a **retransmission timer** for unacknowledged data. When it runs out, the sender sends the data again and waits twice as long next time.
4. The timer is based on the measured round-trip time. Linux never sets it below 200 ms. The RFC says to use at least 1 second.
5. The sender can act sooner. Three repeated ACKs for the same number mean that later data arrived and one piece is missing. This is **fast retransmit**.

Here a router on the path was told to throw away the first data segment. On Asha's laptop:

```bash
curl -s -o /dev/null -w "%{http_code} in %{time_total} s\n" http://kiosk.lanterncycles.example/bikes.json
# 200 in 0.278756 s
nstat -az TcpRetransSegs TcpExtTCPLossProbes
# TcpRetransSegs                  1                  0.0
# TcpExtTCPLossProbes             1                  0.0
tcpdump -nn -ttttt -i eth0 "host 203.0.113.10 and tcp port 80"
# (run at the same time, in a second terminal)
# ...00.023861 IP 192.168.10.37.39550 > 203.0.113.10.80: Flags [P.], seq 1:101, ..., length 100
# ...00.253692 IP 192.168.10.37.39550 > 203.0.113.10.80: Flags [P.], seq 1:101, ..., length 100
# ...00.277769 IP 203.0.113.10.80 > 192.168.10.37.39550: Flags [.], ack 101, ..., length 0
```

The same `seq 1:101` appears twice, about 230 ms apart. The request still succeeded, but it took 279 ms in total. You did not have to do anything. This early extra copy is what Linux calls a **tail loss probe**. [Topic 51](#51-tcp-reliability) explains it and the timers.

> **Diagram:** `d17-retransmit` — A Lost Segment Is Sent Again. Bytes 1 to 100 lost → no ACK for 230 ms → same bytes again → ACK 101.

> **Warning**
>
> TCP hides loss from the program but not the delay. "It works, but it is slow and jerky" is often retransmission.

#### The Sliding Window

Waiting for an ACK after every segment would be slow. So the sender may have several segments on the way at once. How many bytes it may have unacknowledged is limited by the **window**.

1. The receiver states its window in every segment: "I can take this many bytes after the number I acknowledge."
2. The sender may send up to that edge without waiting.
3. When an ACK arrives, the window **slides** forward and more bytes may go.
4. If the receiving program stops reading, the window shrinks to zero and the sender waits.
5. The sender also has its own limit to protect the network, the **congestion window**. It uses the smaller of the two. See [topic 53](#53-congestion-control).

The header field holds at most 65,535. The `wscale 10` option in the handshake multiplies later values by 2¹⁰ = 1024. So `win 63` in the capture means 63 × 1024 = 64,512 bytes. The window in a SYN is never multiplied.

```text
At most one window per round trip:   speed = window ÷ round-trip time

window 64,512 bytes, round trip 24 ms
64,512 × 8 = 516,096 bits        516,096 ÷ 0.024 = 21.5 Mbit/s

To fill the shop's 100 Mbit/s line at 24 ms:
100,000,000 × 0.024 ÷ 8 = 300,000 bytes in flight
```

Real systems grow the receive window when a fast transfer needs it. [Topic 52](#52-tcp-flow-control) covers this.

> **Diagram:** `d17-window` — The Window Slides as ACKs Arrive. Segments of 1000 bytes; window 4000; ACK 2001 lets one more segment go.

#### Closing: FIN and RST

A **FIN** means "I have no more data to send". It closes only your direction.

1. Side A sends FIN. Side B acknowledges it.
2. B may still send data. When it has finished, B sends its own FIN.
3. A acknowledges that. Often B's ACK and FIN travel in one segment, as in the capture above.
4. The side that sent the first FIN then waits in **TIME-WAIT**. This lets it answer a repeated FIN and keeps old segments out of a new connection. Linux waits 60 seconds.

```bash
ss -tan "dport = :80"
# State     Recv-Q Send-Q Local Address:Port  Peer Address:PortProcess
# TIME-WAIT 0      0      192.168.10.37:39538 203.0.113.10:80
# TIME-WAIT 0      0      192.168.10.37:47638 203.0.113.10:80
```

`ss` lists connections. The first line is the fetch shown above, the second an earlier one. The laptop closed first, so the laptop waits. TIME-WAIT is normal.

A **RST** (reset) is different. It means "this connection does not exist, or I am dropping it now". There is no polite exchange. Data still on the way may be lost. In the lab, the server's connection was destroyed while Asha's laptop waited for a slow page:

```bash
curl -sS --cacert root.pem https://www.lanterncycles.example/slow
# curl: (56) Recv failure: Connection reset by peer
tcpdump -nn -ttttt -i eth0 "host 203.0.113.10 and tcp port 443"
# (second terminal; last line)
# ...01.177366 IP 203.0.113.10.443 > 192.168.10.37.35698: Flags [R.], seq 2255, ack 1866, ..., length 0
```

A reset can come from a program that stopped, a server that restarted and forgot the connection, or a device in the middle such as a firewall.

#### Refused, Timed Out and Reset

These three errors sound alike and point to different faults.

1. **Connection refused.** Your SYN was answered by RST. Usually the computer is reachable and nothing listens on that port. A firewall may also reject in this way.
2. **Connection timed out.** Your SYN got no answer at all. Packets are dropped, the computer is down, a route is wrong, or the server is too busy to accept.
3. **Connection reset by peer.** The connection existed and then a RST arrived.

In the lab, nothing listens on port 8080 of the web server, and a firewall silently drops port 8443. On Asha's laptop:

```bash
nc -vz -w 3 203.0.113.10 80
# Connection to 203.0.113.10 80 port [tcp/http] succeeded!
nc -vz -w 3 203.0.113.10 8080
# nc: connect to 203.0.113.10 port 8080 (tcp) failed: Connection refused
nc -vz -w 3 203.0.113.10 8443
# nc: connect to 203.0.113.10 port 8443 (tcp) timed out: Operation now in progress
```

`-z` only tests the connection and sends no data. `-w 3` gives up after 3 seconds. In the capture, port 8080 got a `[R.]` after 22 ms. Port 8443 got the same SYN three times, about 1 second apart, and nothing back. While it waits, `ss` shows the state **SYN-SENT**:

```bash
nc -z -w 3 203.0.113.10 8443 & sleep 1; ss -tn state syn-sent; wait
# Recv-Q Send-Q Local Address:Port  Peer Address:PortProcess
# 0      1      192.168.10.37:47620 203.0.113.10:8443
```

Without `-w`, Linux keeps trying to open a connection for about 131 seconds by default. Most programs set a shorter limit of their own.

> **Diagram:** `d17-failures` — The Answer to Your SYN Names the Fault. SYN-ACK → open; RST → refused; silence → timed out.

#### When to Use It & How to Approach Problems with It

Use TCP when every byte must arrive and in order: pages, APIs, files, email, database traffic. Choose [UDP](#16-udp-basics) or a protocol built on it when a late byte is worthless, as in a live voice call.

1. **Cannot connect?** Test the port with `nc -vz -w 3 host port` and name the result: open, refused or timed out.
2. **Refused?** On the server, run `ss -tln`. Check that something listens, on the right address.
3. **Timed out?** Capture on both ends. Find out whether the SYN arrives and whether the answer comes back.
4. **Connects, then breaks?** Look for `[R]` and note who sent it.
5. **Slow?** Look for repeated `seq` numbers (loss) and for a small window against a long round trip.

- **Strength — Reliability for free.** Programs read a clean stream and write no retry code for lost packets.
- **Strength — Self-pacing.** The window protects the receiver, and congestion control protects the network.
- **Weakness — Setup cost.** One round trip passes before the first byte of data.
- **Weakness — One loss holds back the rest.** Bytes that arrived wait behind the missing ones.

> **Key idea**
>
> Number every byte, confirm what arrived, resend what was not confirmed. Everything else in TCP serves this.

> **Interview**
>
> "Walk me through the handshake." Say `x`, then `y` and `x+1`, then `y+1`. Add why two steps are not enough.

### Questions

1. Which number does the receiver ask for?

Bilal's workshop PC receives a file. The sender's next bytes start at sequence number 1001. It sends five segments of 1000 bytes each. The second one is lost. What acknowledgement numbers come back, and what happens next?

#### 1. Count the Segments **Wrong unit**

The tempting answer is "ACK 2, 3, 4, 5, because four segments arrived". TCP numbers bytes, not segments. An ACK also cannot skip a gap, so it can never confirm data behind the missing piece.

#### 2. Count the Bytes **First missing byte**

Write the byte range of each segment. For each arrival, ask: what is the first byte I still lack? That is the ACK number. Repeated values show a gap.

```text
segment 1   bytes 1001-2000   arrives   ACK 2001
segment 2   bytes 2001-3000   LOST
segment 3   bytes 3001-4000   arrives   ACK 2001   (repeat 1)
segment 4   bytes 4001-5000   arrives   ACK 2001   (repeat 2)
segment 5   bytes 5001-6000   arrives   ACK 2001   (repeat 3)
resend      bytes 2001-3000   arrives   ACK 6001
```

1. After three repeats, the sender resends bytes 2001 to 3000 without waiting for the timer.
2. The receiver kept segments 3 to 5, so one resend fills the gap.
3. The next ACK jumps to 6001, one past the last byte.
4. Modern systems also report which later blocks arrived (**SACK**, selective acknowledgement). See [topic 51](#51-tcp-reliability).

> **Interactive animation:** `t17-q-acks`

2. Refused or timed out: where is the fault?

Chen cannot open two test services on the web server `203.0.113.10`.

```text
nc: connect to 203.0.113.10 port 8080 (tcp) failed: Connection refused
nc: connect to 203.0.113.10 port 8443 (tcp) timed out: Operation now in progress
```

#### 1. Blame the Network for Both **Too early**

"Both fail, so the path is broken." The first line disproves this. A refusal is an answer, so the SYN reached something and its reply came back.

#### 2. Read What Came Back **RST or silence**

Ask what arrived in reply to the SYN. A RST means somebody answered and said no. Silence means that either the SYN or the answer was dropped, so you need a capture on the server.

1. Port 8080: check on the server with `ss -tln`. In the lab it lists ports 80, 443 and 5201, so nothing listens on 8080. Start the service or use the right port.
2. Port 8443: capture on the server. In the lab the SYNs do arrive and no answer leaves.
3. So the server itself drops them. Look at its [firewall](#21-firewalls-basics) rules.

```bash
# on the web server, while the laptop tries both ports
tcpdump -nn -t -i eth0 "tcp port 8080 or tcp port 8443"
# IP 198.51.100.7.50396 > 203.0.113.10.8080: Flags [S], seq 1523353114, ..., length 0
# IP 203.0.113.10.8080 > 198.51.100.7.50396: Flags [R.], seq 0, ack 1523353115, win 0, length 0
# IP 198.51.100.7.44478 > 203.0.113.10.8443: Flags [S], seq 4069351085, ..., length 0
# IP 198.51.100.7.44478 > 203.0.113.10.8443: Flags [S], seq 4069351085, ..., length 0
# IP 198.51.100.7.44478 > 203.0.113.10.8443: Flags [S], seq 4069351085, ..., length 0
```

The source is `198.51.100.7`, not the laptop's address, because the shop router uses [NAT](#12-nat-basics).

> **Interactive animation:** `t17-q-fail`

3. Why do connections stay in CLOSE-WAIT?

A new booking helper on the web server listens on port 9000. After a few bookings Chen sees this, on the server and then on the laptop:

```text
State      Recv-Q Send-Q Local Address:Port Peer Address:Port Process
LISTEN     0      128          0.0.0.0:9000      0.0.0.0:*     users:(("python3",pid=18,fd=3))
CLOSE-WAIT 13     0       203.0.113.10:9000 198.51.100.7:35726 users:(("python3",pid=18,fd=4))
CLOSE-WAIT 13     0       203.0.113.10:9000 198.51.100.7:53824 users:(("python3",pid=18,fd=6))
CLOSE-WAIT 13     0       203.0.113.10:9000 198.51.100.7:35738 users:(("python3",pid=18,fd=5))

FIN-WAIT-2 0      0      192.168.10.37:53824 203.0.113.10:9000
FIN-WAIT-2 0      0      192.168.10.37:35726 203.0.113.10:9000
FIN-WAIT-2 0      0      192.168.10.37:35738 203.0.113.10:9000
```

#### 1. Tune the Kernel **Wrong layer**

It is tempting to look for a timer that clears these entries. The kernel is waiting for the program to close its side, and it cannot decide that for the program.

#### 2. Read the State Name **Program never closes**

CLOSE-WAIT means "the other side sent FIN, and my own program has not closed yet". So look at the program named on the line.

1. The laptop sent FIN. The server's kernel acknowledged it, so the laptop is in FIN-WAIT-2.
2. `Recv-Q 13` on an open connection is data the program has not read: the 12 bytes of `booking 481` with its line end, plus 1 for the FIN.
3. The helper (`python3`, process 18) neither reads nor closes. Fix the program so that it reads until the end and then closes the connection.
4. If left alone, each booking adds one more stuck entry until the program runs out of resources.

---

<a id="19-http-basics"></a>

## 19. HTTP Basics

### Theory

- **Model** `1 request, 1 response` <!-- great -->
- **Ports** `80 plain, 443 with TLS` <!-- ok -->
- **Memory between requests** `none by itself` <!-- ok -->
- **Plain HTTP** `anyone on the path can read it` <!-- bad -->

**HTTP** (Hypertext Transfer Protocol) is the language that a client and a web server use to ask for things and to answer. A **client** is the program that asks: a browser, a phone app or the command-line tool `curl`. The **server** is the program that answers. When Dora books a bike on `www.lanterncycles.example`, every page, picture and booking travels as HTTP.

1. **The client starts.** In the basic model, the server only answers what it was asked.
2. **Each request gets a final response.** The response starts with a three-digit **status code** that says how it went.
3. **A request names a method and a target.** The method is the action. The target is the thing, such as `/bikes.json`.
4. **Headers carry the details.** A **header** is a `name: value` line about the message.
5. **HTTP is stateless.** Each request must carry everything the server needs to understand it.
6. **HTTP does not protect itself.** **HTTPS** is HTTP inside [TLS](#20-tls-https-basics), which encrypts it.

Before the first request can leave, the client finds the server's address with [DNS](#18-dns-basics) and opens a connection, usually a [TCP](#17-tcp-basics) one. The whole chain is in [topic 22](#22-opening-a-web-page).

> **Analogy** 🎬
>
> **Picture it — a shop counter with order slips**
>
> You hand over a slip that says what you want done and to which item. The clerk hands back a slip with a result number and, often, a parcel. Draw a counter, a slip going each way and a numbered stamp on the reply. The invariant: the clerk forgets you after each slip unless the slip carries your ticket number.

#### What a URL Says

A **URL** (Uniform Resource Locator) is the address of one thing on the web.

```text
https://www.lanterncycles.example:443/bikes.json?type=city#prices
```

1. **Scheme** `https`: which protocol and rules to use.
2. **Host** `www.lanterncycles.example`: which server, by name.
3. **Port** `443`: which program on that server ([topic 15](#15-ports-and-sockets)). If you leave it out, `http` means 80 and `https` means 443.
4. **Path** `/bikes.json`: which thing on that server.
5. **Query** `?type=city`: extra values for the server, usually `name=value` pairs joined by `&`.
6. **Fragment** `#prices`: a place inside the page. The browser keeps it and does not send it.

A character that is not allowed in a URL is written as `%` and two hexadecimal digits. A space becomes `%20`.

> **Diagram:** `d19-url` — A URL Has Parts With Different Jobs. Scheme → host → port → path → query → fragment, and the fragment never leaves the browser.

#### The Request and the Response

In **HTTP/1.1** both messages are readable text with the same shape.

1. A **start line**. A request has method, target and version. A response has version, status code and a short reason.
2. **Header lines**, one per line.
3. An **empty line** that ends the headers.
4. An optional **body** (also called content): the page, the picture or the form data.

This is what Asha's laptop sends to the plain-HTTP host `kiosk.lanterncycles.example`, and what comes back (shortened):

```http
GET /bikes.json HTTP/1.1
Host: kiosk.lanterncycles.example
User-Agent: curl/8.5.0
Accept: */*

HTTP/1.1 200 OK
Server: nginx
# ...
Content-Type: application/json
Content-Length: 274
# ...
Cache-Control: max-age=300

[ ... 274 bytes: the list of three bikes ... ]
```

> **Diagram:** `d19-messages` — Request and Response Share One Shape. Start line → headers → empty line → body.

One connection can carry many request and response pairs, one after another. HTTP/1.1 keeps the connection open unless a side says `Connection: close`. That saves a new setup for each file.

> **Interactive animation:** `t19-exchange`

#### Methods: What You Want Done

1. **GET** reads something. It should change nothing.
2. **POST** sends data for the server to process, such as a new booking.
3. **PUT** stores what you send at the target. It creates or replaces that thing.
4. **DELETE** removes the target.
5. **HEAD** is like GET but returns only the headers.

Two words describe what is safe to repeat.

1. **Safe** means the client only asks to read. GET and HEAD are safe.
2. **Idempotent** means that sending the same request several times has the same intended effect as sending it once. GET, HEAD, PUT and DELETE are idempotent. POST is not.
3. So after a broken connection, a client may repeat a GET. Repeating a POST may book two bikes.

On Asha's laptop, the booking API answers a POST like this:

```bash
curl -si --cacert root.pem -H "Content-Type: application/json" \
  -d "{\"bike\": 2, \"days\": 1}" https://api.lanterncycles.example/v1/bookings
# HTTP/2 201
# server: nginx
# date: Wed, 30 Dec 2026 13:48:18 GMT
# content-type: application/json
# content-length: 46
# location: /v1/bookings/481
#
# {"id": 481, "bike": 2, "status": "confirmed"}
```

The `-d` option sends a body and makes curl use POST. `201` means "created", and `location` says where the new booking lives. The option `--cacert root.pem` tells curl to trust the practice network's own certificate authority; you do not need it for a public website.

```bash
curl -si --cacert root.pem -X DELETE https://api.lanterncycles.example/v1/bookings/481
# HTTP/2 204
# server: nginx
# date: Wed, 30 Dec 2026 13:48:18 GMT
# access-control-allow-origin: https://www.lanterncycles.example
```

`204` means "done, and there is nothing to show". A PUT would look like the POST, but it would name the exact booking, for example `PUT /v1/bookings/481`, and send its whole new state.

#### Status Codes: How It Went

The first digit gives the class.

1. **1xx**: interim. More is coming.
2. **2xx**: success.
3. **3xx**: redirection. More action is needed, often at another address.
4. **4xx**: the request has a problem.
5. **5xx**: the server side failed.

> **Diagram:** `d19-status` — The First Digit Tells You Where to Look. 2xx done → 3xx follow → 4xx fix the request → 5xx check the server side.

The codes you meet most:

1. `200 OK`, `201 Created`, `204 No Content`.
2. `301 Moved Permanently`, `302 Found` (temporary). The `Location` header gives the new address. `307` and `308` are the temporary and permanent forms that keep the method.
3. `304 Not Modified`: your stored copy is still good.
4. `400 Bad Request`: the server cannot understand it.
5. `401 Unauthorized`: you have not proved who you are.
6. `403 Forbidden`: the server understood and refuses.
7. `404 Not Found`, `405 Method Not Allowed`.
8. `429 Too Many Requests`: slow down.
9. `500 Internal Server Error`, `503 Service Unavailable` (overload or maintenance).
10. `502 Bad Gateway` and `504 Gateway Timeout`: a server in the middle got a bad answer, or no timely answer, from the server behind it.

A 4xx or 5xx can also come from a box between you and the web server, such as a proxy. All codes are covered in [topic 65](#65-http-messages-and-connections).

#### Headers That Matter Daily

1. `Host`: the site you want. One server address can hold many sites. HTTP/1.1 requires it.
2. `User-Agent` and `Server`: the client and server software.
3. `Accept` and `Accept-Encoding`: what the client can take.
4. `Content-Type`: what the body is, such as `text/html` or `application/json`.
5. `Content-Length`: the body size in bytes.
6. `Content-Encoding`: how the body is compressed, such as `gzip`.
7. `Location`: where to go, or where the new thing is.
8. `Cache-Control`: how long a copy may be reused. `max-age=300` means 300 seconds ([topic 66](#66-http-caching)).
9. `Authorization` and `Cookie`: who you are.

Ask for compression with `--compressed` and the server says what it did:

```bash
curl -sI --cacert root.pem --compressed -X GET https://www.lanterncycles.example/bikes.json
# HTTP/2 200
# server: nginx
# date: Wed, 30 Dec 2026 13:48:14 GMT
# content-type: application/json
# last-modified: Mon, 28 Dec 2026 09:00:00 GMT
# etag: W/"6b322510-112"
# cache-control: max-age=300
# content-encoding: gzip
```

Header names do not care about capitals. HTTP/2 writes them in lower case. The `etag` is a version label for the file; [topic 66](#66-http-caching) uses it.

#### Stateless, and the Cookie

**Stateless** means the protocol does not remember earlier requests. The server may store bookings in a database, but HTTP alone does not tell it that two requests came from the same person. A **cookie** is a small `name=value` pair that fills this gap. The server sends it in `Set-Cookie`, the browser stores it, and the browser sends it back in a `Cookie` header on later matching requests. `Secure` means "send only over HTTPS", and `HttpOnly` means "scripts in the page cannot read it". Anyone who copies a session cookie may be able to act as you.

On the practice site, `/login` hands out a cookie without asking for a password. A real site asks first.

```bash
curl -si --cacert root.pem -c jar.txt https://www.lanterncycles.example/login
# HTTP/2 200
# ...
# set-cookie: session=9f2c4e; Path=/; Secure; HttpOnly; SameSite=Lax
#
# Hello, Asha
curl -sv --cacert root.pem -b jar.txt -o /dev/null https://www.lanterncycles.example/ 2>&1 | grep "^>"
# > GET / HTTP/2
# > Host: www.lanterncycles.example
# > User-Agent: curl/8.5.0
# > Accept: */*
# > Cookie: session=9f2c4e
# >
```

`-c` saves cookies to a file and `-b` sends them.

> **Diagram:** `d19-cookie` — A Cookie Carries Memory Inside Each Request. Login → Set-Cookie → next request sends Cookie.

#### HTTP/1.1, HTTP/2 and HTTP/3

The methods, status codes and headers mean the same in all three. They differ in how messages travel.

1. **HTTP/1.1**: text messages over TCP. One connection handles one exchange at a time in practice, so browsers open up to 6 connections to one origin (scheme, host and port).
2. **HTTP/2**: a binary form over TCP. Many requests share one connection at the same time. Browsers use it only with TLS, and agree on it during the TLS setup ([topic 67](#67-http2)).
3. **HTTP/3**: runs over **QUIC**, a transport built on UDP with TLS built in. It usually uses UDP port 443. A lost packet for one file does not hold back the others ([topic 68](#68-http3)).

> **Diagram:** `d19-versions` — Same Meaning, Different Carriers. HTTP/1.1 and HTTP/2 use TCP → HTTP/3 uses QUIC over UDP.

#### Reading `curl -v`

`curl -v` shows the conversation. `-s` hides the progress meter. The first character of each line tells you who speaks.

1. `*` is a note from curl itself: name lookup, connection, TLS.
2. `>` is a header line your side sent.
3. `<` is a header line the server sent.

```bash
curl -sv http://kiosk.lanterncycles.example/bikes.json
# * Host kiosk.lanterncycles.example:80 was resolved.
# * IPv6: (none)
# * IPv4: 203.0.113.10
# *   Trying 203.0.113.10:80...
# * Connected to kiosk.lanterncycles.example (203.0.113.10) port 80
# > GET /bikes.json HTTP/1.1
# > Host: kiosk.lanterncycles.example
# > User-Agent: curl/8.5.0
# > Accept: */*
# >
# < HTTP/1.1 200 OK
# ...
# < Content-Type: application/json
# < Content-Length: 274
# ...
# * Connection #0 to host kiosk.lanterncycles.example left intact
```

With `https://`, extra `*` lines appear. `ALPN: server accepted h2` means HTTP/2 was chosen. curl then prints the request in the familiar text style, although the bytes on the wire are binary. `-i` adds only the response headers to the output, and `-I` asks with HEAD.

#### When to Use It & How to Approach Problems with It

Use HTTP knowledge whenever "the website" or "the app" misbehaves and the machine itself is reachable.

1. **Did you get any status code?** If not, the fault is below HTTP: DNS, connection or TLS. Read the `*` lines.
2. **Read the first digit.** 4xx: check the URL, method, login and body. 5xx: check the server side.
3. **Read `Location` on every 3xx.** Use `curl -sIL` to list each hop. It sends HEAD, so it does not test a POST.
4. **Check who answered.** The `Server` header and the body of an error page give hints.
5. **Repeat with `curl -v`.** It has none of the browser's stored copies or cookies.
6. **Do not repeat a POST blindly.** First check whether the first one worked.

- **Strength — Easy to read and test.** One command shows the request, the answer and a result code.
- **Weakness — No memory and no secrecy on its own.** You need cookies or tokens for identity and TLS for privacy.
- **Best Practice — HTTPS from the first request.** Write `https://` in scripts and app settings.
- **Anti-Pattern — GET that changes data.** A repeat, a preview or a crawler can then delete or book things.

> **Key idea**
>
> Each request stands alone: method and target say what, headers say how, and the status code says what happened.

> **Tip**
>
> Start with `curl -si URL`. You see the status, the headers and the body in one place.

> **Warning**
>
> Plain HTTP shows URLs, cookies and form data to anyone who can capture the traffic. A redirect to HTTPS does not protect the request that was already sent.

> **Interview**
>
> "What is the difference between 401 and 403?" 401: you are not authenticated, and the response says how to log in. 403: the server refuses, and repeating the same login will not help.

### Questions

1. The booking script reports success, but there is no booking

Chen's script sends a booking from Asha's laptop. It reports `200`, yet the booking never appears. Chen runs the same request by hand:

```text
curl -s -i -L --cacert root.pem -d "bike=2" http://api.lanterncycles.example/v1/bookings

HTTP/1.1 301 Moved Permanently
...
Location: https://api.lanterncycles.example/v1/bookings

HTTP/2 200
...
content-type: application/json
content-length: 3
...

[]
```

`-L` follows redirects. What happened, and what do you change?

#### 1. Trust the Final Code **Booking is lost**

The last status is 200, so the script calls it a success. This is the tempting reading. It ignores that the body is `[]`, an empty list, and that a successful booking here answers `201` with a `location`.

#### 2. Read Every Hop **POST became GET**

Two status lines mean two requests. Use `-v` to see the method of each one.

```bash
curl -sv -L --cacert root.pem -d "bike=2" -o /dev/null \
  http://api.lanterncycles.example/v1/bookings 2>&1 | grep -E "^[<>] |Switch|Issue"
# > POST /v1/bookings HTTP/1.1
# > Host: api.lanterncycles.example
# ...
# > Content-Length: 6
# > Content-Type: application/x-www-form-urlencoded
# >
# < HTTP/1.1 301 Moved Permanently
# ...
# < Location: https://api.lanterncycles.example/v1/bookings
# <
# * Issue another request to this URL: 'https://api.lanterncycles.example/v1/bookings'
# * Switch from POST to GET
# > GET /v1/bookings HTTP/2
# ...
# < HTTP/2 200
# ...
```

1. The script used `http://`. The server answered `301` and did not process the booking.
2. curl followed the redirect and changed POST to GET. It does this after 301, 302 and 303. Browsers may do the same.
3. The GET listed the bookings. The list was empty, and the answer was a correct `200`.
4. Fix: put `https://` in the script. Then the POST goes straight to the API, which answers `201`.
5. The first request also crossed the network unencrypted. Treat any password or token in it as exposed.

A server that wants the method kept uses `307` or `308`. That would not remove the unencrypted first request.

> **Interactive animation:** `t19-q-redirect`

2. How long do six requests take?

The round-trip time from Asha's laptop to the website is about 24 ms. TCP setup costs 1 round trip, the TLS 1.3 setup costs 1, and each small request with its answer costs 1. The browser-like client needs 6 small files, one after another. Ignore DNS and server work. Compare a new connection per file with one connection that is reused.

#### 1. New Connection Each Time **432 ms**

Count the round trips for one file, then multiply.

1. One file costs 1 (TCP) + 1 (TLS) + 1 (request) = 3 round trips.
2. 3 × 24 ms = 72 ms.
3. 6 files × 72 ms = 432 ms.

#### 2. Reuse the Connection **192 ms**

You pay the setup once.

1. The first file costs 72 ms.
2. Each of the other 5 files costs 1 round trip: 5 × 24 = 120 ms.
3. 72 + 120 = 192 ms, which saves 240 ms.

You can check the pattern on the laptop. Two URLs in one curl command share a connection:

```bash
curl -s -o /dev/null -o /dev/null --cacert root.pem \
  -w "%{http_code} new connections %{num_connects} tls %{time_appconnect} total %{time_total}\n" \
  https://www.lanterncycles.example/ https://www.lanterncycles.example/bikes.json
# 200 new connections 1 tls 0.052231 total 0.075182
# 200 new connections 0 tls 0.000000 total 0.023415
```

The first file took about 75 ms (close to 3 round trips) and the second about 23 ms (1 round trip). Times are in seconds and yours will differ a little.

> **Interactive animation:** `t19-q-reuse`

3. Four error reports: who has to act?

Four requests to `www.lanterncycles.example` fail. For each, say what the code means and what to do first.

```text
A   GET  /no-such-page   404
B   GET  /staff          401   www-authenticate: Basic realm="Staff only"
C   POST /style.css      405
D   GET  /maintenance    503   retry-after: 120
```

#### 1. Restart the Web Server **Wrong for three**

A restart is tempting when "the site gives errors". A, B and C are 4xx: the server is running and has answered. A restart changes nothing for them. D says the service is unavailable for now, and you do not yet know why.

#### 2. Read the Class, Then the Code **Targeted action**

Look at the first digit to pick the side, then use the code and its headers.

1. **A, 404.** The server has nothing to show at that path. Check the spelling of the URL and the link that led there.
2. **B, 401.** You have not logged in, or the login was wrong. The header names the method: Basic, a user name and password. Send it only over HTTPS, because Basic only encodes it.
3. **C, 405.** The file exists, but you may not POST to it. Use GET, or send the POST to the right path. The standard says a 405 lists the permitted methods in an `Allow` header. This server leaves it out.
4. **D, 503.** The server side is not ready. `retry-after: 120` asks you to wait 120 seconds. Whoever runs the site checks for maintenance or overload.

You can reproduce the codes with one loop:

```bash
for p in / /old-page /no-such-page /staff /error /maintenance; do
  curl -s -o /dev/null --cacert root.pem -w "%{http_code} $p\n" https://www.lanterncycles.example$p
done
# 200 /
# 301 /old-page
# 404 /no-such-page
# 401 /staff
# 500 /error
# 503 /maintenance
```

---

<a id="20-tls-https-basics"></a>

## 20. TLS and HTTPS Basics

### Theory

- **HTTPS port** `443` <!-- great -->
- **TLS 1.3 handshake** `1 round trip` <!-- good -->
- **Public certificate life** `200 days at most` <!-- ok -->
- **Trap** `turning checks off` <!-- bad -->

**TLS** (Transport Layer Security) is a layer that protects the bytes two programs send each other. It runs on top of [TCP](#17-tcp-basics). **HTTPS** is [HTTP](#19-http-basics) sent inside TLS. When Dora books a rental on `https://www.lanterncycles.example`, her name and phone number travel inside TLS.

1. **Why it exists.** Packets cross networks that you do not control. Without protection, anyone on the path can read or change them.
2. **First the handshake, then data.** The two sides agree on secret keys and the server proves its name. Only then is the request sent.
3. **The server proves who it is.** It does this with a **certificate**, a signed file that ties a name to a key.
4. **The client does the checking.** Your browser or tool decides whether to trust the certificate. If a check fails, it should stop.
5. **TLS protects the content, not the fact that you are talking.** Addresses, ports, sizes and times stay visible.

#### What TLS Adds: Three Promises

1. **Privacy** (also called confidentiality). Others see scrambled bytes. Only the two ends can read them.
2. **Integrity.** If anyone changes even one bit on the way, the receiver notices and drops the connection.
3. **Identity** (also called authentication). The client learns that the other end holds the key for the name it asked for. Normally only the server proves itself. When the client must too, it is called **mutual TLS**.

> **Diagram:** `d20-three-promises` — The Same Booking, Without and With TLS. Plain HTTP can be read and changed; TLS hides it and detects changes.

Versions matter because old ones are broken.

1. **SSL 2.0 and 3.0** were the ancestors. Both are banned. People still say "SSL certificate" out of habit.
2. **TLS 1.0 and 1.1** are deprecated since 2021.
3. **TLS 1.2** is still widely used. It receives no new features.
4. **TLS 1.3** is current. It is defined in [RFC 9846](https://www.rfc-editor.org/rfc/rfc9846) (July 2026), which replaced RFC 8446. This topic describes 1.3.

#### Keys in Plain Words

A **key** is a long secret number that controls how bytes are scrambled or signed. TLS uses two kinds.

1. **Symmetric key.** The same key locks and unlocks. It is fast, so it protects all the data. The problem is how both sides get the same key without sending it.
2. **Key pair.** A **private key** that stays on the server, and a **public key** that anyone may have. What the private key signs, the public key can check. This is a **digital signature**.
3. **Key exchange.** Each side sends a public value called a **key share**. From its own secret and the other share, both compute the same symmetric key. The key itself never crosses the network.

```text
Job                      Done by
prove who the server is  the certificate's key pair (signature)
agree on a shared key    fresh key shares, new for every connection
protect the data         the shared symmetric key
```

A common mistake is to think the certificate's key encrypts your data. In TLS 1.3 it only signs. Because the key shares are new each time, someone who records traffic today and steals the server's private key next year still cannot read it. This is called **forward secrecy**.

#### Certificates and Certificate Authorities

A certificate lists a few facts and carries a signature over them. These are the ones you meet every day.

1. **Names** it is valid for, in a field called **Subject Alternative Name** (SAN). Only this field counts for matching.
2. **Public key** of the server.
3. **Validity**: a start date and an end date.
4. **Issuer**: who signed it. The signer is a **certificate authority** (CA), an organisation that checks you control a name and then signs.

On Asha's laptop, `openssl` can fetch the website's certificate and print those fields.

```bash
openssl s_client -connect www.lanterncycles.example:443 </dev/null 2>/dev/null |
  openssl x509 -noout -subject -issuer -dates -ext subjectAltName
# subject=CN = www.lanterncycles.example
# issuer=C = GB, O = Lantern Lab, CN = Lantern Lab Issuing CA
# notBefore=Dec  1 00:00:00 2026 GMT
# notAfter=Mar  1 00:00:00 2027 GMT
# X509v3 Subject Alternative Name: 
#     DNS:www.lanterncycles.example, DNS:lanterncycles.example, DNS:api.lanterncycles.example, ...
```

Why would the laptop believe the signer? Trust is a **chain**.

1. The **root CA** signs its own certificate. Your operating system or browser ships with a list of trusted roots, the **trust store**.
2. The root signs an **intermediate** (issuing) CA.
3. The intermediate signs the server's certificate, called the **leaf**.
4. The server sends the leaf **and** the intermediate. It need not send the root, because you must already have it.

> **Diagram:** `d20-chain` — Trust Flows From a Root You Already Have. Root in the trust store → issuing CA → www certificate.

The lab uses its own private CA, so commands here add `--cacert root.pem` or `-CAfile root.pem`. A public website uses a public CA that browsers already trust. Many CAs issue certificates automatically with a protocol called **ACME**, and some, such as Let's Encrypt, do it free of charge.

A public certificate may live **200 days** at most today. The limit drops to 100 days from 15 March 2027 and 47 days from 15 March 2029. Renewal therefore has to be automatic.

A basic CA check (**domain validation**) proves only that the applicant controls the domain. It does not prove the business is honest.

#### The Handshake as a Story

The **handshake** is the opening conversation. On Asha's laptop, a fetch of `/bikes.json` looked like this. Times are measured from the first TCP packet.

1. **0 ms to 23 ms.** TCP opens the connection (one round trip, see [topic 17](#17-tcp-basics)).
2. **26 ms, ClientHello.** "I speak TLS 1.3. Here are my cipher suites and key shares. I want `www.lanterncycles.example`." The requested name is the **SNI** (Server Name Indication). The client also offers `h2` and `http/1.1`, a list called **ALPN**.
3. **50 ms, ServerHello.** "We use this cipher suite. Here is my key share." Both sides can now compute the keys.
4. **Same flight, already encrypted.** The server sends its certificate chain, a signature that proves it holds the private key (**CertificateVerify**), and **Finished**, a check value over everything said so far.
5. **52 ms.** The laptop checks the certificate, sends its own Finished and, right behind it, the HTTP request.
6. **74 ms.** The encrypted reply arrives.

> **Diagram:** `d20-handshake` — One Round Trip of TLS, Then the Request. TCP → ClientHello → server's flight → Finished and GET → reply.

> **Interactive animation:** `t20-handshake`

A **cipher suite** names the method that protects the data and the hash used to derive keys. This connection used `TLS_AES_256_GCM_SHA384`. You rarely need to choose one in TLS 1.3, which keeps only a few strong ones.

So a new HTTPS connection costs about **3 round trips** before the reply arrives: TCP, TLS, then the request. At 24 ms each that is about 72 ms, close to the 74 ms measured. TLS 1.2 needed one more round trip. Later requests on the same open connection pay only one.

```bash
openssl s_client -connect www.lanterncycles.example:443 -CAfile root.pem -brief </dev/null
# CONNECTION ESTABLISHED
# Protocol version: TLSv1.3
# Ciphersuite: TLS_AES_256_GCM_SHA384
# Peer certificate: CN = www.lanterncycles.example
# Hash used: SHA256
# Signature type: ECDSA
# Verification: OK
# Server Temp Key: X25519, 253 bits
# DONE
```

`Server Temp Key` is the server's fresh key share. `X25519` is the method used for the exchange. This tool and `curl` offered different methods, so `curl`'s connection used another one. The handshake message by message is in [topic 70](#70-tls-handshake-in-depth).

The full trip from typing the address to seeing the page is in [topic 22](#22-opening-a-web-page).

#### Port 443 and the Redirect From HTTP

1. A web server listens for HTTPS on TCP port `443`, and for plain HTTP on port `80`.
2. **HTTP/3** also uses port 443, but over UDP ([topic 68](#68-http3)).
3. A site that wants HTTPS only answers port 80 with a redirect.
4. That first plain request is still readable and changeable. A header called **HSTS** tells the browser to use HTTPS directly next time ([topic 72](#72-tls-in-operation)).

```bash
curl -sSI http://www.lanterncycles.example/
# HTTP/1.1 301 Moved Permanently
# Server: nginx
# ...
# Location: https://www.lanterncycles.example/
```

TLS also protects other protocols, such as mail and DNS lookups. The port number then differs; the handshake is the same idea.

#### What an Eavesdropper Still Sees

Chen captured the traffic of one HTTPS fetch on Asha's laptop and searched the file.

```bash
tcpdump -U -i eth0 -w tls.pcap host 203.0.113.10 2>/dev/null &
sleep 1; curl -s -o /dev/null --cacert root.pem https://www.lanterncycles.example/bikes.json
sleep 1; kill %1
grep -a -c bikes tls.pcap
# 0
grep -a -o 'www.lanterncycles.example' tls.pcap | wc -l
# 1
```

The path `/bikes.json` is nowhere in the file. The host name appears once: in the SNI of the ClientHello. Someone on the path can learn these things.

1. **IP addresses and ports**: `192.168.10.37` (or the shop's public address outside) talks to `203.0.113.10`, port 443.
2. **The host name**, from the SNI.
3. **The DNS lookup** just before, unless DNS itself is encrypted ([topic 18](#18-dns-basics)).
4. **Sizes and times** of the packets, which can hint at what you did.

> **Diagram:** `d20-what-is-seen` — HTTPS Hides the Content, Not the Conversation. Visible: addresses, ports, name, sizes. Hidden: path, headers, cookies, body.

An extension called **Encrypted Client Hello** ([RFC 9849](https://www.rfc-editor.org/rfc/rfc9849)) can hide the name, when both the browser and the site support it. It still cannot hide the server's IP address.

#### What the Padlock Does and Does Not Mean

For years browsers showed a padlock next to an HTTPS address. Chrome replaced it with a "tune" icon in version 117. Many people had read the lock as "this site is safe".

1. **It does mean** the connection is encrypted and the certificate matches the name in the address bar.
2. **It does not mean** the site is honest. A fake shop at a look-alike name can have a perfectly valid certificate.
3. **It does not protect** data after it arrives. The server, and anything on your own device, can read it.
4. **It does not reach past the other end.** Some companies and hosting set-ups end TLS on a device in the middle and open a second connection. That device can read the data ([topic 72](#72-tls-in-operation)).

#### Certificate Errors and What They Mean

The client makes several checks. Each failed check has its own message.

1. **Chain**: can a path of signatures be built to a trusted root? Failure reads `unable to get local issuer certificate`. Causes: the server forgot the intermediate, or the CA is private and not installed.
2. **Self-signed**: the certificate signed itself, so nobody else vouches for it.
3. **Dates**: is now between the start and end dates? Failure: `certificate has expired` or `certificate is not yet valid`. The second often means **your** clock is wrong.
4. **Name**: does the name you typed match a SAN entry? Failure: `no alternative certificate subject name matches`. A wildcard such as `*.lanterncycles.example` covers one label only, so it matches `api.lanterncycles.example` but not `lanterncycles.example` itself.

> **Diagram:** `d20-error-checks` — Four Checks, Four Different Errors. Chain → self-signed → dates → name; the first failure stops the connection.

The lab server has a broken site for some of these. Here are the messages on Asha's laptop, shortened to their first line.

```bash
curl -sS https://www.lanterncycles.example/
# curl: (60) SSL certificate problem: unable to get local issuer certificate
curl -sS --cacert root.pem https://expired.lanterncycles.example/
# curl: (60) SSL certificate problem: certificate has expired
curl -sS --cacert root.pem https://selfsigned.lanterncycles.example/
# curl: (60) SSL certificate problem: self-signed certificate
curl -sS --cacert root.pem https://wronghost.lanterncycles.example/
# curl: (60) SSL: no alternative certificate subject name matches
#   target host name 'wronghost.lanterncycles.example'
```

The first command fails only because it was not told about the lab's private root.

Some errors are not about the certificate at all.

1. `wrong version number` often means you spoke TLS to a plain port. `openssl s_client -connect www.lanterncycles.example:80` prints it.
2. An alert `protocol version` means the two sides share no TLS version.
3. `Connection refused` or a time-out is a [TCP](#17-tcp-basics) problem. TLS never started.

> **Warning**
>
> `openssl s_client` reports a bad certificate but **connects anyway**. It also does not check the name unless you add `-verify_hostname`. Against `wronghost` it prints `Verify return code: 0 (ok)` without that option, and `62 (hostname mismatch)` with it.

> **Analogy** 🎬
>
> **Picture it — a courier with a sealed pouch**
>
> You want to hand papers to the shop. The person at the door shows a staff card with a name and dates. The card is stamped by an office, and that office is stamped by one on your own trusted list. You check name, dates and stamps, and only then put the papers in a locked pouch. Draw the card, the two stamps and the pouch. The invariant: nothing goes into the pouch before the card passes. A passer-by still sees which door you went to.

#### When to Use It & How to Approach Problems with It

Use TLS for anything that crosses a network, including inside your own building. For an HTTPS fault, work from the bottom up.

1. **Does TCP connect to port 443?** If not, it is not a certificate problem.
2. **Read the exact message.** It names the failed check.
3. **Ask who else sees it.** One machine points to its clock or trust store. Every machine points to the server.
4. **Look at what the server sends** with `openssl s_client -connect host:443 -showcerts`: how many certificates, which names, which dates.
5. **Fix the cause.** Renew, send the full chain, add the name, correct the clock or install the private root.

```text
Symptom                          First suspect
every client: expired            renewal did not run, or server not reloaded
one client: not yet valid        that client's clock
some tools only: local issuer    missing intermediate, or private root not installed
one name only: name mismatch     SAN lacks it, or wrong site answered
```

- **Strength — Protection without prior setup.** Two machines that never met can get a private, checked channel.
- **Weakness — Depends on CAs.** Any trusted CA can sign for any name, so a failing CA is everyone's problem.
- **Best Practice — Automate renewal and watch the end date.** Short lifetimes leave no room for a forgotten calendar note.
- **Anti-Pattern — `curl -k` as a fix.** `-k` skips the checks. You may then be talking to anyone.

> **Key idea**
>
> Encryption without identity is not enough. The handshake is safe because the client checks the certificate **and** the server proves it holds the matching private key.

> **Tip**
>
> When a certificate error appears, look at the client's date first. It takes five seconds.

> **Interview**
>
> "What does HTTPS hide, and what does it not?" Name the hidden parts (path, headers, cookies, body) and the visible ones (addresses, port, host name, sizes, DNS lookup).

### Questions

1. One Till Says the Certificate Is Not Yet Valid

The shop's other machines load the booking page. One till, just back after months in a drawer, does not. Chen reproduces what it reports by asking `openssl` on Asha's laptop to judge the certificate at the till's idea of "now", given as a Unix time: seconds since 1 January 1970.

```text
Till's clock:          1700000000
Website certificate:   1 Dec 2026 to 1 Mar 2027
Issuing CA:            1 Jan 2026 to 1 Jan 2031
Today:                 30 Dec 2026
```

#### 1. Reissue the Certificate **Changes nothing**

It feels natural to blame the certificate. But every other machine accepts it, so the certificate is the same for all and cannot be the difference. A new one would start even later, so the till would reject it too.

#### 2. Check the Client's Clock **Fix in minutes**

"Not yet valid" means the checker's "now" is before the start date. Turn the number into a date, then compare.

1. `1700000000` is **14 November 2023**.
2. That is before 1 December 2026 (website) and before 1 January 2026 (issuing CA).
3. So the chain fails on every certificate, with error 9.

```bash
openssl s_client -connect www.lanterncycles.example:443 -CAfile root.pem -brief \
  -attime 1700000000 </dev/null
# depth=2 C = GB, O = Lantern Lab, CN = Lantern Lab Root CA
# verify error:num=9:certificate is not yet valid
# ...
# Verification error: certificate is not yet valid
```

Set the till's date correctly and keep it synchronised over the network. The `-attime` option only changes the time `openssl` uses for the check; it does not touch any clock.

> **Interactive animation:** `t20-q-clock`

2. The Test Server Fails Although the Certificate Is Fine

Chen starts a test TLS server on the web machine, port `4443`, with the website's certificate. Asha's laptop has the lab root.

```text
curl -sS --cacert root.pem https://www.lanterncycles.example:4443/
curl: (60) SSL certificate problem: unable to get local issuer certificate
```

The same command on port 443 works.

#### 1. Turn the Check Off **Hides the fault**

Adding `-k` makes the error go away, and the protection with it. Customers' tools would still fail, and you would not notice an impostor.

#### 2. See What the Server Sends **Missing intermediate**

The message says a signer is missing. Ask the server what it sends and count the certificates.

```bash
openssl s_client -connect www.lanterncycles.example:4443 -CAfile root.pem </dev/null 2>/dev/null |
  grep -E '^ *[0-9] s:|^ *i:|^Verify'
#  0 s:CN = www.lanterncycles.example
#    i:C = GB, O = Lantern Lab, CN = Lantern Lab Issuing CA
# Verify return code: 21 (unable to verify the first certificate)
```

1. Only certificate `0`, the leaf, arrives. Its issuer is the Issuing CA.
2. The laptop holds the root, which did not sign the leaf directly.
3. The path from leaf to root has a hole, so verification fails.
4. Fix: configure the server with a file that holds the leaf first, then the intermediate. Port 443 does this and sends two certificates.

Some clients can fetch or remember a missing intermediate, so "it works for me" proves little.

> **Interactive animation:** `t20-q-chain`

3. What Can the Café Wi-Fi Owner Learn?

Dora books a rental on her phone over the open Wi-Fi of a café. The booking is a `POST` to `https://api.lanterncycles.example/v1/bookings` with her name in the body. The phone looks the name up with ordinary, unencrypted DNS. The café owner records every packet. What can he learn, and what can he not?

#### 1. "Nothing, It Is HTTPS" **Too strong**

HTTPS protects what is inside the connection. The packets still need addresses to be delivered, and the lookup before the connection was in the clear.

#### 2. Go Through the Layers **Name yes, content no**

Take each thing the phone sent and ask whether it was inside TLS.

1. **DNS query**: outside. He sees `api.lanterncycles.example`.
2. **IP addresses and port**: outside. He sees `203.0.113.20` and `443`.
3. **SNI in the ClientHello**: visible, the same name, unless Encrypted Client Hello is used.
4. **Path, method, headers, body**: inside. He cannot read `/v1/bookings` or her name.
5. **Sizes and times**: visible. He can see that the phone sent a little and received a little at a certain moment.

He also cannot change the booking unnoticed, or pose as the API. A fake server would have no trusted certificate for that name, and the app or browser would refuse it, as long as Dora does not click past a warning.

> **Interactive animation:** `t20-q-cafe`

---

<a id="21-firewalls-basics"></a>

## 21. Firewall Basics

### Theory

- **Safe starting rule** `default deny` <!-- great -->
- **Replies** `allowed by state` <!-- good -->
- **Silent drop, as the client sees it** `a long wait, then "timed out"` <!-- ok -->

A **firewall** is a filter for network traffic. It looks at each packet, compares it with a list of rules, and lets the packet pass or stops it. You use one to decide who may talk to what. A server can listen on a port, and the firewall still decides who reaches that port.

1. **A rule has two halves.** A **match** describes some packets. An **action** says what to do with them.
2. **Rules are read from the top.** The first rule that matches and gives a final action decides.
3. **A default catches the rest.** If no rule matches, the **default policy** applies.
4. **Default deny is the safe default.** Block everything, then allow what you need. A forgotten rule then breaks a service, which you notice. It does not open a hole that nobody notices.
5. **A stateful firewall remembers connections.** It allows the replies to a connection that it allowed.

> **Analogy** 🎬
>
> **Picture it — a doorman with a list**
>
> A doorman reads his list from the top and stops at the first line that fits the visitor. If no line fits, the visitor stays outside. When a resident steps out to fetch a parcel, the doorman notes it and lets that resident back in. Draw a door, a short numbered list and a notebook. The invariant: nobody comes in unless a line in the list or a note in the notebook says so.

#### Network Firewalls and Host Firewalls

A firewall can stand in two places.

1. A **network firewall** stands between networks. Traffic has to pass through it. At Lantern Cycles the shop router does this job between the Internet, the staff network and the guest network.
2. A **host firewall** runs on one computer and filters only that computer's traffic. Asha's laptop or the web server can have one.
3. A network firewall protects many devices with one rule list. It never sees traffic between two devices on the same switch.
4. A host firewall sees that local traffic too, but you must look after it on every machine.
5. Use both where the data matters. A mistake in one is then covered by the other.

> **Diagram:** `d21-where` — A Network Firewall Guards the Edge, a Host Firewall Guards One Machine. Internet → shop router → switch → laptop, with a second filter on the laptop itself.

#### What a Rule Matches, and What It Does

A basic firewall reads the fields at the front of each packet.

1. **Addresses:** the source (who sent it) and the destination (where it goes).
2. **Protocol:** TCP, UDP or ICMP ([the message protocol behind ping](#14-icmp-ping-traceroute)).
3. **Ports:** the [port](#15-ports-and-sockets) names the service, such as `443` for HTTPS or `53` for DNS.
4. **Interface:** the network connection the packet came in on, or will leave by. On the shop router `lan0` is the staff network, `guest0` the guest network and `wan0` the Internet line.
5. **State:** whether the packet belongs to a connection the firewall already knows.

The usual actions are three:

1. **Accept:** let the packet pass.
2. **Drop:** throw it away and say nothing.
3. **Reject:** throw it away and send back an error.

On Linux the kernel does the filtering, and the `nft` command manages the rules (the older command is `iptables`). Rules live in lists called **chains**. Which chain sees a packet depends on where the packet is going:

1. `input`: packets for this machine itself.
2. `forward`: packets passing through, from one network to another.
3. `output`: packets this machine sends.

A rule in `input` does nothing for traffic that only passes through a router. That traffic goes through `forward`.

> **Diagram:** `d21-chains` — Where a Packet Is Going Decides Which Rules Read It. For the router → input; through the router → forward; from the router → output.

#### First Match Wins, Then the Default

Order matters as much as the rules themselves.

1. The firewall takes the packet to rule 1. If it does not match, it goes to rule 2, and so on.
2. A match with `accept`, `drop` or `reject` ends the reading.
3. A rule that only counts or logs does not end it.
4. At the end of the chain, the default policy decides.

```text
Rules                                 Packet: TCP to port 22
1. accept  replies of known traffic   no match, it is new
2. accept  tcp port 80 or 443         no match, port 22
3. drop    everything from wan0       match → dropped, stop
4. accept  tcp port 22                never read
```

Rule 4 is **shadowed**: an earlier rule takes all its packets first, so it has no effect. A rule added at the end of a list often lands behind a catch-all like rule 3.

> **Diagram:** `d21-first-match` — The First Matching Rule Decides and Later Rules Are Never Read. A packet for port 22 passes rules 1 and 2 and stops at rule 3.

#### Stateful Filtering: Replies Are Allowed

Asha's laptop opens a connection to the website. The answer comes from the Internet, which the firewall otherwise blocks. Two kinds of firewall handle this differently.

1. A **stateless** filter judges each packet alone. You must write a second rule that lets answers in. That rule has to be wide, because the client's port changes with every connection.
2. A **stateful** firewall writes down each connection it allows. An answer that fits an entry passes. You write rules only for who may **start** a connection.

The Linux name for this memory is **connection tracking** (conntrack). It gives each packet a state:

1. `new`: the first packet of something the firewall has not seen both ways yet.
2. `established`: traffic has passed in both directions.
3. `related`: a new exchange tied to a known one, such as an ICMP error about it.
4. `invalid`: it fits no connection and breaks the rules of the protocol. Drop it.

UDP has no connections, but the firewall still keeps an entry for it and removes it after a quiet time. On Linux that is 30 seconds, or 120 seconds for a flow that lasts. An idle TCP entry stays for up to 5 days by default. Many other firewalls and NAT boxes forget far sooner, and then a quiet connection dies.

> **Diagram:** `d21-state` — One Rule Lets the Laptop Start, and the State Entry Lets the Answer In. Laptop → router writes an entry → web server → answer matches the entry.

> **Interactive animation:** `t21-stateful`

After the laptop fetched the home page, the shop router still held this entry. On the router:

```bash
conntrack -L -p tcp 2>/dev/null | grep dport=443
# tcp 6 119 TIME_WAIT src=192.168.10.37 dst=203.0.113.10 sport=50030 dport=443
#     src=203.0.113.10 dst=198.51.100.7 sport=443 dport=50030 [ASSURED] mark=0 use=1
```

(The one output line is wrapped here.) The first half is the connection as the laptop sent it. The second half is the answer the router expects, addressed to its public address `198.51.100.7` because of [NAT](#12-nat-basics). `119` is the number of seconds left.

#### Reading the Shop Firewall

This is the real rule list on the Lantern Cycles shop router.

```bash
nft list table inet filter
# table inet filter {
#   chain input {
#     type filter hook input priority filter; policy drop;
#     ct state established,related accept
#     ct state invalid drop
#     iifname "lo" accept
#     iifname "lan0" accept
#     iifname "guest0" meta l4proto icmp accept
#     iifname "guest0" udp dport { 53, 67 } accept
#     iifname "guest0" tcp dport 53 accept
#     iifname "wan0" counter packets 5 bytes 348 drop
#   }
#   chain forward {
#     type filter hook forward priority filter; policy drop;
#     ct state established,related accept
#     ct state invalid drop
#     iifname "lan0" oifname "wan0" accept
#     iifname "guest0" oifname "wan0" accept
#     iifname "wan0" counter packets 0 bytes 0 drop
#   }
# }
```

Read it in plain words:

1. `policy drop` is the default deny. `ct state` is the connection state.
2. `iifname` is the incoming interface and `oifname` the outgoing one. `lo` is the machine talking to itself.
3. **To the router:** staff may reach everything. Guests may only ping it and use DNS (port 53) and DHCP (port 67). The Internet may start nothing.
4. **Through the router:** staff and guests may go to the Internet. No rule lets guests into the staff network, so the policy drops them.
5. `counter` counts the packets that hit a rule. A counter that rises while you test shows you which rule is stopping you.
6. `inet` means one table for IPv4 and IPv6. With the older `iptables`, IPv6 has a separate rule list, and a forgotten one stays open.

#### A Default-Deny Firewall on a Server

The web server can protect itself with a short host firewall. It is saved in the file `fw.nft`:

```ini
# fw.nft
table inet host {
  chain input {
    type filter hook input priority filter; policy drop;
    iif "lo" accept
    ct state established,related accept
    ct state invalid drop
    meta l4proto icmp accept
    tcp dport { 80, 443 } counter accept
    counter
  }
}
```

Load it on the web server, then test three ports from the laptop. A program also listens on port `5201` there.

```bash
# on the web server
nft -f fw.nft
# on Asha's laptop
nc -zv -w 3 203.0.113.10 443
# Connection to 203.0.113.10 443 port [tcp/https] succeeded!
nc -zv -w 3 203.0.113.10 5201
# nc: connect to 203.0.113.10 port 5201 (tcp) timed out: Operation now in progress
nc -zv -w 3 203.0.113.10 8080
# nc: connect to 203.0.113.10 port 8080 (tcp) timed out: Operation now in progress
```

Port 5201 has a program and port 8080 has none. From outside they now look the same.

The order of these lines is a good pattern: allow loopback, allow known connections, drop invalid ones, allow needed ICMP, allow each service, drop the rest. For a remote server, allow your own login port **before** you set the policy to drop, or you lock yourself out.

> **Warning**
>
> Do not block all ICMP. Some ICMP errors tell a sender that its packet is too big for the path. Without them, small requests work and large transfers hang. See [ICMP](#14-icmp-ping-traceroute).

#### DROP or REJECT: What the Client Sees

The two ways of saying no look very different from the other end. Each line below was tested with a rule on the web server's port 443 and `nc` on the laptop.

1. `drop`: nothing comes back. The laptop sends its SYN again and again. `nc -w 3` reports `timed out` after 3 seconds. Without a limit, Linux gives up after about 131 seconds.
2. `reject`: an ICMP "port unreachable" comes back. The laptop reports `Connection refused` at once.
3. `reject with tcp reset`: a TCP reset comes back. Also `Connection refused`, the same words as for a port with no program.
4. `reject with icmp admin-prohibited`: an ICMP "administratively prohibited" comes back. The laptop reports `No route to host`, although the route is fine.

> **Diagram:** `d21-drop-reject` — Silence Makes the Client Wait, an Error Ends the Attempt at Once. Drop → repeated SYN; reject → one error; reset → one RST.

This is the capture for `drop`, on the laptop. The same SYN (same `seq`) leaves three times, about one second apart:

```bash
tcpdump -nn -t -i eth0 "host 203.0.113.10 and (tcp port 443 or icmp)"
# IP 192.168.10.37.48746 > 203.0.113.10.443: Flags [S], seq 344148103, ...TS val 210550697...
# IP 192.168.10.37.48746 > 203.0.113.10.443: Flags [S], seq 344148103, ...TS val 210551711...
# IP 192.168.10.37.48746 > 203.0.113.10.443: Flags [S], seq 344148103, ...TS val 210552735...
```

With `reject` there is one SYN and one answer:

```bash
# the same capture command, with the reject rule in place
tcpdump -nn -t -i eth0 "host 203.0.113.10 and (tcp port 443 or icmp)"
# IP 192.168.10.37.33290 > 203.0.113.10.443: Flags [S], seq 708281465, ...
# IP 203.0.113.10 > 192.168.10.37: ICMP 203.0.113.10 tcp port 443 unreachable, length 68
```

Which should you choose?

1. **Facing the Internet:** `drop` is common. It gives a scanner less to work with and sends nothing back. It does not make you invisible, because other ports still answer.
2. **Inside your own networks:** `reject` is kinder. A wrong setting fails at once with a clear message, instead of hanging.
3. **Invalid packets:** drop them, do not reject them.

> **Tip**
>
> "Timed out" and "refused" point to different faults. Read the exact words before you change anything. A refusal is an answer, so your packet reached something that replied.

#### The Home Router: Firewall and NAT

A home or small-office router usually does two jobs in one box.

1. The **firewall** blocks new connections that start on the Internet and allows the answers to yours.
2. [**NAT**](#12-nat-basics) lets many private addresses share one public address. It rewrites addresses on the way out and back.
3. NAT also seems to block strangers, because an unasked-for packet matches no inside device. That is a side effect, and it differs between NAT boxes. Do not rely on it as your filter.
4. **Port forwarding** sends one public port to one inside device. You open a door from the whole Internet to that device, so forward only what you need and keep the device updated.
5. A router's "DMZ host" setting forwards every unmatched port to one device. It removes the protection from that device.
6. With [IPv6](#13-ipv6-basics) there is usually no NAT. The stateful firewall gives the same "outbound only" protection by itself.

On the Lantern Cycles router, the Internet side gets no answer at all. From a machine at the hosting site:

```bash
ping -c 2 -W 1 198.51.100.7
# 2 packets transmitted, 0 received, 100% packet loss, time 1000ms
nc -zv -w 3 198.51.100.7 22
# nc: connect to 198.51.100.7 port 22 (tcp) timed out: Operation now in progress
```

> **Key idea**
>
> A firewall rule answers one question: **who may start a connection to what**. State handles the answers. The default handles everything you did not think of.

#### When to Use It & How to Approach Problems with It

You meet a firewall when a service works from one place and not from another. Work through it like this.

1. **Write the flow first.** Source address, destination address, protocol, destination port. Without these four you cannot read a rule list.
2. **Test from the client.** `nc -zv -w 3 host port`. Note whether it succeeds, is refused, or times out.
3. **Check the server listens.** `ss -tln` on the server. A firewall rule cannot help if no program waits on the port.
4. **Capture on both sides** with `tcpdump`. Find the last place where the packet is still seen. Look for the answer too.
5. **Read the rules in order** with `nft list ruleset`. Find the first rule that matches your flow. Add `counter` and watch which number rises.
6. **Check every filter on the path:** the host, the router, and in a cloud the provider's filters. All of them must allow the flow.
7. **Writing new rules?** List the flows you need, allow exactly those, and set the default to drop. Test one allowed flow and one that must fail.

Cloud providers offer the same ideas under other names. An AWS security group and an Azure network security group are stateful. An AWS network ACL is stateless, so it needs a rule for the answers too. Deeper topics, such as zones and auditing a rule list, are in [firewalls in depth](#76-firewalls-in-depth).

- **Strength — One place to decide.** A short rule list controls which services can be reached at all.
- **Strength — Less to attack.** A program that nobody outside can reach is much harder to abuse.
- **Weakness — Reads only the envelope.** A basic filter sees addresses and ports. An attack inside an allowed web request passes through. A **web application firewall** inspects that traffic.
- **Weakness — No help behind it.** An edge firewall does not stop one inside device from attacking another on the same network.

> **Interview**
>
> "What is the difference between a stateful and a stateless firewall?" A stateful one tracks connections and lets their answers back by itself. A stateless one judges each packet alone, so you write rules for both directions. Looking inside the data is a third thing, done by application-level firewalls.

### Questions

1. Which of these five packets does the shop router let through?

Use the shop router rules from [Reading the Shop Firewall](#21-firewalls-basics-reading-the-shop-firewall).

```text
A. laptop 192.168.10.37 → 203.0.113.10 TCP 443, first SYN (in on lan0)
B. the SYN-ACK answer to A                              (in on wan0)
C. guest 192.168.20.100 → laptop 192.168.10.37, ping    (in on guest0)
D. 203.0.113.10 → 198.51.100.7 TCP 22, first SYN        (in on wan0)
E. guest 192.168.20.100 → router 192.168.20.1 TCP 22    (in on guest0)
```

#### 1. Pick the Chain, Then Read Down **Two pass, three stop**

First ask where each packet is going. For the router means `input`; through it means `forward`. Then read that chain from the top and stop at the first match. When nothing matches, the policy `drop` decides.

1. **A** is passing through: `forward`. It is new, so the state rules skip it. `lan0` to `wan0` is accepted.
2. **B** is passing through: `forward`. It is the answer to A, so `established` accepts it.
3. **C** is passing through: `forward`, from `guest0` to `lan0`. No rule names that pair. The policy drops it.
4. **D** is for the router: `input`. It is new and comes in on `wan0`. The last rule counts it and drops it.
5. **E** is for the router: `input`. The guest rules allow ping, DNS and DHCP. Port 22 matches none, so the policy drops it.

C, D and E were tested: the ping lost every packet, and both port 22 tests timed out.

> **Interactive animation:** `t21-q-five`

2. Three ports, three error messages: where is the fault?

Chen tests three ports on the web server from the laptop.

```text
port A: nc: connect to 203.0.113.10 ... failed: Connection refused
port B: nc: connect to 203.0.113.10 ... timed out: Operation now in progress
port C: nc: connect to 203.0.113.10 ... failed: No route to host
```

The command `ping 203.0.113.10` gets an answer.

#### 1. Blame the Network **Ping says otherwise**

"No route to host" sounds like a routing fault, and a timeout sounds like a broken line. But ping answers and all three ports are on the same address. The path to the machine works, so the difference lies in what happens to each port.

#### 2. Ask What Came Back **Error or silence**

Each message is a report of what the laptop received. Name the packet, then list what can send it. Confirm with a capture, because the words alone do not tell you which machine spoke.

1. **A, refused:** a TCP reset or an ICMP port unreachable came back. Either no program listens there, or a `reject` rule answered. Run `ss -tln` on the server.
2. **B, timed out:** nothing came back. A `drop` rule is the usual cause here, since the machine is up and the program runs. Read the rules and their counters.
3. **C, no route to host:** an ICMP "host unreachable" or "prohibited" message came back. With a working route, a `reject` rule with `admin-prohibited` is a likely cause.
4. **Next step:** capture on the laptop with `tcpdump -nn 'host 203.0.113.10'`. It shows the reset, the ICMP message or the silence, and the address that sent it.

> **Interactive animation:** `t21-q-errors`

3. Chen added the rule, and the connection still times out. Why?

Chen wants the machine at `203.0.113.10` to reach port 22 on the shop router. A test program listens there. He adds a rule on the router and tests from `203.0.113.10`.

```text
He runs:  nft add rule inet filter input iifname "wan0" ip saddr 203.0.113.10 tcp dport 22 counter accept

nft -a list chain inet filter input  then shows, in this order:
  ...
  iifname "wan0" counter packets 3 bytes 180 drop # handle 11
  iifname "wan0" ip saddr 203.0.113.10 tcp dport 22 counter packets 0 bytes 0 accept # handle 17
```

#### 1. Allow More **Widens the hole**

Chen could remove the address limit or set the policy to `accept`. Neither helps, because the drop rule still comes first, and both open more than he wants. The counter on the new rule is `0`: no packet ever reached it. The fault is the position, not the match.

#### 2. Fix the Order **Insert before the drop**

A rule that counts `0` while you test is either wrong or never read. Here `add` put it at the end, after a rule that drops everything from `wan0`. The `3` packets on that rule are the SYN and its two retries. Each rule has a **handle** number, shown by `-a`.

```bash
nft delete rule inet filter input handle 17
nft insert rule inet filter input position 11 iifname "wan0" ip saddr 203.0.113.10 tcp dport 22 counter accept
# then, from 203.0.113.10:
nc -zv -w 3 198.51.100.7 22
# Connection to 198.51.100.7 22 port [tcp/ssh] succeeded!
```

1. `insert ... position 11` places the rule just before the drop rule.
2. The new counter then showed `1` packet: only the SYN. The later packets matched `established` at the top.
3. A change made with `nft` at the command line lasts until the next restart. To keep it, put it in the file the router loads at start-up.

> **Interactive animation:** `t21-q-order`

---

<a id="advanced"></a>

## Advanced

Everything else, in depth: the link layer, IPv4 and IPv6, routing inside and between networks, TCP and QUIC machinery, DNS, HTTP and TLS message by message, then security, data-centre and cloud networks, monitoring, packet capture, troubleshooting and design. It ends with a case study and a reference toolkit.

<a id="unit-4"></a>

## Unit 4 — The Link Layer in Depth

Ethernet, switching, VLANs and Wi-Fi as they really work: frames, loops, spanning tree, trunks, radio sharing and wireless security.

---

<a id="25-ethernet-in-depth"></a>

## 25. Ethernet in Depth

### Theory

- **Smallest frame on the wire** `84 byte-times with start signal and gap` <!-- ok -->
- **Full 1500-byte frame** `1538 byte-times, 97.5% payload` <!-- good -->
- **Copper link** `at most 100 m` <!-- ok -->
- **Damaged frame** `dropped, never resent` <!-- bad -->

[Topic 4](#4-ethernet-and-mac) gave you the five fields of a frame, MAC addresses and the MTU of 1500. This topic goes under them: the signals around a frame, how a link agrees how to run, what the cables can carry, and which counters tell you it is failing.

Ethernet has two layers of its own. The **PHY** (physical layer chip) turns bits into signals on copper or glass. The **MAC** (media access control) builds frames, checks them and decides when to send.

1. **The frame stays the same at every speed.** 100 Mbit/s and 800 Gbit/s carry the same fields.
2. **The medium changes.** Speed and distance decide the cable, the plug and the signal.
3. **Both ends of a link must agree** on speed, duplex and frame size. Only the first two can be agreed automatically.
4. **Ethernet detects damage and does not repair it.** A bad frame disappears and a counter goes up.

> **Analogy** 🎬
>
> **Picture it — a loading bay between two warehouses**
>
> Before each crate the sender rings a bell, so the other side gets ready. Then comes the crate with its label and a seal. A short pause follows before the next bell. A crate with a broken seal is thrown away without a phone call.
>
> What to draw: two bays and one lane in each direction. The invariant to track: both bays must agree on how fast to send, whether both may send at once, and the largest crate that fits.

#### The Whole Frame on the Wire

A capture shows you a frame from the destination address to the end of the payload. The wire carries more.

1. **Preamble**, 7 bytes of alternating ones and zeros (`10101010`). The receiver uses it to lock its clock to the sender's.
2. **SFD** (start frame delimiter), 1 byte, `10101011`. The broken pattern at the end says "the frame starts now".
3. **Header**, 14 bytes: destination, source and a type or length field.
4. **Payload**, 46 to 1500 bytes. A shorter payload is filled with **padding** up to 46.
5. **FCS** (frame check sequence), 4 bytes.
6. **Inter-packet gap**, at least 12 byte-times of silence before the next preamble. A **byte-time** is the time one byte takes to send.

> **Diagram:** `d25-wire` — A Full Frame Costs 1538 Byte-Times to Send. Preamble 7 → SFD 1 → header 14 → payload 1500 → FCS 4 → gap 12.

The frame proper runs from the destination address to the FCS. So it is 64 to 1518 bytes, or 1522 with one VLAN tag ([topic 27](#27-vlans-and-trunks)). The preamble, SFD and gap are never counted in it.

```text
Smallest frame:  8 + 64 + 12   =   84 byte-times =    672 bits
Largest frame:   8 + 1518 + 12 = 1538 byte-times = 12,304 bits

Most frames per second on a link = speed ÷ bits per frame
              100 Mbit/s     1 Gbit/s
smallest         148,809    1,488,095
largest            8,127       81,274
```

A device must look at every frame, so a stream of tiny frames is much harder work than the same bits in large ones. A frame shorter than 64 bytes is called a **runt**. A frame longer than the port allows is a **giant** or oversize frame.

Two captures from the lab show what you see. On the till, while Asha's laptop pings it, `-xx` prints the bytes of the frame:

```bash
# On the till, while the laptop runs: ping -c 1 192.168.10.20
tcpdump -nn -t -e -xx -c 1 -i eth0 icmp
# 00:00:5e:00:53:37 > 00:00:5e:00:53:20, ethertype IPv4 (0x0800), length 98:
#     192.168.10.37 > 192.168.10.20: ICMP echo request, id 56624, seq 1, length 64
#     0x0000:  0000 5e00 5320 0000 5e00 5337 0800 4500
#     0x0010:  0054 cde0 4000 4001 d73e c0a8 0a25 c0a8
# ...
```

The first six bytes are the destination, the next six the source, then `0800` for IPv4. No preamble and no FCS appear: the card removes them before the capture program sees the frame.

> **Interactive animation:** `t25-frame-arrives`

#### Type or Length, and the Check Value

The two bytes after the source address have two meanings. The value decides which one.

1. **1536 (`0x0600`) or more** is an **EtherType**: it names what the payload is. This form is called Ethernet II. IPv4, ARP and IPv6 use it.
2. **1500 or less** is a **length**: the number of payload bytes. This is the original IEEE 802.3 form. A second small header, **LLC** (logical link control), then says what is inside.
3. **1501 to 1535** have no defined meaning.

Common EtherTypes to recognise:

```text
0x0800  IPv4             0x8808  flow control (PAUSE)
0x0806  ARP              0x8809  LACP (topic 28)
0x8100  VLAN tag         0x88CC  LLDP (topic 28)
0x86DD  IPv6             0x888E  802.1X login (topic 81)
```

> **Diagram:** `d25-type-length` — One Field, Two Meanings: the Value Decides. 1536 or more → EtherType; 1500 or less → length, then LLC.

You still meet the length form. Spanning tree messages ([topic 26](#26-loops-and-spanning-tree)) use it. This capture comes from the lab's three-switch network:

```bash
# On pc1 in the three-switch lab network
tcpdump -nn -t -e -xx -c 1 -i eth0 stp
# 00:00:5e:00:53:72 > 01:80:c2:00:00:00, 802.3, length 38: LLC, dsap STP (0x42) Individual,
#     ssap STP (0x42) Command, ctrl 0x03: STP 802.1d, Config, Flags [none],
#     bridge-id 1000.00:00:5e:00:53:51.8003, length 35
#     0x0000:  0180 c200 0000 0000 5e00 5372 0026 4242
#     0x0010:  0300 0000 0000 1000 0000 5e00 5351 0000
# ...
```

Bytes 13 and 14 are `0026`, which is 38. That is below 1500, so it is a length: 3 bytes of LLC (`42 42 03`) and 35 bytes of message.

The **FCS** is a **CRC-32** (cyclic redundancy check): a 32-bit number worked out from every byte of the header, payload and padding.

1. The sender calculates it and appends it. The receiver calculates it again and compares.
2. A mismatch means the frame is dropped without any message. TCP or the program above must notice the gap.
3. It catches accidents well, above all a run of damaged bits. It does not stop an attacker, who can change a frame and calculate a new FCS.
4. A switch that adds or removes a VLAN tag must calculate a new FCS.
5. A capture on the sending host may report a bad IP or TCP checksum. Often the card fills that in after the capture point (**checksum offload**). It is not damage on the wire.

#### From Shared Wire to Full Duplex

Early Ethernet was one shared cable. Only one station could use it at a time. The rule for sharing was **CSMA/CD**: carrier sense, multiple access, with collision detection.

1. Listen. Send only when the wire is quiet.
2. Keep listening while you send. Another signal on top of yours is a **collision**.
3. On a collision, send a short 32-bit **jam** signal and stop.
4. Wait a random number of slot times, then try again. The range of waits doubles after each new collision (**binary exponential backoff**).

A **slot time** is 512 bit times, which is 64 bytes. That is why the smallest frame is 64 bytes: a sender must still be sending when news of a collision at the far end gets back. At 10 Mbit/s the slot time is 51.2 µs.

Today each link joins exactly two ends through a switch. With **full duplex** both ends send at once, so there are no collisions and CSMA/CD is not used. **Half duplex** survives only for old equipment. Speeds of 2.5 Gbit/s over copper and of 200 Gbit/s and more are full duplex only. The 64-byte minimum stayed.

**Auto-negotiation** lets the two ends of a copper link choose.

1. Each end sends bursts of short pulses, called **fast link pulses**, that carry a 16-bit word listing what it can do.
2. Both pick the best common mode: the highest speed first, then full duplex before half.
3. Gigabit copper also agrees which end supplies the clock. A 1000BASE-T link does not work without negotiation, and nor does 10GBASE-T.
4. If one end does not negotiate, the other can still sense the speed but not the duplex. It assumes **half duplex**. This is **parallel detection**.

Point 4 causes the classic fault. Someone forces one end to "100 full". The other end is left on automatic and falls back to 100 half. This is a **duplex mismatch**.

1. The link light is on and small pings work.
2. Large transfers crawl, because both ends send data and acknowledgements at once.
3. The half-duplex end counts collisions, including **late collisions**: those that happen after the first 512 bits.
4. The full-duplex end counts FCS errors and runts.

> **Diagram:** `d25-mismatch` — Forcing One End Leaves the Other in Half Duplex. Forced 100 full beside automatic: the automatic end guesses half.

```bash
# Documented forms, not run here: the lab's virtual cable has no speed to set
ethtool -s eth0 speed 100 duplex full autoneg off   # force: avoid unless both ends match
ethtool -s eth0 autoneg on                          # back to automatic
ethtool -r eth0                                     # negotiate again
```

#### Cables, Fibre, Speeds and Power

Copper twisted pair has **categories**. A higher category is tested to a higher frequency.

1. **Cat5e**, 100 MHz: 1 and 2.5 Gbit/s over 100 m. 10 Gbit/s is not specified on it.
2. **Cat6**, 250 MHz: 1 Gbit/s over 100 m, 10 Gbit/s only up to 55 m.
3. **Cat6A**, 500 MHz: 10 Gbit/s over the full 100 m.
4. **Cat8**, 2000 MHz: 25 and 40 Gbit/s, but only 30 m.

The 100 m is about 90 m of solid wire in the walls plus 10 m of flexible patch leads. 100 Mbit/s uses two of the four wire pairs, and gigabit uses all four. So a damaged pair can leave a gigabit port running at 100.

**Fibre** comes as **multimode** (wide core, many light paths, short runs) or **single-mode** (narrow core, one path, long runs). Multimode grades run from OM1 to OM5.

```text
1000BASE-SX   multimode     220 to 550 m, by grade
1000BASE-LX   single-mode   up to 5 km
10GBASE-SR    multimode     33 m OM1, 82 m OM2, 300 m OM3, 400 m OM4
10GBASE-LR    single-mode   up to 10 km
10GBASE-ER    single-mode   up to 40 km
400GBASE-DR4  single-mode   up to 500 m
```

A switch takes fibre through a plug-in **transceiver**: SFP (1 Gbit/s), SFP+ (10), SFP28 (25), QSFP28 (100, four lanes), QSFP-DD (400 and above, eight lanes) and OSFP (800). A **lane** is one parallel stream. For a few metres inside a rack, a **DAC** (direct attach copper cable, about 7 m if passive) or an **AOC** (active optical cable, about 100 m) has the modules built in.

IEEE approved 800 Gbit/s (802.3df) in February 2024. The 1.6 Tbit/s work (802.3dj) was still in final approval in December 2026.

**PoE** (Power over Ethernet) sends power over the same cable as data. The switch or injector is the **PSE** (power sourcing equipment). The camera or access point is the **PD** (powered device).

1. **Type 1** (802.3af): the port gives up to 15.4 W, the device is sure of 12.95 W.
2. **Type 2** (802.3at, "PoE+"): 30 W at the port, 25.5 W at the device.
3. **Type 3** (802.3bt): 60 W at the port, 51 W at the device.
4. **Type 4** (802.3bt): 90 W at the port, 71.3 W at the device.

The difference is lost as heat in the cable. A standard PSE first looks for a signature resistance of about 25 kΩ. Only then does it apply full voltage, about 44 to 57 V, and ask which power class the device is. So it does not power a laptop by mistake. **Passive PoE** injectors skip that check and can damage equipment. A switch also has a total power budget, which you must read from its data sheet.

#### Jumbo Frames

A **jumbo frame** carries more than 1500 bytes, commonly 9000. It is not part of the IEEE 802.3 standard.

1. Fewer frames carry the same data. At 1 Gbit/s a 9000-byte payload means 13,830 frames per second, against 81,274.
2. The payload share rises from 97.5% to 99.6% (9000 ÷ 9038).
3. Every card and switch port on the layer 2 path must allow it.
4. A switch never cuts a frame into pieces. It drops one that is too big, and sends no error back.
5. Some equipment allows 9216. Read what each device means by the number: payload or whole frame.

> **Diagram:** `d25-jumbo` — One Port Left at 1500 Stops Every Jumbo Frame. Laptop 9000 → switch ports 9000 → router port 1500: dropped.

Here it is in the lab. Asha's laptop is set to 9000 first, and nothing else:

```bash
# On Asha's laptop
ip link set eth0 mtu 9000
ping -c 3 -q -W 1 -M do -s 8972 192.168.10.1
# 3 packets transmitted, 0 received, 100% packet loss, time 3037ms
# On the switch: the port that faces the laptop
ip -s link show port2
# port2@if2: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 ...
# ...
#     RX:  bytes packets errors dropped  missed   mcast
#           1486      12      0       4       0       0
```

`dropped` on the receiving port is the clue. A real card may count oversize frames under another name, such as length errors. Next you raise both switch ports to 9000, send three pings again, and all three fail. Now the router's port is the one counting drops:

```bash
# On the shop router
ip -s link show lan0
# 2: lan0@if11: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 ...
# ...
#     RX:  bytes packets errors dropped  missed   mcast
#           1582      14      0       3       0       0
```

After the router's port is raised too, it works:

```bash
# On Asha's laptop, after switch ports and router port are all at 9000
ping -c 3 -q -W 1 -M do -s 8972 192.168.10.1
# 3 packets transmitted, 3 received, 0% packet loss, time 2045ms
# rtt min/avg/max/mdev = 0.044/0.049/0.056/0.005 ms
ping -c 1 -M do -s 8972 203.0.113.10
# From 192.168.10.1 icmp_seq=1 Frag needed and DF set (mtu = 1500)
```

The last line shows the difference between layers. The **router** cannot forward 9000 bytes into its 1500-byte Internet line, so it says so ([topic 32](#32-ipv4-header-fragmentation-mtu)). A switch in the same position stays silent.

#### How a Switch Passes Frames On, and Flow Control

A switch can forward a frame in two main ways.

1. **Store-and-forward** receives the whole frame, checks the FCS, then sends it. Damaged frames stop here. A 1518-byte frame takes about 121 µs to arrive at 100 Mbit/s and 12 µs at 1 Gbit/s.
2. **Cut-through** starts sending once it has read the destination address. It adds less delay, but it forwards damaged frames, because the FCS arrives last.
3. **Fragment-free** is a middle way: wait for 64 bytes, then forward.

A cut-through switch still has to hold a frame when the outgoing port is busy or faster than the incoming one.

When a receiver cannot keep up, frames are dropped. **Flow control** asks the sender to wait instead.

1. A **PAUSE** frame (802.3x) goes to `01:80:c2:00:00:01` with EtherType `0x8808`. It never travels past the next device.
2. It names a wait in **quanta** of 512 bit times, from 0 to 65,535. The longest is 33.6 ms at 1 Gbit/s and 3.36 ms at 10 Gbit/s.
3. PAUSE stops **all** traffic on the link, the urgent with the bulk.
4. **PFC** (priority flow control, 802.1Qbb) pauses one of 8 priority classes. Data centres use it for traffic that must not be dropped.
5. Pauses can spread backwards through switches and slow senders that did nothing wrong. They can even deadlock.

This PAUSE frame was typed in by hand as bytes, then decoded by the real `tshark` tool:

```bash
# On Asha's laptop: pause.pcap holds one hand-made frame
tshark -r pause.pcap -O macc 2>/dev/null
# Frame 1: 60 bytes on wire (480 bits), 60 bytes captured (480 bits) ...
# Ethernet II, Src: ... (00:00:5e:00:53:f2), Dst: MAC-specific-ctrl-proto-01 (01:80:c2:00:00:01)
# MAC Control
#     Opcode: Pause (0x0001)
#     pause_time: 65535
```

`ethtool -a eth0` shows a card's pause settings. On the lab's virtual card it answers `netlink error: Operation not supported`.

#### The Bits Inside a MAC Address

Two bits of the **first byte** carry a meaning of their own. They are its two lowest bits.

1. The lowest is **I/G** (individual or group). `0` means one card, `1` means a group.
2. The next is **U/L** (universal or local). `0` means the prefix was assigned by IEEE, `1` means software or an administrator chose the address.
3. Ethernet sends the lowest bit of a byte first, so the group bit is the very first address bit on the wire.

> **Diagram:** `d25-mac-bits` — Two Bits of the First Byte Say Group and Local. `f2` is 11110010: group bit 0, local bit 1.

An assigned prefix is not always 3 bytes. IEEE also sells blocks with 28-bit and 36-bit prefixes, so the first three bytes are only a hint about the maker.

**Multicast** MAC addresses are built from IP group addresses. An IPv4 group goes to `01:00:5e` plus its last 23 bits. Five bits of the group are lost, so 32 IP groups share each MAC address. `233.252.0.5` becomes `01:00:5e:7c:00:05`. IPv6 groups start with `33:33`.

**Randomised MACs** are local addresses (second hex digit `2`, `6`, `a` or `e`). Current iOS, Android and Windows versions use them on Wi-Fi to prevent tracking. MAC allow-lists, DHCP reservations and login pages that remember a device can all break.

IPv6 once built a host's address from its MAC, a form called **EUI-64**. That is now discouraged for privacy ([topic 37](#37-ipv6-addressing-in-depth)).

#### Reading Link State and Counters

```bash
# On Asha's laptop, after the switch port facing it went down and up three times
ip -s -s link show eth0
# ...
#     RX:  bytes packets errors dropped  missed   mcast
#           1848      14      0       0       0       0
#     RX errors:  length    crc   frame    fifo overrun
#                      0      0       0       0       0
#     TX:  bytes packets errors dropped carrier collsns
#           1612      15      0       0       0       0
#     TX errors: aborted   fifo  window heartbt transns
#                      0      0       0       0       8
```

1. **crc** and **frame**: damaged frames arrived. Suspect the cable, plug, optics, noise or duplex.
2. **length**: frames of a wrong size.
3. **dropped** and **missed**: the frame arrived but the host did not take it, for lack of buffers or a reason like the size above.
4. **collsns** and **window**: collisions and late collisions. On a full-duplex link both stay at 0.
5. **carrier**: the link signal was lost during sending.
6. **transns**: how often the link went up or down. It was 2 before the test and is 8 now: three drops and three returns. A link that keeps doing this is **flapping**.

When the far port is off, the state is plain:

```bash
# On Asha's laptop while the switch port is down
ip -br link show eth0
# eth0@if12        DOWN           00:00:5e:00:53:37 <NO-CARRIER,BROADCAST,MULTICAST,UP>
ethtool eth0 | tail -1
#     Link detected: no
```

`UP` in the brackets means you switched the interface on. `NO-CARRIER` means there is no signal from the other end. On real hardware `ethtool -S eth0` adds the driver's own counters, and `ethtool -m eth0` reads a fibre module's light levels (not run here). Counters only grow. Take two readings and compare.

#### When to Use It & How to Approach Problems with It

Use this topic when a link is down, slow, flapping or fails only for large data.

1. **No link?** Check `ip link` for `NO-CARRIER`, then the cable, the module and the far port.
2. **Wrong speed or half duplex?** Read `ethtool`. Check that both ends are automatic and try another cable.
3. **Slow with errors?** Read counters at both ends, twice. Collisions on one side and FCS errors on the other means duplex mismatch.
4. **Small works, large fails?** Test with `ping -M do` and find the port with the smaller MTU.
5. **A device gets no power?** Compare its power type with the port's, then the switch's budget with the total.
6. **Recipe:** link, speed and duplex, errors, frame size, then power. Change one thing and measure again.

- **Strength — One frame at every speed.** Software and tools do not change when the link gets faster.
- **Strength — Self-configuring.** Negotiation and PoE detection work without settings.
- **Weakness — MTU is not negotiated by the link.** Each device must be set by hand, and a mistake is silent.
- **Best Practice — Leave auto-negotiation on.** Fix the cable instead of forcing the speed.
- **Anti-Pattern — Jumbo frames on some devices only.** Small tests pass and large transfers hang.

> **Key idea**
>
> A link has settings that both ends must share: speed, duplex and frame size. When one end differs, the link often stays up and fails only under load.

> **Tip**
>
> Label each fixed cable at both ends and note its length and category. It saves an hour when a port drops to 100 Mbit/s.

> **Warning**
>
> Never assume a jumbo setting reached every port. Test end to end with `ping -M do -s 8972` after every change.

> **Interview**
>
> "Why is the minimum frame 64 bytes?" Collision detection needed the sender to still be sending after 512 bit times. The rule stayed after collisions went away.

### Questions


1. Will the switch power all six devices?

Chen plans one PoE switch for 4 cameras and 2 Wi-Fi access points. Its data sheet gives a total PoE budget of 120 W. The switch reserves the full port maximum for each device.

```text
4 cameras          Type 1 each
2 access points    Type 2 each
PoE budget         120 W
```

#### 1. Add What the Devices Draw **Looks fine, wrong**

This adds the watts guaranteed at the device: 4 × 12.95 + 2 × 25.5. It is the tempting sum, because those are the numbers printed on many device boxes.

1. Cameras: 4 × 12.95 = 51.8 W.
2. Access points: 2 × 25.5 = 51 W.
3. Total: 102.8 W, under 120. It ignores the heat lost in the cables, which the switch must also supply.

#### 2. Add What the Ports Must Reserve **1.6 W short**

The budget is spent at the switch, so use the port figures.

1. Cameras: 4 × 15.4 = 61.6 W.
2. Access points: 2 × 30 = 60 W.
3. Total: 121.6 W. That is 1.6 W over 120 W.
4. With this reservation one device stays unpowered. Choose a larger budget, or a switch that allocates less per device from the negotiated class or LLDP, after checking its manual.

> **Interactive animation:** `t25-q-poe`

2. Backups hang after jumbo frames were switched on. Where is the fault?

Asha's laptop and the router were set to MTU 9000. A normal ping works. Chen reads the laptop and then the switch port that faces the router.

```text
ping -c 3 192.168.10.1                      3 of 3 received
ping -c 3 -M do -s 8972 192.168.10.1        0 of 3 received
laptop eth0   mtu 9000
router lan0   mtu 9000
switch port2 (to laptop)   mtu 9000   RX dropped 0
switch port1 (to router)   mtu 1500   TX side of the jumbo frames
```

#### 1. Blame the Router **Wrong device**

The ping names the router, so it is tempting to restart it. But the router's own port already says 9000, and a normal ping to it works. A router that cannot pass a packet on because it is too big sends an error back. Here there is only silence, which points to layer 2.

#### 2. Walk the Path Port by Port **Switch port1**

List every port the frame crosses and read its MTU.

1. Laptop `eth0`: 9000.
2. Switch `port2`, where the frame enters: 9000, and it counts no drops.
3. Switch `port1`, where it leaves: **1500**. The 9000-byte packet cannot go out.
4. Router `lan0`: 9000, but the frame never arrives.
5. Fix: set `port1` to 9000, or put laptop and router back to 1500. Test again with `ping -M do -s 8972`.

> **Interactive animation:** `t25-q-jumbo`

3. The till link is up, but sending the day's report takes minutes

Last week someone set the switch port of the till to "100 Mbit/s, full duplex, no negotiation". The till was left on automatic. Small pings are fine.

```text
Till side        Speed 100, Duplex Half, late collisions rising
Switch port      Speed 100, Duplex Full, FCS errors and runts rising
```

#### 1. Replace the Cable **Fault remains**

FCS errors often do mean a bad cable, so this is a fair first thought. But collisions on one side only, and `Half` on a link that should be full, do not come from a cable.

#### 2. Compare the Duplex of Both Ends **Duplex mismatch**

Read both ends and explain each counter.

1. The switch does not negotiate, so the till can sense 100 Mbit/s but not the duplex. It picks half.
2. The switch is full duplex: it sends whenever it likes.
3. The till is half duplex: if a frame arrives while it sends, it calls that a collision and cuts its own frame short.
4. The switch receives the cut frame and counts a runt or an FCS error.
5. TCP sends the lost data again, which is why it is slow and not dead.
6. Fix: set the switch port back to automatic. Then check `Duplex: Full` on the till.

> **Interactive animation:** `t25-q-duplex`

4. FCS errors appear two switches away from the fault

A line of cut-through switches carries traffic from a camera recorder: recorder → switch A → switch B → switch C. The counters that rise are these.

```text
Switch A, port from the recorder   FCS errors rising
Switch B, port from switch A       FCS errors rising
Switch C, port from switch B       FCS errors rising
```

#### 1. Replace the Last Cable **Symptom, not cause**

Users complain near C, so the B to C cable looks guilty. A cut-through switch forwards a frame before its FCS has arrived, so it passes damage on. The last counter only tells you the damage came this far.

#### 2. Follow the Errors Upstream **First bad link**

Damage travels one way. Go against the direction of the frames until the errors stop.

1. C receives bad frames from B.
2. B receives bad frames from A.
3. A receives bad frames from the recorder.
4. Nothing is before the recorder link, so that is the first link with errors: check its cable, plug and card.
5. After the repair, watch all three counters. They should all stop rising.

> **Interactive animation:** `t25-q-errors`

---

<a id="29-wifi-in-depth"></a>

## 29. Wi-Fi in Depth

### Theory

- **Short gap before an ACK (5 GHz)** `SIFS 16 µs` <!-- good -->
- **One backoff slot** `9 µs` <!-- ok -->
- **One 1,500-byte packet per turn at 866.7 Mbps** `about 60 Mbps of goodput` <!-- bad -->

[Topic 6](#6-wifi-basics) showed that a Wi-Fi channel is shared and that devices take turns. This topic shows how a turn works, what is inside the frames, how the newer generations get more out of the air, and how to find out why a radio link is slow.

The core rules are these.

1. **A channel carries one transmission at a time** among radios that hear each other. MU-MIMO and OFDMA let one scheduled transmission serve several devices.
2. **A sender cannot hear a collision.** It learns about failure from a missing acknowledgement (ACK).
3. **Waiting times set priority.** Whoever must wait less gets the air first.
4. **Every turn has a fixed cost** in waiting, preamble and ACK, however little data it carries.
5. **The data rate is chosen per frame.** A weaker or noisier link uses a slower rate and holds the air longer.

#### How One Turn Works: DCF

The basic turn-taking method is the **distributed coordination function** (DCF). "Distributed" means that no station hands out turns. Each one follows the same rules. A **station** is any radio in the network, including the access point (AP).

1. **Check the channel.** The station listens for radio energy and for Wi-Fi frames. It also checks a timer called the **NAV** (network allocation vector). Every frame header has a Duration field that says how long the exchange still needs. Other stations set their NAV to it and treat the channel as busy, even if they cannot hear the reply.
2. **Wait for DIFS.** The channel must stay quiet for one DCF interframe space. DIFS is SIFS plus two slots. At 5 GHz that is `16 + 2 × 9 = 34 µs`.
3. **Back off.** If it has to contend, the station draws a random number of **slots** from 0 to the **contention window** (CW). The first CW is 15 with the OFDM radios used at 5 GHz.
4. **Count down only while quiet.** If someone else starts, the count freezes. After the channel has been quiet for DIFS again, it carries on from the same number.
5. **Send at zero.** The receiver waits only **SIFS** (short interframe space, 16 µs at 5 GHz, 10 µs at 2.4 GHz) and returns an ACK. SIFS is shorter than DIFS, so nobody else can start first.
6. **No ACK means failure.** The window doubles: `15, 31, 63, 127, 255, 511, 1023`. The station draws again and resends, with the **Retry** bit set. After a limited number of tries it drops the frame. The limit can be configured.

A frame sent to everyone (broadcast or multicast) gets no ACK. It is also sent at a low rate so that far stations can read it.

> **Diagram:** `d29-turn` — One Turn Costs Waiting Time Before and After the Data. Busy channel → DIFS → backoff slots → data → SIFS → ACK.

> **Interactive animation:** `t29-backoff`

Not all traffic waits the same time. **EDCA**, sold as **WMM**, sorts frames into four classes. A class with higher priority waits fewer slots after SIFS (the AIFSN number) and draws from a smaller window.

```text
Class        AIFSN   CW range     Longest burst (TXOP)
voice          2      3 to 7       1.504 ms
video          2      7 to 15      3.008 ms
best effort    3     15 to 1023    0 (no burst set)
background     7     15 to 1023    0 (no burst set)
```

A **TXOP** (transmit opportunity) lets the winner send several frames without contending again. These are default values. Priority improves the odds; it guarantees nothing. [Topic 56](#56-qos) covers marking.

> **Analogy** 🎬
>
> **Picture it — a meeting with no chairperson**
>
> Draw people round a table and one note-taker, the AP. Each waits for silence, then counts a private random number before speaking. If someone else starts, the count stops and resumes later. The note-taker nods after each remark; no nod means say it again. The invariant: two voices at once are both lost.

#### The Hidden Node and RTS/CTS

1. A **hidden node** is a station that the sender cannot hear but the receiver can. The sender sees a quiet channel, sends, and the two frames collide at the receiver.
2. The fix in the protocol is a short question first. The sender sends **RTS** (request to send) with a duration.
3. The receiver answers **CTS** (clear to send) after SIFS. Every station that hears the CTS sets its NAV, including the hidden one.
4. Then data and ACK follow, each after SIFS.
5. It is optional. A station uses it for frames longer than its **RTS threshold** (0 to 2347 bytes). The threshold is often set so high that RTS/CTS is effectively off.
6. It costs two extra frames each time. RTS frames can still collide, so it reduces the problem and does not remove it.

> **Diagram:** `d29-rts` — The CTS Silences the Station That the Sender Cannot Hear. Laptop sends RTS → AP answers CTS → the office PC waits → data → ACK.

The opposite problem is the **exposed node**. A station hears a neighbour sending to someone else and waits, although its own frame would have caused no harm. Air time is wasted. RTS/CTS helps with this only in limited cases.

```text
Hidden node    cannot hear the other sender   sends anyway   collision
Exposed node   hears a harmless sender        waits          wasted time
```

#### Management, Control and Data Frames

Every 802.11 frame belongs to one of three types.

1. **Management** frames run the network: beacon, probe request and response, authentication, association and reassociation, disassociation, deauthentication.
2. **Control** frames run the turns: RTS, CTS, ACK, block ack, trigger.
3. **Data** frames carry your packets.

Management and control frames stay on the radio side. The AP never forwards them to the cable, and IP never sees them.

A data frame has a larger header than an Ethernet frame ([topic 25](#25-ethernet-in-depth)).

```text
Frame Control     2 bytes   type, subtype, To DS, From DS, Retry, Protected ...
Duration          2 bytes   sets the NAV
Address 1         6 bytes   receiver on this radio hop
Address 2         6 bytes   transmitter on this radio hop
Address 3         6 bytes   the other end point
Sequence Control  2 bytes   spots duplicates and orders fragments
Address 4         6 bytes   only between bridges or mesh APs
QoS and HT fields           only in some frames
Body              variable
FCS               4 bytes   error check
```

> **Diagram:** `d29-frame` — A Station Talking to the Internet Needs Three Addresses. To the AP: BSSID, laptop, router. From the AP: laptop, BSSID, router.

Why three addresses? The AP is a bridge. One frame needs the two radios of this hop and also the machine on the far side of the bridge. **DS** means distribution system, the wired side.

1. **To DS** (laptop to AP): address 1 is the BSSID, address 2 is the laptop, address 3 is the final destination, here the router `00:00:5e:00:53:01`.
2. **From DS** (AP to laptop): address 1 is the laptop, address 2 is the BSSID, address 3 is the original source.
3. **Both set**: a wireless link between bridges. Four addresses are needed.

To see these frames you need a capture in **monitor mode**, which records all frames on a channel. Support depends on the card and driver. These Wireshark display filters are documented; they were not run here, because the course lab has no radio.

```text
wlan.fc.type_subtype == 0x08      beacons
wlan.fc.type_subtype == 0x0c      deauthentication
wlan.fc.retry == 1                frames that are being sent again
eapol                             the key handshake
```

#### Beacons, Scanning and Association

1. A **beacon** is sent every 102.4 ms by default (100 time units of 1,024 µs).
2. It carries the SSID, the supported rates, the security settings, the channel, the country limits and a note of which sleeping devices have frames waiting.
3. **Passive scan:** the device listens on each channel for beacons. **Active scan:** it sends a probe request and waits for probe responses.
4. **Authentication** frames come next. With WPA2 this "Open System" step checks nothing. With WPA3-Personal the password exchange (SAE) travels in these frames.
5. **Association** request and response follow. The AP records the station and gives it an ID.
6. Only then come the key handshake and DHCP. [Topic 30](#30-wifi-security-and-roaming) covers the security steps and moving between APs.

```text
AP   -> all   Beacon                 "Lantern-Staff is here, channel 36"
STA  -> all   Probe request          "who is there?"
AP   -> STA   Probe response
STA <-> AP    Authentication         two frames or more
STA  -> AP    Association request    "I can do these rates and features"
AP   -> STA   Association response   "accepted, your ID is ..."
```

Beacons cost air. Each SSID sends its own, at a low rate. So keep the number of names small: eight names on every AP take a slice of the channel even when nobody is connected.

Windows can list what it sees. These commands are documented and were not run here.

```text
netsh wlan show interfaces              the current connection
netsh wlan show networks mode=bssid     each AP radio in range
netsh wlan show wlanreport              a report of recent sessions
```

#### Channels, Widths and Radar

[Topic 6](#6-wifi-basics) gave the three non-overlapping 2.4 GHz channels: 1, 6 and 11. At 5 GHz the 20 MHz channel numbers go up in fours: 36, 40, 44, 48 and so on. Neighbouring ones do not overlap.

1. A wider channel is made by joining neighbours. Channels 36 to 48 form one 80 MHz channel.
2. Twice the width carries roughly twice the bits.
3. It also leaves half as many separate channels for your APs and your neighbours.
4. It collects twice the noise. The noise floor rises by about 3 dB at each doubling, so the same signal gives a lower signal-to-noise ratio.
5. On 5250–5350 and 5470–5725 MHz in the US, and similarly elsewhere, the AP must use **DFS** (dynamic frequency selection). It listens before using a channel, commonly for 1 to 2 minutes and up to 10. If it detects radar later, it must move.

```text
Width     Thermal noise floor   SNR for a -65 dBm signal   (computed; real noise is higher)
20 MHz         -101 dBm              36 dB
40 MHz          -98 dBm              33 dB
80 MHz          -95 dBm              30 dB
160 MHz         -92 dBm              27 dB
```

The 6 GHz band has room for several 160 MHz channels, and for 320 MHz with Wi-Fi 7. How much of it is open differs by country. The US opened 1,200 MHz; the EU opened 480 MHz (5945–6425 MHz).

#### What Each Generation Added

1. **Wi-Fi 4 (802.11n, 2009):** **MIMO**, several antennas sending separate **spatial streams** at the same time on one channel (up to 4). Also 40 MHz channels and **aggregation**, many frames in one turn.
2. **Wi-Fi 5 (802.11ac, 2013), 5 GHz only:** 80 and 160 MHz, up to 8 streams, 256-QAM (8 bits per symbol), and downlink **MU-MIMO**: the AP sends to several devices at once on the same frequency.
3. **Wi-Fi 6 and 6E (802.11ax, 2021):** **OFDMA**, which splits a channel into **resource units** for different devices in one transmission. Also uplink MU-MIMO, 1024-QAM, **Target Wake Time** (devices agree when to wake) and **BSS colouring** (a tag that marks a neighbour network's frames, so a station can sometimes send over them at lower power). 6E adds the 6 GHz band.
4. **Wi-Fi 7 (802.11be, published 22 July 2025):** **MLO** (multi-link operation), one association over several bands; **preamble puncturing**, using a wide channel around a disturbed 20 MHz slice; optional 320 MHz and 4096-QAM.
5. **Wi-Fi 8 (802.11bn):** not ratified. Final approval is projected for May 2028. Its aim is reliability and lower worst-case delay more than higher peak rates.

A **symbol** is one short burst of radio signal. **QAM** packs more bits into it by telling apart more levels, which needs a cleaner signal. A device usually has fewer antennas than the AP, and the smaller number limits the streams.

> **Diagram:** `d29-ofdma` — OFDMA Lets Small Frames Share One Turn. Four turns with four waits → one scheduled turn split into four resource units.

OFDMA helps most with many small messages, as in a busy shop. It does not raise the peak speed of a single laptop.

Aggregation comes in two forms. **A-MSDU** puts several packets under one Wi-Fi header, so one error loses them all. **A-MPDU** sends several complete frames in one turn, and a **block ack** names which arrived, so only the lost ones are sent again.

#### Signal, Noise and Rate Adaptation

1. **dBm** is power compared with 1 milliwatt. `0 dBm` is 1 mW. Adding 10 dB multiplies by ten; adding 3 dB about doubles.
2. **RSSI** is the card's own strength reading. The standard does not tie it to dBm, so compare readings from the same device only.
3. **SNR** (signal-to-noise ratio) is `signal − noise`, in dB. A signal of −55 dBm over noise of −92 dBm has an SNR of 37 dB.
4. Each **MCS** (modulation and coding scheme) number is one combination of QAM level and error-correction share. Higher numbers are faster and need a higher SNR.
5. The sender picks the MCS for each station. This is **rate adaptation**. It moves down after failures and tries higher again after successes. The method is up to the maker.
6. A trap: a frame lost to a collision looks like a weak signal. The sender slows down, turns get longer, and collisions become more likely.

```text
Path loss in open space, computed (walls add more):
2.4 GHz at 10 m   60.0 dB
5.2 GHz at 10 m   66.8 dB
6 GHz   at 10 m   68.0 dB
Each doubling of the distance adds 6 dB.
```

> **Diagram:** `d29-rates` — The Same 80 MHz Channel Runs 13 Times Faster Up Close. Wi-Fi 5, one stream: 32.5 Mbps at MCS 0 to 433.3 Mbps at MCS 9.

A phone transmits with less power than an AP. So a strong download signal does not prove that the uplink is good.

#### Airtime and the Site Survey

**Airtime** is the share of time a channel is busy. It is the thing you run out of. A **site survey** is measuring the radio where people actually use it.

```text
One 1,500-byte packet = 12,000 bits. Time for the bits alone:
at 433.3 Mbps    27.7 µs
at  32.5 Mbps   369   µs      13 times as long for the same packet
```

1. **Write down the need.** Where do people sit, how many devices, what do they do? The shop has 12 staff devices and up to 30 guest devices.
2. **Listen first.** List the networks in range with their channels and signal strength. Note other sources such as a microwave oven.
3. **Place an AP and measure** at each real spot: signal, noise if your tool shows it, rate, and a transfer in both directions.
4. **Set your own targets** from what works in your building, for example "SNR at least 25 dB at every till and desk". Such numbers are working rules, not part of the standard.
5. **Measure at a busy hour too.** A quiet survey hides airtime problems.
6. **Keep the notes.** Repeat the same spots after a change, with the same device.

#### When to Use It & How to Approach Problems with It

Use this topic when the radio is the suspect: a slow or jumpy link that is fine on a cable.

1. **Weak signal?** Low dBm in one place only. Move or add an AP.
2. **Good signal, low SNR?** Noise is high. Find the source or change channel or band.
3. **Good SNR, slow at busy times?** Airtime. Look for neighbours on the channel, slow devices, many SSIDs or old low rates.
4. **Retries only when two places are active together?** Suspect a hidden node.
5. **5 GHz network missing for a minute, or channel changes by itself?** DFS.
6. **One device only?** Check its antennas, generation, driver and power saving.
7. **Recipe:** reproduce it, ping your own router, read signal and noise at that spot, check the channel and its neighbours, change one thing, measure again.

- **Strength — Self-organising.** Stations share a channel without a central clock or a wired schedule.
- **Weakness — Fixed cost per turn.** Small frames at high rates spend most of the time waiting.
- **Best Practice — Cable the APs.** A wired link back to the switch leaves all the airtime to clients.
- **Anti-Pattern — Widest channel everywhere.** Neighbouring APs then share the same channel and take turns.

> **Key idea**
>
> Count airtime, not megabits. A link rate says how fast the bits fly during a turn, not how much of the time is yours.

> **Tip**
>
> When you compare two settings, measure with the same device, held the same way, in the same spot, at a similar hour.

> **Warning**
>
> Turning on RTS/CTS for every frame "to be safe" adds two frames to every turn. Use it only when you have a hidden-node symptom, and measure before and after.

> **Interview**
>
> "Why does an ACK never lose the contest for the channel?" It waits only SIFS. Everyone else must wait at least DIFS, which is two slots longer.

### Questions

1. An 866.7 Mbps link: how much of it is yours?

Asha's laptop is connected with Wi-Fi 5: two streams, 80 MHz, a link rate of `866.7` Mbps. It sends 1,500-byte packets. Use these values and ignore loss, other stations and TCP's own ACKs. The preamble and ACK times are round figures chosen for this sum.

```text
DIFS                  34 µs
average backoff       67.5 µs   (7.5 slots of 9 µs)
preamble              40 µs     (assumed)
SIFS                  16 µs
ACK or block ack      30 µs     (assumed)
```

#### 1. Read the Number off the Screen **Far too high**

It is tempting to divide the file size by 866.7 Mbps. That counts only the time when data bits are in the air. The waits are fixed in microseconds, so a faster rate does not shrink them.

1. `5 MB` is `41,943,040` bits, and `41.9 ÷ 866.7` gives `0.048` s.
2. No real transfer at this link rate can reach that time.

#### 2. Add Up One Turn **About 60 Mbps**

Write one turn as a list of times, then divide the useful bits by the total.

1. Data: `12,000 ÷ 866.7 = 13.8 µs`.
2. Total: `34 + 67.5 + 40 + 13.8 + 16 + 30 = 201.3 µs`.
3. Goodput: `12,000 ÷ 201.3 = 59.6 Mbps`, about 7% of the link rate.
4. The 5 MB take `0.70` s.

#### 3. Aggregate 32 Packets **About 609 Mbps**

The cure for a fixed cost is to pay it less often. A-MPDU carries many frames in one turn.

1. Data: `32 × 12,000 = 384,000` bits, which take `443.1 µs`.
2. Total: `34 + 67.5 + 40 + 443.1 + 16 + 30 = 630.6 µs`.
3. Goodput: `384,000 ÷ 630.6 = 608.9 Mbps`, about 70% of the link rate.
4. The price: one turn holds the air longer, and a voice frame may have to wait for it.

> **Interactive animation:** `t29-q-aggregate`

2. Uploads fail only when two people work at once

The AP is in the middle of the shop. Asha's laptop is at the front. An office PC with a Wi-Fi card sits in the back room behind a brick wall. Chen notes these facts.

```text
Signal at the AP:     laptop -58 dBm, office PC -61 dBm, noise -93 dBm
Laptop uploads alone:     3% of frames are retries
Office PC uploads alone:  4% of frames are retries
Both upload together:    31% of frames are retries, both rates fall
```

#### 1. Blame the Signal **Signal is fine**

A weak signal is the usual first guess. Work out the SNR before you act on it. It is 35 dB for the laptop and 32 dB for the PC, and each works well alone. More transmit power at the AP does nothing for two stations that cannot hear each other.

#### 2. Suspect a Hidden Node **Matches every fact**

The clue is that the trouble needs both senders. If they could hear each other, they would take turns and collisions would stay rare.

1. The two machines are on opposite sides of a brick wall, so each probably senses a quiet channel while the other sends.
2. Confirm it: in a capture, retries should rise only when the uploads overlap.
3. Best fix: move the AP, or add a second AP for the back room on another channel, or cable the office PC.
4. If you cannot move anything, lower the RTS threshold on both stations so that large frames use RTS/CTS.
5. Then measure again. The office PC upload and the laptop upload should both keep their retries near the "alone" figures.

> **Interactive animation:** `t29-q-hidden`

3. Three spots, three readings

Chen surveys 5 GHz with one laptop and a tool that shows signal and noise.

```text
Spot          Signal     Noise
front desk    -52 dBm    -92 dBm
back room     -74 dBm    -92 dBm
counter       -48 dBm    -68 dBm    (while the microwave-style heater in the cafe corner runs)
```

Which spots have a problem, and is it the same problem?

#### 1. Judge by Signal Strength **Misses the counter**

The counter has the strongest signal, so it looks like the best spot. Signal alone says nothing about what it has to compete with.

#### 2. Subtract the Noise **Two different faults**

Compute the SNR at each spot, then ask what is unusual.

1. Front desk: `−52 − (−92) = 40 dB`. Healthy.
2. Back room: `−74 − (−92) = 18 dB`. The noise is normal, the signal is weak. This is coverage: move the AP closer or add one.
3. Counter: `−48 − (−68) = 20 dB`. The signal is strong, the noise is `24 dB` higher than elsewhere. This is interference: switch the heater off to prove it, then move it, or change channel or band.
4. The back room receives `22 dB` less than the front desk, about 160 times less power.

4. Two APs on 5 GHz: one wide channel or two narrower ones?

The shop will have a front AP and a back AP, both cabled. They can hear each other. Only channels 36 to 48 are to be used, to avoid DFS waits. Clients have two streams, and a Wi-Fi 5 link at its best rate gives `866.7` Mbps at 80 MHz or `400` Mbps at 40 MHz. Use the turn times from question 1 with 32 packets per turn.

#### 1. Put Both on 80 MHz **One shared channel**

Channels 36 to 48 hold exactly one 80 MHz channel. Both APs would use it, hear each other and take turns. The high rate is real, but the two cells share it.

1. One turn: `630.6 µs`, so about `609 Mbps`.
2. That is the total for both APs together, before extra collisions.

#### 2. Give Each AP 40 MHz **About 669 Mbps together**

Split the block: front AP on 36 and 40, back AP on 44 and 48. Now both can send at the same moment.

1. Data: `384,000 ÷ 400 = 960 µs`.
2. Turn: `34 + 67.5 + 40 + 960 + 16 + 30 = 1,147.5 µs`.
3. Per AP: `384,000 ÷ 1,147.5 = 334.6 Mbps`. Two APs: about `669 Mbps`.
4. Each cell also collects 3 dB less noise and waits less for the other.
5. A single device alone gets less than on 80 MHz. Choose 80 MHz only if one fast device at a time matters more.

The shop's Internet line is 100 Mbps down, so either plan is faster than the line. The split still wins when many people are active, because their turns do not queue behind the other AP's.

---

<a id="30-wifi-security-and-roaming"></a>

## 30. Wi-Fi Security and Roaming

### Theory

- **Joining with a password** `4 handshake messages` <!-- good -->
- **WPA2 password guessing** `offline, from a recording` <!-- bad -->
- **Who decides to roam** `the client device` <!-- ok -->

**Wi-Fi security** answers three questions: who may join, who can read the radio traffic, and who can forge messages. **Roaming** is a device moving from one access point (AP) to another in the same network. The two belong together, because every move means proving who you are again.

[Topic 6](#6-wifi-basics) introduced WPA2, WPA3, guest networks and the four joining stages. This topic opens them up.

1. **Radio is public.** Anyone in range can record your frames and send their own. Security must work even then.
2. **A secret is never sent over the air.** Both sides prove that they know it, and derive fresh keys from it.
3. **Each connection gets its own keys.** Keys for one laptop are not the keys for another.
4. **Wi-Fi protection ends at the AP.** Beyond it you still need HTTPS or a VPN ([topic 77](#77-vpns-and-tunnels)).
5. **The client chooses its AP.** The network can give hints and save time, but the device decides when to move.

#### Four Generations: WEP to WPA3

1. **WEP** (1997) used the RC4 cipher with a 40-bit or 104-bit key and a 24-bit counter value, the **IV**. IVs repeat, and attacks recover a 104-bit key from tens of thousands of captured frames. It was deprecated in 2004.
2. **WPA** (2003) was a stopgap for WEP hardware. Its method, **TKIP**, still used RC4. It is deprecated, and WPA3 does not allow it.
3. **WPA2** (2004) brought **AES-CCMP**: the AES cipher, plus a check value that exposes any change to a frame. It comes from the IEEE 802.11i amendment.
4. **WPA3** (announced 2018) keeps AES, replaces the password exchange with **SAE**, and requires protected management frames. New Wi-Fi certified devices have had to support it since July 2020.
5. Each generation has two forms. **Personal** uses one shared passphrase. **Enterprise** gives each person their own sign-in.

```text
Name   Cipher      Status today
WEP    RC4         broken: never use
WPA    TKIP (RC4)  deprecated: switch off
WPA2   AES-CCMP    in wide use: strong passphrase needed
WPA3   AES         current: use it where devices can
```

**WPS**, the "press a button or type a PIN" helper, is a separate trap. Its 8-digit PIN is checked in two halves, so at most 11,000 guesses find it. Switch WPS PIN off.

#### WPA2 Personal: One Passphrase, Many Keys

The passphrase does not encrypt anything itself. It is the start of a chain.

1. The passphrase has 8 to 63 characters. Each side turns it into a 256-bit **PMK** (pairwise master key).
2. The method is **PBKDF2**: a hash function run 4,096 times over the passphrase, with the SSID mixed in as the **salt**. A salt is a public value that makes the same password give a different result elsewhere.
3. You can compute it yourself. The passphrase here is made up for the example.

```bash
# On Asha's laptop: passphrase blue-kettle-47, SSID Lantern-Staff
openssl kdf -keylen 32 -kdfopt digest:SHA1 -kdfopt pass:blue-kettle-47 \
  -kdfopt salt:Lantern-Staff -kdfopt iter:4096 PBKDF2
# 74:FE:D4:11:8C:47:9B:33:5A:27:81:FA:FB:C4:C6:23:15:F5:36:4D:12:AD:6F:21:7E:28:00:62:19:91:D6:49
# Same passphrase, other SSID
openssl kdf -keylen 32 -kdfopt digest:SHA1 -kdfopt pass:blue-kettle-47 \
  -kdfopt salt:Lantern-Guest -kdfopt iter:4096 PBKDF2
# 4F:13:17:1F:C9:0D:59:08:15:8F:C5:2C:DA:03:4D:A3:B1:7A:C2:04:73:37:A0:5A:2E:DC:A7:D7:54:21:88:F4
```

1. The PMK is the same for every device that knows the passphrase. So it cannot protect one device from another on its own.
2. For each connection, both sides add two fresh random numbers (**nonces**) and both MAC addresses. A function mixes them into the **PTK** (pairwise transient key).
3. The PTK is cut into parts: one signs the handshake messages, one wraps the group key, and one encrypts your data.
4. A separate **GTK** (group temporal key) protects broadcast and multicast. All clients of one AP share it.

**The 4-way handshake** makes the PTK on both sides and proves that both hold the same PMK. It travels in **EAPOL-Key** frames (EAP over LAN, a layer 2 message type).

1. **Message 1, AP to client:** the AP's nonce, called ANonce. No check value yet.
2. The client now has all inputs. It makes its own nonce (SNonce) and computes the PTK.
3. **Message 2, client to AP:** SNonce and a **MIC** (message integrity code), a check value that only a holder of the right key can make.
4. The AP computes the same PTK and checks the MIC. A wrong passphrase stops here.
5. **Message 3, AP to client:** the GTK, encrypted, with a MIC. It tells the client to install the keys.
6. **Message 4, client to AP:** confirmation. Encrypted data may now flow.

> **Diagram:** `d30-four-way` — Four Messages Build the Same Key on Both Sides. ANonce → SNonce and MIC → group key and MIC → confirm.

> **Interactive animation:** `t30-four-way`

The weak point follows from the list. A recording of messages 1 and 2 holds the nonces, the addresses and a MIC. An attacker can guess a passphrase at home, derive the keys and compare the MIC, as often as their computers allow. There is also no **forward secrecy**: someone who learns the passphrase later can decrypt traffic whose handshake they recorded.

> **Analogy** 🎬
>
> **Picture it — a club with a shared password**
>
> Draw a doorkeeper and a guest. Neither says the password aloud. Each throws a fresh die, and each writes down a code made from the password and both dice. The guest shows a stamp made with that code, and the doorkeeper checks it. The invariant: the same password and the same dice give the same code. A spy who saw the dice and the stamp can try passwords at home until the stamp matches.

#### WPA3: SAE, Protected Management Frames and OWE

1. **SAE** (Simultaneous Authentication of Equals) runs before association. It is built on the Dragonfly exchange (RFC 7664), a password-protected form of Diffie-Hellman key agreement.
2. It has two steps. In **commit**, each side commits to one guess of the password. In **confirm**, each side shows it got the same result.
3. The result is a new PMK for every join. The 4-way handshake still follows and makes the traffic keys.
4. A recording no longer helps to test guesses. Each guess needs a live exchange with the network. A later password leak does not open old recordings.
5. **PMF** (protected management frames, 802.11w) signs "disconnect" messages once keys exist. It cannot protect beacons or other frames sent before that. It is optional with WPA2 and required with WPA3.
6. **OWE** (Opportunistic Wireless Encryption, sold as Enhanced Open) encrypts a network that has no password. It runs a Diffie-Hellman exchange during association. It does **not** tell you whose AP you reached.
7. Enterprise WPA3 has an optional 192-bit mode with AES-256.
8. In 2019 the "Dragonblood" research found side channels and downgrade problems in SAE. Keep AP and client software updated.

**Transition mode** offers WPA2 and WPA3 on one SSID, so old devices still join. Those old devices keep WPA2's weakness, and the same passphrase serves both. So a recording of one WPA2 client still allows guessing at home.

> **Diagram:** `d30-transition` — One Old Device Keeps Offline Guessing Possible. Same passphrase → WPA2 join can be guessed at home, SAE join cannot.

This is how the two settings look for hostapd, the Linux access point program. It was not run here, because the lab has no radio.

```ini
# transition mode: WPA2 and WPA3 clients on one SSID
ssid=Lantern-Staff
wpa=2
wpa_key_mgmt=WPA-PSK SAE
rsn_pairwise=CCMP
# 1 = protected management frames optional (for WPA2 clients)
ieee80211w=1
# but SAE clients must use them
sae_require_mfp=1
# for WPA3 only, use instead:
#   wpa_key_mgmt=SAE
#   ieee80211w=2
```

#### Enterprise: 802.1X, EAP and RADIUS

A shared passphrase has one problem that no cipher fixes. When a person leaves, you must change it on every device. **Enterprise** mode gives each person or device its own identity.

1. There are three roles. The **supplicant** is the client. The **authenticator** is the AP. The **authentication server** is usually a **RADIUS** server.
2. **802.1X** keeps the port closed: until sign-in succeeds, only sign-in messages pass.
3. **EAP** (Extensible Authentication Protocol) carries the sign-in. It has four message codes: Request, Response, Success and Failure.
4. EAP travels as EAPOL over the air, and inside RADIUS from AP to server. The AP relays and does not judge.
5. RADIUS uses UDP port 1812 for authentication and 1813 for accounting. AP and server share a secret.
6. On success the server sends **Access-Accept** with key material. The AP and client then run the same 4-way handshake, with a PMK that belongs to this session only.

The **EAP method** decides what counts as proof.

1. **EAP-TLS:** a certificate on both sides. There is no password to guess or steal by a fake login.
2. **PEAP** and **TTLS:** the server shows a certificate, then you send a password inside that encrypted tunnel.
3. The client must **check the server's certificate and name**. If it accepts any certificate, a fake AP with a fake server can collect the sign-in. A common password exchange inside PEAP, MSCHAPv2, is crackable once collected.

> **Diagram:** `d30-enterprise` — The Access Point Relays, the RADIUS Server Decides. Laptop → AP (EAPOL) → RADIUS server (RADIUS over UDP 1812).

The server can also say where the user belongs. RFC 3580 uses three RADIUS attributes to put a user in a VLAN ([topic 27](#27-vlans-and-trunks)). The names below are from the RFC; the block is an illustration, not captured output.

```text
Access-Accept for asha
  Tunnel-Type             = VLAN (13)
  Tunnel-Medium-Type      = 802
  Tunnel-Private-Group-ID = "10"        (staff VLAN)
```

Plain RADIUS over UDP rests on old MD5 protection. The 2024 "Blast-RADIUS" attack (CVE-2024-3596) forged replies. Keep RADIUS on a protected management network, require the Message-Authenticator attribute, or use RADIUS over TLS (RadSec). For the wider design, see [topic 81](#81-zero-trust-and-segmentation).

#### Attacks Worth Learning From

Each attack teaches one rule.

1. **KRACK** (2017). An attacker between client and AP replayed message 3. The client installed the same key again and reset its packet counter, so encryption reused its keystream. It did not reveal the passphrase. Patches fixed it. Lesson: update **clients**, not only APs.
2. **FragAttacks** (2021). Flaws in how frames are combined and split, plus many coding errors, affected devices from WEP to WPA3. Lesson: old devices that get no updates stay exposed.
3. **Deauthentication.** Without PMF, anyone can forge "you are disconnected". It denies service, forces a new handshake to record, or pushes you to a fake AP. PMF blocks forged disconnects once keys exist. It does not stop radio jamming.
4. **Evil twin.** A rogue AP uses your SSID, even your BSSID, often with a fake page that asks for the Wi-Fi password. A name is not proof of identity. Enterprise clients that check the server certificate detect a fake. OWE does not.
5. **Shared group key.** Every client holds the GTK, so a hostile insider can forge broadcast frames. Do not treat people on the same passphrase as trusted.

In the United States, using forged disconnects to block other people's hotspots has been fined. Do not build a "defence" that attacks.

#### Guests: Isolation, Captive Portals and Random MAC Addresses

A guest network needs two walls. [Topic 6](#6-wifi-basics) showed the first: a firewall between guests and staff. The second is **client isolation**: the AP refuses to pass frames from one guest to another.

The router cannot do this job. Two guests in `192.168.20.0/24` talk directly through the AP, and their frames never reach the router.

The lab has no radio, so a Linux bridge stands in for the AP. Its per-port `isolated` flag plays the role of client isolation. Dora is `192.168.20.100`, another visitor is `192.168.20.101`.

```bash
# On Dora's device, before isolation
ping -c 2 -W 1 192.168.20.101
# ...
# 2 packets transmitted, 2 received, 0% packet loss, time 1014ms
# On the AP stand-in: isolate both guest ports
bridge link set dev p1 isolated on
bridge link set dev p2 isolated on
# On Dora's device again
ping -c 2 -W 1 192.168.20.101
# ...
# 2 packets transmitted, 0 received, 100% packet loss, time 1028ms
ip neigh
# 192.168.20.101 dev eth0 INCOMPLETE
```

`INCOMPLETE` shows that even the ARP question got no answer. In hostapd the setting is `ap_isolate=1`.

> **Diagram:** `d30-isolation` — Only the AP Can Separate Two Guests. Without isolation guest → AP → guest; with it the AP drops the frame.

A **captive portal** holds a new device until its user accepts terms. It does this with redirects and blocking, not with encryption. The next run shows one on the shop router. New MAC addresses have their web requests sent to a local page and everything else dropped. This rule set is real nftables ([topic 21](#21-firewalls-basics)).

```bash
# On the shop router
nft list table inet portal
# table inet portal {
#     set accepted {
#         type ether_addr
#     }
#     chain portal_pages {
#         type nat hook prerouting priority dstnat; policy accept;
#         iifname "guest0" ether saddr != @accepted tcp dport 80 redirect to :8080
#         iifname "guest0" ether saddr != @accepted tcp dport 443 redirect to :8443
#     }
#     chain gate {
#         type filter hook forward priority filter - 1; policy accept;
#         iifname "guest0" ether saddr != @accepted drop
#     }
# }
```

```bash
# On Dora's device, not yet accepted
curl -sS -i http://kiosk.lanterncycles.example/bikes.json | grep -E "^HTTP|^Location"
# HTTP/1.1 302 Moved Temporarily
# Location: http://192.168.20.1:8080/welcome
curl -sS -o /dev/null --cacert root.pem https://www.lanterncycles.example/ 2>&1 | head -1
# curl: (60) SSL certificate problem: self-signed certificate
# On the shop router: "Dora pressed Accept"
nft add element inet portal accepted { 00:00:5e:00:53:c8 }
# On Dora's device
curl -sS -o /dev/null -w "%{http_code}\n" --cacert root.pem https://www.lanterncycles.example/
# 200
```

1. Plain HTTP can be redirected. HTTPS cannot: the portal is not the site you asked for, so its certificate fails. That is the protection working.
2. So devices test for a portal by fetching a known plain web address. An unexpected redirect opens the sign-in window.
3. A cleaner way exists. The network announces a portal API address with DHCP option `114` (RFC 8910), and the device asks it for its state (RFC 8908). A dnsmasq line is `dhcp-option-force=114,https://portal.home.arpa/api`. In the lab the DHCP Offer and ACK then carried it.
4. A portal that admits by MAC address is weak. MAC addresses are visible on the air and easy to copy.

**MAC randomisation** changes the address a phone shows. Android 10 and later, and iOS 14 and later, use a separate random address for each SSID by default (as surveyed in RFC 9724). A random address is **locally administered**: its second hex digit is `2`, `6`, `A` or `E`.

```bash
# On Dora's device: take a random address, then ask for an address again
ip link set eth0 down
ip link set eth0 address 6a:3f:1c:9d:42:e7
ip link set eth0 up
dhclient -v -lf /run/b.leases -pf /run/b.pid eth0 2>&1 | grep -E "^DHCP|^bound"
# ...
# DHCPACK of 192.168.20.101 from 192.168.20.1 (xid=0x9a474c14)
# bound to 192.168.20.101 -- renewal in 1495 seconds.
curl -sS -i http://kiosk.lanterncycles.example/bikes.json | grep -E "^HTTP|^Location"
# HTTP/1.1 302 Moved Temporarily
# Location: http://192.168.20.1:8080/welcome
```

The same device now counts as a stranger. It gets a new lease ([topic 11](#11-dhcp-basics)) and sees the portal again. MAC filters, DHCP reservations and device counts break in the same way. To identify people, use a sign-in, not an address.

#### Roaming: the Client Decides

Several APs with the same SSID and security, on one layer 2 network, let a device keep its IP address as it moves. The switches learn the new port when the device sends through the new AP.

1. The device watches its signal. When it chooses to, it scans, picks an AP and **reassociates**.
2. A **sticky client** holds on to a weak, far AP long after a better one is near.
3. Without help, an Enterprise move repeats the whole 802.1X sign-in before data flows. Calls stall.

Three amendments help. Each does one job.

1. **802.11k** (where to look): the AP gives a **neighbour report**, so the device need not scan every channel.
2. **802.11v** (a nudge): the AP suggests a better AP with a **BSS transition** request. The device may ignore it.
3. **802.11r** (fast keys): APs in one **mobility domain** share key material. The new keys are made inside the authentication and reassociation messages, four in all. No new full sign-in is needed.
4. 802.11r can talk to the new AP directly over the air, or through the current AP over the wired network.
5. A flaw of the KRACK family hit 802.11r (CVE-2017-13082). Patch before you enable it, and test old devices.

> **Diagram:** `d30-roam` — 802.11r Removes the Repeated Sign-In From a Move. Full move: auth → reassociate → 802.1X → 4-way; fast move: auth → reassociate.

```ini
# hostapd on both APs (not run here)
ssid=Lantern-Staff
wpa_key_mgmt=WPA-PSK FT-PSK
# same 2-octet mobility domain on both APs
mobility_domain=a1b2
rrm_neighbor_report=1
bss_transition=1
```

These lines show only the roaming switches. A working 802.11r setup also needs its key-holder settings, so follow your AP's documentation.

#### Mesh and Controller-Based Wi-Fi

More APs need two things: a way to carry their traffic, and a way to manage them.

1. **Cabled APs** are the best choice. Each uses its radio only for clients.
2. A **mesh** links APs by radio. Traffic that crosses a radio hop uses airtime twice or more. IEEE 802.11s is the standard. The Wi-Fi Alliance's **EasyMesh** is a different one with a controller and agents. Many home products use their own method, so brands often do not mix.
3. A **controller** holds the settings for many APs: SSIDs, channels, power, roaming and updates. It may be a box, a program or a cloud service.
4. **CAPWAP** (RFC 5415) is the IETF protocol for this, on UDP ports 5246 (control) and 5247 (data). Its control messages are protected with DTLS. Many products use their own protocols instead.
5. With **local MAC**, the AP handles the radio protocol and can put client data straight onto the local network. With **split MAC**, frames go to the controller, which does more of the work.
6. If all data goes through the controller, its link can become the bottleneck. Ask what an AP still does when the controller is unreachable.

#### When to Use It & How to Approach Problems with It

1. **Choose the sign-in.** One shop with a few trusted people: WPA3-Personal with a long passphrase. Staff who come and go, or an audit trail: Enterprise. Visitors: a separate guest SSID with isolation.
2. **Join fails at once with a password network?** Check the passphrase, then the mode. A device without WPA3 or PMF support cannot join a WPA3-only SSID.
3. **Enterprise join fails?** Follow the chain: client certificate settings, AP to RADIUS reachability and shared secret, then the server's log of Accept or Reject.
4. **"Connected, no internet" for guests only?** Look at the portal, DHCP pool, DNS and firewall.
5. **Drops while walking?** Note which BSSID the device uses and its signal at each spot. A weak old AP next to a strong new one means a sticky client.
6. **Recipe:** name the stage (find, authenticate, associate, keys, address, portal, move), then test that stage alone.

- **Strength — Keys per connection.** Devices do not share data keys.
- **Strength — Individual removal.** Enterprise mode removes one person without touching others.
- **Weakness — Shared passphrase.** Everyone who knows it is inside, until you change it.
- **Weakness — The air stays open.** Encryption cannot stop jamming or a look-alike name.

> **Key idea**
>
> Ask two questions of any Wi-Fi: can a recording be used to guess the secret, and can my device tell that this AP is the real one?

> **Tip**
>
> Give the Lantern Cycles staff network and guest network different passphrases, and write down how you will change each.

> **Warning**
>
> A captive portal does not encrypt anything. On an open guest network, only HTTPS or a VPN protects what you send.

> **Interview**
>
> "Does 802.11r make roaming happen?" No. The client still decides when. 802.11r only makes the chosen move cheaper.

### Questions

1. How long does a stolen handshake protect the passphrase?

Someone recorded the shop's WPA2 handshake. Assume, for this sum only, that they can test `100,000` passphrases per second. Compare three choices: `8` random lower-case letters, `5` words picked at random from a list of `7,776`, and `Bicycle2026!`.

#### 1. Judge by Length **Misleading**

`Bicycle2026!` has 12 characters, upper case, digits and a symbol. It looks strongest. Length says little when a person built the word from a common pattern.

1. A guesser tries word, year, symbol before random strings.
2. Assume `50,000` words × `100` years × `10` symbols = `50,000,000` choices.
3. `50,000,000 ÷ 100,000 = 500` seconds. It falls in under 9 minutes.

#### 2. Count the Choices **Random words win**

Count how many passphrases the method could have produced. Divide by the rate. The average find takes half as long.

1. Letters: `26^8 = 208,827,064,576` choices, about `2,088,000` s, or `24` days for all.
2. Words: `7,776^5`, about `2.84 × 10^19` choices, about `9` million years for all.
3. Pattern: `500` s.
4. With WPA3-SAE each guess must talk to the AP. At an assumed `10` tries per second, the pattern still falls in about `58` days. WPA3 does not rescue a guessable passphrase.

> **Interactive animation:** `t30-q-guess`

2. Guests cannot reach the till, yet one guest can reach another

A visitor at `192.168.20.101` shares a folder. Dora, at `192.168.20.100`, can open it. The router's firewall already blocks guests from the staff network.

```text
From Dora:  ping 192.168.20.101      2 received
From Dora:  ping 192.168.10.20 (till)  0 received
Router rules: guest → staff drop; guest → Internet accept
```

#### 1. Add a Router Rule **Never sees the frame**

A rule "guest to guest: drop" on the router feels right. Read the addresses first. Both are in `192.168.20.0/24`, so Dora sends straight to the other guest's MAC address.

1. Dora asks by ARP for `192.168.20.101` and gets its MAC address.
2. The frame goes laptop → AP → other guest.
3. The router is not on the path, so its rule counts nothing.

#### 2. Isolate at the AP **Stops it**

The only box that handles the frame is the AP (or the switch between two APs).

1. Turn on client isolation for the guest SSID.
2. Test again: `ping` gets `0 received`, and `ip neigh` shows `INCOMPLETE`.
3. With several APs, check that the switches also separate guests on different APs. Isolation inside one AP does not cover that.

> **Interactive animation:** `t30-q-isolation`

3. The guest Wi-Fi asks Dora to accept the terms again

Dora accepted yesterday. Today she sees the portal again. The router's lease file and allow set read:

```text
1798642229 6a:3f:1c:9d:42:e7 192.168.20.101 guest *
1798642229 00:00:5e:00:53:c8 192.168.20.100 * *
accepted = { 00:00:5e:00:53:c8 }
```

#### 1. Lengthen the DHCP Lease **Wrong layer**

It is tempting to think the router "forgot" her. The lease only hands out an address. The portal admits by MAC address, and her MAC address is new. A longer lease changes nothing, and it holds addresses in a pool of only `100`.

#### 2. Read the MAC Address **Randomised address**

Look at the two addresses. In `6a:3f:…` the second hex digit is `a`, so the address is locally administered: a random one.

1. One device appears twice, with two addresses and two leases.
2. Only the old address is in the accepted set, so the new one is redirected.
3. Possible causes: she forgot the network, or her device rotates addresses.
4. Accept that repeat portals will happen. Keep the portal short. Where a person must stay known, use a sign-in or per-user Wi-Fi credentials.
5. Do not ask guests to switch privacy features off as the fix.

4. Calls drop when Bilal walks to the back of the shop

Two cabled APs share the SSID `Lantern-Staff`. Bilal's phone joined at the front. At the back bench it still uses the front AP, `00:00:5e:00:53:c1`, at `-78 dBm`. The back AP, `00:00:5e:00:53:c2`, is heard at `-55 dBm`. Noise is `-92 dBm`.

#### 1. Turn Both APs to Full Power **Makes it stickier**

More power sounds like more coverage. The phone would hear the far AP even better and have less reason to leave. Its own weak transmitter does not get stronger.

#### 2. Help the Client Move **Sticky client**

First read the numbers, then help the device choose.

1. Signal above noise: front `-78 − (-92) = 14` dB, back `-55 − (-92) = 37` dB.
2. The back AP is `23` dB stronger, about `200` times the power.
3. The low margin forces a slow rate and resends, so the call breaks up.
4. Lower AP power so that the cells overlap less, and check the back again.
5. Turn on 802.11k and 802.11v so the phone learns of the back AP and is nudged. It may still refuse.
6. Add 802.11r so that the move, once chosen, is short. It matters most with Enterprise sign-in.

> **Interactive animation:** `t30-q-sticky`

---

<a id="unit-5"></a>

## Unit 5 — IP in Depth

The IPv4 and IPv6 protocols in full: headers, fragmentation, address planning, DHCP, NAT behaviour, neighbour discovery and running both protocols side by side.

---

<a id="33-address-planning"></a>

## 33. Address Planning: VLSM, Aggregation and Special Ranges

### Theory

- **Plan order** `largest block first` <!-- good -->
- **One summary** `aligned, contiguous, power of two` <!-- ok -->
- **Special ranges** `IANA keeps the registry` <!-- good -->
- **Costly mistake** `two sites with the same range` <!-- bad -->

**Address planning** is deciding which block of addresses goes where, before you type any of them into a device. A good plan gives every subnet enough room, lets routers describe a whole site with one route, and never uses the same block twice. [Topic 8](#8-subnetting-cidr) cut a block into equal subnets. This topic mixes sizes, merges blocks, and shows which ranges you may not use.

1. **Every block is a power of two, and starts on a multiple of its size.** That rule still holds for every block, whatever its neighbours look like.
2. **Sizes may differ.** A plan can hold a `/23` next to a `/28`.
3. **Plan the hierarchy first.** Give each site one large block, then cut it. The site is then one route.
4. **The most specific route wins.** A router uses the matching route with the longest prefix.
5. **An address must be unique wherever packets can travel.** Private ranges are free to use, but two joined networks cannot both own the same one.

#### VLSM: Blocks of Different Sizes

**VLSM** (variable-length subnet masking) means that subnets of one block have different prefix lengths. Each subnet gets the size it needs.

1. **List the groups** and count devices. Add 1 for the gateway, and add growth.
2. **Pick each block:** the smallest power of two that holds the devices plus the network and broadcast addresses.
3. **Sort from largest to smallest.**
4. **Place them in that order**, each one right after the one before.
5. **Write down what is left**, as whole blocks. It is your room to grow.

Why largest first works: every size is a power of two. After you place only blocks that are larger or equal, the next free address is already a multiple of the next size. No gap can appear.

[Topic 8](#8-subnetting-cidr) ended with a problem. Bilal wants five separate groups in `192.168.30.0/24`, and equal `/27` blocks are too small for the largest one. Mixed sizes solve it.

```text
Group           Devices  +gateway  Block  Range               Usable
Bench tools        40        41     /26   .0   to .63           62
Office             25        26     /27   .64  to .95           30
Visitors           20        21     /27   .96  to .127          30
Test rigs           5         6     /29   .128 to .135           6
Router link         2         2     /30   .136 to .139           2
Free                                      .140 to .255   116 addresses
```

The free space is not one block. It is `.140/30`, `.144/28`, `.160/27` and `.192/26`, which is `4 + 16 + 32 + 64 = 116`. A router link has no separate gateway, so it needs just its 2 ends. A `/31` would use 2 addresses instead of 4 ([topic 8](#8-subnetting-cidr)).

> **Diagram:** `d33-vlsm` — Largest First Leaves No Gaps in the Workshop /24. Blocks of 64, 32, 32, 8 and 4 sit side by side, and 116 addresses stay free.

> **Interactive animation:** `t33-vlsm`

VLSM needs routing that carries the prefix length with each route. The old protocol RIPv1 did not. It assumed the sizes from the address class, described below. RIPv2 and current protocols send the mask.

> **Analogy** 🎬
>
> **Picture it — loading a van with boxes**
>
> Draw a van floor 256 squares long. Your boxes are 64, 32, 32, 8 and 4 squares, and each may only start on a multiple of its own length. Load the big ones first and they touch. Load a small one first and the next big one must skip forward, leaving a hole. Track one invariant: every box starts on a multiple of its own size.

#### Route Summarisation: The Maths

A **summary** (also called an **aggregate** or **supernet**) is one shorter prefix that stands for several longer ones. Routers keep fewer routes, and a change inside the summary does not disturb the outside.

1. **Write the changing octet in bits** for the first and the last block.
2. **Count the leading bits they share.** Add the bits of the octets before. That is the summary prefix.
3. **Check the fit.** The summary must start at or before your first block and end at or after your last.
4. **It is exact** only if the blocks fill it completely: contiguous, a power of two in number, and starting on a multiple of the total size.

```text
192.168.16.0/24 to 192.168.23.0/24          third octet
  16                                        00010 000
  23                                        00010 111
shared: 5 bits, so 16 + 5 = /21             192.168.16.0/21 (exact: 8 blocks of /24)
```

> **Diagram:** `d33-bits` — Count the Shared Leading Bits to Find the Summary. Eight /24 blocks share 21 bits, so one /21 covers them exactly.

A summary that covers more than you own is a **covering** summary. `192.168.0.0/18` covers all five Lantern Cycles subnets (`.10` to `.50`), but also 59 other `/24` blocks. It is acceptable inside one company when nobody else uses those blocks. It is wrong when part of that space lives somewhere else and has no longer route of its own.

#### Longest Prefix Wins, and Every Summary Needs a Discard Route

1. A packet may match several routes. The router takes the one with the **longest prefix**, the most specific. A default route `0.0.0.0/0` has length 0, so it loses to everything.
2. So a summary and a more specific route can live together. `10.20.1.0/24` wins inside `10.20.0.0/16`.
3. A router that announces a summary attracts traffic for **every** address in it, including unused ones.
4. If that router has a default route back to the sender, a packet for an unused address bounces between the two until its TTL reaches 0.
5. RFC 4632 therefore requires it: the router that creates a summary **must discard** packets that match the summary but none of the longer routes.
6. On Linux you add this as a route of type `unreachable` (sends an ICMP error back) or `blackhole` (drops in silence).

```bash
# On a practice router that owns 10.20.0.0/16 but uses only 10.20.1.0/24
ip route add unreachable 10.20.0.0/16
ip route
# default via 192.0.2.8 dev eth0
# unreachable 10.20.0.0/16
# 10.20.1.0/24 dev eth1 proto kernel scope link src 10.20.1.1
# 192.0.2.8/31 dev eth0 proto kernel scope link src 192.0.2.9
ip route get 10.20.1.11
# 10.20.1.11 dev eth1 src 10.20.1.1 uid 0
#     cache
```

The last command shows the `/24` still winning over the `/16`. [Question 3](#33-address-planning-q3-follow-the-two-route-tables) shows the loop that happens without the discard route.

> **Diagram:** `d33-discard` — Without a Discard Route a Summary Can Loop. The unused address bounces until TTL runs out; with the route it is refused at once.

Summaries have a second limit. A site connected to two providers must be announced as its own prefix through both. If one provider hides it inside its aggregate, the other provider's longer prefix wins all the traffic ([topic 45](#45-bgp-policy)).

#### Avoiding Overlapping Ranges

Two networks **overlap** when an address belongs to both. It happens when a VPN joins two sites, when two companies merge, or when a remote worker's home network matches the office.

1. A router keeps routes by prefix. It cannot send `192.168.10.37` to two places.
2. A connected subnet and a remote one of the same size conflict. Linux refuses the second route.
3. A **longer** route for part of your LAN is accepted, and it silently takes the traffic away.
4. Renumbering is the clean fix. NAT between the two sides works, but logs and applications then see translated addresses ([topic 36](#36-nat-in-depth)).
5. **Practice:** keep one list of every block in use, including VPN pools, cloud networks and container networks. Check it before you pick a new one.
6. **Practice:** avoid `192.168.0.0/24` and `192.168.1.0/24` for offices. Many home routers use them.

RFC 1918 says why: private addresses are unique inside one organisation, but two organisations may use the same ones.

#### The Special-Purpose Registry

IANA (the body that coordinates Internet numbers) keeps a registry of blocks with special rules. RFC 6890 set it up. For each block it says whether the address may be a source or destination, whether a router may forward it, and whether it is reachable across the Internet.

1. **Private, forwarded inside your network only:** `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` (RFC 1918).
2. **Shared address space:** `100.64.0.0/10`, from `100.64.0.0` to `100.127.255.255` (RFC 6598). It is for the link between a provider's carrier-grade NAT (**CGNAT**) and its customers. It must not cross provider boundaries. Do not use it as your own LAN range.
3. **Never forwarded beyond the link:** `169.254.0.0/16` (link-local) and `255.255.255.255` (limited broadcast).
4. **Never leaves the host:** `127.0.0.0/8` (loopback).
5. **This network:** `0.0.0.0/8`. The single address `0.0.0.0` is the source a host uses before it has an address. In a routing table, `0.0.0.0/0` is the default route.
6. **Documentation:** `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` (RFC 5737). For examples only.
7. **Benchmarking:** `198.18.0.0/15`, for testing network equipment (RFC 2544).
8. **Protocol assignments:** `192.0.0.0/24` holds small special entries, for example `192.0.0.8` (a dummy address) and `192.0.0.9` (an anycast address for port control).
9. **Deprecated:** `192.88.99.0/24`, once used by 6to4 relays.
10. **Reserved:** `240.0.0.0/4` (RFC 1112), the old "class E".

**Multicast**, `224.0.0.0/4`, has its own registry. One packet to such an address reaches a group of receivers. `224.0.0.0/24` stays on the local link, `239.0.0.0/8` is for use inside an organisation, and `233.252.0.0/24` is for documentation ([topic 40](#40-multicast-broadcast-anycast)).

> **Diagram:** `d33-space` — Most Special Space Is at the Two Ends and the Top. Positions of the special blocks along the first octet, 0 to 255.

A router should drop packets with impossible source or destination addresses, such as `127.x` arriving from a cable. They are called **martians**. A border firewall often drops private and other non-public sources arriving from the Internet ([topic 80](#80-ddos-and-network-attacks)).

#### From Classes to CIDR

1. The first design had fixed sizes, chosen by the first bits of the address. **Class A** (first bit `0`): 128 networks of 16,777,216 addresses. **Class B** (`10`): 16,384 networks of 65,536. **Class C** (`110`): 2,097,152 networks of 256.
2. Addresses starting `1110` became multicast (class D). Those starting `1111` stayed reserved (class E).
3. A firm with 2,000 machines found class C too small and class B far too big. Class B was running out, and routing tables grew fast.
4. **CIDR** (1993, restated in RFC 4632) removed the classes. Every block carries its own prefix length, so blocks can be any power of two and neighbours can be summarised.
5. Old words survive. When someone says "a class C", they usually mean a `/24`. Say `/24`.

#### Who Hands Out Addresses, and Why IPv4 Ran Out

1. **IANA** gives large blocks to five **Regional Internet Registries** (RIRs): AFRINIC, APNIC, ARIN, LACNIC and RIPE NCC.
2. An RIR gives blocks to **Local Internet Registries**, mostly providers. Providers give addresses to their customers.
3. To **allocate** is to give space that will be handed on. To **assign** is to give it to the end user.
4. This hierarchy exists partly so that routes can be aggregated: customers' blocks sit inside their provider's block.
5. 32 bits give 4,294,967,296 addresses, and the special blocks reduce what is usable.
6. IANA gave out its last general `/8` blocks on 3 February 2011. The RIRs reached their final blocks at different times: APNIC in April 2011, RIPE NCC in September 2012, ARIN in September 2015.
7. Networks now get space by waiting for returned blocks or by transfer from another holder. In a sale reported in 2011, Microsoft paid US$7.5 million for 666,624 addresses.
8. NAT and CGNAT stretch IPv4. IPv6 ([topic 37](#37-ipv6-addressing-in-depth)) ends the shortage.

#### An Address Plan for Lantern Cycles

Today's live plan stays as it is. It records each block once, with its owner.

```text
Site            Block              Use                    VLAN
Harbour Street  192.168.10.0/24    staff                   10
Harbour Street  192.168.20.0/24    guests                  20
Harbour Street  192.168.40.0/24    cameras                 40
Harbour Street  192.168.50.0/24    tills                   50
Mill Lane       192.168.30.0/24    workshop (VLSM above)
Between sites   10.8.0.0/24        VPN tunnel
Quayside        10.20.0.0/16       hosting private
Quayside        10.20.1.0/24       web servers
Quayside        10.20.2.0/24       database
```

The weak point: the workshop's `30` sits between the shop's numbers, so no exact summary describes the shop alone. If Lantern Cycles renumbers one day, or opens a third shop, give each site its own second number. Then the third number can repeat the VLAN ID everywhere. This is a proposal, not the live network.

```text
Harbour Street  10.31.0.0/16   staff 10.31.10.0/24   guests 10.31.20.0/24   tills 10.31.50.0/24
Mill Lane       10.32.0.0/16   staff 10.32.10.0/24
Next site       10.33.0.0/16
Hosting         10.20.0.0/16   (unchanged)
```

> **Diagram:** `d33-plan` — One Block per Site Makes One Route per Site. The private range splits by site first, then by purpose.

#### When to Use It & How to Approach Problems with It

1. **"Size these subnets."** Add the gateway, take the next power of two that holds devices plus 2, sort, place largest first.
2. **"Summarise these routes."** Compare bits, then check for gaps and alignment. Say whether the answer is exact or covering.
3. **"Traffic for some addresses loops."** Look for a summary without a discard route. Use `traceroute` and watch for two addresses taking turns.
4. **"The VPN connects, but one subnet is unreachable."** Run `ip route get` on the failing address and compare both sides for overlap.
5. **"What is this address?"** Check the special blocks before you treat it as public.
6. **Recipe:** count → size → sort → place → record → summarise → add the discard route.

- **Strength — Little waste.** VLSM fits each block to its group.
- **Strength — Small routing tables.** One route per site survives growth inside the site.
- **Weakness — Plans age.** A group that outgrows its block must move or get a second block.
- **Best Practice — Leave gaps on purpose.** Keep a free block beside each one that is likely to grow.
- **Anti-Pattern — Next free address.** Handing out blocks in the order people ask leaves holes and breaks summaries.

> **Key idea**
>
> Plan from the top down: site, then purpose. Allocate from the largest down: then nothing has a hole.

> **Tip**
>
> Before you add a summary, ask: "What happens to a packet for an address inside it that nobody uses?"

> **Warning**
>
> A longer route for a part of your own LAN is accepted without complaint. From that moment your router sends those replies somewhere else.

> **Interview**
>
> "Can `192.168.1.0/24` to `192.168.4.0/24` be one `/22`?" No. A `/22` starts on a multiple of 4 in the third number, so `1` to `4` crosses a boundary.

### Questions

1. Fit five hosting groups into one /22

Quayside gives Lantern Cycles `10.20.4.0/22` for new work. Each group also needs a gateway address. The requests arrived in this order.

```text
management   12 machines
staging     300 machines
backups     100 machines
monitoring   50 machines
test        200 machines
```

#### 1. Serve in Order of Request **Runs out early**

It feels fair to give each group the next block as it asks. Each block must start on a multiple of its size, and this attempt only moves forward.

1. Management needs 13 addresses: a `/28`. It takes `10.20.4.0` to `10.20.4.15`.
2. Staging needs 301: a `/23`. It can start only at `.4.0` or `.6.0`, so it takes `10.20.6.0` to `10.20.7.255`.
3. Backups need a `/25`, and nothing is left after `10.20.7.255`.
4. A hole of 496 addresses (`.4.16` to `.5.255`) sits unused behind you.

#### 2. Sort and Place Largest First **Fits, 48 spare**

Recognise VLSM: different sizes in one block. Write the sizes, sort them and place them.

```text
staging     301  /23  10.20.4.0   to 10.20.5.255
test        201  /24  10.20.6.0   to 10.20.6.255
backups     101  /25  10.20.7.0   to 10.20.7.127
monitoring   51  /26  10.20.7.128 to 10.20.7.191
management   13  /28  10.20.7.192 to 10.20.7.207
free              48  10.20.7.208 to 10.20.7.255
```

1. Total used: `512 + 256 + 128 + 64 + 16 = 976` of 1,024.
2. The free 48 are a `/28` at `.208` and a `/27` at `.224`.
3. One route, `10.20.4.0/22`, still covers all five groups.

> **Interactive animation:** `t33-q-fit`

2. Summarise four neighbouring blocks

A router has routes to `192.168.1.0/24`, `192.168.2.0/24`, `192.168.3.0/24` and `192.168.4.0/24`, all through the same next hop. Shorten the list.

#### 1. Four Blocks, So One /22 **Wrong boundary**

Four `/24` blocks make a `/22` only if they start on a multiple of 4. These start at 1.

1. `192.168.0.0/22` covers `0` to `3`. It misses `192.168.4.0/24` and adds `0`.
2. `192.168.4.0/22` covers `4` to `7`. It misses `1` to `3`.

#### 2. Cut at the Boundaries **Three exact routes**

Walk from the first block. At each start, take the largest block that begins there and does not pass the end.

1. At `1`: only a `/24` can start on an odd number. Take `192.168.1.0/24`.
2. At `2`: a `/23` can start here, covering `2` and `3`. Take `192.168.2.0/23`.
3. At `4`: a `/22` would reach `7`, past the end. Take `192.168.4.0/24`.

#### 3. Cover with One Prefix **One route, four extras**

`1` is `001` and `4` is `100`: the third octets share only five leading bits (`00000`). So the smallest single prefix is `192.168.0.0/21`, from `0` to `7`. It adds `0`, `5`, `6` and `7`, which is 1,024 addresses you do not have. Use it only if nothing else owns them, and discard them at the router that announces it.

> **Interactive animation:** `t33-q-summary`

3. Follow the TTL

A practice network copies the hosting side. Router `up` sends `10.20.0.0/16` to router `site`. `site` has `10.20.1.0/24` connected and a default route back to `up`. A PC behind `up` reports that some addresses fail.

```text
# On the PC
ping -c 2 10.20.9.9
From 192.0.2.9 icmp_seq=1 Time to live exceeded
From 192.0.2.9 icmp_seq=2 Time to live exceeded
traceroute -n -q 1 -m 8 10.20.9.9
 1  198.51.100.1  0.022 ms
 2  192.0.2.9  0.013 ms
 3  198.51.100.1  0.006 ms
 4  192.0.2.9  0.006 ms
 5  198.51.100.1  0.006 ms
 6  192.0.2.9  0.007 ms
 7  198.51.100.1  0.007 ms
 8  192.0.2.9  0.008 ms
```

`10.20.1.11` answers ping normally. What is wrong, and what is the fix?

#### 1. Suspect the Far Server **Never reached**

The destination does not exist, so the server is not the cause. The traceroute never leaves two routers. A working path would not repeat an address.

#### 2. Follow the Two Route Tables **A routing loop**

Two addresses taking turns means each router thinks the other one is the way.

1. `198.51.100.1` is `up`. It matches `10.20.0.0/16` and sends the packet to `site`.
2. `site` has no route for `10.20.9.9` except the default, so it sends it back to `up`.
3. Every router lowers the TTL by 1. When it reaches 0, the packet is dropped with "Time to live exceeded".
4. A capture on `site`, for one ping sent with `-t 6`, sees the same packet cross that cable with TTL 5, 4, 3, 2 and 1.
5. **Fix:** give `site` a discard route for its whole summary.

```bash
# On site
ip route add unreachable 10.20.0.0/16
# On the PC
ping -c 2 10.20.9.9
# PING 10.20.9.9 (10.20.9.9) 56(84) bytes of data.
# From 192.0.2.9 icmp_seq=2 Destination Host Unreachable
# ...
# 2 packets transmitted, 0 received, +1 errors, 100% packet loss, time 1021ms
traceroute -n -q 1 -m 8 10.20.9.9
# traceroute to 10.20.9.9 (10.20.9.9), 8 hops max, 60 byte packets
#  1  198.51.100.1  0.021 ms
#  2  192.0.2.9  0.009 ms !H
```

The `!H` means "host unreachable". Only one of the two pings shows an error here: routers limit how often they send ICMP errors ([topic 34](#34-icmp-in-depth)).

> **Interactive animation:** `t33-q-loop`

4. A new VPN makes the laptop deaf

Chen connects the shop router to a partner who also uses `192.168.10.0/24`. The VPN software tries to add routes for the partner. Just after, Asha's laptop can reach neither the router nor the website. Here the shop's provider router stands in for the tunnel.

```text
# On the shop router
ip route add 192.168.10.0/24 via 198.51.100.1
RTNETLINK answers: File exists
ip route add 192.168.10.0/27 via 198.51.100.1
ip route add 192.168.10.32/27 via 198.51.100.1
ip route get 192.168.10.37
192.168.10.37 via 198.51.100.1 dev wan0 src 198.51.100.7 uid 0
# On the laptop
ping -c 2 -W 1 192.168.10.1
2 packets transmitted, 0 received, 100% packet loss, time 1029ms
```

#### 1. Blame the Laptop **Laptop unchanged**

The laptop is the device that fails, but nothing changed on it. Its ping to the router leaves on the same cable as before. The reply is what goes astray.

#### 2. Ask Where the Router Sends the Reply **Longer route won**

1. The connected route is `192.168.10.0/24`. The router refused a second `/24`.
2. The `/27` routes are longer, so they beat the `/24` for the addresses `.0` to `.63`.
3. The laptop is `.37`, inside `.32/27`. Its replies now go out of `wan0`. The website fails too, because those replies take the same wrong turn.
4. A printer at `.50` is cut off as well. The till at `.20` is inside `.0/27`, so it is also lost.
5. **Fix now:** delete the two `/27` routes. `ip route get 192.168.10.37` then shows `dev lan0` again.
6. **Fix properly:** one side renumbers to a free block. If neither can, translate the partner's addresses with NAT to a block that nobody uses ([topic 36](#36-nat-in-depth)).

---

<a id="37-ipv6-addressing-in-depth"></a>

## 37. IPv6 Addressing and Header in Depth

### Theory

- **Basic header** `40 bytes, fixed` <!-- great -->
- **Minimum link MTU** `1280 bytes` <!-- ok -->
- **Who fragments** `the source only` <!-- great -->
- **A LAN** `/64` <!-- great -->

This topic takes apart an IPv6 packet and an IPv6 address. You already know from [IPv6 basics](#13-ipv6-basics) that an address has 128 bits, a LAN uses a `/64`, and every interface has a link-local address. Here you read the header field by field, do the prefix maths, and predict which address a host will use.

1. **The basic header never changes size.** It is always 40 bytes. Anything optional goes in a separate **extension header** after it.
2. **Routers do not fragment.** A packet that is too large for the next link is dropped, and the sender is told the right size.
3. **Every link carries at least 1280 bytes.** A sender that never goes above 1280 never has a size problem.
4. **The first bits of an address give its type.** They also tell you how far a packet to it may travel.
5. **One address has many spellings but one standard short form.** Compare addresses in that form.
6. **A host chooses among its own addresses by fixed rules**, not at random.

#### The 40-Byte Header, Field by Field

1. **Version** (4 bits): always `6`.
2. **Traffic Class** (8 bits): 6 bits of **DSCP** (which service class the packet asks for) and 2 bits of **ECN** (congestion marking). Devices on the path may change it.
3. **Flow Label** (20 bits): a number the sender gives to all packets of one flow, such as one TCP connection. `0` means unlabelled. Network devices can use it with the two addresses to keep a flow on one path. It has no protection and may be changed, so nothing may trust it for security.
4. **Payload Length** (16 bits): the number of bytes **after** the 40-byte header, extension headers included. The maximum is 65,535.
5. **Next Header** (8 bits): what follows. It uses the same numbers as the IPv4 Protocol field: TCP `6`, UDP `17`. ICMPv6 is `58`.
6. **Hop Limit** (8 bits): each router takes off 1. At 0 the router drops the packet and reports "Time Exceeded". Linux starts at 64.
7. **Source** and **Destination** (128 bits each): 32 of the 40 bytes are addresses.

> **Diagram:** `d37-header` — The IPv6 Header Is Always 40 Bytes. Version, class and flow label → length, next header, hop limit → two addresses.

The lab cannot send IPv6, so the bytes of this packet were **written by hand** into `syn.hex`. They describe the first packet of a TCP connection from Asha's laptop to the website. The decoding by `tshark` is real. Run on Asha's laptop:

```bash
text2pcap -q syn.hex syn.pcap; tshark -r syn.pcap -O ipv6 2>/dev/null | head -20
# ...
# Internet Protocol Version 6, Src: 2001:db8:a:0:200:5eff:fe00:5337, Dst: 2001:db8:10::10
#     0110 .... = Version: 6
# ...
#     .... 0001 1010 0010 1011 0011 = Flow Label: 0x1a2b3
#     Payload Length: 40
#     Next Header: TCP (6)
#     Hop Limit: 64
# ...
```

`Payload Length: 40` is the TCP header with its options. The whole IPv6 packet is `40 + 40 = 80` bytes.

What the [IPv4 header](#32-ipv4-header-fragmentation-mtu) has and IPv6 does not:

1. **No header checksum.** Routers no longer recompute one at every hop. Instead the upper layer must check the addresses: TCP, UDP and ICMPv6 include both IPv6 addresses in their checksum. So a UDP checksum is **mandatory** (tunnels have a narrow exception).
2. **No header length field.** The basic header has one size.
3. **No identification, flags or fragment offset.** These moved to the Fragment header.
4. **No options field.** Options moved to extension headers.
5. **No broadcast address** to put in the destination. Multicast does that job.

#### Extension Headers

An **extension header** carries optional information. It sits between the 40-byte header and the upper layer (TCP, UDP and so on). Each header names the one after it in its own Next Header field, so the headers form a chain.

1. **Hop-by-Hop Options** (`0`): for devices on the path. It may only come directly after the IPv6 header.
2. **Destination Options** (`60`): options for the receiver.
3. **Routing** (`43`): a list of places to visit. The old type 0 (free source routing) is deprecated.
4. **Fragment** (`44`): 8 bytes, used when the source splits a packet.
5. **AH** (`51`) and **ESP** (`50`): the two IPsec headers, for authentication and encryption.
6. `59` means "No Next Header": nothing follows.

> **Diagram:** `d37-chain` — Each Header Names the Next One. IPv6 (next = 0) → Hop-by-Hop (next = 44) → Fragment (next = 17) → UDP.

The rules for the chain:

1. Recommended order: Hop-by-Hop, Destination Options, Routing, Fragment, AH, ESP, Destination Options, upper layer. Receivers must still accept other orders (except Hop-by-Hop).
2. Each extension header is a multiple of 8 bytes long.
3. Nodes on the path leave these headers alone. Hop-by-Hop is the exception, and since RFC 8200 a router only looks at it if it is configured to. It must not drop a packet just because that header is there.
4. A node that does not know a Next Header value drops the packet and sends an ICMPv6 "Parameter Problem".
5. For an unknown **option**, its first two bits say what to do: skip it, or drop the packet (with or without reporting).

```text
To find the TCP or UDP header, walk the chain:

  read Next Header → is it an extension header? → jump over it → read its Next Header → repeat
```

> **Warning**
>
> Do not build anything that needs extension headers to cross the Internet. Measurements from 2014 and 2015 (RFC 7872) found that many paths drop them: packets with a Fragment header were lost on roughly 30 to 39% of the paths tested. The data is old, but the advice stands.

A firewall or `tcpdump` filter that only looks at the first Next Header can miss TCP hidden behind an extension header. `tcpdump 'ip6 protochain 6'` follows the chain to find TCP.

#### No Router Fragmentation and the 1280-Byte Minimum

The **MTU** is the largest packet a link can carry. The **path MTU** is the smallest MTU on the whole way.

1. Every IPv6 link must have an MTU of at least **1280**. If a link cannot, the layer below IPv6 must split and rejoin the frames itself. IPv4 only demands that routers can forward 68 bytes.
2. A receiver must be able to reassemble at least **1500** bytes.
3. A sender starts by assuming the MTU of its own first link.
4. A router that cannot forward a packet drops it and sends ICMPv6 **Packet Too Big** (type 2). The message carries the MTU of the next link.
5. The sender lowers its path MTU for that destination. This is **Path MTU Discovery**. It ignores a value below 1280, and waits at least 5 minutes (10 recommended) before trying a larger size again.
6. Only the **source** may fragment. It adds a Fragment header with an offset (counted in units of 8 bytes), an `M` ("more fragments") bit and a 32-bit identification.

Take a UDP datagram with 2000 bytes of data. With its 8-byte UDP header that is 2008 bytes, and the link MTU is 1500.

```text
room per fragment   1500 − 40 (IPv6) − 8 (Fragment header) = 1452
round down to 8     1448
fragment 1          offset    0   1448 bytes   M = 1
fragment 2          offset 1448    560 bytes   M = 0      (offset field 1448 / 8 = 181)
```

> **Diagram:** `d37-frag` — The Source Cuts 2008 Bytes Into Two Fragments. 2008 bytes → 1448 + 560, each with its own IPv6 and Fragment header.

Here are those two fragments, again written by hand and decoded for real on Asha's laptop:

```bash
text2pcap -q frag.hex frag.pcap; tshark -r frag.pcap -T fields -e frame.len -e _ws.col.Info 2>/dev/null
# ...
# 1510    IPv6 fragment (off=0 more=y ident=0x5a17c0de nxt=17)
# 622     51515 → 9999 Len=2000
```

The first column is the frame length. `1510` is the 14-byte Ethernet header, 40 of IPv6, 8 of Fragment header and 1448 of data. `nxt=17` says that UDP follows. On the last fragment `tshark` rejoins the pieces and shows the whole UDP datagram. If a piece is still missing after **60 s**, the receiver throws the whole datagram away. Overlapping fragments are also discarded.

> **Interactive animation:** `t37-pmtu`

1. TCP normally avoids fragments. It picks a segment size from the path MTU: `MTU − 40 − 20`, so `1440` at 1500 bytes and `1220` at 1280.
2. With `ping`, the largest data size that fits is `MTU − 48`: `1452` at 1500, `1232` at 1280.
3. If a firewall drops Packet Too Big, you get a **black hole**: small packets work, large ones vanish. [Path MTU black holes and MSS clamping](#32-ipv4-header-fragmentation-mtu) are covered with IPv4.

These forms are for a machine with IPv6. They were not run here:

```bash
ping -6 -M do -s 1452 2001:db8:10::10      # exactly 1500 bytes, never fragmented
tracepath -6 2001:db8:10::10               # reports the path MTU on the way
```

#### Address Types, Scopes and Special Ranges

There are three kinds of destination. **Unicast** names one interface. **Multicast** names a group, and all members get a copy. **Anycast** is one address on several machines, and routing delivers to the nearest one. An anycast address looks exactly like a unicast one.

1. `::` (unspecified): "I have no address yet". Only ever a source.
2. `::1/128` (loopback): this machine. It never leaves it.
3. `fe80::/10` (link-local): one link only. Routers must not forward it.
4. `fc00::/7` (**unique local**, ULA): private addresses for your own sites. Not routed on the Internet.
5. `ff00::/8` (multicast).
6. Everything else is global unicast by format. Today it is handed out only from `2000::/3`.

> **Diagram:** `d37-types` — The First Bits Decide the Type. 000…1 loopback, 001 global, 1111 110 unique local, 1111 1110 10 link-local, 1111 1111 multicast.

**Unique local, done properly.** In practice it starts with `fd`. The next 40 bits are a **Global ID** that must be random, so that two networks that are later joined very rarely collide. Then come 16 bits of subnet and 64 bits of interface ID. On Asha's laptop:

```bash
echo "fd$(openssl rand -hex 5)"
# fd306462d69f
```

Written as a prefix, that is `fd30:6462:d69f::/48`. Your value will differ. A hand-picked `fd00::/48` breaks the rule.

**Multicast** addresses are built as `ff`, 4 flag bits, 4 **scope** bits, then a group number. The scope is the second hex digit after `ff`: `1` same interface, `2` link, `5` site, `8` organisation, `e` global.

```text
ff02::1        all nodes on the link          ff02::2      all routers on the link
ff02::fb       mDNS (local name lookup)       ff02::1:2    DHCPv6 servers and relays
ff02::1:ffXX:XXXX   solicited-node: the last 24 bits of a unicast address

on Ethernet: 33:33 + the last 4 bytes      ff02::1 → 33:33:00:00:00:01
```

The solicited-node group is how [Neighbor Discovery](#38-ipv6-ndp-slaac-dhcpv6) asks for a neighbour without disturbing everyone. More on groups is in [multicast and anycast](#40-multicast-broadcast-anycast).

Other ranges you meet in logs and rules:

1. `::ffff:0:0/96`: an IPv4 address written inside IPv6, such as `::ffff:192.0.2.1`. Programs see IPv4 peers this way.
2. `64:ff9b::/96`: used by [translation between IPv6 and IPv4](#39-dual-stack-and-transition).
3. `2001:db8::/32` and `3fff::/20`: documentation only. Filter them in real networks.
4. `2002::/16`: 6to4, an old tunnelling method.
5. `100::/64`: discard only.
6. `fec0::/10` (site-local) and `::/96` (IPv4-compatible): deprecated. Do not use them.

#### The Canonical Text Form

RFC 5952 gives every address one standard spelling. Software should print it, and must accept any legal form.

1. Drop leading zeros in each group (`0000` becomes `0`).
2. Use `::` to shorten as much as possible.
3. Never use `::` for a single zero group.
4. The longest run of zero groups wins. In a tie, the first one.
5. Lower case.

```text
written                                      canonical
2001:0DB8:0000:0000:0008:0800:200C:417A      2001:db8::8:800:200c:417a
2001:db8:0000:0001:0001:0001:0001:0001       2001:db8:0:1:1:1:1:1       one zero group stays 0
2001:0000:0000:0001:0000:0000:0000:0001      2001:0:0:1::1              the longer run wins
::ffff:c000:0201                             ::ffff:192.0.2.1           IPv4-mapped form
```

Writing around the address:

1. A prefix is `address/length`. In it you may drop leading zeros, never trailing ones: `2001:db8:0:cd30::/60` is right, `2001:db8:0:cd3::/60` is a different network.
2. With a port, use brackets: `[2001:db8:10::10]:443`.
3. A link-local address needs a **zone**, the interface it belongs to: `fe80::200:5eff:fe00:5301%eth0`.
4. To expand `::`, subtract the groups you can see from 8.

Reverse DNS does not use the short form. It writes all 32 hex digits backwards, one per label, under `ip6.arpa`:

```bash
dig -x 2001:db8:10::10 +noall +question
# ;0.1.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.1.0.0.8.b.d.0.1.0.0.2.ip6.arpa. IN PTR
```

#### Interface Identifiers

The last 64 bits of a unicast address are the **interface ID**. There are several ways to make one.

1. **Modified EUI-64**: built from the MAC address. Split the MAC in half, insert `ff:fe`, and flip the bit with value `02` in the first byte. The till's `00:00:5e:00:53:20` gives `fe80::200:5eff:fe00:5320`. An `ff:fe` in the middle of an ID is the tell-tale sign.
2. The problem: the same ID follows the device to every network, so it can be tracked.
3. **Stable opaque ID** (RFC 7217): a scrambling function of the prefix, the interface, a network ID, a retry counter and a secret. It stays the same on one network and differs on the next. It is the recommended default.
4. **Temporary address** (RFC 8981, "privacy extensions"): a random ID used for outgoing connections, in addition to the stable one. By default it is preferred for 1 day and valid for 2 days.
5. **Set by hand**, such as `::1` on a router or `::10` on a server. Easy to read and to put in DNS.

```text
ID from                 same after reboot?   same on another network?   shows the MAC?
EUI-64                  yes                  yes                        yes
stable opaque           yes                  no                         no
temporary               no                   no                         no
```

The Linux kernel by itself still uses EUI-64 and makes no temporary addresses. Your distribution or network manager may change that, so look rather than assume. Not run here:

```bash
sysctl net.ipv6.conf.eth0.addr_gen_mode    # 0 EUI-64, 2 or 3 stable opaque
sysctl net.ipv6.conf.eth0.use_tempaddr     # 0 off, 1 on (prefer stable), 2 on (prefer temporary)
ip -6 addr show dev eth0 temporary         # only the temporary addresses
```

#### Prefix Sizes and Subnetting Maths

The number of `/64` networks in a prefix is `2^(64 − length)`.

```text
/48  → 65,536 networks      /56  → 256 networks      /64  → 1 network
/52  →  4,096 networks      /60  →  16 networks      /127 → 2 addresses
```

1. A provider gives a site much more than one `/64`. A `/48` or a `/56` is common. The rules do not force either.
2. A LAN is a `/64`, however few devices it has. SLAAC on Ethernet needs it.
3. **Cut on nibble boundaries.** A nibble is 4 bits, one hex digit. Prefix lengths 48, 52, 56, 60 and 64 each end between two digits, so you can read a block off the address.
4. In a `/48`, the 4th group is the subnet number: `0000` to `ffff`.
5. Link between two routers: a **`/127`**, which has exactly two addresses. It stops packets bouncing between the routers and keeps the neighbour table from filling with unused addresses. Do not use the all-zero interface ID, or the highest 128 IDs of the `/64`.
6. An address with a `/64` on it does not by itself mean "these neighbours are on my link". A host learns that from a router advertisement, unlike IPv4 with its mask.

> **Diagram:** `d37-subnet` — Each Hex Digit Splits a Block Into 16. /48 → 16 × /52 → 256 × /56 → 4,096 × /60 → 65,536 × /64.

```text
Quayside Hosting          2001:db8:10::/48
website's network         2001:db8:10::/64          holds 2001:db8:10::10
first /56                 2001:db8:10:0000::/56     subnets 0000 to 00ff
second /56                2001:db8:10:0100::/56     subnets 0100 to 01ff
router link               2001:db8:10:ffff::a/127   the two ends are ::a and ::b
```

> **Tip**
>
> Plan in whole hex digits. "Digit 1 of the subnet number is the building, digit 2 the floor" can be read at a glance. A `/61` cannot.

#### Choosing an Address: Source and Destination Selection

A dual-stack host often has several possible pairs of addresses. RFC 6724 gives the order. First it picks, for each destination, a **source** address. The main rules, in order:

1. The destination itself, if it is one of your addresses.
2. A matching **scope**: a link-local destination gets a link-local source, a global one gets a wider source.
3. Not deprecated (an address past its preferred lifetime).
4. An address on the outgoing interface.
5. A matching **label**. A label marks a family of addresses, so that ULA goes with ULA.
6. A temporary address over a stable one.
7. The longest shared prefix with the destination.

Then it sorts the **destinations**: usable ones first, then matching scope, matching label, and higher **precedence** (a preference number for each range).

```text
range              precedence (RFC 6724)   label    newer RFC 10076
::1/128                  50                  0       unchanged
::/0 (ordinary IPv6)     40                  1       unchanged
::ffff:0:0/96 (IPv4)     35                  4       precedence 20
2002::/16 (6to4)         30                  2       precedence 5
fc00::/7 (ULA)            3                 13       precedence 30; your own ULA ranges 45
```

1. So a normal global IPv6 address is preferred over IPv4.
2. Under RFC 6724, a ULA loses to IPv4 when the two compete.
3. RFC 10076 (November 2026) makes a ULA of your own network beat both. It is new: many hosts may still behave the old way.
4. On Linux, the C library sorts the results of a name lookup, and `/etc/gai.conf` can change the table. Any `precedence` line there replaces the whole default list.
5. A program that also uses [Happy Eyeballs](#39-dual-stack-and-transition) races the best candidates, so this order is a preference, not a guarantee.

#### When to Use It & How to Approach Problems with It

1. **Small requests work, large transfers hang?** Think path MTU. Look for Packet Too Big arriving at the sender, and for a firewall that drops it.
2. **A rule matches nothing?** Compare both addresses in canonical form, and check the prefix length against the group boundaries.
3. **The server logs an address you do not know?** Check its range: `temporary` addresses change daily, `::ffff:` means an IPv4 client.
4. **The wrong address is used?** List all addresses with `ip -6 addr`, then ask `ip -6 route get <destination>`, which prints the chosen source.
5. **Planning a site?** One `/64` per network, group by hex digit, `/127` on router links, and write down the plan.
6. **Recipe for reading a packet:** version and length, then walk the Next Header chain, then look at both addresses and name their type.

- **Strength — Simple forwarding.** A fixed header and no fragmentation or checksum work in routers.
- **Strength — Plannable space.** Subnets are all one size, so planning is counting.
- **Weakness — Depends on ICMPv6.** Lose Packet Too Big and large transfers fail.
- **Weakness — Extension headers travel badly.** Many paths drop them.
- **Best Practice — Filter ICMPv6 by type.** Always let error types 1 and 2 through; never drop everything.
- **Anti-Pattern — Sizing a LAN to its hosts.** A `/120` for 30 devices breaks SLAAC and saves nothing useful.

> **Analogy** 🎬
>
> **Picture it — a parcel with a plain label and numbered inserts**
>
> Every parcel has a label of exactly the same size. Extra instructions go in inserts inside, and each says what comes next. No depot ever cuts a parcel: it sends it back with a note, "my door takes 1400". Draw the label, a chain of inserts and one narrow door. The invariant: only the sender ever repacks.

> **Key idea**
>
> IPv6 moves work from the middle of the network to the ends: the sender finds the size, the sender fragments, the ends check the data.

> **Interview**
>
> "Can an IPv6 packet be fragmented?" Yes, by the source only, using a Fragment header. Routers drop it and send Packet Too Big. Then say what happens when a firewall blocks that message.

### Questions

1. Four spellings, one of them a trap

Write A, B and C in canonical form. Then say whether D and E are the same network.

```text
A   2001:0DB8:0000:0000:0008:0800:200C:417A
B   2001:0000:0000:0001:0000:0000:0000:0001
C   2001:db8::1:1:1:1:1
D   2001:db8:a:0030::/64
E   2001:db8:a:3::/64
```

#### 1. Expand, Then Apply the Rules **Count eight groups**

You recognise the drill when a spelling looks unusual. Do not edit the short form in place. Expand it to eight groups first, then shorten from the start.

1. A: lower case, drop leading zeros: `2001:db8:0:0:8:800:200c:417a`. The run of 2 becomes `::`: `2001:db8::8:800:200c:417a`.
2. B: `2001:0:0:1:0:0:0:1`. Runs of 2 and 3. Shorten the 3: `2001:0:0:1::1`.
3. C: 7 groups are visible, so `::` hides 1. Expanded: `2001:db8:0:1:1:1:1:1`. A single zero group is written `0`, so that is the answer.
4. D and E: the fourth group of D is `0030`, which is `30`. In E it is `3`, which is `0003`. They are **different** networks. The till network is E.

> **Interactive animation:** `t37-q-canonical`

2. The upload stalls over IPv6

Asha uploads photos to the website. The page loads, but the upload stops after the start. Suppose one link on the path has an MTU of 1400. This packet was captured at the router's Internet side. It was built by hand for this exercise:

```text
2001:db8:64::1 → 2001:db8:a:0:200:5eff:fe00:5337   ICMPv6 1294 Packet Too Big
    MTU: 1400
    quoted packet: → 2001:db8:10::10, Payload Length 1460, TCP port 443

The same capture on the laptop's side of the router: no such packet ever arrives.
```

#### 1. Blame the Web Server **Ignores the evidence**

Small pages work, so the server is up. Restarting it changes nothing, because the large packets never reach it. A fault that depends on size points at the path.

#### 2. Follow the Packet Too Big **The router drops it**

The pattern "small works, large hangs" plus a Packet Too Big that stops at the router is a classic black hole. Read the message: who sent it, to whom, and what size.

1. The laptop sends full packets: `40 + 1460 = 1500` bytes.
2. NorthLine's router cannot send them into the 1400 link. It drops them and reports `MTU 1400`.
3. The shop router's firewall drops that ICMPv6 message, so the laptop keeps sending 1500.
4. Fix the rule: allow Packet Too Big in, including when it is forwarded. It arrives from an address in the middle of the path, not from the web server.
5. The laptop then sends at most 1400 bytes, a TCP segment of `1400 − 40 − 20 = 1340` data bytes.

The message itself can be decoded on the laptop from the hand-written file:

```bash
text2pcap -q ptb.hex ptb.pcap; tshark -r ptb.pcap 2>/dev/null
# ...
#   1 0.000000000 2001:db8:64::1 → 2001:db8:a:0:200:5eff:fe00:5337 ICMPv6 1294 Packet Too Big
```

The 1294 bytes are 14 of Ethernet and a 1280-byte IPv6 packet. An ICMPv6 error quotes as much of the dropped packet as fits within 1280.

> **Interactive animation:** `t37-q-blackhole`

3. Where does this subnet belong?

Quayside Hosting holds `2001:db8:10::/48`. A log shows a host in `2001:db8:10:2a7::/64`. Which `/52`, `/56` and `/60` contain it? How many `/56` blocks does the `/48` hold, and which two addresses share the `/127` of `2001:db8:10:ffff::a/127`?

#### 1. Convert Everything to Binary **Correct but slow**

You can write all 64 bits and cut them. It works for any length, such as `/61`, but here it is a lot of writing.

#### 2. Read the Hex Digits **One digit per step**

All the lengths asked for are multiples of 4, so each is a number of hex digits. Pad the fourth group to four digits first.

1. Fourth group: `2a7` is `02a7`.
2. `/52` keeps 1 digit (`0`): `2001:db8:10::/52`.
3. `/56` keeps 2 digits (`02`): `2001:db8:10:200::/56`.
4. `/60` keeps 3 digits (`02a`): `2001:db8:10:2a0::/60`.
5. A `/48` holds `2^(56 − 48) = 256` blocks of `/56`.
6. A `/127` leaves 1 bit: the pair is `…:ffff::a` and `…:ffff::b`.

4. Which source address does the laptop use?

Asha's laptop has these addresses on `eth0`, and temporary addresses are preferred. All are in use (not deprecated). The temporary value is made up for this question.

```text
a   fe80::200:5eff:fe00:5337                 link-local
b   2001:db8:a:0:200:5eff:fe00:5337          global, stable
c   2001:db8:a:0:9c3e:41b7:d20a:6f15         global, temporary
d   fd30:6462:d69f:0:200:5eff:fe00:5337      unique local

Destinations:  X = 2001:db8:10::10     Y = fe80::200:5eff:fe00:5301 (router)
               Z = fd30:6462:d69f::50  (a file server)
```

#### 1. Take the Longest Matching Prefix **Skips earlier rules**

It is tempting to compare bits, because routing does. Here prefix length is only the last rule. For X it would pick between `b` and `c` by an accident of bits.

#### 2. Apply the Rules in Order **Scope, label, temporary**

Cross out candidates one rule at a time, and stop when one is left.

1. To X: the scope rule removes `a`. The label rule keeps `b` and `c` (label 1) and drops `d` (label 13). The temporary rule picks **c**.
2. To Y: the destination is link-local, so the scope rule picks **a**.
3. To Z: the scope rule removes `a`. The label rule keeps only `d`, which is ULA like Z. Pick **d**.
4. With temporary addresses off, or set to "prefer stable", X would get `b`.

> **Interactive animation:** `t37-q-source`

---

<a id="39-dual-stack-and-transition"></a>

## 39. Running IPv4 and IPv6 Together

### Theory

- **Head start for IPv6** `250 ms` <!-- great -->
- **NAT64 well-known prefix** `64:ff9b::/96` <!-- ok -->
- **IPv6 inside IPv4** `protocol 41` <!-- ok -->
- **Common blind spot** `IPv6 firewall` <!-- bad -->

IPv4 and IPv6 are two different protocols. A device that speaks only one cannot talk directly to a device that speaks only the other. So for many years the Internet needs ways to run both, or to cross from one to the other. These ways are called **transition mechanisms**. The basics of IPv6 are in [topic 13](#13-ipv6-basics).

1. **There are three tools: run both, wrap, or translate.** Dual stack runs both. A tunnel wraps one protocol inside the other. A translator rewrites one header into the other.
2. **Each address family is a separate network.** IPv4 and IPv6 have their own addresses, routes, firewall rules and faults.
3. **DNS steers the choice.** An `AAAA` answer invites a client to use IPv6. An `A` answer invites it to use IPv4.
4. **Translation needs a place that remembers or computes.** Something in the path must know how to map one side to the other.
5. **Prefer native paths.** Use both protocols directly where you can, translate where you must, and treat old tunnels as history.

> **Analogy** 🎬
>
> **Picture it — a station with two track widths**
>
> A town lays wide new tracks beside its narrow old ones. Most trains can use either. A wide-only train that must reach a narrow-only village stops at a transfer platform, where the passengers change. Draw two tracks and one platform between them. The invariant: a train never runs on the other width, only the passengers cross.

#### Dual Stack: Two Networks on One Cable

**Dual stack** means one device runs IPv4 and IPv6 at the same time.

1. The interface holds an IPv4 address and several IPv6 addresses.
2. The routing table exists twice: `ip route` shows IPv4, and `ip -6 route` shows IPv6.
3. DNS may be asked for two records, `A` and `AAAA`. The question can travel over either protocol.
4. The frame on the wire says which one it carries: EtherType `0x0800` for IPv4, `0x86dd` for IPv6.
5. It saves no IPv4 addresses. Every dual-stack device still needs IPv4, public or behind [NAT](#36-nat-in-depth).

```text
Lantern Cycles shop, dual stack
                  IPv4                     IPv6
Staff LAN         192.168.10.0/24          2001:db8:a::/64
Router            192.168.10.1             2001:db8:a::1
Website           203.0.113.10             2001:db8:10::10
Way out           NAT to 198.51.100.7      no NAT, address kept
```

> **Diagram:** `d39-dual-stack` — Dual Stack Is Two Separate Paths to the Same Name. The laptop asks DNS for both records; IPv4 is rewritten at the router, IPv6 is not.

#### Happy Eyeballs: Choosing Which One to Use

A client with both families must pick one. If it picks a broken IPv6 path and waits for the operating system to give up, the user waits a long time. Linux gives up a TCP connection attempt after about 131 seconds by default. **Happy Eyeballs** (version 2, RFC 8305) avoids that wait by racing.

1. Ask for `AAAA` and `A`. Do not wait for both before starting.
2. If the `A` answer arrives first, wait up to `50 ms` for the `AAAA` answer. This is the **resolution delay**.
3. Sort the addresses, IPv6 usually first, and alternate the families.
4. Start the first attempt. If it has not connected after the **connection attempt delay** (`250 ms` recommended), start the next one without cancelling the first.
5. The first attempt that connects wins. Cancel the others.
6. The attempt delay should not be below `100 ms`, must not be below `10 ms`, and should not be above `2 s`.

```text
t = 10 ms   A answer arrives, start the 50 ms wait
t = 30 ms   AAAA answer arrives, send SYN over IPv6
t = 280 ms  no reply yet (30 + 250), send SYN over IPv4
t = 304 ms  IPv4 SYN-ACK arrives (round trip 24 ms), IPv4 wins
```

> **Diagram:** `d39-eyeballs` — A Dead IPv6 Path Costs a Quarter Second, Not Minutes. SYN over IPv6 gets no reply → 250 ms later SYN over IPv4 → first reply wins.

Version 3 of the algorithm, which also races QUIC and uses newer DNS record types, is still an Internet draft. A program has Happy Eyeballs only if its library implements it. `curl` has an option named `--happy-eyeballs-timeout-ms`. A small script or an old server program may have none.

> **Warning**
>
> Happy Eyeballs hides faults. A broken IPv6 path looks like "a bit slow", so nobody reports it. Test each family on its own and monitor both.

#### Tunnels: Carrying IPv6 Across IPv4

A **tunnel** puts a whole packet inside another packet. It was the way to reach IPv6 when a provider offered only IPv4.

1. **6in4** (RFC 4213) is a tunnel you configure by hand, with a fixed IPv4 address at each end. The outer IPv4 header says protocol `41`, meaning "an IPv6 packet follows". It is not a TCP or UDP port.
2. The outer header costs `20` bytes, so on a 1500-byte path at most `1480` bytes remain. The standard says the default tunnel MTU should be `1280`, the IPv6 minimum.
3. **6to4** (RFC 3056) builds a prefix from your public IPv4 address: `2002:` plus the 32 bits, giving a `/48`. For `198.51.100.7` (hex `c6.33.64.07`) that is `2002:c633:6407::/48`.
4. 6to4 could also use shared public relays at `192.88.99.1`. They failed often, and that part was deprecated in 2015 (RFC 7526). Configured, router-to-router 6to4 was not.
5. **Teredo** (RFC 4380) carries IPv6 inside UDP, to server port `3544`, so that it crosses an IPv4 NAT. Its addresses are in `2001::/32`. Treat it as legacy. It can make an inside host reachable from outside.

> **Diagram:** `d39-tunnel` — A 6in4 Tunnel Wraps the Whole IPv6 Packet in IPv4. Outer IPv4 header with protocol 41, then the original IPv6 header and data.

This packet was **built by hand** as bytes, because this machine cannot send IPv6. The decoding by `tshark` is real. It shows the shop router (`198.51.100.7`) sending the laptop's ping through a tunnel that ends at `192.0.2.2`. Run on Asha's laptop:

```bash
text2pcap -q 6in4.hex 6in4.pcap; tshark -r 6in4.pcap -O ip,ipv6 2>/dev/null
# ...
# Internet Protocol Version 4, Src: 198.51.100.7, Dst: 192.0.2.2
# ...
#     Total Length: 76
# ...
#     Time to Live: 64
#     Protocol: IPv6 (41)
# ...
# Internet Protocol Version 6, Src: 2001:db8:a:0:200:5eff:fe00:5337, Dst: 2001:db8:10::10
# ...
#     Payload Length: 16
#     Next Header: ICMPv6 (58)
#     Hop Limit: 63
# ...
```

Read the sizes: `40` (IPv6 header) `+ 16` (data) `= 56`, and `56 + 20 = 76`. A firewall between the two ends must allow protocol `41`, or the tunnel stays silent.

#### NAT64 and DNS64

Now turn it around: the network is **IPv6-only**, and some servers still have only IPv4. Two parts work together.

1. **DNS64** (RFC 6147) is a resolver feature. If a name has no `AAAA` record, it invents one from the `A` record.
2. **NAT64** (RFC 6146, "stateful NAT64") is a translator. It rewrites IPv6 packets into IPv4 packets and keeps a table, like [NAT](#36-nat-in-depth).
3. They agree on a prefix. The **well-known prefix** is `64:ff9b::/96`. The last 32 bits are the IPv4 address.
4. `203.0.113.20` is `cb.00.71.14` in hex, so the invented address is `64:ff9b::cb00:7114`.
5. The well-known prefix must not stand for private (RFC 1918) addresses. A network can use a prefix of its own instead, with a length of 32, 40, 48, 56, 64 or 96.
6. Connections start from the IPv6 side. Default idle timers are 5 minutes for UDP, 2 hours for established TCP and 60 seconds for ICMP.

> **Diagram:** `d39-nat64` — DNS64 Invents the Address and NAT64 Translates the Packets. Phone asks AAAA → gets 64:ff9b::cb00:7114 → NAT64 sends IPv4 to 203.0.113.20.

The DNS half can be run for real, because DNS questions travel over IPv4 here. In a lab copy, one line was added to the `options` block of the resolver's BIND configuration:

```ini
# named.conf on the resolver, inside options { ... }
dns64 64:ff9b::/96 { };
```

Then, on Asha's laptop:

```bash
dig +noall +answer api.lanterncycles.example A @203.0.113.153
# api.lanterncycles.example. 60 IN      A       203.0.113.20
dig +noall +answer api.lanterncycles.example AAAA @203.0.113.153
# api.lanterncycles.example. 60 IN      AAAA    64:ff9b::cb00:7114
dig +noall +answer www.lanterncycles.example AAAA @203.0.113.153
# www.lanterncycles.example. 300        IN      AAAA    2001:db8:10::10
dig +noall +answer ipv4only.arpa AAAA @203.0.113.153
# ipv4only.arpa.                3600    IN      AAAA    64:ff9b::c000:ab
# ipv4only.arpa.                3600    IN      AAAA    64:ff9b::c000:aa
```

1. `api` had no `AAAA` record, so the resolver made one.
2. `www` has a real `AAAA` record, so nothing was invented.
3. `ipv4only.arpa` is a special name that has only the IPv4 addresses `192.0.0.170` and `192.0.0.171`. A client asks for its `AAAA` to learn which NAT64 prefix is in use (RFC 7050).

A router can also announce the prefix in its advertisement, in the **PREF64** option (RFC 8781). RFC 9872 recommends using that when it is available.

DNS64 changes answers, and DNSSEC exists to detect changed answers. When the client sets the `DO` flag ("send me DNSSEC data") for this signed zone, this resolver does not invent anything:

```bash
dig +dnssec +noall +comments +answer api.lanterncycles.example AAAA @203.0.113.153
# ;; Got answer:
# ;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 41883
# ;; flags: qr rd ra ad; QUERY: 1, ANSWER: 0, AUTHORITY: 4, ADDITIONAL: 1
# ...
```

> **Interactive animation:** `t39-nat64`

#### IPv4-Only Apps on IPv6-Only Networks

DNS64 helps only when a program looks up a name. It fails for a typed **IPv4 literal** such as `http://203.0.113.20/`, for a program that opens only IPv4 sockets, and for a device that uses its own DNS resolver.

1. **464XLAT** (RFC 6877) solves this with two translators. The **CLAT**, on the device or home router, gives apps a private IPv4 address and turns their packets into IPv6. The **PLAT**, at the provider, is a stateful NAT64 that turns them back.
2. The CLAT keeps no connection table: its mapping is computed. The PLAT keeps the state.
3. **IPv6-only** network: no IPv4 at all on the segment.
4. **IPv6-mostly** network: one segment where IPv6-only-capable devices give up IPv4 and older devices keep it.
5. The switch is **DHCPv4 option 108**, "IPv6-only preferred" (RFC 8925). A capable device asks for it. If the server returns it, the device stops asking for IPv4 for a set time (default `1800` s, minimum `300` s). Other devices ignore it and take a lease as usual, see [DHCP](#35-dhcp-in-depth).
6. An IPv6-mostly network needs NAT64, a way to tell clients the prefix, and DNS servers announced in router advertisements.

> **Diagram:** `d39-mostly` — One IPv6-Mostly Segment Serves Two Kinds of Device. Option 108 asked for → IPv6 only, IPv4 through NAT64; not asked for → normal dual stack or IPv4.

#### Firewalling Without NAT

1. IPv6 devices normally have global addresses, and the IETF does not recommend NAT for IPv6. Filtering must be done by a **stateful firewall**: allow replies, refuse new connections from outside.
2. Do not assume a home router does this. Check.
3. Do not drop all ICMPv6. Errors such as **Packet Too Big** must pass, or large transfers hang. Neighbour Discovery must work on each local link, see [topic 38](#38-ipv6-ndp-slaac-dhcpv6).
4. In `nftables`, a table of family `ip` sees only IPv4 and `ip6` only IPv6. Family `inet` sees both. With `iptables` you keep two rule sets, `iptables` and `ip6tables`.

On the shop router, the filter table is `inet` but the NAT table is `ip`. So the filter rules will apply to IPv6 too, and NAT will not:

```bash
nft list ruleset
# table inet filter {
#       chain input {
# ...
#       chain forward {
#               type filter hook forward priority filter; policy drop;
#               ct state established,related accept
#               ct state invalid drop
#               iifname "lan0" oifname "wan0" accept
#               iifname "guest0" oifname "wan0" accept
#               iifname "wan0" counter packets 0 bytes 0 drop
#       }
# }
# table ip nat {
# ...
```

The forward chain already refuses new IPv6 connections from the Internet and still accepts ICMPv6 errors about existing connections (they count as `related`).

**NPTv6** (RFC 6296) swaps one IPv6 prefix for another at the router, one address for one address, with no ports and no table. Its status is *Experimental*. It helps a site keep its inside addresses when the provider's prefix changes. It is **not** a security feature, and it breaks protocols that sign the address or carry it in their data. In the RFC's own example, `fd01:203:405:1::1234` inside becomes `2001:db8:1:d550::1234` outside. The fourth group changes so that transport checksums stay correct.

#### A Migration Path for Lantern Cycles

Move in small steps, and be able to undo each one.

1. **Inventory.** Which devices, apps and provider services handle IPv6? The till and the cameras may not.
2. **Get a prefix.** NorthLine delegates `2001:db8:a::/56`, commonly through [DHCPv6 prefix delegation](#38-ipv6-ndp-slaac-dhcpv6).
3. **Write the firewall rules first.** Include Neighbour Discovery, DHCPv6 and ICMPv6 errors. Add monitoring and logs for IPv6.
4. **Enable staff, then guests**, one `/64` each (`2001:db8:a::/64`, `2001:db8:a:1::/64`). Keep IPv4 running.
5. **Publish `AAAA` only when the service answers on IPv6.** The website has `2001:db8:10::10`. `api` has none yet: test the listener and firewall first.
6. **Later, consider IPv6-mostly on guest Wi-Fi**, where devices are new and turn over often. Leave the cameras on IPv4 until they can change.
7. **Watch the share of traffic** on each family before you remove anything.

#### Symptoms of Broken IPv6

1. **Pages start slowly, then run fine.** An IPv6 path that drops packets, rescued by Happy Eyeballs.
2. **A browser is fine but a script hangs for about two minutes.** The program has no racing and waits for the IPv6 attempt to time out.
3. **Small pages load, large ones hang.** Packet Too Big is being filtered, see [MTU](#32-ipv4-header-fragmentation-mtu).
4. **Only an `fe80::` address.** No usable router advertisement.
5. **A global address but no way out.** Missing default route, firewall, or the provider does not route the prefix.
6. **One app fails on an IPv6-only network.** It uses an IPv4 literal or IPv4-only sockets, and there is no CLAT.
7. **Some users fail, others do not.** A published `AAAA` points to a service that does not listen on IPv6.

These command forms need a machine with IPv6. They were not run here:

```bash
curl -4 -sS -o /dev/null -w '%{remote_ip} %{time_connect}\n' https://www.lanterncycles.example/
curl -6 -sS -o /dev/null -w '%{remote_ip} %{time_connect}\n' https://www.lanterncycles.example/
ip -6 route get 2001:db8:10::10
ping -6 -M do -s 1452 2001:db8:10::10     # 1452 + 8 + 40 = 1500
```

#### When to Use It & How to Approach Problems with It

1. **You have IPv4 services and users, and want IPv6?** Dual stack first.
2. **You are building a new, large network and IPv4 addresses are scarce?** IPv6-mostly or IPv6-only with NAT64.
3. **Only an IPv4 provider?** Ask for native IPv6 before you think of a tunnel.
4. **A fault?** Recipe: name the family (`-4` or `-6`), check DNS for that family, the address, the route, the firewall, then the translator if there is one. Stop at the first step that fails.

- **Strength — Dual stack is simple to reason about.** Each family works on its own and either can carry the traffic.
- **Weakness — Twice the work.** Two address plans, two sets of rules, two kinds of fault.
- **Strength — NAT64 lets a network drop IPv4 inside.** Only the translator needs public IPv4 addresses.
- **Weakness — Translators carry state and exceptions.** IPv4 literals and DNSSEC need special care.
- **Anti-Pattern — Blocking IPv6 by ignoring it.** Hosts have IPv6 on by default. Filter it or manage it.

> **Key idea**
>
> Run both where you can, translate where you must, and test each family separately.

> **Tip**
>
> When you write an IPv4 firewall rule, write the IPv6 rule in the same change.

> **Interview**
>
> "How does an IPv6-only phone reach an IPv4-only server?" DNS64 makes an `AAAA`, NAT64 translates the packets, and a CLAT covers IPv4 literals.

### Questions

1. How long does the first connection take?

```text
The website has both records. The round trip to it over IPv4 is 24 ms.
The IPv6 path is broken: packets vanish and no error comes back.
The A answer reaches the laptop at 10 ms, the AAAA answer at 30 ms.
Resolution delay 50 ms, connection attempt delay 250 ms.
A program without racing tries IPv6 first and gives up after about 131 s.
When is the TCP connection open, with and without Happy Eyeballs?
```

#### 1. Try One, Then the Other **About 131 seconds**

This is what a simple program does. You recognise it by a hang that ends in success. Add up the whole timeout before the second attempt.

1. The `AAAA` answer is there at 30 ms. The program sends the IPv6 SYN.
2. No reply and no error. The program waits about 131 s.
3. Then it tries IPv4, which needs one round trip of 24 ms.
4. The connection opens at about `0.030 + 131 + 0.024 ≈ 131.05 s`.

#### 2. Race the Families **304 ms**

Draw a time line and mark when each attempt starts. The second attempt starts by the clock, not after a failure.

1. At 10 ms the `A` answer arrives. The client waits for `AAAA`, until 60 ms at the latest.
2. At 30 ms the `AAAA` answer arrives. The IPv6 SYN goes out at once.
3. At `30 + 250 = 280` ms there is no reply. The IPv4 SYN goes out, and the IPv6 attempt stays open.
4. At `280 + 24 = 304` ms the IPv4 SYN-ACK arrives. IPv4 wins and the IPv6 attempt is cancelled.
5. If the `AAAA` answer had never come, IPv4 would start at 60 ms and connect at 84 ms.

> **Interactive animation:** `t39-q-eyeballs`

2. DNS64 is on, but the laptop still gets no AAAA

Chen turned DNS64 on at the resolver `203.0.113.153` a moment ago. Asking it directly works. The laptop normally asks the shop router, `192.168.10.1`, which forwards to the resolver. On Asha's laptop:

```text
$ dig +noall +answer api.lanterncycles.example AAAA @203.0.113.153
api.lanterncycles.example. 60  IN AAAA 64:ff9b::cb00:7114

$ dig api.lanterncycles.example AAAA @192.168.10.1
;; flags: qr rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1
;; AUTHORITY SECTION:
lanterncycles.example.  279  IN  SOA  ns1.lanterncycles.example. ...
;; SERVER: 192.168.10.1#53(192.168.10.1) (UDP)
```

#### 1. Blame DNS64 **Already proven fine**

The tempting step is to edit the resolver configuration again. The first command shows that the resolver invents the address. Changing it cannot help the second answer.

#### 2. Read the Cached "No Data" Answer **Old negative answer**

`ANSWER: 0` with an `SOA` record and a counting-down TTL is the shape of a cached "no such data" answer.

1. The router was asked for this `AAAA` before DNS64 was switched on. At that time there was none.
2. It remembers that "no" for the time given by the SOA, at most `300` s here.
3. The TTL shows `279`, so about `279` s remain.
4. Wait, or clear the forwarder's cache. Then it asks the resolver again and gets `64:ff9b::cb00:7114`.
5. Check the number: `cb00:7114` is `203.0.113.20`, the `A` record of `api`.

> **Interactive animation:** `t39-q-cache`

3. IPv6 is about to go live on guest Wi-Fi

These are lines of the shop router's **input** chain (packets for the router itself), from `nft list ruleset`. The policy is `drop`. Chen plans to start sending router advertisements on the guest interface `guest0` tomorrow. What breaks?

```text
type filter hook input priority filter; policy drop;
ct state established,related accept
ct state invalid drop
iifname "lo" accept
iifname "lan0" accept
iifname "guest0" meta l4proto icmp accept
iifname "guest0" udp dport { 53, 67 } accept
iifname "guest0" tcp dport 53 accept
iifname "wan0" counter packets 0 bytes 0 drop
```

#### 1. It Says ICMP Is Accepted **Wrong protocol**

`icmp` is protocol 1, the IPv4 one. ICMPv6 is protocol 58 and is written `ipv6-icmp`. The line does nothing for IPv6.

#### 2. Follow One IPv6 Packet Through **Neighbour Discovery dropped**

Ask which line accepts each packet the router must receive.

1. A guest asks "what is your MAC?" with a Neighbor Solicitation. No line matches: dropped.
2. The router asks the same about a guest. The guest's answer is an incoming packet: dropped too.
3. So the guest can get an address and a default route from the advertisement, yet traffic cannot flow back.
4. DHCPv6 (UDP port `547`) would also be dropped. `67` is DHCPv4.
5. Browsers fall back to IPv4, so the fault may go unnoticed.

```bash
# on the shop router
nft insert rule inet filter input iifname "guest0" meta l4proto ipv6-icmp accept
nft insert rule inet filter input iifname "guest0" udp dport 547 accept
nft list chain inet filter input
# table inet filter {
#       chain input {
#               type filter hook input priority filter; policy drop;
#               iifname "guest0" udp dport 547 accept
#               iifname "guest0" meta l4proto ipv6-icmp accept
# ...
```

The same care applies on the provider side (`wan0`): router advertisements, neighbour messages and, for prefix delegation, UDP port `546` must get in. Use `insert`, which puts a rule at the top. `add` puts it at the end, after the final `drop`, where nothing reaches it.

> **Interactive animation:** `t39-q-guest`

4. Which design for a busy guest network?

Lantern Cycles plans a new guest network. Assume public IPv4 is scarce there and IPv6 works from the provider. Visitors bring phones of mixed age, and one rented card reader app connects to a fixed IPv4 address. Choose between dual stack, IPv6-only with NAT64, and IPv6-mostly.

#### 1. IPv6-Only With DNS64 and NAT64 **Breaks the literal**

It looks clean: one address family to run. Test it against the facts first.

1. The card reader uses an IPv4 literal, so DNS64 never sees a name.
2. Without a CLAT on that device, the connection fails.
3. Old phones that cannot work IPv6-only get nothing useful.

#### 2. Plain Dual Stack **Works, uses IPv4**

Every device works as before and new ones use IPv6. The cost is that every visitor still takes an IPv4 lease, and you keep both families fully managed.

#### 3. IPv6-Mostly **Each device fits**

Look for mixed devices that you do not control: that is the case it was made for.

1. Devices that ask for option 108 and get it run IPv6-only, with a CLAT where they have one.
2. Devices that do not ask keep a normal IPv4 lease, so the card reader and old phones work.
3. You must run NAT64, announce the prefix and DNS servers, and test a capable device with the literal address.
4. If that extra machinery is more than the shop can maintain, choose dual stack. A small shop with enough private IPv4 behind NAT usually should.

---

<a id="unit-7"></a>

## Unit 7 — Transport in Depth

TCP's machinery for reliability, flow and congestion control, what happens in router queues, QUIC, and the maths that decides how fast a connection can go.

---

<a id="53-congestion-control"></a>

## 53. Congestion Control: Slow Start to CUBIC

### Theory

- **Initial window** `10 segments` <!-- great -->
- **Cut after a loss** `Reno × 0.5, CUBIC × 0.7` <!-- ok -->
- **Price of a full queue** `104 → 140 ms round trip` <!-- bad -->

**Congestion** happens when packets reach a link faster than it can send them. They wait in a queue. When the queue is full, they are dropped. **Congestion control** is how a TCP sender finds a speed the path can carry, without being told what that speed is.

1. **The sender keeps a congestion window (`cwnd`).** It is the most data the sender lets itself have unacknowledged.
2. **The send limit is the smaller of two windows.** One protects the receiver, one protects the network.
3. **Acknowledgements (ACKs) are the clock.** Data leaving the network allows new data to enter.
4. **The window grows while nothing goes wrong** and shrinks when a loss shows that it grew too far.
5. **The rules run in the sender only.** To change how a download behaves, you change the server.

#### Why It Exists: the 1986 Collapse and Two Windows

A sender that answers loss by sending the same data again, at the same speed, adds load to a network that is already full. The result is **congestion collapse**: busy links and very little useful data.

1. In October 1986 throughput between two Berkeley sites, 400 yards apart, fell from 32 kbit/s to 40 bit/s.
2. Van Jacobson and colleagues added congestion control to the hosts. Senders now slow down when packets are lost.
3. The **receive window (`rwnd`)** is what the receiver can still buffer. It is written in every TCP header. [Topic 52](#52-tcp-flow-control) covers it.
4. The **congestion window (`cwnd`)** is the sender's private estimate of what the network can carry. It never appears on the wire.
5. **`ssthresh`** (slow start threshold) is a second private number. It marks where fast growth stops. It starts very high.

```text
send limit = min(cwnd, rwnd)
Example: cwnd 14 480 B, rwnd 65 160 B → the sender may have 14 480 B in flight.
Speed limit that follows: one window per round trip (RTT).
```

> **Diagram:** `d53-two-windows` — Two Windows, and the Smaller One Wins. The receiver sends rwnd → the sender holds cwnd → the minimum limits the data in flight.

> **Analogy** 🎬
>
> **Picture it — filling a car park that you cannot see**
>
> You send cars to a car park across town. A gate sends back a ticket for each car that gets in, and each ticket lets you send another. Draw the road, the gate and the tickets coming back. A car that is turned away tells you to send fewer. The invariant: cars on the road never exceed your own limit, or the space the car park told you about.

#### Slow Start: Double Every Round Trip

A new connection knows nothing about the path. It starts small and grows fast.

1. The **initial window** on Linux is `10` segments. A segment here carries up to `1448` bytes of data.
2. RFC 6928, an experimental RFC, sets it as `min(10 × MSS, max(2 × MSS, 14600))` bytes. MSS is the maximum segment size. The older rule in RFC 5681 allows 2 to 4 segments.
3. For every ACK of new data, `cwnd` grows by at most one segment. A window of 10 brings back ACKs for 10, so the next window is 20.
4. So the window roughly doubles each round trip: 10, 20, 40, 80, 160. Growth is exponential. It is "slow" only compared with sending the whole receive window at once.
5. Slow start ends at a loss, or when `cwnd` reaches `ssthresh`.

You can watch the first window. Run this on the web server while Asha's laptop downloads `/big.bin`. In this test network the long link has 50 ms of extra delay each way, so the round trip is about 104 ms, not the usual 24 ms. `198.51.100.7` is the shop's public address.

```bash
tcpdump -nn -ttttt -i eth0 'tcp port 443'
# ...
# 00:00:00.211079 IP 203.0.113.10.443 > 198.51.100.7.40780: ... seq 1880:2183, ... length 303
# 00:00:00.211287 IP 203.0.113.10.443 > 198.51.100.7.40780: ... seq 2183:2380, ... length 197
# 00:00:00.211369 IP 203.0.113.10.443 > 198.51.100.7.40780: ... seq 2380:3828, ... length 1448
# ... (five more of 1448 bytes, then the last one:)
# 00:00:00.211477 IP 203.0.113.10.443 > 198.51.100.7.40780: ... seq 11068:12516, ... length 1448
# 00:00:00.314196 IP 198.51.100.7.40780 > 203.0.113.10.443: ... ack 2183, ... length 0
# 00:00:00.314227 IP 203.0.113.10.443 > 198.51.100.7.40780: ... seq 12516:13964, ... length 1448
```

Ten segments leave within 0.5 ms (the first one, 303 bytes from `seq 1577`, is cut above). Then the server is silent for 103 ms until the first ACK returns. That silence is the round trip, not a slow server.

> **Diagram:** `d53-doubling` — Slow Start Doubles the Window Each Round Trip. Ten segments, then 20, 40, 80 and 160.

Three details matter in practice:

1. **HyStart** leaves slow start before the queue overflows. It watches for a rising round-trip time, which shows that a queue is forming. Linux CUBIC uses the original HyStart and turns it on by default.
2. **HyStart++** (RFC 9406) is the newer standard. It acts when the smallest RTT of a round rises by 4 to 16 ms. It then grows four times more slowly for up to 5 rounds, and returns to slow start if the rise proves false.
3. **Idle connections start again.** Linux has `net.ipv4.tcp_slow_start_after_idle = 1` by default: after a pause of one retransmission timeout, the window shrinks back. A kept-alive connection can be slow on its second request.

> **Tip**
>
> Linux also remembers values for each destination. After one download, `ip tcp_metrics show` on the web server printed `198.51.100.7 age 0.388sec cwnd 380 rtt 102707us`. Before comparing two tests, clear it with `ip tcp_metrics flush`.

#### Congestion Avoidance and the AIMD Sawtooth

Above `ssthresh` the sender stops doubling. It probes gently.

1. **Additive increase:** add about one segment per round trip. Per ACK this is `cwnd += MSS × MSS / cwnd`.
2. **Multiplicative decrease:** on a loss, cut the window by a factor. Classic **Reno** halves it.
3. The name is **AIMD**. A plot of `cwnd` against time looks like the teeth of a saw.
4. Halving matters for sharing. Two flows with the same RTT gain the same amount and lose in proportion to their size, so they move towards equal shares.

Here is a real Reno download on the same 104 ms path. `-R` makes the server send, and `-C reno` picks its algorithm.

```bash
# On Asha's laptop
iperf3 -c www.lanterncycles.example -t 12 -R -C reno
# ...
# [  5]   2.00-3.00   sec  7.38 MBytes  61.9 Mbits/sec
# ...
# [  5]  10.00-11.00  sec  8.62 MBytes  72.3 Mbits/sec
# ...
# [  5]   0.00-12.10  sec  95.9 MBytes  66.4 Mbits/sec  1400             sender
```

On the server, `ss` readings taken about every quarter second showed `cwnd` go from 1522 to 1098, then to 549. After that it rose by 101 segments in about 10 seconds. That is one segment per round trip.

> **Diagram:** `d53-halving` — Reno Halves, Then Climbs One Segment per Round Trip. Measured window: up to 1522, down to 549, then a slow straight line.

#### When a Packet Is Lost

The sender has two ways to learn of a loss, and it treats them very differently. [Topic 51](#51-tcp-reliability) explains how losses are detected (duplicate ACKs, SACK, RACK-TLP and timers).

1. **Three duplicate ACKs** mean one segment is missing but later ones still arrive. The clock is alive. Reno sets `ssthresh = max(FlightSize / 2, 2 × MSS)`, resends the segment at once (**fast retransmit**) and carries on from about `ssthresh` (**fast recovery**). FlightSize is the data sent and not yet acknowledged.
2. **A retransmission timeout** means the ACKs stopped. The sender sets `ssthresh` the same way, sets `cwnd` to **1 segment** and runs slow start again.
3. **NewReno** (RFC 6582) fixes a gap for connections without SACK. An ACK that covers only part of the outstanding data points at the next hole. The sender resends it and stays in recovery. It repairs one lost segment per round trip.
4. **PRR**, Proportional Rate Reduction (RFC 9937), spreads the cut out. It lets the sender keep sending in step with the ACKs while the window comes down to `ssthresh`, with no long pause and no burst. Linux uses it.

> **Diagram:** `d53-loss-response` — The Kind of Loss Signal Decides How Far You Fall. Duplicate ACKs → halve and continue; timeout → one segment and slow start.

> **Warning**
>
> Loss does not prove congestion. A damaged cable or a weak radio link also drops packets, and Reno and CUBIC slow down all the same. A few lost packets in a thousand can hold a fast line to a few Mbit/s.

#### CUBIC: Growth by the Clock

Reno adds one segment per round trip. On a fast, long path that takes minutes to recover. At 1 Gbit/s and 100 ms the full window is about 8560 segments of 1460 bytes. After halving, Reno needs about 4280 round trips, roughly 7 minutes.

**CUBIC** (RFC 9438) makes growth depend on the **time since the last loss**:

```text
W(t) = C × (t − K)³ + Wmax
C = 0.4          Wmax = window when the loss happened
K = cube root of ((Wmax − start window) / C)
t = seconds since growth restarted, window in segments
```

1. After a loss the window becomes `0.7 × Wmax`, not half. The Linux value is `717/1024`.
2. **Concave part:** it climbs quickly while far below `Wmax`, then slows as it gets close.
3. **Plateau:** near `t = K` it barely moves. This is the speed that last worked.
4. **Convex part:** if no loss comes, it grows faster and faster to find new capacity.
5. **Reno-friendly region:** CUBIC also estimates what Reno would have, and uses the larger value. On short, small paths it behaves like Reno.
6. **Fast convergence:** if the next loss comes below the old `Wmax`, it remembers an even lower one (`cwnd × 0.85`), to leave room for new flows.

> **Diagram:** `d53-cubic` — CUBIC Rushes Back, Waits at the Old Maximum, Then Probes. Formula curve from 812 to 1160 in 9.55 s, with measured points on it.

> **Interactive animation:** `t53-life`

CUBIC is the default in the Linux kernel. RFC 9438 states that it is the default in the Linux, Windows and Apple stacks (Windows server settings can differ). One machine can still use different algorithms for different routes:

```bash
# On the web server
ip route
# default via 203.0.113.1 dev eth0 congctl cubic
# 203.0.113.0/24 dev eth0 proto kernel scope link src 203.0.113.10
```

> **Key idea**
>
> Reno grows per round trip. CUBIC grows per second. So CUBIC's recovery time hardly depends on how long the path is.

#### Fairness and RTT Bias

Flows share a bottleneck without talking to each other. The share each one gets comes out of the algorithm.

1. **Jain's index** measures equality: `(sum of rates)² / (n × sum of squared rates)`. `1` means equal shares.
2. Two flows at 80 and 20 Mbit/s give `100² / (2 × 6800) = 0.74`.
3. **RTT bias:** a short-RTT flow gets its ACKs sooner, so it grows sooner. When Reno flows lose packets together, shares follow `1 / RTT²`. A flow at 10 ms can get 100 times more than one at 100 ms.
4. CUBIC aims for a `1 / RTT` relation, which is 10 times in that example. It is still unequal.
5. **Fairness is per flow.** A program that opens 8 connections gets roughly 8 shares.
6. A queue that gives each flow its own turn removes most of this. See [topic 55](#55-queues-bufferbloat-aqm).

#### Reading cwnd in ss

`ss -tin` shows the sender's private numbers. Run it on the machine that is **sending**.

```bash
# On the web server, during a CUBIC download (one long line, wrapped here)
ss -tin state established '( sport = :5201 )' | tail -2
# 0  3515744  203.0.113.10:5201 198.51.100.7:41658
#   cubic wscale:10,10 rto:324 rtt:122.199/0.487 ato:40 mss:1448 pmtu:1500 rcvmss:536
#   advmss:1448 cwnd:1018 ssthresh:813 bytes_sent:35688856 bytes_retrans:40544
#   bytes_acked:34174248 ... send 96502525bps ... delivery_rate 95008704bps delivered:23602
#   busy:3536ms unacked:1018 retrans:0/28 ... minrtt:101.245 snd_wnd:18679808
```

1. `cwnd:1018` is in **segments**. Times `mss:1448` it is about 1.47 MB.
2. `ssthresh:813` means slow start has ended. If `ssthresh` is missing, the flow is still in its first slow start.
3. `rtt:122.199` against `minrtt:101.245` means about 21 ms of waiting in a queue.
4. `retrans:0/28` is retransmitted segments now in flight, then the total so far.
5. `send 96502525bps` is computed as `cwnd × mss × 8 / rtt`. `delivery_rate` is measured.
6. `snd_wnd:18679808` is the receiver's window. It is far above `cwnd × mss`, so the network window is the limit here.

The loss itself happens in a queue. NorthLine's router, which feeds the shop's 100 Mbit/s line, counts it. Over one 5 MB download its counter rose from 39 to 181:

```bash
# On NorthLine's router, after the download
tc -s qdisc show dev eth0
# qdisc tbf 8064: root refcnt 2 rate 100Mbit burst 64Kb lat 50ms
#  Sent 16502490 bytes 10949 pkt (dropped 181, overlimits 19300 requeues 0)
#  backlog 0b 0p requeues 0
```

#### When to Use It & How to Approach Problems with It

Think of congestion control when a transfer is slower than the line, gets slower with distance, or delays everything else while it runs.

1. **Short transfers slow on a long path?** Count round trips of slow start. More bandwidth will not help. Fewer round trips or a nearer server will.
2. **One long transfer well below the line rate?** On the sender, read `cwnd`, `ssthresh`, `retrans` and `rtt`. Compute `cwnd × MSS × 8 / RTT`.
3. **Retransmissions rising?** Find where the packets drop: a full queue (look at queue counters) or a bad link.
4. **RTT climbs during the transfer?** A loss-based sender is filling a queue. See [topic 55](#55-queues-bufferbloat-aqm).
5. **Window small but no loss?** Check the receive window ([topic 52](#52-tcp-flow-control)) and whether the program has data to send.
6. **Choosing another algorithm** such as BBR is covered in [topic 54](#54-bbr-ecn-modern-cc). The full speed formulas are in [topic 60](#60-network-performance).

- **Strength — Needs no help from the network.** A loss is enough of a signal, so it works across any path.
- **Weakness — Learns by overshooting.** Loss-based senders fill the queue first, which adds delay for everyone behind it.
- **Weakness — Random loss looks like congestion.** The window shrinks although the link has room.
- **Best Practice — Measure at the sender.** Only the sender knows `cwnd`.
- **Anti-Pattern — Many parallel connections to go faster.** They take shares from everyone else on the bottleneck.

> **Interview**
>
> "Three duplicate ACKs or a timeout: what differs?" Say what each proves. Duplicate ACKs prove data still arrives, so the window is cut and sending goes on. A timeout means silence, so the window drops to one segment.

### Questions

1. How many round trips does a 100 kB response need?

A booking page response is `100 000` bytes. MSS is `1448` bytes, the initial window is 10 segments, the RTT is `24 ms`, and the shop line is `100 Mbit/s`. The connection is already open and new, so it is in slow start. Nothing is lost and `rwnd` is large. Count from the request to the last byte.

#### 1. Divide Size by Bandwidth **About 8 ms, wrong**

It is tempting to compute `100 000 × 8 / 100 000 000 = 8 ms`. That is only the time to put the bytes on the line. It ignores that the server may not send them all at once.

#### 2. Count Slow Start Rounds **3 round trips, 72 ms**

Turn bytes into segments, then fill one window per round trip. Stop when the running total is large enough.

1. Segments: `100 000 / 1448 = 69.1`, so 70.
2. Round 1 carries 10 (total 10). Round 2 carries 20 (total 30). Round 3 carries 40 (total 70).
3. Three round trips: `3 × 24 = 72 ms`, nine times the bandwidth answer.
4. A second response on the same busy connection would start with the larger window and need fewer rounds.

> **Interactive animation:** `t53-q-rounds`

2. Chen says the line is faulty because Reno only reaches 62 Mbit/s

The shop line is `100 Mbit/s`. In the 104 ms test, the server's `ss` shows this during a Reno download, long after the start:

```text
cwnd:549 ssthresh:549 mss:1448 rtt:102.361 bytes_retrans:2027200 retrans:456/1400
a few seconds later: cwnd:573 ssthresh:549 retrans:0/1400
iperf3, second 2 to 3: 61.9 Mbits/sec     second 10 to 11: 72.3 Mbits/sec
```

#### 1. Report a Line Fault **Blames the wrong part**

The line did drop packets (1400 retransmissions). But a queue that overflows at the start of a download does that on a healthy line. Those losses stopped, and the speed stayed low anyway.

#### 2. Turn the Window into a Speed **The window is the limit**

A sender moves one window per round trip. Compute that and compare it with what `iperf3` shows.

1. `549 × 1448 × 8 / 0.102 = 62 Mbit/s`. This matches the 61.9 measured.
2. To fill the line the window must hold about `100 000 000 × 0.103 / 8 = 1.29 MB`. That is about 850 full packets of 1514 bytes on the line.
3. Reno adds one segment per round trip. From 549 back to 1098 takes 549 round trips, about `549 × 0.103 = 57 s`.
4. A 12-second test never gets there. Nothing is broken. In a second Reno run the first cut stopped at 1094, above 850, and the average was 92.6 Mbit/s. How deep the losses cut varies, and Reno is slow to repair a deep cut.

> **Interactive animation:** `t53-q-halving`

3. When will CUBIC be back at its old window?

A CUBIC flow loses a packet when `cwnd` is `1160` segments. Use `C = 0.4` and the factor `0.7`. Find the new window, `K`, and the window 2 and 6 seconds later. How long would Reno need from the same new window?

#### 1. Work the Formula **Back in 9.55 s**

Cut first, then find `K`, then put times into the curve.

1. New window and `ssthresh`: `0.7 × 1160 = 812`.
2. `K`: `(1160 − 812) / 0.4 = 870`, and the cube root of 870 is `9.55` seconds.
3. At `t = 2`: `0.4 × (2 − 9.55)³ + 1160 = 0.4 × (−430) + 1160 = 988`.
4. At `t = 6`: `0.4 × (6 − 9.55)³ + 1160 = 0.4 × (−44.7) + 1160 = 1142`.
5. A real run on the test network gave `ssthresh:812`, then `cwnd:991` about 2.1 s after the cut, `1146` after about 6.3 s, and a flat line near `1161`.

#### 2. Compare with Reno's Rule **At least 36 s**

Reno would need `1160 − 812 = 348` round trips at one segment each, even if it also cut to 812. At 103 ms that is 36 seconds. The queue raises the RTT, so the real time is longer.

> **Interactive animation:** `t53-q-cubic`

4. One test says CUBIC is faster

With 0.1 % random loss added in each direction on the long link, Chen runs `iperf3 -t 8 -R` and reads the receiver lines:

```text
run 1:  -C reno   8.39 Mbits/sec      -C cubic  11.8 Mbits/sec
run 2:  -C reno   7.60 Mbits/sec      -C cubic   4.98 Mbits/sec
```

After run 1 he writes: "CUBIC is 40 % faster on this path."

#### 1. Believe the First Pair **One sample only**

The sum is right (`11.8 / 8.39 = 1.41`) but the claim is not. Each run had only a handful of losses (the sender lines showed 5 to 7 retransmissions). When those happen decides the result.

#### 2. Repeat and Look at the Spread **Not shown either way**

Compare the spread inside one algorithm with the gap between the two.

1. CUBIC ranges from 4.98 to 11.8, a factor of 2.4.
2. That spread is larger than the gap Chen reported, and run 2 reverses the order.
3. Run many tests, alternate the order, make them long enough to hold many losses, and clear `tcp_metrics` between runs.
4. The bigger lesson: both are far below 100 Mbit/s. On this path random loss, read as congestion, sets the speed. Fix the loss first, or see [topic 54](#54-bbr-ecn-modern-cc).
