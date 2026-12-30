<!--
Source: networking-course.html
Title: Computer Networking Course | TechToday
Description: A complete Computer Networking course from Basic mental models to Advanced protocol internals — Ethernet, ARP, IPv4 and IPv6, subnetting, routing, OSPF and BGP, NAT, DHCP, UDP and TCP internals, DNS, HTTP/1.1 through HTTP/3, TLS, load balancing, CDNs, cloud networking, security and performance debugging.
Theme-color: #0b0d10
Stylesheets: networking-study.css, ../../site-header.css
Scripts: networking-diagrams.js, networking-viz.js, networking-study.js
-->

Navigation: [TechToday](../../index.html) · [← Networking Courses](networking-courses.html)

<a id="networking-course"></a>

# Computer Networking

Updated on 29 Dec 2026

A network is a machine you can never see all of at once, which is why it is usually taught as a list of acronyms. Start with **Basic** (14 topics) for the everyday mental models, animations and commands you meet every week, then continue to **Advanced** (40 topics) for protocol internals, IPv6, OSPF and BGP, TCP tuning, HTTP/2 and QUIC, cloud networking, security and production debugging. Press **Play** on any animation to watch the idea move, and switch the language tabs to read the code in Python, JavaScript or the shell.

> **Key idea**
>
> The whole subject answers one question: **how do you get a message from one machine to another when nobody in the middle knows both ends, links keep failing, and everything is shared with strangers?** Every mechanism below — MAC addresses, IP, routing, TCP, DNS, TLS — is one layer's answer to a slice of that question, and every layer works by *trusting the layer below to be unreliable*.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [What a Network Actually Is](#1-what-a-network-is)
2. [The Link Layer — MAC, Switches & ARP](#2-the-link-layer)
3. [IP Addresses & Subnets](#3-ip-addresses-and-subnets)
4. [Routing & NAT](#4-routing-and-nat)
5. [Ports, Sockets & the Two Transports](#5-ports-and-transports)
6. [The TCP Connection](#6-the-tcp-connection)
7. [Reliability — Loss & Retransmission](#7-reliability)
8. [Flow Control & Congestion Control](#8-flow-and-congestion-control)
9. [DNS](#9-dns)
10. [HTTP — 1.1, 2 and 3](#10-http)
11. [TLS & HTTPS](#11-tls-and-https)
12. [Proxies, Load Balancers & CDNs](#12-proxies-and-cdns)
13. [Debugging a Network Problem](#13-debugging)
14. [Basic Recap: The Whole Thing on One Page](#14-basic-recap)

**Advanced**

15. [Why Layers Exist](#15-why-layers-exist)
16. [The OSI and TCP/IP Models](#16-osi-and-tcp-ip)
17. [Encapsulation and the Life of a Frame](#17-encapsulation)
18. [Latency, Bandwidth and the Bandwidth-Delay Product](#18-latency-and-bandwidth)
19. [The Link Layer and Ethernet](#19-the-link-layer-ethernet)
20. [Switching, VLANs and Spanning Tree](#20-switching-and-vlans)
21. [ARP and Neighbour Discovery](#21-arp-and-ndp)
22. [IPv4 Addressing](#22-ipv4-addressing)
23. [Subnetting and CIDR Arithmetic](#23-subnetting)
24. [IPv6](#24-ipv6)
25. [The IP Header, MTU and Fragmentation](#25-the-ip-header)
26. [ICMP, ping and traceroute](#26-icmp)
27. [Routing Fundamentals](#27-routing)
28. [Interior Routing — RIP and OSPF](#28-interior-routing)
29. [BGP and the Shape of the Internet](#29-bgp)
30. [NAT and Private Addressing](#30-nat)
31. [DHCP and Autoconfiguration](#31-dhcp)
32. [Ports, Sockets and the Socket API](#32-sockets)
33. [UDP](#33-udp)
34. [TCP Connection Management](#34-tcp-connections)
35. [TCP Reliability](#35-tcp-reliability)
36. [TCP Flow Control](#36-tcp-flow-control)
37. [TCP Congestion Control](#37-tcp-congestion-control)
38. [TCP Performance Tuning](#38-tcp-tuning)
39. [DNS in Depth](#39-dns)
40. [HTTP/1.1](#40-http11)
41. [HTTP/2](#41-http2)
42. [HTTP/3 and QUIC](#42-http3)
43. [TLS and the PKI](#43-tls)
44. [Writing Network Code](#44-network-code)
45. [Proxies and Load Balancing](#45-proxies)
46. [CDNs and Anycast](#46-cdns)
47. [Cloud Networking](#47-cloud-networking)
48. [Network Security](#48-security)
49. [Performance Debugging Playbook](#49-performance-debugging)
50. [Case Study: The Checkout That Is Slow in Sydney](#50-case-study)
51. [How to Approach Different Kinds of Networking Problems](#51-how-to-approach)
52. [Mental Models & Visualisation Guide](#52-mental-models)
53. [Tips, Heuristics & Common Pitfalls](#53-tips-and-pitfalls)
54. [Cheat Sheet, Templates & Where to Go Next](#54-cheat-sheet)
---

<a id="basic"></a>

## Basic

The fourteen ideas every software engineer meets at work: encapsulation, switching and ARP, subnets, routing and NAT, TCP reliability and congestion control, DNS, HTTP, TLS, load balancers, CDNs and bottom-up debugging — each with a mental model, an animation and runnable commands. Stop here and you can already diagnose most production network failures.

<a id="unit-1"></a>

## Unit 1 — Getting Packets Across

How a packet crosses one link and then the internet: MAC addresses, IP addressing, routing and NAT.

<a id="1-what-a-network-is"></a>

## 1. What a Network Actually Is

### Theory

Before any protocol, one idea: **a network is not a wire between you and the server**. There is no circuit, no reserved path, nothing that belongs to your conversation. There is only a sequence of independent machines, each of which receives a chunk of bytes, looks at the front of it, and shoves it one step further. Nobody along the way knows the whole route, remembers your previous packet, or promises that the next one will arrive.

Everything else in networking is built to make that brutal arrangement feel like a reliable pipe. And the tool used to build it is **layering**: each layer solves exactly one problem, and hands the rest down.

> **Analogy** 📮
>
> **Picture it — a letter inside an envelope inside a mailbag**
>
> You write a letter (the HTTP request). You put it in an envelope addressed to a person (TCP: which conversation). That envelope goes into a larger one addressed to a building in another city (IP: which machine). That goes into a mailbag addressed to *the next depot down the road* — and the mailbag is thrown away and rewritten at every single depot (Ethernet: this hop only). The letter itself is never opened until it reaches the person named on the innermost envelope.

That is the whole model, and it is worth stating the consequence plainly: **the outermost header is always local and temporary; the innermost is end to end**. A router rewrites the mailbag and leaves everything inside untouched. That single rule explains why you can change from Wi-Fi to fibre mid-download, why a firewall can filter on IP addresses but needs extra work to see HTTP, and why encryption at one layer hides everything above it and nothing below it.

> **Diagram:** `frame-rewritten-each-hop` — Every hop rewrites the outer frame, the inside never changes. Hop 1 `aa:07 → ee:01`, hop 2 `ee:02 → f2:01`, hop 3 `f2:02 → 5e:34`: a new Ethernet MAC pair each time, while IP `10.0.0.7 → 93.184.216.34`, TCP `:51514 → :443` and HTTP `GET /index.html` stay identical end to end.

> **Interactive animation:** `encapsulation` — rendered by the page script in the HTML version.

- **Ethernet header** `14 B`
- **IP header** `20 B`
- **TCP header** `20 B`
- **Typical MTU** `1500 B`

#### When to Use It & How to Approach Problems with It

1. **Something fails and you cannot say where?** Name the layer first: the link, the machine (IP), the conversation (TCP) or the request (HTTP).
2. **Reachable by IP but not by name?** The lower layers work. Check name resolution before you touch routes or firewalls.
3. **Which address changes on the way?** The Ethernet header is rewritten at every hop. What is inside it travels end to end.
4. **Need the exact bottom-up order?** Use the ladder in [topic 13](#13-debugging) and stop at the first step that fails.

<a id="the-four-layers-you-need"></a>

#### The four layers you actually need

Textbooks teach seven OSI layers. In practice you need four, and you should be able to name what each one adds that the one below could not do:

- **Link (Ethernet, Wi-Fi)** — Moves a frame between two devices *on the same physical segment*. Addresses are MAC addresses, burnt into the NIC. Has no idea what a network is.
- **Network (IP)** — Moves a packet between any two machines on Earth, hop by hop. Addresses are IP addresses, assigned by location in the topology. Makes no promise of delivery, order, or speed.
- **Transport (TCP, UDP)** — Moves data between two *programs*. Adds port numbers so one machine can hold thousands of conversations — and, in TCP's case, adds the illusion of a reliable ordered stream.
- **Application (HTTP, DNS, TLS)** — Gives the bytes meaning. This is where your code lives, and it is the only layer that knows what a "request" or a "web page" is.

> **Diagram:** `four-layers-what-each-adds` — Four layers, each one adds one address and one job. Link: device to device on one segment, MAC `ee:01` → Network: machine to machine, IP `93.184.216.34` → Transport: program to program, port `:443` → Application: gives the bytes a meaning, URL. Debug bottom up: link, IP, port, request.

> **Tip**
>
> When something is broken, debug **bottom up**, because a lower layer failing always looks like a higher layer failing. Do I have a link? Do I have an IP and a gateway? Can I ping the gateway? Can I resolve the name? Can I open the port? Does the request return? Five commands in that order find the fault far faster than staring at application logs.

> **Warning**
>
> **The most useful number in networking is the round trip time.** Bandwidth you can buy; latency is bounded by physics. Light in fibre covers roughly 200 km per millisecond, and real paths are far from straight — so London to New York is about 70 ms round trip and always will be. Any design that needs ten sequential round trips has a floor of 700 ms no matter how fast the servers are.

### Questions

1. Database reachable by IP but not by name. Which layer is broken?

Your service can reach a database by IP but not by hostname. Which layer is broken, and why does that immediately tell you where to look?

#### 1. Prove It Layer by Layer **Fault is in DNS**

Reaching it by IP proves the link, network and transport layers are fine — frames leave, routing works, the port is open. Only the *name to address* step failed, and that is DNS, an application-layer service. So the fault is in the resolver configuration, the DNS server, or the record itself — never in routing or firewalls. Layering turns "the network is broken" into a two-line diagnosis.

```bash
# link + network: is there a route and does the far end answer?
ip route get 10.0.4.21
ping -c2 10.0.4.21

# transport: is the port actually open?
nc -vz 10.0.4.21 5432

# application: does the name resolve at all?
dig +short db.internal
resolvectl query db.internal
```

```python
import socket

host = "db.internal"

try:
    infos = socket.getaddrinfo(host, 5432, proto=socket.IPPROTO_TCP)
    print("resolved:", {i[4][0] for i in infos})
except socket.gaierror as exc:
    # gaierror is *always* a name-resolution failure, never a routing one
    print("DNS failed:", exc)

# compare with the same test against the literal address
with socket.create_connection(("10.0.4.21", 5432), timeout=2) as s:
    print("tcp to the IP works:", s.getpeername())
```

> **Interactive animation:** `q-1-ip-but-not-name`

2. A router and a switch both forward traffic. What is the real difference?

#### 1. Compare What Each Reads **MAC vs IP**

What they look at, and what they change. A **switch** reads the MAC address, works inside one network, and passes the frame on unmodified. A **router** reads the IP address, joins *different* networks, and builds a completely new frame for the next hop while lowering the TTL. The box from your internet provider confuses people because it is five devices in one: a router, a switch, a Wi-Fi access point, a NAT and a DHCP server.

<a id="2-the-link-layer"></a>

## 2. The Link Layer — MAC, Switches & ARP

### Theory

- **MAC address** `48 bits`
- **Scope** `one segment`
- **Switch lookup** `O(1)`
- **ARP cache life** `~minutes`

Your network card cannot send anything to an IP address. It can only put a frame on the wire addressed to a **MAC address** — 48 bits, assigned by the manufacturer (or invented at random: phones and laptops now use a different one on each Wi-Fi network, so that they cannot be tracked), flat and unstructured. Flat is the important word: a MAC address tells you *who*, never *where*. There is no organisation to it, so no router could ever build a table of the world's MAC addresses.

> **Analogy** 🏢
>
> **Picture it — names versus street addresses**
>
> A MAC address is a person's name: unique, permanent, and completely useless for delivery unless you already know which room they are in. An IP address is a street address: it encodes location, so anybody can narrow it down without knowing the person. Networks need both — the name for the last few metres, the street address for everything else.

The device that connects machines on a segment is a **switch**, and it is remarkable mostly for how little configuration it needs. It learns the entire topology from ordinary traffic, using one rule: *the source address of an arriving frame tells me which port that machine is on*.

> **Diagram:** `switch-learns-then-forwards` — A switch learns from the source, forwards by the destination. Frame 1 `aa:07 → cc:09` arrives on port 1 → learn `aa:07 → port 1` → `cc:09` unknown → flood ports 2, 3, 4. Frame 2 `cc:09 → aa:07` arrives on port 3 → learn `cc:09 → port 3` → `aa:07` known → port 1 only.

> **Interactive animation:** `switching` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Two hosts on one segment cannot talk?** No router is involved. Check ARP and the switch forwarding table before anything about routing.
2. **Sending outside your own segment?** Address the frame to your router's MAC address. The IP address inside still names the far machine.
3. **Tempted to route on MAC addresses?** A MAC address says who, never where. Only an IP address carries location.
4. **Need the frame layout and ARP cases?** ARP is covered in depth in [topic 21](#21-arp-and-ndp).

- **Strength — zero configuration** — Plug in a switch and it works. It builds its forwarding table from the traffic itself, and ages entries out when machines move.
- **Strength — real parallelism** — Two pairs of machines on different ports can talk simultaneously at full speed. The old shared hub gave everyone one collision domain; a switch gives each port its own.
- **Weakness — broadcasts reach everyone** — ARP, DHCP and discovery protocols are flooded to every port forever. One flat segment with thousands of hosts spends real bandwidth and CPU on noise.
- **Weakness — loops are catastrophic** — Two switches wired in a loop flood a broadcast to each other endlessly. Without spanning tree, one cable turns a working LAN into a dead one in seconds.

<a id="arp-the-missing-link"></a>

#### ARP — the missing link between the two address types

So the machine has an IP address to send to, and a NIC that only understands MAC addresses. Something must bridge the two, and that something is **ARP** — a protocol so simple it is almost rude: shout the question at everyone on the segment and wait for the one machine that recognises itself.

> **Interactive animation:** `arp` — rendered by the page script in the HTML version.

> **Key idea**
>
> The decision every host makes before sending *any* packet: **mask the destination with my own subnet mask. Same network → ARP for the destination itself. Different network → ARP for the default gateway.** That is the entire routing logic of an ordinary machine, and it explains why a wrong subnet mask breaks connectivity in one direction only, and why a wrong gateway breaks everything except the local subnet.

> **Diagram:** `arp-local-or-gateway` — Who do I ARP for? Mask the destination first. Host `10.0.0.7/24`: dst `10.0.0.9` AND mask = `10.0.0.0` (same network) → ARP for `10.0.0.9` itself → frame to `cc:09`. dst `93.184.216.34` AND mask = `93.184.216.0` (different) → ARP for gateway `10.0.0.1` → frame to `ee:01`.

> **Warning**
>
> **ARP has no authentication whatsoever.** Any machine on the segment can answer "that IP is me", and everyone will believe it — that is ARP spoofing, and it is why being on the same LAN as an attacker is genuinely dangerous, and why TLS matters even on a network you own.

### Questions

1. Two hosts on one switch cannot ping. What do you check, in order?

Two machines on the same switch, same subnet, cannot ping each other. What do you check, in what order?

#### 1. Inspect the Layer-2 State **No routing involved**

Because they are on the same subnet, *no routing is involved at all* — so the gateway, the routing table and the firewall's forwarding rules are all irrelevant. That leaves three possibilities, and the ARP cache distinguishes them immediately. If the ARP entry is `INCOMPLETE`, the ARP request itself is not getting a reply — physical link, VLAN mismatch, or a host-level firewall blocking ARP. If the ARP entry *resolves* but ping still fails, the frames are arriving and ICMP is being dropped by a host firewall. If the two machines disagree about the mask, one thinks the other is remote and sends via the gateway.

```bash
ip -brief addr             # my address and mask - do we really agree on the subnet?
ip neigh                   # the ARP cache: REACHABLE, STALE or INCOMPLETE?
ip neigh flush all         # force a fresh ARP round for a clean test

# watch the actual ARP conversation on the wire
sudo tcpdump -ni eth0 arp

# INCOMPLETE  -> nothing replied: link, VLAN, or host firewall
# REACHABLE but ping fails -> frames arrive, ICMP is being filtered
```

```python
import ipaddress

def is_local(src: str, dst: str, prefix: int) -> bool:
    """The exact test every host performs before sending a packet."""
    net = ipaddress.ip_network(f"{src}/{prefix}", strict=False)
    return ipaddress.ip_address(dst) in net

# both hosts agree - frames go directly, ARP for the destination
print(is_local("10.0.0.7", "10.0.0.9", 24))    # True

# one host was configured /25 by mistake: it now thinks .130 is remote
print(is_local("10.0.0.7", "10.0.0.130", 25))  # False -> sent to the gateway
```

```javascript
const toInt = (ip) => ip.split(".").reduce((a, o) => a * 256 + Number(o), 0);

// The exact test every host performs before sending a packet.
function isLocal(src, dst, prefix) {
    const size = 2 ** (32 - prefix);                    // addresses per block
    return Math.floor(toInt(src) / size) === Math.floor(toInt(dst) / size);
}

console.log(isLocal("10.0.0.7", "10.0.0.9", 24));      // true
console.log(isLocal("10.0.0.7", "10.0.0.130", 25));    // false -> sent to the gateway
```

> **Interactive animation:** `q-2-same-switch-no-ping`

2. Whose MAC address is on the frame as it leaves your laptop?

Your laptop loads a page from a server in another country. Whose MAC address is in the destination field when the frame leaves your laptop?

#### 1. Address the Next Hop **Your router's MAC**

Your **router's**. A MAC address is only meaningful on the local segment, so the frame is addressed to the next device that must handle it. The server's *IP* address is inside, in the IP header. Every router on the way discards the frame it received and writes a new one with the next MAC. The server therefore never sees your MAC address at all, which is also why websites cannot use it to track you.

<a id="3-ip-addresses-and-subnets"></a>

## 3. IP Addresses & Subnets

### Theory

- **IPv4 address** `32 bits`
- **IPv6 address** `128 bits`
- **/24 usable hosts** `254`
- **Router lookup** `longest prefix`

An IPv4 address is 32 bits, and the dots are decoration. What makes it useful is that it is **hierarchical**: the left-hand bits identify a network, the right-hand bits identify a host inside it, and a router only ever has to care about the left-hand part. That is what lets the entire internet be routed with about a million table entries instead of billions.

> **Analogy** ☎️
>
> **Picture it — a phone number**
>
> `+44 20 7946 0123`. The exchange in Tokyo does not know that subscriber; it knows only that `+44` goes to the UK. London's exchange knows `20` is its own and looks at the rest. Each level strips a prefix it understands and ignores the rest. Subnet masks are the same idea with the boundary made explicit — and made *movable*.

The notation `10.0.4.0/24` means "the first 24 bits are the network". Everything you need — network address, broadcast address, host range, host count — falls straight out of that one number with an AND and an OR.

> **Diagram:** `cidr-prefix-anatomy` — 10.0.4.57/24: 24 network bits, 8 host bits, and everything else follows. Host bits all 0 → network `10.0.4.0` → host bits all 1 → broadcast `10.0.4.255` → `2^8 - 2 = 254` usable hosts, `.1` to `.254`.

> **Interactive animation:** `subnetting` (option=26) — rendered by the page script in the HTML version.

> **Key idea**
>
> Two facts carry almost all subnetting questions. **Every extra prefix bit halves the block**: /24 = 254 usable, /25 = 126, /26 = 62, /27 = 30, /28 = 14, /29 = 6, /30 = 2. And **a longer prefix always wins** in a routing table, regardless of row order — which is how a specific override coexists with a catch-all default route.

> **Diagram:** `prefix-bit-halves-block` — Every extra prefix bit halves the block. Bars drawn to scale: `/24` = 254 usable hosts → `/25` = 126 → `/26` = 62 → `/27` = 30 → `/28` = 14 → `/29` = 6 → `/30` = 2.

- **Private ranges — reusable everywhere** — `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`. Never routed on the internet, which is why every office and every VPC can use them at once.
- **Loopback — `127.0.0.0/8`** — Never leaves the machine. Binding a server to `127.0.0.1` instead of `0.0.0.0` is the single most common reason a container is unreachable.
- **Link-local — `169.254.0.0/16`** — Self-assigned when DHCP fails. Seeing it means "nobody answered my DHCP request", not "my network is fine".
- **Overlapping ranges** — Two sites that both chose `10.0.0.0/16` can never be joined by a VPN without NAT. Pick your private ranges as if you will merge companies one day.

#### When to Use It & How to Approach Problems with It

1. **Is that address local or remote?** Apply the prefix to both addresses and compare the network part. Do not judge by how the dots look.
2. **Splitting a block?** Each extra prefix bit halves it: `/24` holds 254 usable hosts, `/25` holds 126, `/26` holds 62.
3. **Two rows in a route table match?** The longer prefix wins, whatever the row order.
4. **Planning a new network?** Pick a private range that will not collide with offices or VPCs you may connect later. See [topic 23](#23-subnetting).

<a id="getting-an-address"></a>

#### Getting an address in the first place

A machine joining a network has a chicken-and-egg problem: it needs an address to talk, and it must talk to get one. **DHCP** breaks the cycle with broadcast, and while it is at it hands over the mask, gateway and DNS servers — most of what you think of as "network settings" arrives in one message.

> **Diagram:** `dhcp-dora-lease` — DHCP: four messages turn `0.0.0.0` into a full set of settings. DISCOVER (broadcast from `0.0.0.0`) → OFFER `10.0.0.42` + mask + gateway + DNS → REQUEST (broadcast, "I take `10.0.0.42`") → ACK, lease committed for 24 h → laptop is `10.0.0.42/24`.

> **Interactive animation:** `dhcp` — rendered by the page script in the HTML version.

> **Tip**
>
> IPv6 removes the arithmetic entirely: subnets are **always /64**, addresses are plentiful, and NAT is unnecessary. The habits that survive are the same — hierarchy, prefixes and longest-prefix match — which is why learning IPv4 subnetting is still worth an afternoon.

### Questions

1. Carve `10.20.0.0/16` into subnets for three availability zones

You need to carve `10.20.0.0/16` into subnets for three availability zones, each with a public and a private subnet. What do you allocate, and what goes wrong if you make them too small?

#### 1. Borrow Three Bits **Six /19 blocks**

Six subnets means borrowing three bits (2³ = 8 blocks, two spare for growth), giving six `/19`s of 8,190 hosts each. The reason to be generous is that **a subnet cannot be resized after it has resources in it** — you would have to rebuild. The reason not to use the whole /16 is that you will eventually peer this network with another one, and overlapping ranges cannot be peered at all. Allocate a large block, subnet it sparsely, and leave gaps.

```python
import ipaddress

vpc = ipaddress.ip_network("10.20.0.0/16")

# borrow 3 bits -> eight /19 blocks, six used, two held in reserve
blocks = list(vpc.subnets(prefixlen_diff=3))
names = ["public-a", "private-a", "public-b", "private-b", "public-c", "private-c"]

for name, net in zip(names, blocks):
    hosts = net.num_addresses - 2          # network + broadcast are not usable
    print(f"{name:<11} {net}  {net[1]} - {net[-2]}  ({hosts} hosts)")
# public-a    10.20.0.0/19  10.20.0.1 - 10.20.31.254  (8190 hosts)
# private-a   10.20.32.0/19  10.20.32.1 - 10.20.63.254  (8190 hosts)
# public-b    10.20.64.0/19  10.20.64.1 - 10.20.95.254  (8190 hosts)
# private-b   10.20.96.0/19  10.20.96.1 - 10.20.127.254  (8190 hosts)
# public-c    10.20.128.0/19  10.20.128.1 - 10.20.159.254  (8190 hosts)
# private-c   10.20.160.0/19  10.20.160.1 - 10.20.191.254  (8190 hosts)

# the membership test a router performs, in one line
print(ipaddress.ip_address("10.20.36.9") in blocks[1])   # True
```

```javascript
const toInt = (ip) => ip.split(".").reduce((a, o) => (a << 8) + Number(o), 0) >>> 0;
const toIp = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");

function subnets(cidr, extraBits) {
    const [base, prefix] = cidr.split("/");
    const newPrefix = Number(prefix) + extraBits;
    const size = 2 ** (32 - newPrefix);
    return Array.from({ length: 2 ** extraBits }, (_, i) => {
        const network = (toInt(base) + i * size) >>> 0;
        return {
            cidr: `${toIp(network)}/${newPrefix}`,
            firstHost: toIp(network + 1),
            lastHost: toIp(network + size - 2),
            hosts: size - 2,
        };
    });
}

console.table(subnets("10.20.0.0/16", 3).slice(0, 6));
```

> **Interactive animation:** `q-3-carve-slash16`

2. Is `10.0.5.200` in the same subnet as `10.0.4.7/22`?

#### 1. Find the Block Size **Yes, same /22**

Yes. A `/22` covers 1,024 addresses, which is four consecutive /24s, and it must start at a multiple of four in the third octet: `10.0.4.0` to `10.0.7.255`. The quick method is to find the block size in the interesting octet (`256 − mask`, here `256 − 252 = 4`), round the octet down to a multiple of it, and check whether the other address falls inside. The common mistake is to treat every subnet as a /24 and compare only the first three numbers.

<a id="4-routing-and-nat"></a>

## 4. Routing & NAT

### Theory

- **Router's memory of you** `none`
- **Decision per packet** `next hop only`
- **TTL start** `64`
- **Internet routing table** `~1M prefixes`

A router does one job, millions of times a second: take a packet, find the longest matching prefix in its table, decrement the TTL, wrap the packet in a fresh link-layer frame for that next hop, and forget it ever existed. **No router knows the full path.** The route is an emergent property of a lot of independent local decisions.

> **Diagram:** `longest-prefix-wins` — Routing `93.184.216.34`: the longest matching prefix wins. Packet → R1 routing table, every row compared → `10.0.0.0/24` no match, `93.184.0.0/16` matches 16 bits (R3), `93.184.216.0/24` matches 24 bits and wins (next hop R2), `0.0.0.0/0` matches 0 bits (default).

> **Analogy** 🚏
>
> **Picture it — asking directions in a strange city**
>
> You do not ask for the whole route. You ask one person, who points down a road; at the next junction you ask again. Nobody you meet knows your entire journey, and if a road closes the next person simply points somewhere else. You arrive anyway — and two friends making the same trip may take different streets.

> **Interactive animation:** `routing` — rendered by the page script in the HTML version.

> **Key idea**
>
> **Longest prefix match** is the one rule to memorise. Rows are not tried in order and there is no "first match wins" — the most specific prefix always wins. `0.0.0.0/0` matches everything, which is why it is the default route and always the loser in any tie.

#### When to Use It & How to Approach Problems with It

1. **Where will this packet go next?** Take the longest matching prefix. `0.0.0.0/0` is used only when nothing more specific matches.
2. **Two different addresses for one machine?** Your interface shows the private one. The outside world sees the address that NAT wrote in.
3. **A quiet connection dies in the cloud?** Suspect the NAT idle timeout. Send keepalives or recycle pooled connections before it expires.
4. **Need inbound connections through NAT?** There is no mapping yet, so read what NAT breaks in [topic 30](#30-nat).

<a id="nat-in-practice"></a>

#### NAT — why your laptop's address is a lie

Your machine almost certainly has a private address that is meaningless on the internet. A NAT device rewrites the source address and port on the way out, remembers the swap, and reverses it on the way back. It was invented to conserve IPv4 addresses, and it accidentally became the firewall most people rely on.

> **Diagram:** `nat-rewrites-source` — NAT swaps the source on the way out and swaps it back on the reply. Laptop `src 10.0.0.7:51514` → NAT router rewrites to `src 203.0.113.5:40001` and stores the pair → web server `93.184.216.34:443` replies to `dst 203.0.113.5:40001` → NAT looks up the table → `dst 10.0.0.7:51514` → laptop.

> **Interactive animation:** `nat` — rendered by the page script in the HTML version.

- **Strength — one address for thousands** — Port translation means a single public IP can serve an entire office. This is the only reason IPv4 survived the 2010s.
- **Strength — closed by default** — An unsolicited inbound packet has no table entry and is dropped. Free protection, at least against untargeted scanning.
- **Weakness — inbound needs plumbing** — Port forwarding, STUN, TURN and hole punching all exist because NAT broke the end-to-end model that peer-to-peer protocols assumed.
- **Weakness — mappings expire silently** — An idle TCP mapping is dropped after minutes to hours. The connection is not closed — it is *forgotten*, so the next packet vanishes and the app hangs until a timeout.

### Questions

1. A database connection goes stale every night in the cloud. Why?

A long-lived worker connection to a database "goes stale" every night, and only in the cloud environment. Why, and what fixes it?

#### 1. Keep the Mapping Alive **NAT idle timeout**

Between the worker and the database sits a NAT gateway (or a load balancer) with an idle timeout — commonly 350 seconds on cloud NAT. Overnight the connection is idle past that, and the mapping is silently deleted. Neither end is told, so both still believe the connection is `ESTABLISHED`. The next query is sent into a void and blocks until the TCP retransmission timer eventually gives up, minutes later. The fix is to send traffic more often than the timeout: **TCP keep-alives set well below the idle timer**, or an application-level ping, or a connection pool that recycles idle connections. Retries alone do not help, because the first query after the gap is always lost.

```python
import socket

s = socket.create_connection(("db.internal", 5432))

# start probing after 60s idle, every 15s, give up after 4 failures
s.setsockopt(socket.SOL_SOCKET, socket.SO_KEEPALIVE, 1)
s.setsockopt(socket.IPPROTO_TCP, socket.TCP_KEEPIDLE, 60)
s.setsockopt(socket.IPPROTO_TCP, socket.TCP_KEEPINTVL, 15)
s.setsockopt(socket.IPPROTO_TCP, socket.TCP_KEEPCNT, 4)

# a probe every 60s is far below a 350s NAT timeout, so the mapping never expires
# - and a genuinely dead peer is now detected in ~2 minutes instead of ~15
```

```bash
# system-wide defaults are far too patient for NATed paths
sysctl net.ipv4.tcp_keepalive_time     # 7200 = two hours!
sysctl -w net.ipv4.tcp_keepalive_time=60
sysctl -w net.ipv4.tcp_keepalive_intvl=15
sysctl -w net.ipv4.tcp_keepalive_probes=4

# is the connection really still there? Send-Q stuck and growing = nobody is listening
ss -tino state established '( dport = :5432 )'
```

---

> **Interactive animation:** `q-4-stale-connection`

2. Your address is 192.168.1.20, but a site says 203.0.113.5. Which?

Your home address shows as `192.168.1.20`, but a website says you are `203.0.113.5`. Which is right?

#### 1. Private Versus Public Address **Both are right**

Both. The first is your private address, valid only inside your home. The second belongs to your router, which replaces the source address on everything that leaves. If the router's *own* outside address is also private, or starts with `100.64`, your provider is running a second NAT for many customers at once. Then port forwarding on your router cannot work, because the packets never get as far as your router.

<a id="unit-2"></a>

## Unit 2 — Transport

How two programs hold a reliable conversation over an unreliable network.

<a id="5-ports-and-transports"></a>

## 5. Ports, Sockets & the Two Transports

### Theory

- **Port number** `16 bits`
- **UDP header** `8 B`
- **TCP header** `20 B+`
- **Demux key** `4-tuple`

IP gets a packet to a machine. It does not get it to *a program* — and a machine runs hundreds. The transport layer adds a 16-bit **port number** at each end, and the kernel uses the resulting four values to decide which socket the bytes belong to.

> **Diagram:** `four-tuple-one-port-many-sockets` — One port, three connections: the four-tuple keeps them apart. `1.2.3.4:51514`, `5.6.7.8:44120` and `1.2.3.4:51520` (client A again, new source port) all connect to `9.9.9.9:443` → the kernel gives each its own socket: fd 4, fd 5, fd 6.

> **Analogy** 🏨
>
> **Picture it — a hotel and its room numbers**
>
> The street address gets the post to the building; the room number gets it to the guest. The front desk can hold a thousand simultaneous conversations without confusion because every letter carries both. And two different guests can write to the same room in another hotel at the same time — the reply finds its way back because the *pair* of rooms is unique.

> **Interactive animation:** `sockets` — rendered by the page script in the HTML version.

> **Key idea**
>
> A connection is identified by the **four-tuple** `(src ip, src port, dst ip, dst port)`. Only one of the four must differ for two connections to be distinct. So a server is *not* limited to 65535 connections on port 443 — but a client connecting repeatedly to **the same** destination is limited by its ephemeral port range, which is where "cannot assign requested address" under load comes from.

On top of ports sit exactly two transports worth knowing. They differ in one decision — *who is responsible for loss* — and everything else follows from it.

> **Diagram:** `udp-vs-tcp-one-loss` — Same five messages, same lost packet, two different outcomes. Sent `1 2 3 4 5`, the network drops 4 and swaps 2 and 3 → UDP: the app reads `1 3 2 5`, nobody is told → TCP: 4 is resent, 5 waits for it, the app reads `1 2 3 4 5` after a pause.

> **Interactive animation:** `udp-vs-tcp` — rendered by the page script in the HTML version.

1. **Unit** — *UDP:* datagram — boundaries preserved; *TCP:* byte stream — boundaries lost
2. **Setup cost** — *UDP:* none, first packet is data; *TCP:* one round trip before any data
3. **On loss** — *UDP:* gone, silently; *TCP:* retransmitted automatically
4. **On reorder** — *UDP:* delivered out of order; *TCP:* buffered and reordered
5. **Congestion** — *UDP:* none — you can flood a link; *TCP:* backs off automatically
6. **Natural fit** — *UDP:* DNS, voice, video, games, QUIC; *TCP:* HTTP, databases, SSH, anything transactional

> **Warning**
>
> **TCP is a byte stream, not a message stream.** Two `send()` calls may arrive as one `recv()`, and one `send()` may arrive as three. Any protocol over TCP must carry its own framing — a length prefix, a delimiter, or chunked encoding. Assuming "one send, one receive" is the most common bug in hand-rolled network code, and it usually only shows up under load or across the internet, never on localhost.

#### When to Use It & How to Approach Problems with It

1. **Late data is useless, such as live voice?** Consider UDP. If every byte must arrive in order, use TCP.
2. **Writing a protocol on TCP?** Add framing first: a length prefix, a delimiter or chunked encoding. Then read in a loop until the message is complete.
3. **`cannot assign requested address` under load?** The client has run out of ephemeral ports to one destination. Reuse connections.
4. **Counting a server's limit?** One port can hold many connections, because the four-tuple tells them apart.

### Questions

1. Write a TCP client that reads a length-prefixed message correctly

Write a TCP client that reads a length-prefixed message correctly. Why can you not just call `recv(n)` once?

#### 1. Frame a Byte Stream **Loop until complete**

Because `recv(n)` means "give me *up to* n bytes" — it returns whatever has arrived, which may be 1 byte or 3 of the 4 header bytes. The stream has no memory of your message boundaries, so the reader must loop until it has exactly what it needs. This is the code every protocol library has at its core.

```python
import socket, struct

def recv_exactly(sock: socket.socket, n: int) -> bytes:
    """recv() returns 'up to n' bytes - so loop until we truly have n."""
    buf = bytearray()
    while len(buf) < n:
        chunk = sock.recv(n - len(buf))
        if not chunk:                      # empty bytes = peer closed cleanly
            raise ConnectionError(f"closed after {len(buf)} of {n} bytes")
        buf += chunk
    return bytes(buf)

def read_message(sock: socket.socket) -> bytes:
    header = recv_exactly(sock, 4)         # 4-byte big-endian length prefix
    (length,) = struct.unpack("!I", header)
    if length > 10 * 1024 * 1024:          # never trust a length off the wire
        raise ValueError("message too large")
    return recv_exactly(sock, length)

def send_message(sock: socket.socket, payload: bytes) -> None:
    sock.sendall(struct.pack("!I", len(payload)) + payload)   # sendall loops for you
```

```javascript
const net = require("net");

function readMessages(socket, onMessage) {
    let buffer = Buffer.alloc(0);

    socket.on("data", (chunk) => {
        // chunks are arbitrary slices of the stream - accumulate, then parse
        buffer = Buffer.concat([buffer, chunk]);

        while (buffer.length >= 4) {
            const length = buffer.readUInt32BE(0);
            if (buffer.length < 4 + length) break;      // message not complete yet
            onMessage(buffer.subarray(4, 4 + length));
            buffer = buffer.subarray(4 + length);        // may hold the next message
        }
    });
}

const socket = net.createConnection({ host: "127.0.0.1", port: 9000 });
readMessages(socket, (msg) => console.log("message:", msg.toString()));
```

> **Interactive animation:** `q-5-recv-exactly`

2. Three `write()` calls over TCP. What does the receiver read?

Three `write()` calls send "one", "two" and "three" over TCP. What does the receiver read?

#### 1. Watch the Boundaries Vanish **Order kept, pieces vary**

The right bytes, in the right order, in unpredictable pieces. It may be one chunk of `onetwothree`, or three chunks, or `onet` and `wothree`. TCP carries a *stream*, and the edges of your writes are not part of it. Compare the UDP version of the same test: there, each send arrives as exactly one message, or not at all.

```javascript
const net = require("node:net");

const server = net.createServer((socket) => {
    const chunks = [];
    socket.on("data", (d) => chunks.push(d.toString()));
    socket.on("end", () => {
        console.log("messages sent: 3, chunks received:", chunks.length);
        console.log(JSON.stringify(chunks.join("")));
        server.close();
    });
}).listen(0, () => {
    const client = net.connect(server.address().port);
    client.write("one"); client.write("two"); client.write("three");
    client.end();
});
// messages sent: 3, chunks received: 1      (it can also be 2 or 3)
// "onetwothree"
```

<a id="6-the-tcp-connection"></a>

## 6. The TCP Connection

### Theory

- **Setup** `1 RTT`
- **Teardown** `4 segments`
- **TIME_WAIT** `~60 s`
- **State lives in** `both kernels`

A TCP connection is not a thing in the network. It is **agreed state in two kernels** — two sets of sequence numbers, windows and timers that happen to be consistent. Routers in between know nothing about it. That is why a connection survives a route change, and why it can also be "established" on one side and long gone on the other.

> **Interactive animation:** `tcp-handshake` — rendered by the page script in the HTML version.

> **Analogy** 📞
>
> **Picture it — "can you hear me?"**
>
> Before a serious phone call you both confirm the line works: "hello?" — "yes, I hear you, can you hear me?" — "yes". Three messages, and only now does either of you start talking. TCP does exactly this, and for exactly the same reason: *each side needs proof that the other can both send and receive*.

> **Key idea**
>
> Three states you will actually see in `ss` or `netstat`, and what each one accuses:
>
> - **SYN_SENT** piling up — your SYNs are going nowhere. A firewall dropping (not rejecting) packets, or the wrong address entirely.
> - **CLOSE_WAIT** piling up — *your* application received a FIN and never called `close()`. This is a bug in your code, not the network, and it leaks file descriptors until the process dies.
> - **TIME_WAIT** piling up — you are opening and closing connections at a furious rate. Not an error, but a sign that you should be reusing connections.

> **Diagram:** `tcp-states-both-sides` — TCP states on both sides, and what a pile-up in each one means. Client: `CLOSED` → `SYN_SENT` → `ESTABLISHED` → `FIN_WAIT_1, 2` → `TIME_WAIT` (~60 s) → `CLOSED`. Server: `LISTEN` → `SYN_RCVD` → `ESTABLISHED` → `CLOSE_WAIT` → app calls `close()` → `LAST_ACK` → `CLOSED`. Stuck in `SYN_SENT`: SYNs dropped. Stuck in `CLOSE_WAIT`: missing `close()`. Many in `TIME_WAIT`: reuse connections.

- **Why TIME_WAIT exists** — A delayed duplicate from the old connection could otherwise land inside a brand-new one that happens to reuse the same four-tuple. Sixty seconds of silence guarantees it has expired.
- **Why it hurts** — Whoever closes first pays it. A client or proxy that opens a fresh connection per request exhausts its ephemeral ports long before the server is stressed.
- **The real fix — keep-alive** — Reuse the connection. One handshake amortised over a thousand requests removes the handshake latency, the TIME_WAIT, and the slow start.
- **The wrong fix** — `SO_REUSEADDR` on the client, or aggressively recycling TIME_WAIT, papers over the problem and can resurrect exactly the bug the state prevents.

> **Diagram:** `keepalive-one-handshake` — Keep-alive pays the handshake once; a new connection pays it every time. Three requests on an 80 ms path. New connection per request: handshake → `GET 1` → handshake → `GET 2` → handshake → `GET 3` = 480 ms and 3 sockets left in `TIME_WAIT`. Keep-alive: handshake → `GET 1` → `GET 2` → `GET 3` = 320 ms, 160 ms saved, 1 socket.

#### When to Use It & How to Approach Problems with It

1. **Sockets piling up?** Run `ss` and read the state. `SYN_SENT` points at the path, `CLOSE_WAIT` at your code, `TIME_WAIT` at too many short connections.
2. **`CLOSE_WAIT` keeps growing?** Find the code path that receives the close and never calls `close()`.
3. **The peer may crash silently?** Nothing will tell you. Set timeouts, or the connection can look established forever.
4. **Opening a connection per request?** Pool them. The reasons for each state are in [topic 34](#34-tcp-connections).

### Questions

1. "Cannot assign requested address" under load. What is happening?

Under load your service logs "cannot assign requested address" when calling an internal API. Nothing is wrong with the API. What is happening?

#### 1. Pool the Connections **Source ports run out**

Your process is opening a new TCP connection per request and closing it. Each close leaves a `TIME_WAIT` holding that four-tuple for around a minute. Since the destination IP and port are fixed, the only variable is your source port, and Linux offers roughly 28,000 of them — so at more than about 470 new connections per second you run out. The right fix is **connection pooling / keep-alive**, which turns 470 connections per second into a handful held open. Widening `ip_local_port_range` is a stopgap that buys you a small multiple, not a solution.

```python
import requests

# WRONG: a brand-new connection, handshake and TIME_WAIT per call
def fetch_bad(url):
    return requests.get(url, timeout=2).json()

# RIGHT: one Session reuses connections through a pool
session = requests.Session()
adapter = requests.adapters.HTTPAdapter(
    pool_connections=20,      # distinct hosts to keep pools for
    pool_maxsize=100,         # sockets kept alive per host
    max_retries=0,            # retries belong at the application layer
)
session.mount("http://", adapter)
session.mount("https://", adapter)

def fetch_good(url):
    return session.get(url, timeout=2).json()
```

```bash
# count sockets by state - TIME_WAIT dominating confirms the diagnosis
ss -tan | awk 'NR>1 {print $1}' | sort | uniq -c | sort -rn

# how many ephemeral ports do we actually have?
sysctl net.ipv4.ip_local_port_range        # 32768 60999 -> ~28k

# a stopgap, not a fix: widen the range while you deploy pooling
sysctl -w net.ipv4.ip_local_port_range="10240 65535"
```

> **Interactive animation:** `q-6-port-exhaustion`

2. What does a client see if the server crashes or loses power?

A server process crashes while a client is connected. What does the client see? And if the whole server loses power?

#### 1. Who Is Left to Reply **Silence is not a message**

When the **process** dies, its kernel is still alive and closes the socket: the client gets a FIN or a RST, and finds out immediately. When the **machine** loses power, nobody is left to send anything. The client's connection stays `ESTABLISHED`, and if it is only waiting to read, it may wait forever. That second case is why reads need timeouts and idle connections need keep-alives: silence is not a message.

<a id="7-reliability"></a>

## 7. Reliability — Loss & Retransmission

### Theory

- **Sequence numbers count** `bytes`
- **Fast retransmit** `~1 RTT`
- **Timeout retransmit** `200 ms+`
- **Dup ACKs to trigger** `3`

IP loses packets — routinely, by design, whenever a queue is full. TCP's reliability is built from three cheap ingredients: **number every byte, acknowledge what you have, and resend what was never acknowledged**. Everything else is a refinement of how quickly loss is noticed.

> **Analogy** 📄
>
> **Picture it — numbered pages by fax**
>
> You fax a 200-page document. The other side calls back: "I have everything up to page 47." That is a cumulative ACK — one short message covering all of it. If they keep repeating "still up to 47" while pages 48 onward keep arriving, you know precisely which page to resend, and you know it without waiting for any clock.

> **Diagram:** `cumulative-ack-hole` — One lost segment pins the ACK, three duplicates trigger the resend. `1000` arrives → `ACK 2000` → `2000` is lost, `3000`, `4000`, `5000` arrive but sit behind the hole → `ACK 2000` three more times → `2000` is resent → the hole is filled → `ACK 6000`.

> **Interactive animation:** `tcp-retransmission` — rendered by the page script in the HTML version.

> **Key idea**
>
> The two recovery paths have wildly different costs, and knowing which one you are hitting is most of TCP debugging. **Fast retransmit** is triggered by three duplicate ACKs and costs about one round trip. **An RTO timeout** costs at least 200 ms — often a full second after backoff — and resets the congestion window to one segment. A p50 of 5 ms with a p99 of almost exactly 200 ms or 1 s is a retransmission timeout, not slow code.

> **Diagram:** `fast-retransmit-vs-rto-cost` — A timeout stalls the connection far longer than a fast retransmit. Bars drawn to scale for a 50 ms RTT: 3 duplicate ACKs → resend after about 50 ms (1 RTT), window halves → timer fires (RTO) → 250 ms, window drops to 1 segment → resend lost too → 500 ms → lost again → 1 s.

- **Cumulative ACK** — "I have everything below X." One lost ACK is harmless because the next one covers it — elegant and self-healing.
- **...but it hides the details** — A cumulative ACK cannot say "I have 5 and 7 but not 6", so a naive sender would resend everything after the gap.
- **SACK fixes that** — Selective acknowledgement lists the blocks actually received, so only the true gap is retransmitted. On by default everywhere; worth confirming it survived your middleboxes.
- **Loss ≠ congestion** — TCP assumes every loss means the network is full. On a wireless link, loss is often just interference — and backing off makes throughput worse for no reason.

> **Tip**
>
> Retransmissions are measurable, not mysterious. `ss -ti` prints `retrans:` counters, RTT and its variance per connection; `nstat -az TcpRetransSegs` gives the machine-wide count. A retransmission rate above roughly **0.5%** on a wired path means something in the middle is dropping, and no amount of application tuning will help.

#### When to Use It & How to Approach Problems with It

1. **Latency spikes of about 200 ms or 1 s?** Suspect a retransmission timeout before you blame slow code.
2. **Did the lost packet have others behind it?** Three duplicate ACKs repair it in about one round trip. The last packet of a reply has to wait for the timer.
3. **A file must arrive intact?** Do not rely on the TCP checksum. Compare a hash of the whole file at both ends.
4. **Need the timer arithmetic?** It is worked through in [topic 35](#35-tcp-reliability).

### Questions

1. Why does losing the last packet of a reply cause a visible pause?

Losing a packet in the middle of a large download is barely noticeable, but losing the last packet of a small reply causes a visible pause. Why?

#### 1. Count the Duplicate ACKs **No hint, timer only**

In the middle of a download, later packets keep arriving, and each triggers a duplicate ACK. Three of them tell the sender what is missing within about one round trip. After the *last* packet there is nothing more to arrive, so there are no duplicates and no hint. The sender has to wait for its timer, at least 200 ms on Linux. Small replies are nearly all "last packet", which is why APIs feel loss much more than downloads do.

> **Interactive animation:** `q-7-lost-last-packet`

2. Does the TCP checksum guarantee that a file arrived intact?

#### 1. Hash From End to End **No, checksum is weak**

No. It is a 16-bit sum that catches most line errors, but some corruption gets through, and it says nothing about damage *before* sending or *after* receiving, such as a faulty disk or bad memory in a proxy. TLS adds strong integrity checking to the journey. For the file itself, compare a cryptographic hash from end to end: this is what package managers, Git and container registries do.

<a id="8-flow-and-congestion-control"></a>

## 8. Flow Control & Congestion Control

### Theory

- **Receiver's limit** `rwnd`
- **Network's limit** `cwnd`
- **In flight** `min of the two`
- **Throughput** `window / RTT`

Two completely different things can force a sender to slow down, and confusing them wastes days. **Flow control** protects the *receiver* from being overrun. **Congestion control** protects the *network* from being overrun. They use separate windows, and a sender may keep in flight only the smaller of the two.

> **Diagram:** `two-windows-smaller-wins` — Two windows limit the sender, only the smaller one counts. Receiver → `rwnd = 6` segments (free buffer space, sent in every ACK) → sender. Network → `cwnd = 4` segments (the sender's own guess, learned from loss) → sender. In flight: `min(6, 4) = 4`.

> **Analogy** 🚰
>
> **Picture it — filling a bath through a hose**
>
> Flow control is the bath telling you it is nearly full, so stop pouring. Congestion control is the hose itself: push harder than it can carry and the excess just backs up. Both limit your rate, but the remedy is completely different — a bigger bath solves one, and nothing but patience solves the other.

> **Interactive animation:** `tcp-window` — rendered by the page script in the HTML version.

> **Key idea**
>
> **Throughput = window ÷ RTT.** On a 100 ms path a 64 KB window gives about 5 Mbit/s no matter how much bandwidth you paid for. This is the bandwidth-delay product, and it is why a transatlantic copy that stubbornly refuses to go faster is nearly always a *window* problem, not a *bandwidth* problem. Window scaling and larger socket buffers are the lever.

The second window is more interesting, because nothing tells the sender how fast the network can go. It has to **discover** the limit by probing until something breaks, then back off — forever.

> **Diagram:** `cwnd-sawtooth` — cwnd climbs until a packet drops, halves, then climbs again. Slow start `1 → 2 → 4 → 8 → 16 → 32 → 64` → loss at 64 → halve to `32` → `+1` per round trip up to `36` → loss → halve to `18` → climb again: the sawtooth.

> **Interactive animation:** `congestion-control` (option=reno) — rendered by the page script in the HTML version.

> **Warning**
>
> **Bufferbloat.** A loss-based sender only stops when a packet is dropped — so if a router has a huge buffer, the sender happily fills it and every flow sharing that link inherits hundreds of milliseconds of pure queueing delay. Symptom: a large download makes video calls unusable while showing zero packet loss. The fix lives in the router (fair queueing, CoDel), not in your application.

#### When to Use It & How to Approach Problems with It

1. **A copy will not go faster on an idle link?** Multiply bandwidth by RTT. If the window is smaller than that, the window is the limit.
2. **Before you buy more bandwidth:** divide your window by the RTT. That is the most one connection can reach.
3. **Which side is holding the sender back?** Read `ss -ti`. `rwnd` is the receiver, `cwnd` is the network.
4. **Calls stutter during a big download?** Suspect bufferbloat: a full router buffer adds delay even without loss.

### Questions

1. A transfer reaches only 6 Mbit/s on an idle 1 Gbit/s link. Why?

Two data centres are connected by a 1 Gbit/s link with 80 ms RTT. A single `scp` transfer only reaches 6 Mbit/s. The link is not busy. Why?

#### 1. Size the Window to Pipe **10 MB in flight**

Compute the bandwidth-delay product: 1 Gbit/s × 0.08 s = 10 MB. To keep that pipe full a sender must have **10 MB in flight**. A 64 KB window gives 64 KB ÷ 0.08 s ≈ 6.5 Mbit/s — which matches the observed number. That is the largest window TCP can use *without scaling*, so scaling is switched off, stripped by a middlebox, or the socket buffer is fixed at a small size. Nothing is broken; the window is the bottleneck. Fix it by enabling window scaling and raising the socket buffer limits, or sidestep it with parallel streams. Note also that a *single* lost packet on such a path is brutal: recovering a large window one segment per 80 ms RTT takes minutes (CUBIC, the Linux default, is much quicker, but still pays seconds).

```python
bandwidth_bps = 1_000_000_000        # 1 Gbit/s
rtt_seconds = 0.080                  # 80 ms

bdp_bytes = bandwidth_bps / 8 * rtt_seconds
print(f"bandwidth-delay product: {bdp_bytes / 1e6:.1f} MB in flight to fill the pipe")
# bandwidth-delay product: 10.0 MB in flight to fill the pipe

for window_kb in (64, 1024, 16384):
    throughput = (window_kb * 1024 * 8) / rtt_seconds
    print(f"{window_kb:>6} KB window -> {throughput / 1e6:6.1f} Mbit/s")
#     64 KB window ->    6.6 Mbit/s
#   1024 KB window ->  104.9 Mbit/s
#  16384 KB window -> 1677.7 Mbit/s
```

```javascript
const bandwidth = 1_000_000_000;          // 1 Gbit/s
const rtt = 0.080;                        // 80 ms

console.log("in flight to fill the pipe:", bandwidth / 8 * rtt / 1e6, "MB");
// in flight to fill the pipe: 10 MB

for (const kb of [64, 1024, 16384]) {
    const mbps = kb * 1024 * 8 / rtt / 1e6;
    console.log(`${kb} KB window -> ${Math.min(mbps, bandwidth / 1e6).toFixed(1)} Mbit/s`);
}
// 64 KB window -> 6.6 Mbit/s
// 1024 KB window -> 104.9 Mbit/s
// 16384 KB window -> 1000.0 Mbit/s      <- now the LINK is the limit
```

```bash
# is window scaling even on? (it must be, for windows above 64 KB)
sysctl net.ipv4.tcp_window_scaling

# raise the auto-tuning ceiling: min, default, max bytes
sysctl -w net.ipv4.tcp_rmem="4096 131072 16777216"
sysctl -w net.ipv4.tcp_wmem="4096 131072 16777216"

# watch it work: cwnd, rtt and the negotiated send window, live
ss -ti dst 10.20.0.9 | grep -E 'cwnd|rtt|send'
```

> **Interactive animation:** `q-8-window-limits-scp`

2. Phone downloading from a fast server. Which window limits it?

A phone on a slow connection downloads from a fast server. Which window limits the transfer, and how would you tell?

#### 1. Read the Socket Statistics **Usually cwnd**

Usually **cwnd**, the network's limit: the slow radio link is the bottleneck, so the sender discovers its capacity through loss or rising delay. It would be **rwnd** if the app stopped reading, for example because it is writing to slow storage. Look at the sender with `ss -ti`. A small `cwnd` with retransmissions points to the network; output containing `rwnd_limited` points to the receiver, and that is an application problem, not a network one.

<a id="unit-3"></a>

## Unit 3 — Applications & the Web

The protocols every web request depends on: naming, HTTP, encryption and the boxes in between.

<a id="9-dns"></a>

## 9. DNS

### Theory

- **Transport** `UDP 53`
- **Cold lookup** `4 queries`
- **Warm lookup** `< 1 ms`
- **Change latency** `= TTL`

Nothing on the internet routes on names, so every connection begins with a translation you did not write and cannot see. DNS is a **distributed, cached, delegated database** — and the three adjectives are the whole design.

> **Diagram:** `dns-delegation-tree` — www.example.com: each server knows only the next level down. Browser → recursive resolver → 1 root: "who runs `.com`?" → 2 `com`: "who runs `example.com`?" → 3 `example.com`: "where is `www`?" → `www = 93.184.216.34`, cached for its TTL of 300 s. `org`, `net`, `google.com` and `mail` are never asked.

> **Analogy** 📚
>
> **Picture it — a librarian who only knows other librarians**
>
> You ask for a book. The librarian does not have it, but knows which building holds that category; that building's librarian knows which floor; that floor's librarian actually has it. Nobody holds the full catalogue, everybody holds one level of referral, and the answer is remembered on the way back so the next person is served instantly.

> **Interactive animation:** `dns-resolution` — rendered by the page script in the HTML version.

> **Key idea**
>
> **TTL is a promise you cannot withdraw.** Once an answer leaves the authoritative server, it lives in caches you do not control for the full TTL — resolvers, operating systems, browsers, and long-running programs that looked the name up once at startup. So the migration procedure is always: lower the TTL to 60 s *at least a full TTL before* the change, make the change, verify, then raise it again.

> **Diagram:** `dns-ttl-lower-first` — Lower the TTL a full TTL before the change, not on the day. Change on the day with TTL 3600 s → the old IP is still served for up to 1 h. Lower the TTL from 3600 s to 60 s first → wait 1 h so old copies expire → change the record → 60 s later everyone sees the new IP.

- **A / AAAA** — Name → IPv4 / IPv6 address. The ordinary case.
- **CNAME** — Name → another name. Cannot coexist with other records at the same name, which is why the bare apex of a domain needs an ALIAS/ANAME instead.
- **MX / TXT** — Mail routing and verification (SPF, DKIM, domain ownership). Deleting a "useless" TXT record is a classic way to break email for a week.
- **DNS is not a load balancer** — Round-robin A records give you crude spreading with no health checks and client-side caching you cannot flush. Use it for coarse geography, not for failover.

#### When to Use It & How to Approach Problems with It

1. **About to move a service?** Lower the TTL at least one full TTL before the change, switch, verify, then raise it again.
2. **Some users still reach the old server?** Check each cache in turn: resolver, operating system, browser and your own long-running program.
3. **Just created a missing record and it still fails?** The earlier error may be cached. Ask the authoritative server directly and wait.
4. **Want DNS to balance load?** It is not a load balancer. Use a real one, as in [topic 12](#12-proxies-and-cdns).

### Questions

1. After a DNS change some users still reach the old server. Why?

You point a domain at a new server. Some users reach it immediately, others get the old one for hours. Nothing is wrong with either server. Explain.

#### 1. Check Every Cache Layer **TTLs expire separately**

Caching, at several independent levels. Each resolver holds the old record until *its* copy's TTL expires, and its countdown started whenever *it* asked — so different users expire at different moments. Some clients are worse: connection pools keep using the address they first resolved, older JVMs running with a security manager cached lookups forever, and browsers keep their own cache. This is why "DNS propagation" is a misleading phrase; nothing propagates, records simply expire at different times. The fix is planning, not force: lower the TTL in advance and **keep the old server running until the longest TTL has passed**.

```bash
# what does the authoritative server say? (bypasses every cache)
dig @ns1.example.com www.example.com +norecurse

# what does a public resolver still have cached, and for how long?
dig @1.1.1.1 www.example.com          # look at the TTL - it counts DOWN

# replay the full delegation walk: root -> .com -> authoritative
dig +trace www.example.com

# and what does THIS machine believe, cache included?
resolvectl query www.example.com
```

```python
import socket, time

# getaddrinfo goes through the OS resolver and its cache - not the network,
# which is why this can keep returning a stale answer long after dig is correct
for _ in range(3):
    infos = socket.getaddrinfo("www.example.com", 443, proto=socket.IPPROTO_TCP)
    print(sorted({info[4][0] for info in infos}))
    time.sleep(1)

# in the JVM the equivalent setting is networkaddress.cache.ttl: 30 s by default,
# but "forever" on older versions with a security manager - set it explicitly
```

> **Interactive animation:** `q-9-ttl-expiry`

2. You create a missing DNS record. Why does the name still fail?

You type a name that does not exist, then create the record a minute later. Why does it still fail?

#### 1. Negative Caching **Errors are cached too**

"No such name" is an answer too, and it is cached: this is **negative caching**. How long it lasts comes from the domain's SOA record, often between five minutes and an hour. So create the DNS record *before* anything tries to use it. In automated deployments, a health check that polls a new name too early can poison the resolver's cache and make a perfectly good release look broken.

<a id="10-http"></a>

## 10. HTTP — 1.1, 2 and 3

### Theory

- **HTTP/1.1** `1 request at a time`
- **HTTP/2** `multiplexed on TCP`
- **HTTP/3** `multiplexed on QUIC`
- **Browser conns per host** `6`

HTTP itself is simple: a request line, headers, a blank line, a body. What changed across three versions is not the semantics — a `GET` is still a `GET` — but **how many conversations can share one connection, and what blocks what**.

> **Diagram:** `hol-blocking-moves-down` — Head-of-line blocking moves down the stack, then disappears. HTTP/1.1: one request at a time, blocked in HTTP (so browsers open 6 connections) → HTTP/2: many streams, but one ordered TCP stream, blocked in TCP (1 lost packet stalls all streams) → HTTP/3: many streams over QUIC with order per stream, not blocked.

> **Interactive animation:** `http-versions` — rendered by the page script in the HTML version.

> **Key idea**
>
> Follow head-of-line blocking as it moves down the stack, because that is the entire story. **HTTP/1.1** blocks at the HTTP layer — one request per connection, so browsers open six. **HTTP/2** fixes that with binary framing and streams, but all streams share one TCP connection, so a single lost packet stalls every stream — blocking moved into TCP. **HTTP/3** replaces TCP with QUIC, which tracks loss per stream, so it is finally gone.

- **Keep-alive is free money** — Reusing a connection removes a TCP handshake, a TLS handshake and a slow start per request. It is almost always the largest single client-side win.
- **HTTP/1.1 workarounds hurt on HTTP/2** — Domain sharding and giant bundles were invented to beat the six-connection limit. On HTTP/2 they split the connection, break priorities and defeat caching.
- **Status codes are a contract** — `4xx` means do not retry, the request is wrong. `5xx` and `429` mean retry with backoff and jitter. Retrying a `400` forever is how you build an outage.
- **Idempotency decides retry safety** — `GET`, `PUT` and `DELETE` can be retried; `POST` cannot, unless you send an idempotency key. Networks retry — plan for duplicates.

> **Diagram:** `http-retry-decision` — Retry or not? The status code decides first, the method second. Request failed → `4xx`: do not retry, the request itself is wrong → `5xx` or `429`: is the method safe to repeat? → `GET`, `PUT`, `DELETE`: retry with backoff and jitter → `POST`: retry only with an idempotency key.

> **Tip**
>
> The header that solves the most real problems is `Cache-Control`. `no-store` for anything private, `public, max-age=31536000, immutable` for hashed static assets, and `stale-while-revalidate` to serve instantly while refreshing in the background. Get those three right and you have removed most of your traffic before writing any code.

#### When to Use It & How to Approach Problems with It

1. **A request failed, should you retry?** Retry 5xx and 429 with backoff and jitter. Do not retry other 4xx errors.
2. **Is the call safe to repeat?** GET, PUT and DELETE are. A POST needs an idempotency key first.
3. **Moved to HTTP/2 and nothing got faster?** Check the protocol really in use, then remove domain sharding and giant bundles.
4. **Loss on a mobile network?** HTTP/2 streams share one TCP connection. HTTP/3 in [topic 42](#42-http3) removes that stall.

### Questions

1. Which of GET, PUT, DELETE and POST are safe to retry?

Which of these can a client safely retry after a timeout: `GET /order/7`, `PUT /order/7`, `DELETE /order/7`, `POST /orders`?

#### 1. Check for Idempotency **POST needs a key**

The first three. After a timeout you do not know whether the server did the work, so the question is whether doing it *twice* is harmful. Reading twice, setting the same value twice or deleting twice all leave the same result: they are **idempotent**. `POST /orders` may create two orders. Make it safe with an idempotency key: the client sends a unique ID, and the server remembers it and returns the first result again.

> **Interactive animation:** `q-10-safe-to-retry`

2. You switched to HTTP/2 and the site is no faster. What do you check?

#### 1. Verify Before Blaming Protocol **Is HTTP/2 really used?**

First, whether it is really in use: `curl -sI --http2` or the protocol column in the browser's network tab. A proxy in front may still be speaking HTTP/1.1. Second, whether old workarounds remain: assets spread over several domains need several connections, which defeats multiplexing. Third, whether the protocol was ever the bottleneck. If the page waits 800 ms for the server, no version of HTTP will help.

<a id="11-tls-and-https"></a>

## 11. TLS & HTTPS

### Theory

- **TLS 1.3 handshake** `1 RTT`
- **Resumed, with early data** `0 RTT`
- **TLS 1.2 handshake** `2 RTT`
- **Gives you** `privacy + integrity + identity`

TLS provides three things, and people remember only the first. **Confidentiality**: nobody can read the traffic. **Integrity**: nobody can modify it undetected. **Identity**: you are talking to who you think. Without the third the first two are worthless — a perfectly encrypted channel to an attacker is still an attacker.

> **Analogy** 🛂
>
> **Picture it — a passport check before a private room**
>
> Anyone can offer you a soundproof room. The point of the passport check is to establish that the person leading you into it is the bank manager and not a stranger who bought the same door. The certificate is the passport; the certificate authority is the issuing government; your browser's trust store is the list of governments you accept.

> **Diagram:** `tls-certificate-chain` — Trusting example.com — Follow the Signatures Up to a Root You Already Have. leaf `example.com` → signed by the intermediate → signed by a root already in the trust store.

> **Interactive animation:** `tls-handshake` — rendered by the page script in the HTML version.

> **Warning**
>
> **Disabling certificate verification is not "fixing a TLS error".** `verify=False`, `-k`, `rejectUnauthorized: false` — each of these turns an authenticated channel into an encrypted one with a stranger. The real causes are almost always mundane: an expired certificate, a missing intermediate in the chain, a hostname that does not match the SAN list, or a clock that is wrong.

#### When to Use It & How to Approach Problems with It

1. **A certificate error in your code?** Never turn verification off. Check expiry, the hostname against the SAN list, the chain and the clock.
2. **Works in the browser but not in your service?** Inspect the chain the server sends. A missing intermediate is the usual cause.
3. **Asking who can read HTTPS traffic?** Separate content from metadata. The content stays private unless someone installed their own root on your device.
4. **Need the handshake and chain details?** See [topic 43](#43-tls).

### Questions

1. A certificate works in the browser but your service rejects it

A certificate works in your browser but your service rejects it with "unable to get local issuer certificate". Both machines trust the same CA. What is different?

#### 1. Inspect the Presented Chain **Missing intermediate**

The server is not sending the full chain. Browsers hide this: when an intermediate is missing they quietly fetch it using the AIA extension, or already have it cached, so the page loads. Most libraries do not — they check the chain exactly as presented and fail. So the certificate is fine and the trust store is fine; the **server's bundle is incomplete**. Fix it on the server by concatenating the leaf and every intermediate (never the root) into the chain file, and verify with a client that does not do you any favours.

```bash
# what does the server actually send? Look for the full chain, not just the leaf
openssl s_client -connect example.com:443 -servername example.com -showcerts </dev/null

# the verdict line, and the expiry dates
echo | openssl s_client -connect example.com:443 -servername example.com 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName

# curl fails the same way a library would - a better test than a browser
curl -sSv https://example.com >/dev/null
```

```python
import ssl, socket

ctx = ssl.create_default_context()          # verifies hostname AND chain - keep it that way

with socket.create_connection(("example.com", 443), timeout=3) as raw:
    with ctx.wrap_socket(raw, server_hostname="example.com") as tls:
        cert = tls.getpeercert()
        print("protocol :", tls.version())              # TLSv1.3
        print("cipher   :", tls.cipher()[0])
        print("expires  :", cert["notAfter"])
        print("names    :", [v for k, v in cert["subjectAltName"] if k == "DNS"])

# ssl.SSLCertVerificationError with 'unable to get local issuer certificate'
# means the SERVER omitted an intermediate - not that you should disable verification
```

> **Interactive animation:** `q-11-missing-intermediate`

2. Can your employer or a café read your HTTPS traffic?

#### 1. Metadata Versus Content **Unless their root installed**

Not the content. They can see which IP you contact, how much data flows and when, and usually the site's *name*, from the DNS query and from the SNI field at the start of the connection. The exception is a work computer on which the company has installed its own root certificate. A proxy can then impersonate every site, decrypt everything and encrypt it again. Check who issued the certificate: if it is your employer rather than a public authority, you are being inspected.

<a id="12-proxies-and-cdns"></a>

## 12. Proxies, Load Balancers & CDNs

### Theory

- **L4 balancer** `sees the 4-tuple`
- **L7 balancer** `sees the request`
- **CDN edge RTT** `2–20 ms`
- **Origin RTT** `50–250 ms`

Almost nothing in production talks directly to the process that answers it. In between sit proxies — and there are only two interesting kinds. A **layer 4** balancer forwards packets by four-tuple: fast, protocol-agnostic, blind to content. A **layer 7** balancer terminates the connection, reads the request, and can route by path, header or cookie — and therefore must also terminate TLS.

> **Diagram:** `l4-vs-l7-balancer` — A Layer 4 Balancer Sees Addresses — a Layer 7 Balancer Reads the Request. L4: 4-tuple → pick a backend. L7: decrypt TLS → read `GET /api/users` → pick by path → /api servers.

> **Interactive animation:** `load-balancing` (option=rr) — rendered by the page script in the HTML version.

> **Key idea**
>
> Choose the algorithm by **how variable your request cost is**. Uniform requests → round robin, and its simplicity is a feature. Wildly variable requests → least connections, so slow backends stop attracting work. Cache locality or sticky sessions → consistent hashing, accepting that it makes deploys and drains harder. And whichever you pick, **health checks are what actually keep you up**.

The other machine in the middle is a cache close to the user. Its main product is not bandwidth — it is **the elimination of distance**, and with it the round trips that dominate page load.

> **Interactive animation:** `cdn` — rendered by the page script in the HTML version.

- **Latency collapses** — TCP and TLS handshakes now complete against a server milliseconds away, so even uncacheable, personalised responses get faster.
- **Origin load collapses** — A 95% hit ratio means 20× fewer requests reach your servers — the cheapest capacity you will ever buy.
- **Invalidation is the hard part** — A purge must reach every edge. Hash your filenames (`app.9f2a1c.js`) so a deploy is a new URL and nothing ever needs purging.
- **You lose the client's IP** — Everything behind a proxy sees the proxy's address unless `X-Forwarded-For` is set and — importantly — *trusted only from your own proxies*. Blindly trusting that header is a real vulnerability.

> **Warning**
>
> **A padlock in the browser says nothing about your internal network.** If TLS terminates at the load balancer, the traffic behind it is plaintext unless you re-encrypt. Decide that deliberately — and if the answer is "the internal network is trusted", make sure you can defend why.

#### When to Use It & How to Approach Problems with It

1. **Route by path, header or cookie?** You need a layer 7 proxy, and it must terminate TLS. For plain fast forwarding, layer 4 is enough.
2. **Picking an algorithm?** Similar requests: round robin. Very uneven ones: least connections. Cache locality: consistent hashing.
3. **Reading the client IP behind a proxy?** Trust the forwarded header only for the part your own proxies added, counting from the right.
4. **The API cannot be cached?** A CDN can still help, because the handshakes finish near the user. See [topic 46](#46-cdns).

### Questions

1. Every request comes from 10.0.0.5. How do you find the real client?

Your app logs show every request coming from `10.0.0.5`. What is that, and how do you get the real client?

#### 1. Read the Header Safely **Trust from the right**

It is your load balancer. It ended the client's connection and opened a new one, so its address is the only one your socket can see. The proxy records the original in `X-Forwarded-For`. The trap is that a client can send that header too. So read it from the **right**, skipping only the addresses of proxies you operate, and take the first one you do not recognise.

```javascript
const TRUSTED = new Set(["10.0.0.5", "10.0.0.6"]);        // our own proxies

// Walk from the RIGHT: each trusted proxy vouches for the entry before it.
function clientIp(peer, xff = "") {
    const chain = [...xff.split(",").map((s) => s.trim()).filter(Boolean), peer];
    while (chain.length > 1 && TRUSTED.has(chain.at(-1))) chain.pop();
    return chain.at(-1);
}

// The attacker sent "X-Forwarded-For: 1.2.3.4"; our proxy appended the truth.
console.log(clientIp("10.0.0.5", "1.2.3.4, 203.0.113.9"));   // 203.0.113.9
// Straight to the app, bypassing the proxy: the header is ignored.
console.log(clientIp("203.0.113.9", "1.2.3.4"));             // 203.0.113.9
```

> **Interactive animation:** `q-12-real-client-ip`

2. Is a CDN any use in front of an API it cannot cache?

A CDN cannot cache a personalised API. Is there any reason to put one in front of it?

#### 1. Terminate Near the User **About 300 ms to 115 ms**

Yes: distance. A new HTTPS connection to an origin 100 ms away costs about 300 ms before the first byte (TCP, TLS, then the request). With an edge 5 ms away, the handshakes finish in 10 ms, and the edge forwards the request over a connection that is *already open*. The total falls to roughly 115 ms with nothing cached. You also gain protection against attacks and a second chance to retry on a better route.

<a id="unit-4"></a>

## Unit 4 — Putting It to Work & Recap

A systematic way to debug network problems, and the whole stack on one page.

<a id="13-debugging"></a>

## 13. Debugging a Network Problem

### Theory

- **Method** `bottom up`
- **Refused** `RST — nothing listening`
- **Timed out** `dropped — firewall`
- **Works small, hangs big** `MTU`

Almost every network problem is diagnosed by the same ladder, climbed from the bottom. The value of doing it in order is that **a failure at any layer looks identical from the application** — "it's slow", "it hangs", "connection error" — and only the ladder distinguishes them.

> **Interactive animation:** `traceroute` — rendered by the page script in the HTML version.

> **Key idea**
>
> Two failure messages that are almost never read carefully enough. **Connection refused** means a machine answered with a TCP RST — you reached it, and nothing is listening on that port. **Connection timed out** means *silence* — a firewall dropped the packet, or you are talking to the wrong address entirely. The first is an application problem; the second is a network problem. They are never confused once you know the difference.

> **Diagram:** `refused-vs-timeout` — Connect to Port 443 — the Kind of Failure Tells You Where to Look. SYN → SYN-ACK: port open. SYN → RST: refused, an application problem. SYN → silence: timed out, a network problem.

The other classic is a connection that establishes happily and then hangs the moment something large is transferred. That shape — small requests fine, big responses dead — has one usual cause.

> **Interactive animation:** `ip-fragmentation` — rendered by the page script in the HTML version.

> **Tip**
>
> Learn to read `tcpdump` even a little — it is the only tool that shows what actually happened rather than what a library reported. `sudo tcpdump -ni any port 443 and host 10.0.4.21` answers "did my packet even leave?", which is the question that ends most arguments between two teams.

#### When to Use It & How to Approach Problems with It

1. **It just says connection error?** Climb from the bottom: address, route, name, port, TLS, then HTTP. Stop at the first step that fails.
2. **Refused or timed out?** Refused means nothing listens on that port. Timed out means silence, so check firewalls and the address.
3. **Small requests work and big ones hang?** Suspect the path MTU. See [topic 25](#25-the-ip-header).
4. **Two teams blame each other?** Capture with `tcpdump` and see whether the packet left and whether it arrived.

### Questions

1. Narrow "the API is slow" down to a layer in under two minutes

"The API is slow." Give the sequence of commands that narrows this to a layer in under two minutes.

#### 1. Climb the Layer Ladder **Each step rules out causes**

Work upward, and let each answer eliminate a whole class of causes. Name resolution first, because a slow DNS lookup is invisible in application logs. Then reachability and RTT, to separate network latency from server time. Then the port itself, to distinguish refused from filtered. Then a full HTTP timing breakdown, which splits DNS, connect, TLS and server processing into separate numbers — and at that point the answer is usually obvious. Only then look at retransmissions.

```bash
# 1. name -> address, and how long that itself took
dig +stats api.example.com | grep -E 'Query time|ANSWER'

# 2. is the host reachable, and what is the real RTT?
ping -c5 api.example.com

# 3. is the port open? refused (RST) and filtered (silence) are different bugs
nc -vz api.example.com 443

# 4. split the request into phases - this usually ends the investigation
curl -sS -o /dev/null -w \
 'dns %{time_namelookup}s  connect %{time_connect}s  tls %{time_appconnect}s
server %{time_starttransfer}s  total %{time_total}s\n' \
 https://api.example.com/health

# 5. is the path itself lossy? sustained loss to the FINAL hop is what counts
mtr -rwc 50 api.example.com

# 6. are we retransmitting? >0.5% on a wired path means the network is dropping
ss -ti state established '( dport = :443 )' | grep -o 'retrans:[0-9/]*'
```

```python
import socket, ssl, time

host, port = "api.example.com", 443
t0 = time.perf_counter()

addr = socket.getaddrinfo(host, port, proto=socket.IPPROTO_TCP)[0][4]
t_dns = time.perf_counter()

sock = socket.create_connection(addr, timeout=5)
t_tcp = time.perf_counter()

tls = ssl.create_default_context().wrap_socket(sock, server_hostname=host)
t_tls = time.perf_counter()

tls.sendall(b"GET /health HTTP/1.1\r\nHost: " + host.encode() + b"\r\nConnection: close\r\n\r\n")
tls.recv(1)                              # block until the FIRST byte comes back
t_first = time.perf_counter()

print(f"dns    {t_dns  - t0:.3f}s")      # slow here -> resolver, not your service
print(f"tcp    {t_tcp  - t_dns:.3f}s")   # slow here -> distance, or a full accept queue
print(f"tls    {t_tls  - t_tcp:.3f}s")   # slow here -> handshake, cert chain, CPU
print(f"server {t_first - t_tls:.3f}s")  # slow here -> and only here is it your code
```

2. curl works on your laptop but times out in a container. Why?

`curl` to a service works from your laptop but times out from a container on the same machine. Where do you look?

#### 1. Compare Environments by Layer **Silence means dropped**

A timeout means silence, so think "dropped" or "sent to the wrong place", not "nothing listening". Compare the two environments one layer at a time. Does the name resolve to the same address in both? Inside a container, `localhost` is the *container*, not your machine. Which route does each use (`ip route get`)? Docker's `172.17.0.0/16` may overlap with the network you are trying to reach, in which case the packets never leave the host. Finally, is a firewall or VPN admitting your laptop's address but not the container's?

> **Interactive animation:** `q-13-container-timeout`

<a id="14-basic-recap"></a>

## 14. Basic Recap: The Whole Thing on One Page

### Theory

Every idea in this course appears, in order, in the most ordinary act on the internet: typing a URL and pressing Enter. Watch the time accumulate, and notice how little of it belongs to the server.

> **Interactive animation:** `packet-journey` — rendered by the page script in the HTML version.

> **Key idea**
>
> **Latency is composed of round trips, and round trips are bounded by physics.** Every serious web performance technique — keep-alive, connection pooling, HTTP/2 multiplexing, TLS 1.3 and resumption, CDNs, HTTP/3 — attacks the *number of round trips*, not the amount of compute. Once you see that, the whole field stops looking like a pile of acronyms.

1. **Connection refused, instantly** — *Most likely layer:* Transport; *First thing to check:* Is anything in `LISTEN`? Bound to `127.0.0.1` instead of `0.0.0.0`?
2. **Connection times out** — *Most likely layer:* Network / firewall; *First thing to check:* Security group, route table, NACL — packets are being dropped, not rejected
3. **Works by IP, not by name** — *Most likely layer:* Application (DNS); *First thing to check:* `dig` against the authoritative server, then the resolver
4. **Handshake fine, large transfers hang** — *Most likely layer:* Network (MTU); *First thing to check:* Tunnel or VPN in the path; ICMP being blocked
5. **p99 spikes to exactly ~200 ms or ~1 s** — *Most likely layer:* Transport; *First thing to check:* TCP retransmission timeout — check `retrans` counters
6. **Throughput capped far below the link** — *Most likely layer:* Transport; *First thing to check:* Bandwidth-delay product — window size, not bandwidth
7. **Idle connections die overnight** — *Most likely layer:* Network (NAT / LB); *First thing to check:* Idle timeout; enable keep-alives below it
8. **Certificate error in code, fine in browser** — *Most likely layer:* Application (TLS); *First thing to check:* Missing intermediate in the server's chain
9. **"Cannot assign requested address" under load** — *Most likely layer:* Transport; *First thing to check:* Ephemeral port exhaustion — pool your connections
10. **One user slow, everyone else fine** — *Most likely layer:* Link / last mile; *First thing to check:* `mtr` from that user; bufferbloat on their uplink

<a id="basic-you-can-now"></a>

#### You can now…

1. **Trace a packet across all four layers** — explain what changes at every hop (MAC addresses) and what stays end to end (IPs, ports, TLS).
2. **Read any CIDR block and route table** — tell whether two IPs are on the same subnet, why NAT needs port translation, and how longest prefix match picks the next hop.
3. **Explain TCP's three jobs** — connection lifecycle, loss recovery (fast retransmit vs RTO), and why throughput is bounded by window ÷ RTT and congestion control.
4. **Debug production network failures bottom up** — separate DNS failures, refused vs timed-out sockets, MTU black holes, and TLS chain errors in minutes.
5. **Continue to [Advanced](#advanced) below** — for IPv6, VLANs, OSPF and BGP, TCP tuning, HTTP/2 and QUIC internals, cloud networking, security and the full performance playbook.

> **Interview**
>
> **If you remember five things:** layering means the outermost header is local and the innermost is end to end; longest prefix match decides every route; a connection is state in two kernels, identified by a four-tuple; throughput is window ÷ RTT while latency is round trips × distance; and when it breaks, debug bottom up — refused and timed out are different bugs.

---

<a id="advanced"></a>

## Advanced

Everything beneath the everyday abstractions in full depth: formal layering, bandwidth-delay math, Ethernet and VLANs, IPv6, OSPF and BGP, TCP internals and tuning, HTTP/1.1 through HTTP/3 and QUIC, PKI, socket programming, cloud networking, security and the production performance playbook.

<a id="unit-5"></a>

## Unit 5 — Foundations & Performance Math

Layers, encapsulation and the two numbers, latency and bandwidth, that govern every network.

<a id="15-why-layers-exist"></a>

## 15. Why Layers Exist

### Theory

> **Key idea**
>
> In [Basic (§1–§14)](#basic) you built the everyday mental models for packets, subnets, TCP, DNS, HTTP and TLS. Advanced unpacks the formal reasoning, the wire-level edge cases and the numbers behind every one of them.

Begin with the raw problem, stripped of all vocabulary. You have two computers and something that can carry a signal between them — copper, fibre, radio. You want a program on one to send a message to a program on the other. Between you and that goal sit five independent difficulties, and it is worth stating them separately because each one is eventually solved by a different layer:

1. **Signalling.** A voltage on a wire is not a bit. Both ends must agree on how a 1 is encoded, how fast bits arrive, and where one frame ends and the next begins.
2. **Sharing.** More than two devices want the same medium. Something must decide who transmits and how a receiver knows a message was meant for it.
3. **Reaching strangers.** The destination is not on your wire. Some system must forward messages through machines that have no interest in your conversation.
4. **Reliability.** Signals get corrupted, queues overflow, links fail mid-transfer. Someone must notice and repair it — or explicitly decide not to.
5. **Meaning.** Even a perfectly delivered pile of bytes is useless unless both programs agree what they represent.

You could solve all five at once, in one enormous protocol. People tried. The reason nobody does it any more is not elegance — it is **independent evolution**. Ethernet has been replaced by Wi-Fi and fibre; IPv4 is being replaced by IPv6; HTTP has been through four major versions. Each of those changes happened without rewriting the others, because the interface between layers stayed fixed while the implementations churned.

> **Diagram:** `layers-swap-independently` — Replace One Layer and the Others Keep Working. meaning (HTTP/1.1, 2, 3) → reliability (TCP, QUIC) → reaching strangers (IPv4, IPv6) → sharing and signalling (Ethernet, Wi-Fi, fibre).

> **Interactive animation:** `layer-swap` — rendered by the page script in the HTML version.

> **Analogy** 🚢
>
> **Picture it — the shipping container**
>
> A container's dimensions and lifting points are standardised; what is inside is nobody's business. That one interface let ships, cranes, trucks and trains all be redesigned independently over sixty years. The container is the layer boundary, and it is worth remembering that the standard is *deliberately unambitious*: it says nothing about cargo, insurance, or routes.

#### When to Use It & How to Approach Problems with It

1. **Designing a feature over a network?** Ask which layer should own it: signalling, sharing, forwarding, reliability or meaning.
2. **A lower layer already retries?** Keep your own end-to-end check. A lower layer's repair is a cheap local help, not a guarantee.
3. **One hop is very lossy, like Wi-Fi?** Repairing there is faster than waiting for TCP to notice across the whole path.
4. **Changing one layer?** Check that the layers above need no change. That independence is why the layers exist.

<a id="15-1-what-a-layer-boundary-guarantees"></a>

#### 15.1 What a layer boundary actually guarantees

The rule that makes layering work is narrower than people assume: **layer N on one machine communicates only with layer N on the other machine, using services provided by layer N−1**. It does not know how N−1 works, and it must not care.

The consequence is the one worth internalising: **each layer assumes the layer below is unreliable and adds only what it needs**. Ethernet detects corruption but does not repair it. IP forwards packets but does not promise they arrive. TCP repairs loss but knows nothing about which bytes mean what. Nobody duplicates work, and nobody trusts anybody.

> **Warning**
>
> **Layering is a model, not a law.** Real systems violate it constantly and usefully: NAT rewrites transport ports inside a network device, load balancers read HTTP at layer 7, QUIC puts a transport inside UDP inside IP. When a violation surprises you, that is usually where the bug is — a "transparent" middlebox that is not transparent at all.

### Questions

1. TCP already retransmits. Why does Wi-Fi retransmit too?

TCP already retransmits lost data. Why does Wi-Fi also retransmit at its own layer? Is that not duplicated work?

#### 1. The End-to-End Argument **Cheap local repair**

It is, and it is worth it. This is the **end-to-end argument**: only the endpoints can guarantee correct delivery, so TCP must do it whatever the lower layers do. But a lower layer may *also* repair errors as an optimisation when that is much cheaper. Wi-Fi loses many frames and can resend within a millisecond, while TCP would need a full round trip and would slow down as well. Wired Ethernet loses almost nothing, so it does not bother. Reliability belongs at the ends; performance shortcuts may live in the middle.

> **Interactive animation:** `q-15-wifi-retransmit`

<a id="16-osi-and-tcp-ip"></a>

## 16. The OSI and TCP/IP Models

### Theory

Two models are in circulation. **OSI** has seven layers and is the vocabulary everyone uses; **TCP/IP** has four and is what actually runs. Learn OSI for the words — "that's a layer 4 load balancer" is a sentence you will hear weekly — and TCP/IP for the reality.

1. **7 Application** — *TCP/IP:* Application; *Unit:* message; *Address:* URL, hostname; *Examples:* HTTP, DNS, SMTP, gRPC
2. **6 Presentation** — *TCP/IP:* Application; *Examples:* TLS, JSON, gzip
3. **5 Session** — *TCP/IP:* Application; *Examples:* largely fictional in practice
4. **4 Transport** — *TCP/IP:* Transport; *Unit:* segment / datagram; *Address:* port; *Examples:* TCP, UDP, QUIC
5. **3 Network** — *TCP/IP:* Internet; *Unit:* packet; *Address:* IP address; *Examples:* IP, ICMP, routing protocols
6. **2 Data link** — *TCP/IP:* Link; *Unit:* frame; *Address:* MAC address; *Examples:* Ethernet, Wi-Fi, ARP
7. **1 Physical** — *TCP/IP:* Link; *Unit:* bit / symbol; *Examples:* copper, fibre, radio

> **Diagram:** `osi-onto-tcp-ip` — Seven OSI Layers Fold Into Four TCP/IP Layers. OSI 7, 6, 5 → Application; 4 → Transport; 3 → Internet; 2, 1 → Link.

Layers 5 and 6 are the weakest part of OSI and the reason practitioners quietly ignore it. TLS is the classic embarrassment: it is usually called layer 6, but it runs over TCP and carries HTTP, so by the model's own rules it is simultaneously above and below itself. The TCP/IP model shrugs and calls it application-layer, which is closer to how it is implemented.

> **Tip**
>
> The layer numbers earn their keep in exactly one place: describing middleboxes. A **layer 4** load balancer forwards by four-tuple without reading the payload — fast, protocol agnostic, and it cannot route by URL. A **layer 7** load balancer terminates the connection, parses HTTP, and can route by path, header or cookie — and therefore must hold your TLS keys. That single distinction decides most architecture arguments about proxies.

#### When to Use It & How to Approach Problems with It

1. **Describing a middlebox?** Use the OSI numbers: layer 4 forwards by four-tuple, layer 7 reads the HTTP request.
2. **Asked which layer TLS or QUIC is?** Say what it runs over and what it carries. The labels are loose.
3. **Choosing a proxy?** Ask whether it must see the request. If yes, it also needs your TLS keys, as in [topic 45](#45-proxies).
4. **Reading real code or captures?** Think in the four TCP/IP layers. OSI layers 5 and 6 rarely help.

### Questions

1. "Is TLS layer 6 or layer 7? Is QUIC layer 4?" How should you answer?

#### 1. Describe What It Does **Labels are loose**

Say what the protocol *does*, then admit that the label is loose. TLS sits between a transport and an application and offers a byte stream to whatever is above: OSI would call it presentation, while the TCP/IP model puts it in the application layer. QUIC is a transport by function, with streams, ordering and congestion control, although it travels inside UDP and is implemented in a library. The model is a vocabulary for conversation, not a filing system that every protocol must fit.

> **Interactive animation:** `q-16-layer-labels`

<a id="17-encapsulation"></a>

## 17. Encapsulation and the Life of a Frame

### Theory

Layering is an idea; encapsulation is the mechanism. Each layer takes the unit handed down to it, prepends its own header, and passes the result down as an opaque payload. On the way up, each layer removes exactly the header it added.

> **Interactive animation:** `encapsulation` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Sending many tiny messages?** Headers are paid per packet. Batch them, because packets per second often run out before bits.
2. **How much data fits in a tunnel?** Start from the MTU and subtract every header, one wrapper at a time.
3. **Big transfers fail only over a VPN?** The wrappers have eaten part of the payload. Check MTU in [topic 25](#25-the-ip-header).
4. **Parsing raw bytes?** Follow the ethertype, then the IP protocol field, then the IP header length.

<a id="17-1-headers-and-overhead"></a>

#### 17.1 The cost of all those headers

Overhead is fixed per packet, so it matters enormously for small packets and hardly at all for large ones:

1. **Ethernet** — *Size:* 14 B + 4 B FCS; *Carries:* destination MAC, source MAC, ethertype, checksum
2. **IPv4** — *Size:* 20 B (typical); *Carries:* source and destination IP, TTL, protocol, fragmentation fields
3. **IPv6** — *Size:* 40 B (fixed); *Carries:* same idea, bigger addresses, no fragmentation or checksum
4. **TCP** — *Size:* 20 B + options; *Carries:* ports, sequence, acknowledgement, flags, window, checksum
5. **UDP** — *Size:* 8 B; *Carries:* ports, length, checksum — and nothing else

A one-byte keystroke over SSH costs 54 bytes of headers to deliver — 98% overhead. A 1460-byte bulk segment costs the same 54 bytes, or 3.6%. This is why **packets per second, not bits per second, is usually the limiting resource** on routers, firewalls and virtual NICs, and why batching small messages is such a reliable optimisation.

> **Diagram:** `header-overhead-small-vs-large` — The Same 54 Header Bytes: 98% of a Keystroke, 3.6% of a Bulk Segment. Ethernet 14 + IPv4 20 + TCP 20 = 54 B → 98% of a 55 B packet → 3.6% of a 1514 B packet.

> **Warning**
>
> Encapsulation nests further than the table suggests. A VXLAN-encapsulated packet inside a cloud network carries Ethernet-in-UDP-in-IP-in-Ethernet, and a VPN adds more. Each wrapper steals bytes from the payload, which is why **tunnels are where MTU problems live** — see [topic 25](#25-the-ip-header).

<a id="17-2-reading-the-bytes-yourself"></a>

#### 17.2 Reading the bytes yourself

A header is not an abstraction. It is a fixed layout of bytes, and twenty lines of code can read one. Do this once and Wireshark stops looking like magic: it does the same thing for several thousand protocols.

**Decoding a real SYN packet**

```javascript
// One captured frame: a TCP SYN to port 443, exactly as it crossed the wire.
const frame = Buffer.from(
    "eeaa00000001" + "aa0000000007" + "0800" +               // Ethernet
    "4500002c1c4640004006dea40a0000075db8d822" +             // IPv4
    "c93a01bb1a2b3c4d000000006002faf000000000020405b4",      // TCP + MSS option
    "hex");

const ip = frame.subarray(14);                    // Ethernet header: always 14 bytes
const tcp = ip.subarray((ip[0] & 0x0f) * 4);      // IP header length, in 4-byte words
const dots = (b) => [...b].join(".");

console.log("ethertype", "0x" + frame.readUInt16BE(12).toString(16).padStart(4, "0"));
console.log("ttl", ip[8], " protocol", ip[9]);
console.log(dots(ip.subarray(12, 16)), "->", dots(ip.subarray(16, 20)));
console.log("ports", tcp.readUInt16BE(0), "->", tcp.readUInt16BE(2));
console.log("SYN", Boolean(tcp[13] & 0x02), " ACK", Boolean(tcp[13] & 0x10));

// The IP checksum: add every 16-bit word, fold the carries. Valid = 0xffff.
let sum = 0;
for (let i = 0; i < 20; i += 2) sum += ip.readUInt16BE(i);
while (sum >> 16) sum = (sum & 0xffff) + (sum >> 16);
console.log("checksum ok", sum === 0xffff);
// ethertype 0x0800
// ttl 64  protocol 6
// 10.0.0.7 -> 93.184.216.34
// ports 51514 -> 443
// SYN true  ACK false
// checksum ok true
```

Notice how each layer tells you how to read the next: the *ethertype* says "IPv4 follows", the IP *protocol* field says "TCP follows", and the IP *header length* says where TCP begins. Without those three fields the frame would be a meaningless row of bytes.

### Questions

1. SSH over a VPN: which headers wrap the data, and how much fits?

You open an SSH session over a VPN and copy a file. How many headers wrap each piece of data, and what is the largest payload?

#### 1. Add Up the Headers **About 1,380 bytes**

With WireGuard: Ethernet (14), outer IP (20), UDP (8), WireGuard (32), inner IP (20), inner TCP (20, or 32 with timestamps). The outer packet must still fit in 1,500 bytes, so the tunnel's MTU is `1500 − 60 = 1440`, or 1,420 to leave room for an IPv6 outer header, which is the default. That leaves about 1,380 bytes for TCP. The 5–8% you lose is small. The *danger* is a machine that does not know about it and keeps sending 1,500-byte packets.

> **Interactive animation:** `q-17-vpn-headers`

<a id="18-latency-and-bandwidth"></a>

## 18. Latency, Bandwidth and the Bandwidth-Delay Product

### Theory

Before any protocol, get the physics straight, because most performance mistakes are made here. **Bandwidth** is how many bits per second a link can carry. **Latency** is how long one bit takes to arrive. They are almost unrelated, and only one of them is for sale.

> **Analogy** 🚚
>
> **Picture it — a lorry full of hard drives**
>
> A van carrying 1,000 disks of 20 TB across a country in six hours has staggering bandwidth — about 7 terabits per second — and appalling latency. A fibre link has a fraction of that bandwidth and millisecond latency. For bulk migration the van wins; for a database query it is useless. Ask which one your workload actually needs before optimising either.

Latency has four components, and the first is the one you can never improve:

- **Propagation delay** — Distance ÷ speed of light in the medium — about 200 km per millisecond in fibre. Physics. Unimprovable except by moving the data closer, which is exactly what a CDN does.
- **Transmission delay** — Packet size ÷ link rate. Real on slow links: 1500 bytes on a 1 Mbit/s uplink is 12 ms.
- **Queueing delay** — Time spent waiting in router buffers. Highly variable, and the main cause of jitter and of bufferbloat.
- **Processing delay** — Routing lookups, checksums, encryption. Usually microseconds on hardware, but real in virtualised and software paths.

1. **Same host (loopback)** — *Typical RTT:* < 0.1 ms; *What that means:* Why localhost benchmarks lie about everything
2. **Same rack** — *Typical RTT:* 0.1–0.5 ms; *What that means:* Chatty service calls are affordable here
3. **Same region, cross-AZ** — *Typical RTT:* 0.5–2 ms; *What that means:* Synchronous replication is viable
4. **Same continent** — *Typical RTT:* 10–40 ms; *What that means:* Chatty protocols start to hurt badly
5. **Transatlantic** — *Typical RTT:* 70–90 ms; *What that means:* Every extra round trip is visible to a human
6. **Antipodal** — *Typical RTT:* 250–300 ms; *What that means:* Only round-trip count matters; bandwidth is irrelevant

#### When to Use It & How to Approach Problems with It

1. **Slow page or slow copy?** Decide first whether you wait for round trips or for bytes. More bandwidth helps only the second.
2. **A long path with a low rate?** Compute bandwidth times RTT and compare it with the window in use.
3. **Latency you cannot tune away?** Distance costs about 1 ms per 200 km of fibre. Move the data closer or make fewer trips.
4. **Delay that rises and falls?** Look at queueing in router buffers. It is the main cause of jitter.

<a id="18-1-bandwidth-delay-product"></a>

#### 18.1 The bandwidth-delay product

The two numbers combine into the single most useful quantity in transport performance: **BDP = bandwidth × round-trip time**. It is the amount of data that must be *in flight* — sent but not yet acknowledged — to keep the pipe full. Send less and the link idles while you wait for acknowledgements.

> **Key idea**
>
> **Throughput = window ÷ RTT**, capped by bandwidth. A 64 KB window on an 80 ms path yields 6.5 Mbit/s regardless of a 10 Gbit/s link. Whenever a transfer refuses to speed up, compute the BDP before blaming anything else — it identifies the bottleneck in ten seconds.

> **Diagram:** `bdp-window-idle-pipe` — A Small Window Leaves the Link Idle for Most of Each Round Trip. 64 KB window → 5 ms sending, 75 ms idle → 6.5 Mbit/s. 1 MB window (= BDP) → sending all 80 ms → 100 Mbit/s.

> **Interactive animation:** `bdp-window` — rendered by the page script in the HTML version.

### Questions

1. A backup sustains 5.8 Mbit/s on a 1 Gbit/s link. Where is the limit?

A backup runs between two regions, 1 Gbit/s available, 90 ms RTT. It sustains 5.8 Mbit/s. Where is the limit, and what are the options?

#### 1. BDP Arithmetic and Fix **Window-limited**

BDP = 125 MB/s × 0.09 s = 11.25 MB in flight to saturate. The measured rate implies a window of about 65 KB — the classic unscaled TCP maximum. So the sender is window-limited, not bandwidth-limited. Three fixes, in order of preference: raise the socket buffer ceilings so auto-tuning can scale the window; run parallel streams so several windows add up; or, if the path is also lossy, switch congestion control to BBR, since a loss-based algorithm recovers a large window agonisingly slowly at 90 ms per round trip.

```python
def bdp_bytes(bits_per_second: float, rtt_seconds: float) -> float:
    return bits_per_second / 8 * rtt_seconds

def throughput_bps(window_bytes: float, rtt_seconds: float) -> float:
    return window_bytes * 8 / rtt_seconds

link, rtt = 1_000_000_000, 0.090
print(f"need {bdp_bytes(link, rtt) / 1e6:.1f} MB in flight")     # need 11.2 MB in flight

for kb in (64, 512, 4096, 16384):
    mbps = throughput_bps(kb * 1024, rtt) / 1e6
    print(f"{kb:>6} KB window -> {mbps:8.1f} Mbit/s")
#     64 KB window ->      5.8 Mbit/s
#    512 KB window ->     46.6 Mbit/s
#   4096 KB window ->    372.8 Mbit/s
#  16384 KB window ->   1491.3 Mbit/s
```

```bash
# confirm the window really is the limit, live
ss -ti dst 10.30.0.7 | grep -oE 'rtt:[0-9.]+|cwnd:[0-9]+|send [0-9.]+[MK]bps'

# raise the auto-tuning ceiling (min default max)
sysctl -w net.ipv4.tcp_rmem="4096 262144 33554432"
sysctl -w net.ipv4.tcp_wmem="4096 262144 33554432"

# measure with and without parallel streams to separate window from path limits
iperf3 -c 10.30.0.7 -t 20            # single stream
iperf3 -c 10.30.0.7 -t 20 -P 8       # eight streams: 8 windows in parallel
```

> **Interactive animation:** `q-18-window-limited`

<a id="unit-6"></a>

## Unit 6 — The Link Layer in Depth

Moving frames across a single local network.

<a id="19-the-link-layer-ethernet"></a>

## 19. The Link Layer and Ethernet

### Theory

The link layer moves a frame between two devices that share a medium. Its scope is one hop and no further, and everything about it follows from that limitation.

An **Ethernet frame** is: destination MAC (6 bytes), source MAC (6), ethertype (2), payload (46–1500), frame check sequence (4). The ethertype says what is inside — `0x0800` for IPv4, `0x86DD` for IPv6, `0x0806` for ARP — which is how the receiver knows which upstairs protocol to hand it to.

> **Diagram:** `ethernet-frame-fields` — An Ethernet Frame — Addresses First, Payload in the Middle, Checksum Last. destination MAC (6) → source MAC (6) → ethertype (2) → payload (46 to 1500) → FCS (4).

Four details of that structure are worth dwelling on:

- **MAC addresses are flat** — 48 bits, first 24 identifying the manufacturer. No hierarchy at all, so no aggregation is possible — which is precisely why a global network cannot be built from MAC addresses alone.
- **The FCS detects, it does not correct** — A corrupted frame is silently discarded. Repair is somebody else's problem, and that somebody is TCP.
- **Minimum payload of 46 bytes** — A leftover from collision detection on shared coax. Small packets are padded, which is one more reason tiny messages are inefficient.
- **The broadcast address** — `ff:ff:ff:ff:ff:ff` reaches every device on the segment — the escape hatch that makes ARP and DHCP possible.

#### When to Use It & How to Approach Problems with It

1. **Heavy loss only in bulk transfers on one link?** Check duplex on both ends. Leave auto-negotiation on at both.
2. **Who hears this frame?** A switch limits collisions, but a broadcast still reaches every device on the segment.
3. **Frames vanish with no error message?** A bad checksum makes the frame get dropped silently. Repair is left to a higher layer.
4. **Wondering how the switch picks a port?** Read the learning rule in [topic 20](#20-switching-and-vlans).

<a id="19-1-collision-and-broadcast-domains"></a>

#### 19.1 Collision domains and broadcast domains

Original Ethernet was a shared cable: only one device could transmit at a time, and simultaneous transmissions collided. CSMA/CD — listen, transmit, detect the collision, back off randomly, retry — managed the chaos, and it worked until utilisation rose, at which point throughput collapsed.

Switches killed collisions by giving every port its own segment, so modern full-duplex Ethernet has no collisions at all. But the second domain survived: **a broadcast still reaches every port**. One switch, or twenty switches wired together, is a single broadcast domain — and that is the unit that does not scale. Splitting broadcast domains is the entire purpose of VLANs and subnets.

> **Diagram:** `collision-vs-broadcast-domain` — A Switch Splits Collision Domains but Keeps One Broadcast Domain. A sends a broadcast → the switch copies it to B, C and D, although each port is its own collision domain.

> **Tip**
>
> Wi-Fi reintroduces every problem switches solved. It is half duplex, it is a shared medium with hidden nodes, it uses collision *avoidance* plus link-layer retransmission, and the rate adapts constantly with signal quality. So on Wi-Fi, packet loss is often **not** congestion — which quietly breaks TCP's central assumption and is a major reason BBR exists.

<a id="19-2-wi-fi-the-same-idea-on-a-hostile-medium"></a>

#### 19.2 Wi-Fi: the same idea on a hostile medium

Radio breaks two assumptions that a cable gives you for free. A sender cannot listen while it transmits, so it cannot *detect* a collision, and two devices that both hear the access point may not hear each other.

1. **Listen, wait, then send** — a station waits until the channel is quiet, then waits a further random time. This is collision *avoidance* (CSMA/CA).
2. **Every frame is acknowledged** — with no way to see a collision, the only proof of delivery is a reply. A missing acknowledgement means "send it again", so Wi-Fi hides much of its loss as *delay*.
3. **Everyone shares the air** — one distant laptop at a low rate takes far longer per frame, and slows the whole room.
4. **Wi-Fi 6 and later** — the access point schedules several devices into one transmission instead of letting them compete. The gain is less in peak speed than in crowded rooms.

> **Interactive animation:** `wifi-csma-ca` — rendered by the page script in the HTML version.

> **Tip**
>
> When someone reports "the network is slow", ask first whether they are on Wi-Fi, and repeat the test on a cable. It is the cheapest experiment in networking, and it removes a whole layer from the investigation.

### Questions

1. Heavy loss in bulk transfers, one side half duplex. What is wrong?

Two hosts show heavy packet loss, but only when transferring in bulk. `ethtool` reports one side at half duplex. What is going on?

#### 1. Spot the Duplex Mismatch **Auto-negotiate both ends**

A **duplex mismatch**. One side was fixed at "100 Mbit/s full duplex" by hand; the other tried to negotiate, got no answer, and fell back to half duplex. The half-duplex side still believes in collisions: when it hears incoming data while sending, it stops and retries. Light traffic survives, because the two rarely talk at the same moment. Bulk transfers collapse. Leave both ends on auto-negotiation, and look for a rising count of late collisions or CRC errors in `ethtool -S`.

> **Interactive animation:** `q-19-duplex-mismatch`

<a id="20-switching-and-vlans"></a>

## 20. Switching, VLANs and Spanning Tree

### Theory

A switch performs one algorithm, and it is short enough to state in full: on receiving a frame, record *source MAC → arrival port* in the forwarding table; then look up the *destination MAC*; if it is known, send the frame out of that port only; if it is unknown or is a broadcast, flood it out of every port except the one it came in on.

> **Interactive animation:** `switching` — rendered by the page script in the HTML version.

That is all. There is no configuration, no protocol between switches for learning, and no memory beyond a table with an ageing timer of a few minutes. The elegance is real, and so are the two failure modes it creates.

#### When to Use It & How to Approach Problems with It

1. **Same VLAN, different switches, no traffic?** Check that the VLAN is allowed on the trunk between them.
2. **The whole segment freezes after a cable is added?** Suspect a layer 2 loop. Check that spanning tree is running.
3. **Need to separate groups on the same hardware?** Use VLANs, and route between them on purpose.
4. **Planning redundant links?** STP blocks the spare ones and takes time to recover. Routed layer 3 designs avoid that.

<a id="20-1-loops-and-spanning-tree"></a>

#### 20.1 Loops and spanning tree

Connect two switches with two cables and a broadcast will circulate between them forever. Nothing in the algorithm stops it — **there is no TTL at layer 2**. Worse, each lap re-triggers flooding, so a single broadcast becomes an exponential storm that saturates every link within seconds and takes the segment down completely.

**Spanning Tree Protocol** exists solely to prevent this. Switches elect a root bridge, compute the shortest path to it, and deliberately *disable* the ports that would create a loop, leaving exactly one active path between any two points. Redundant cables are kept as hot spares, unblocked automatically when a link fails.

> **Diagram:** `stp-blocks-one-link` — Two Cables Make a Loop — Spanning Tree Blocks One to Break It. two cables and no STP → the broadcast circles forever. With STP → one link blocked → one path, one spare.

> **Warning**
>
> Classic STP takes **30–50 seconds** to reconverge; RSTP cuts that to a few seconds, and often less than one. Either way it is slow enough to be visible as an outage, which is why data-centre fabrics have largely abandoned spanning tree in favour of routed (layer 3) designs with ECMP, where loops are prevented by TTL and multiple paths can be used *simultaneously* rather than blocked.

<a id="20-2-vlans"></a>

#### 20.2 VLANs

A **VLAN** splits one physical switch into several independent virtual switches. Each port is assigned a VLAN ID, and the switch will not forward a frame between VLANs at all — they are separate broadcast domains that happen to share hardware. Traffic between them must be routed, which means it can be filtered and counted.

Frames crossing between switches carry an **802.1Q tag** — 4 extra bytes holding the VLAN ID — on a link configured as a *trunk*. Two consequences follow immediately: the largest frame grows from 1,518 to 1,522 bytes, which very old equipment drops as oversized, and a misconfigured trunk is a security hole, because VLAN separation is enforced entirely by configuration.

> **Diagram:** `vlan-trunk-tag` — Two VLANs Share the Hardware — the Trunk Tags Each Frame to Keep Them Apart. switch 1 → trunk, frame tagged `802.1Q: VLAN 10` → switch 2; VLAN 10 and VLAN 20 never forward to each other.

> **Tip**
>
> The mapping to remember: **one VLAN ≈ one subnet ≈ one broadcast domain**. When someone says "put the printers on their own VLAN", they mean: give them their own broadcast domain and their own IP prefix, so their noise stays local and a firewall rule can be written about them.

### Questions

1. Same VLAN, different switches, no connectivity. What is the cause?

Two servers are in the same VLAN but on different switches, and cannot reach each other. Machines on the same switch work. What is the likely cause?

#### 1. Check the Trunk List **VLAN not on trunk**

The link between the switches does not carry that VLAN. A trunk forwards only the VLANs on its allowed list, and a new VLAN is easily added to both switches' ports and forgotten on the trunk between them. A close relative is a **native VLAN mismatch**, where untagged frames change VLAN as they cross. Confirm it by checking whether each switch has learned the *other* server's MAC address: if ARP requests never arrive on the far side, the frame is dying on the trunk.

> **Interactive animation:** `q-20-vlan-trunk`

<a id="21-arp-and-ndp"></a>

## 21. ARP and Neighbour Discovery

### Theory

Two addressing systems now exist: MAC addresses that identify machines and IP addresses that identify locations. Something must map the second onto the first for the final hop of every delivery, and that something is the **Address Resolution Protocol**.

> **Interactive animation:** `arp` — rendered by the page script in the HTML version.

ARP is deliberately primitive. There is no server, no configuration, and no state beyond a cache: a request is broadcast to the whole segment, and the machine that owns the address answers. Note what it is *not* — it is not a layer 3 protocol, since ARP frames carry ethertype `0x0806` and are never routed. ARP works only within one broadcast domain, which is exactly the scope where a MAC address is meaningful.

#### When to Use It & How to Approach Problems with It

1. **Local reaches work but nothing beyond them?** Check the default gateway. Local delivery never uses it.
2. **Only part of your subnet is unreachable?** Check the mask. A wrong one makes local hosts look remote.
3. **Moving a virtual IP to a standby?** Send a gratuitous ARP, then check that the router updated its cache too.
4. **Want to see what the host believes?** Look at the ARP cache before you change anything on the switch.

<a id="21-1-the-decision-before-every-packet"></a>

#### 21.1 The decision made before every packet

Before a host transmits anything it performs one test, and the entire behaviour of the stack follows from the answer:

> **Diagram:** `arp-frame-local-vs-remote` — Local or Remote Changes the Destination MAC, Never the Destination IP. mask test → yes: dst MAC `cc:09`, dst IP `10.0.0.9`. No: dst MAC `ee:01` (router), dst IP `93.184.216.34`.

This explains two otherwise baffling symptoms. A host with the **wrong mask** may reach some addresses and not others, because it misclassifies part of its own subnet as remote. A host with the **wrong gateway** reaches everything local and nothing else — the local case never consults the gateway at all.

<a id="21-2-gratuitous-arp-and-failover"></a>

#### 21.2 Gratuitous ARP, proxy ARP, and how failover works

A **gratuitous ARP** is an unsolicited announcement: "this IP is at this MAC". It looks like an oddity until you realise it is the mechanism behind almost every layer-2 failover. A virtual IP moves to a standby machine, the standby broadcasts a gratuitous ARP, every host and switch updates its cache, and traffic follows within a second — no routing protocol involved.

> **Diagram:** `gratuitous-arp-failover` — Failover — One Gratuitous ARP Moves 10.0.0.50 to the Standby. `10.0.0.50 → aa:11` → server A fails → server B broadcasts "10.0.0.50 is at bb:22" → caches update → traffic moves.

**Proxy ARP** is a router answering on behalf of a machine that is not on the segment. It is mostly a legacy compatibility feature today and a reliable source of confusion when enabled by accident.

> **Warning**
>
> Both mechanisms exist because **ARP believes whatever it is told**. The same property is ARP spoofing: an attacker on your segment announces the gateway's IP as their own MAC, and every host obediently sends them all outbound traffic. Defences are switch features — dynamic ARP inspection, port security — plus the assumption you should hold anyway: *the local network is not trustworthy, so use TLS*.

IPv6 replaces ARP with **Neighbour Discovery**, carried over ICMPv6 and using multicast instead of broadcast, so only the plausible targets are interrupted rather than every device. It also folds in router discovery and address autoconfiguration, which is why IPv6 hosts can configure themselves without DHCP.

**Inspecting the neighbour table**

```bash
ip neigh show                       # the modern command (arp -an still works)
# 10.0.0.1 dev eth0 lladdr ee:aa:00:00:00:01 REACHABLE
# 10.0.0.9 dev eth0  INCOMPLETE       <- nothing answered: link/VLAN/firewall

ip neigh flush dev eth0             # force fresh resolution for a clean test
sudo tcpdump -ni eth0 arp           # watch the questions and answers directly

# IPv6 equivalent: neighbour solicitation / advertisement over ICMPv6
sudo tcpdump -ni eth0 icmp6 and ip6[40] == 135
```

```python
import ipaddress, subprocess

def neighbours() -> dict[str, str]:
    """Parse `ip neigh` into {ip: state} - INCOMPLETE entries are the interesting ones."""
    out = subprocess.run(["ip", "neigh"], capture_output=True, text=True).stdout
    table = {}
    for line in out.splitlines():
        parts = line.split()
        if parts:
            table[parts[0]] = parts[-1]
    return table

for ip, state in neighbours().items():
    if state == "INCOMPLETE":
        print(f"{ip}: no ARP reply - check link, VLAN, or host firewall")

def next_hop(dst: str, my_ip: str, prefix: int, gateway: str) -> str:
    """Who do we ARP for? The whole of host routing, in three lines."""
    local = ipaddress.ip_network(f"{my_ip}/{prefix}", strict=False)
    return dst if ipaddress.ip_address(dst) in local else gateway
```

### Questions

1. After failover the virtual IP fails from other networks. Why?

After a failover, the virtual IP answers ping from the same subnet but not from other networks for several minutes. Why?

#### 1. Refresh Stale ARP Entries **Router kept old MAC**

Everyone has an old mapping from the IP to the *failed* machine's MAC. The new owner sends a gratuitous ARP to correct it, and the hosts nearby updated. The **router** did not: some ignore unsolicited ARP for security, or the packet was lost, since it is sent once and never acknowledged. Traffic from other networks enters through that router, so it goes to the dead MAC until the entry expires. Send the announcement several times, or keep a *virtual MAC* that moves together with the IP, as VRRP does.

> **Interactive animation:** `q-21-stale-arp`

<a id="unit-7"></a>

## Unit 7 — The Network Layer & Internet Routing

Addressing and routing packets across networks, all the way up to the shape of the internet.

<a id="22-ipv4-addressing"></a>

## 22. IPv4 Addressing

### Theory

An IPv4 address is 32 bits — about 4.3 billion values, of which a large fraction is reserved. Written as four decimal octets purely for human convenience; every operation on it is a bitwise operation.

The crucial property is **hierarchy**. Addresses are allocated by position in the network, so a router can summarise millions of hosts as one prefix. Without that the global routing table would need billions of entries instead of about a million, and no hardware could hold it.

1. **`0.0.0.0/8`** — *Name:* this network; *Why you meet it:* `0.0.0.0` as a bind address means "every interface"
2. **`10.0.0.0/8`** — *Name:* private; *Why you meet it:* 16.7M addresses — the default choice for VPCs and offices
3. **`127.0.0.0/8`** — *Name:* loopback; *Why you meet it:* Never leaves the host; binding here hides a service from the world
4. **`169.254.0.0/16`** — *Name:* link-local; *Why you meet it:* Self-assigned when DHCP fails; also the cloud metadata address
5. **`172.16.0.0/12`** — *Name:* private; *Why you meet it:* 1M addresses — Docker's default bridge lives here
6. **`192.168.0.0/16`** — *Name:* private; *Why you meet it:* 65k addresses — home routers
7. **`100.64.0.0/10`** — *Name:* carrier-grade NAT; *Why you meet it:* Your "public" IP may be one of these behind an ISP's NAT
8. **`224.0.0.0/4`** — *Name:* multicast; *Why you meet it:* One-to-many; used by routing protocols and mDNS

> **Key idea**
>
> **Choose private ranges as though you will merge with another company.** Two networks that both used `10.0.0.0/16` cannot be peered or VPN-linked without double NAT, which is painful forever. Pick an unusual block — `10.87.0.0/16`, not `10.0.0.0/16` — and document it. This costs nothing today and saves a migration later.

> **Diagram:** `private-range-clash` — Two Companies Merge — the Same Private Block Cannot Be Linked. two companies both using 10.0.0.0/16 → 10.0.0.5 exists in both, so it cannot be reached across the VPN; with 10.87.0.0/16 and 10.42.0.0/16 → one route does it.

Historical note worth knowing because the vocabulary persists: addresses were originally divided into fixed **classes** (A = /8, B = /16, C = /24). The scheme was catastrophically wasteful — an organisation needing 300 addresses was given 65,534 — and was replaced in 1993 by **CIDR**, which made the prefix length arbitrary. When someone says "a class C", they mean a /24, and they are using a term that has been obsolete for three decades.

#### When to Use It & How to Approach Problems with It

1. **Choosing a private range?** Assume you will merge with another network one day. Pick an unusual block and write it down.
2. **One server is unreachable from containers only?** Read the routes inside the host. A local range that overlaps the server's address wins.
3. **Someone says class C?** Read it as `/24`, and use prefix lengths when you write it down.
4. **Need to work out a block by hand?** Use the four operations in [topic 23](#23-subnetting).

### Questions

1. Containers cannot reach one office server at 172.17.8.20. Why?

Your Docker containers cannot reach one particular office server, though everything else works. The server is at `172.17.8.20`. Why?

#### 1. Longest Prefix Match Wins **Docker range overlaps**

Docker's default bridge uses `172.17.0.0/16`. The host therefore has a directly connected route for that whole range, and longest prefix match prefers it to the default route. The packet goes to the local bridge, where nobody has that address, instead of to the office. `ip route get 172.17.8.20` shows `dev docker0` and ends the argument. Move Docker's networks with `default-address-pools` in `/etc/docker/daemon.json`, to a range that your organisation has reserved for it.

> **Interactive animation:** `q-22-docker-overlap`

<a id="23-subnetting"></a>

## 23. Subnetting and CIDR Arithmetic

### Theory

A subnet mask marks the boundary between the network part and the host part. In CIDR notation the mask is a single number: `/24` means the first 24 bits are network. Everything else is derived.

> **Interactive animation:** `subnetting` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Given an address and a prefix?** Find the block size, then the network and broadcast addresses. The hosts are everything between.
2. **Sizing a subnet?** Count hosts you need, plus growth, then pick the smallest block that holds them.
3. **Unequal needs?** Use variable-length subnets and place the largest blocks first, each on a multiple of its own size.
4. **Several neighbouring blocks in a route table?** Check whether they can be advertised as one shorter prefix.

<a id="23-1-the-four-operations"></a>

#### 23.1 The four operations

- **Network address** — `address AND mask`. Zero every host bit. This is the single test a router performs.
- **Broadcast address** — `network OR NOT mask`. Set every host bit. Cannot be assigned to a machine.
- **Usable range** — network + 1 through broadcast − 1. Two addresses lost per subnet, which is why a /31 is useless for hosts (and why /31 is specially permitted for point-to-point links).
- **Host count** — `2^(32 − prefix) − 2`. Memorise the ladder: /24 = 254, /25 = 126, /26 = 62, /27 = 30, /28 = 14, /29 = 6, /30 = 2.

<a id="23-2-vlsm-and-supernetting"></a>

#### 23.2 Variable-length subnetting and aggregation

Prefixes nest, so a block can be split unevenly — a /24 into one /25, one /26 and two /27s — sized to actual need. That is **VLSM**, and it is how any real allocation plan is built.

> **Diagram:** `vlsm-split-one-24` — One /24, Split to Fit — a /25, a /26 and Two /27s. 10.0.4.0/24 → /25 at .0 (126 hosts) → /26 at .128 (62) → /27 at .192 (30) → /27 at .224 (30).

The same nesting runs in reverse. Four adjacent /24s that share the first 22 bits can be advertised as one `/22`. This **aggregation** is what keeps the global routing table manageable — and why address blocks are allocated in contiguous, power-of-two-aligned chunks.

### Questions

1. Plan VPC subnets for three zones, with room to double

Plan addressing for a VPC in three availability zones, each needing a public subnet (~500 hosts) and a private subnet (~4000 hosts), with room to double.

#### 1. Generate and Validate a Plan **/19 private, /22 public**

Take `10.42.0.0/16` — deliberately not `10.0.0.0/16`, to survive a future merger. Private subnets need 4000 usable, so a /20 (4094) is the smallest fit; double that need means /19 (8190) is the safer choice. Public subnets need 500, so /23 (510) fits but /22 gives headroom. Allocate the three /19s from the bottom of the range and the three /22s from a separate region of it, so each group can be summarised in a single firewall or route-table rule. Leave everything above `10.42.144.0` unallocated: **the most common addressing mistake is packing subnets tightly**, since a subnet cannot be resized once resources live in it.

```python
import ipaddress

vpc = ipaddress.ip_network("10.42.0.0/16")
private = list(ipaddress.ip_network("10.42.0.0/17").subnets(new_prefix=19))[:3]
public = list(ipaddress.ip_network("10.42.128.0/20").subnets(new_prefix=22))[:3]

for zone, net in zip("abc", private):
    print(f"private-{zone}  {net}  {net.num_addresses - 2:>5} usable")
# private-a  10.42.0.0/19   8190 usable
# private-b  10.42.32.0/19   8190 usable
# private-c  10.42.64.0/19   8190 usable
for zone, net in zip("abc", public):
    print(f"public-{zone}   {net}  {net.num_addresses - 2:>5} usable")
# public-a   10.42.128.0/22   1022 usable
# public-b   10.42.132.0/22   1022 usable
# public-c   10.42.136.0/22   1022 usable

# never let two subnets overlap - this assertion belongs in your IaC tests
allocated = private + public
for a, b in ((x, y) for x in allocated for y in allocated if x != y):
    assert not a.overlaps(b), f"{a} overlaps {b}"

# and confirm everything still fits inside the VPC
assert all(net.subnet_of(vpc) for net in allocated)
used = sum(net.num_addresses for net in allocated)
print(f"used {used} of {vpc.num_addresses} addresses ({used / vpc.num_addresses:.0%})")
# used 27648 of 65536 addresses (42%)
```

```javascript
const toInt = (ip) => ip.split(".").reduce((a, o) => (a << 8) + Number(o), 0) >>> 0;
const toIp = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");

function cidrInfo(cidr) {
    const [base, p] = cidr.split("/");
    const prefix = Number(p);
    const mask = prefix === 0 ? 0 : (-1 << (32 - prefix)) >>> 0;
    const network = (toInt(base) & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    return {
        network: toIp(network),
        firstHost: toIp(network + 1),
        lastHost: toIp(broadcast - 1),
        broadcast: toIp(broadcast),
        usable: broadcast - network - 1,
    };
}

const overlaps = (a, b) => {
    const ra = cidrInfo(a), rb = cidrInfo(b);
    return toInt(ra.network) <= toInt(rb.broadcast) && toInt(rb.network) <= toInt(ra.broadcast);
};

console.log(cidrInfo("10.42.0.0/19"));
// { network: '10.42.0.0', firstHost: '10.42.0.1', lastHost: '10.42.31.254', broadcast: '10.42.31.255', usable: 8190 }
console.log(overlaps("10.42.0.0/19", "10.42.16.0/20"));   // true
```

> **Interactive animation:** `q-23-vpc-plan`

<a id="24-ipv6"></a>

## 24. IPv6

### Theory

IPv6 addresses are 128 bits — 3.4 × 10³⁸ of them, enough to abandon scarcity as a design constraint entirely. Written as eight groups of four hex digits, with one run of zeros collapsible to `::`, so `2001:0db8:0000:0000:0000:0000:0000:0001` becomes `2001:db8::1`.

1. **Subnets are always /64**: Subnetting arithmetic disappears; the lower 64 bits are the interface identifier
2. **No NAT**: Every device is globally addressable — so the firewall, not NAT, is your only boundary
3. **No broadcast**: Replaced by multicast groups, so only interested devices are interrupted
4. **No router fragmentation**: Path MTU discovery is mandatory; blocking ICMPv6 breaks the protocol outright
5. **SLAAC**: Hosts self-configure from a router advertisement; DHCPv6 is optional
6. **Fixed 40-byte header**: Simpler and faster to parse; options move into extension headers

Addresses you will actually meet: `::1` is loopback; `fe80::/10` is link-local and exists on every interface whether you asked for it or not; `fc00::/7` is unique-local (the closest thing to a private range); `2000::/3` is globally routable. A single interface normally holds several addresses at once, which surprises people used to IPv4.

> **Warning**
>
> The practical trap in dual-stack environments is **silent preference**. Most resolvers and clients try AAAA before A. If IPv6 is configured but broken — a common state — every connection stalls until it falls back. Happy Eyeballs (RFC 8305) races both families and picks the winner after a short head start, which is why browsers hide the problem and your backend service does not. In code, **always iterate over every result from `getaddrinfo`** rather than taking the first.

#### When to Use It & How to Approach Problems with It

1. **Connections stall before they start on a dual-stack host?** IPv6 may be configured but broken. Test each address family on its own.
2. **Connecting in code?** Loop over every result from `getaddrinfo`, not just the first.
3. **Sizing a subnet?** Use `/64` as usual. Hosts build their own addresses, so you do not count hosts here.
4. **An address starting `fe80`?** It is link-local and only works on that segment. Do not put it in shared configuration.

<a id="24-1-living-with-both-how-ipv4-and-ipv6-coexist"></a>

#### 24.1 Living with both: how IPv4 and IPv6 coexist

The two protocols cannot talk to each other directly, so the internet has spent twenty years building bridges. Close to half of the people using Google now connect over IPv6.

1. **Dual stack** — every machine has both kinds of address. Simple, and you now operate and secure two networks.
2. **NAT64 + DNS64** — an IPv6-only client asks for a name that has only an IPv4 address. DNS64 invents an IPv6 address with the IPv4 one embedded in it (`64:ff9b::/96`), and a NAT64 gateway translates the packets. Most mobile networks work this way.
3. **464XLAT** — covers old apps that use a literal IPv4 address and never ask DNS at all.
4. **IPv6 at the edge only** — the load balancer or CDN accepts IPv6 and speaks IPv4 to your servers. The cheapest way to support IPv6 users.

> **Diagram:** `nat64-dns64-path` — An IPv6-Only Phone Reaches an IPv4-Only Server. IPv6-only phone asks DNS64 → gets 64:ff9b::5db8:d822 (93.184.216.34 embedded) → sends IPv6 to the NAT64 gateway → it sends IPv4 to the server.

> **Interactive animation:** `nat64` — rendered by the page script in the HTML version.

> **Warning**
>
> **A firewall rule written for IPv4 does not cover IPv6.** A server locked down with careful `iptables` rules can be wide open through `ip6tables`. Check both, or use `nftables` with an `inet` table, which filters the two together.

### Questions

1. Why is a /64 the normal size for one IPv6 subnet?

Why is a /64 the normal size for one IPv6 subnet, when it holds as many addresses as the whole IPv4 internet, squared?

#### 1. Self-Assigned Host Addresses **Simplicity, not capacity**

Because the size was chosen for *simplicity*, not for how many machines fit. With 64 bits for the host part, a device can build its own address and be practically certain that nobody else has it, with no server involved. Old systems derived those bits from the MAC address, which made a laptop recognisable on every network it joined. Modern ones use random **privacy addresses** that change daily. The side benefit: scanning a /64 is hopeless.

```javascript
// The host part of a SLAAC address, built from a MAC (EUI-64):
// flip bit 1 of the first byte and insert ff:fe in the middle.
function eui64(mac) {
    const b = mac.split(":").map((h) => parseInt(h, 16));
    b[0] ^= 0x02;
    b.splice(3, 0, 0xff, 0xfe);
    return Array.from({ length: 4 }, (_, i) => ((b[2 * i] << 8) | b[2 * i + 1]).toString(16)).join(":");
}

console.log("fe80::" + eui64("52:54:00:12:34:56"));
console.log("addresses in one /64:", (2n ** 64n).toLocaleString("en-US"));
// fe80::5054:ff:fe12:3456
// addresses in one /64: 18,446,744,073,709,551,616
```

> **Interactive animation:** `q-24-slaac-64`

<a id="25-the-ip-header"></a>

## 25. The IP Header, MTU and Fragmentation

### Theory

The IPv4 header is 20 bytes, and only a handful of its fields matter day to day:

- **TTL** — Decremented at every hop; at zero the packet is destroyed and ICMP is returned. Loop protection — and the mechanism traceroute exploits.
- **Protocol** — Says what is inside: 6 = TCP, 17 = UDP, 1 = ICMP. How the receiving stack knows which module to call.
- **Source / destination** — The only end-to-end identifiers in the packet. Rewritten only by NAT.
- **Identification, flags, offset** — The fragmentation machinery discussed below.
- **DSCP / ECN** — Quality-of-service marking, and explicit congestion notification — a router can *mark* a packet instead of dropping it.

Every link imposes a **maximum transmission unit**: 1500 bytes on standard Ethernet, 9000 on a jumbo-frame data-centre network, less on tunnels. A packet larger than the next link's MTU must be fragmented or dropped.

> **Interactive animation:** `ip-fragmentation` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Handshake starts, then large data hangs?** Test the path MTU with packets marked don't fragment, and shrink until one passes.
2. **Writing a firewall rule for ICMP?** Do not block the fragmentation needed message. Path MTU discovery depends on it.
3. **Adding a tunnel or VPN?** Lower the MTU by the size of the wrapper instead of hoping fragments get through.
4. **Which tool shows the messages?** `ping` and ICMP are covered in [topic 26](#26-icmp).

<a id="25-1-why-fragmentation-is-avoided"></a>

#### 25.1 Why fragmentation is avoided

1. **Loss is amplified.** Reassembly is all-or-nothing, so losing one fragment discards the whole datagram. Three fragments turn 1% packet loss into ~3% datagram loss.
2. **Reassembly costs memory** at the destination, and only there — fragments are never reassembled in transit.
3. **Middleboxes hate it.** Only the first fragment carries the TCP or UDP ports, so firewalls and load balancers cannot classify the rest.
4. **IPv6 forbids it in routers** outright.

So senders set the **don't fragment** bit and rely on **path MTU discovery**: a router that cannot forward the packet drops it and returns ICMP *fragmentation needed* naming the MTU it can handle. TCP goes further and negotiates a maximum segment size during the handshake, so it rarely produces an oversized packet at all.

> **Key idea**
>
> **The MTU black hole.** If a firewall blocks ICMP, the notification never arrives: the sender keeps retransmitting a packet that can never fit. The signature is unmistakable — the *handshake succeeds and small requests work, but anything large hangs completely*. Suspect it whenever a VPN, GRE tunnel, VXLAN overlay or PPPoE link is in the path, and test with `ping -M do -s 1472`, reducing the size until it passes.

> **Diagram:** `mtu-black-hole` — Block ICMP and a Too-Big Packet Vanishes Without a Word. with ICMP: 1500 bytes → router says frag needed, 1400 → resend smaller → delivered; without ICMP: 1500 is resent and dropped again and again.

**Find the real path MTU**

```bash
# -M do sets don't-fragment; -s is PAYLOAD size (add 28 for ICMP+IP headers)
ping -M do -s 1472 -c 1 example.com     # 1472 + 28 = 1500 - passes on plain Ethernet
ping -M do -s 1452 -c 1 example.com     # 1480 - typical over a PPPoE or GRE tunnel
ping -M do -s 1372 -c 1 example.com     # 1400 - typical over a VPN

# "Frag needed and DF set" = you have exceeded the path MTU; go smaller
# total silence instead of that message = ICMP is being filtered -> black hole

tracepath example.com                    # reports the discovered PMTU per hop
ip route get 93.184.216.34               # shows a cached mtu for this destination

# workaround at the edge: clamp TCP MSS so the sender never overshoots
iptables -t mangle -A FORWARD -p tcp --tcp-flags SYN,RST SYN \
  -j TCPMSS --clamp-mss-to-pmtu
```

```python
import socket

def path_mtu(host: str, port: int = 443) -> int:
    """Ask the kernel what MTU it discovered for this destination."""
    # Python's socket module lacks these names; the values are from <linux/in.h>
    IP_MTU_DISCOVER, IP_PMTUDISC_DO, IP_MTU = 10, 2, 14

    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        # refuse to fragment, so the kernel performs path MTU discovery
        s.setsockopt(socket.IPPROTO_IP, IP_MTU_DISCOVER, IP_PMTUDISC_DO)
        s.connect((host, port))
        return s.getsockopt(socket.IPPROTO_IP, IP_MTU)

print(path_mtu("example.com"))   # 1500 normally; 1400-ish through a VPN

# a black hole looks like: handshake fine (small packets), then the first
# large response never arrives and the socket eventually times out
```

### Questions

1. HTTPS to a partner hangs after the ClientHello on the VPN. Why?

HTTPS to one partner hangs right after the ClientHello, but only from the office VPN. Small `curl` requests to other sites work. Diagnose it.

#### 1. Probe the Path MTU **MTU black hole**

A path MTU black hole, and post-quantum TLS is making it more common. The TCP handshake is tiny and succeeds. Then the ClientHello, now close to 2 KB with the hybrid key exchange, fills a complete packet for the first time. The tunnel cannot carry 1,500 bytes, a firewall eats the ICMP reply, and the sender resends the same oversized packet for ever. Prove it with `ping -M do -s 1372` and larger. Fix it by allowing ICMP type 3 code 4, or by clamping the MSS on the VPN gateway.

> **Interactive animation:** `q-25-mtu-black-hole`

<a id="26-icmp"></a>

## 26. ICMP, ping and traceroute

### Theory

**ICMP** is IP's control channel. It carries no user data; it exists so that machines can report problems about other packets. It is not optional plumbing — several protocols depend on it, and blocking it wholesale breaks them.

1. **Echo request / reply (8 / 0)** — *Meaning:* "are you there?"; *Who relies on it:* `ping`
2. **Time exceeded (11)** — *Meaning:* TTL hit zero here; *Who relies on it:* `traceroute`, loop detection
3. **Destination unreachable (3)** — *Meaning:* no route, or port closed; *Who relies on it:* fast failure instead of a timeout
4. **Frag needed, code 3/4** — *Meaning:* packet too big, MTU is *n*; *Who relies on it:* path MTU discovery — **never block this**

> **Diagram:** `traceroute-ttl-staircase` — traceroute — Each Probe Is Built to Die One Hop Later. TTL 1 dies at R1 → TTL 2 at R2 → TTL 3 at R4 → TTL 4 reaches the server.

> **Interactive animation:** `traceroute` — rendered by the page script in the HTML version.

> **Warning**
>
> Three ways people misread traceroute. **`* * *` is usually not loss** — most routers rate-limit or suppress ICMP while forwarding traffic perfectly. **A high RTT at one hop is not a slow hop** — it means that router deprioritised your ICMP reply; only a rise that *persists to the final hop* is real. And **the path is not one path** — ECMP hashes each probe onto a different parallel link, so consecutive lines may describe different routes. Use `mtr` for a statistical view, and `traceroute -T -p 443` to follow the port your application actually uses.

#### When to Use It & How to Approach Problems with It

1. **Stars in the middle of a trace?** Look further on. If later hops answer, that router only ignored your probes.
2. **One hop shows a high time?** It matters only if the rise continues to the last hop.
3. **Testing the path your app uses?** Probe the real port with `traceroute -T -p 443`, or run `mtr` for more samples.
4. **Before you block ICMP:** remember that other protocols need it, including path MTU discovery in [topic 25](#25-the-ip-header).

### Questions

1. traceroute shows `* * *` from hop 6. Is the network broken?

`traceroute` shows `* * *` from hop 6 onwards, yet the website loads. Is the network broken?

#### 1. Probe the Real Port **Probes ignored, not traffic**

No. The probes are being ignored, not the traffic. Some device from hop 6 on discards the UDP packets traceroute sends by default, or does not send ICMP replies. The site works because your browser uses TCP 443, which is allowed. Repeat it with `traceroute -T -p 443`, which sends the kind of packet that the firewall must accept. Only when the *destination* stops answering on the port you actually need do you have evidence of a fault.

> **Interactive animation:** `q-26-traceroute-stars`

<a id="27-routing"></a>

## 27. Routing Fundamentals

### Theory

Routing is the process by which a packet crosses networks it has no relationship with. The mechanism is startlingly minimal: **every router makes one local decision, and the path is what emerges**.

> **Interactive animation:** `routing` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Request arrives but no reply returns?** Trace the path back from the server. The return route is chosen on its own.
2. **Which route is used?** Pick the longest matching prefix in the table, not the first line.
3. **A few stable paths?** Static routes are easy to audit. If links fail and you need another path, use a routing protocol.
4. **Packets dropped with time exceeded?** The TTL ran out. Look for two routers sending the packet to each other.

<a id="27-1-the-forwarding-algorithm"></a>

#### 27.1 The forwarding algorithm

1. Receive a frame; discard the link-layer header.
2. Verify the IP header checksum; drop the packet if it fails.
3. Decrement TTL. If it reaches zero, drop it and send ICMP time exceeded.
4. Find the **longest matching prefix** for the destination in the forwarding table.
5. If the destination is on a directly connected network, ARP for the destination itself; otherwise ARP for the next-hop router.
6. Build a fresh link-layer frame and transmit. Forget everything.

> **Diagram:** `router-forwarding-steps` — One Router, One Packet — Six Steps, Then It Forgets. frame in → remove Ethernet → check → TTL 64 to 63 → longest match → ARP for R2 → new frame out.

Step 4 is the interesting one. Prefixes are stored in a structure — historically a trie, today usually TCAM in hardware — that returns the most specific match in constant time, regardless of table size. Order in a configuration file is irrelevant; specificity decides.

> **Key idea**
>
> **Longest prefix match** is why a default route and a specific override can coexist, why a `/32` host route always wins, and why announcing a more specific prefix than somebody else steals their traffic ([topic 29](#29-bgp)). It is the single rule that carries the most weight in the whole subject.

<a id="27-2-reading-a-routing-table"></a>

#### 27.2 Reading a real routing table

**The routing table, and how to interrogate it**

```bash
ip route
# default via 10.0.0.1 dev eth0 proto dhcp metric 100
# 10.0.0.0/24 dev eth0 proto kernel scope link src 10.0.0.7
# 172.17.0.0/16 dev docker0 proto kernel scope link src 172.17.0.1
#
# 'scope link'  = directly connected, ARP for the destination itself
# 'via X'       = send to router X, ARP for X

# never guess which entry wins - ask the kernel to run the algorithm for you
ip route get 93.184.216.34
ip route get 10.0.0.9

# policy routing: Linux consults several tables in rule order
ip rule show
ip route show table all | head -20

# a host route is the most specific override possible
sudo ip route add 93.184.216.34/32 via 10.0.0.2
```

```python
import ipaddress

TABLE = [
    ("10.0.0.0/24",     "on-link"),
    ("93.184.0.0/16",   "10.0.0.3"),
    ("93.184.216.0/24", "10.0.0.2"),
    ("0.0.0.0/0",       "10.0.0.1"),   # default - matches everything, always loses ties
]

def longest_prefix_match(destination: str):
    """Exactly what a router does, minus the hardware."""
    dst = ipaddress.ip_address(destination)
    best = None
    for cidr, next_hop in TABLE:
        net = ipaddress.ip_network(cidr)
        if dst in net and (best is None or net.prefixlen > best[0].prefixlen):
            best = (net, next_hop)
    return best

print(longest_prefix_match("93.184.216.34"))   # /24 wins over /16 and /0
print(longest_prefix_match("93.184.9.1"))      # /16 wins over /0
print(longest_prefix_match("8.8.8.8"))         # only the default matches
```

```javascript
const toInt = (ip) => ip.split(".").reduce((a, o) => a * 256 + Number(o), 0);

const table = [
    ["0.0.0.0/0", "10.0.0.1"],            // deliberately first: order must not matter
    ["93.184.0.0/16", "10.0.0.3"],
    ["93.184.216.0/24", "10.0.0.2"],
].map(([cidr, via]) => {
    const [base, bits] = cidr.split("/");
    return { cidr, via, bits: Number(bits), base: toInt(base) };
});

function lookup(ip) {
    const address = toInt(ip);
    return table
        .filter((r) => Math.floor(address / 2 ** (32 - r.bits)) === Math.floor(r.base / 2 ** (32 - r.bits)))
        .reduce((best, r) => (r.bits > best.bits ? r : best));
}

for (const ip of ["93.184.216.34", "93.184.9.1", "8.8.8.8"]) {
    const { cidr, via } = lookup(ip);
    console.log(ip, "->", via, `(${cidr})`);
}
// 93.184.216.34 -> 10.0.0.2 (93.184.216.0/24)
// 93.184.9.1 -> 10.0.0.3 (93.184.0.0/16)
// 8.8.8.8 -> 10.0.0.1 (0.0.0.0/0)
```

<a id="27-3-static-versus-dynamic"></a>

#### 27.3 Static versus dynamic routing

Static routes are typed in by a human: predictable, auditable, and completely unable to react to a failure. Dynamic routing protocols exchange reachability information so that routers recompute paths automatically when a link dies. Almost every real network uses static routes at the edges and a dynamic protocol in the core.

Dynamic protocols split into two families, and the distinction is worth holding onto: **distance vector** protocols tell their neighbours what they know ("I can reach X in 4 hops"), while **link state** protocols tell everyone what they see ("these are my links"), and each router computes the whole map itself.

### Questions

1. Requests reach the server but replies never come back. Why?

Traffic to a server arrives, but the replies never come back. The server's logs look fine. What do you suspect?

#### 1. Trace the Return Path **Asymmetric routing**

**Asymmetric routing.** The request and the reply choose their paths independently, and the reply is following the server's own table, perhaps out of a second interface. If a stateful firewall sits on only one of the paths, it sees a reply to a connection it never saw begin, and drops it. Linux may do the same through reverse path filtering (`rp_filter`). Run `ip route get <client-ip>` *on the server* to see where replies really go, and capture on every interface at once with `tcpdump -ni any`.

> **Interactive animation:** `q-27-asymmetric-route`

<a id="28-interior-routing"></a>

## 28. Interior Routing — RIP and OSPF

### Theory

Inside one organisation — an **autonomous system** — the goal is simply to find good paths quickly. Nobody is negotiating money or policy, so the protocols optimise for convergence speed.

#### When to Use It & How to Approach Problems with It

1. **Routing inside one organisation?** Aim for fast convergence. OSPF builds a full map, so it avoids RIP's slow counting.
2. **Seeing metrics climb after a failure?** That is count-to-infinity: routers are trusting stale news from each other.
3. **Path longer than 15 hops?** RIP cannot carry it, because 16 means unreachable.
4. **Routing between organisations instead?** Policy decides there, not shortest path. BGP is in [topic 29](#29-bgp).

<a id="28-1-rip"></a>

#### 28.1 RIP, and why simple is not enough

**RIP** is distance vector: every 30 seconds each router sends its whole table to its neighbours, neighbours add one to each metric and keep the best. It is trivially simple, and it fails in an instructive way.

When a network disappears, the news travels slowly while stale information circulates — **count-to-infinity**. Router A hears from B that X is reachable in 2 hops, not realising B's route *goes through A*. The metric climbs one hop at a time until it reaches 16, which RIP defines as unreachable. That cap is also RIP's diameter limit: no network more than 15 hops across. Split horizon and poison reverse mitigate it; they do not cure it.

> **Diagram:** `rip-count-to-infinity` — RIP — Network X Dies, and A and B Count Up to 16. X dies → B believes A's old route (3) → A moves to 4 → B to 5 → ... → 16, unreachable.

<a id="28-2-ospf"></a>

#### 28.2 OSPF

**OSPF** takes the opposite approach. Each router floods a description of its own links to every other router, so all of them build an identical map of the topology — the link-state database. Each then runs **Dijkstra's shortest path algorithm** locally to compute its own tree.

> **Diagram:** `ospf-shortest-path-by-cost` — OSPF — Lowest Total Cost Wins, Not the Fewest Hops. every router floods its links → same map everywhere → R1 → R2 → R3 → R4 (cost 3) beats the direct link (cost 10).

- **Fast convergence** — A failure is flooded immediately and everyone recomputes. Seconds, not minutes, and no count-to-infinity because nobody relies on hearsay.
- **Cost-based metrics** — Link cost is derived from bandwidth, so a gigabit path beats a slow path even if it has more hops. Equal-cost paths can be used simultaneously (ECMP).
- **Heavier** — Every router holds the full database and runs Dijkstra. Large domains are split into **areas**, all connecting to a backbone (area 0), so flooding stays local.
- **Single administration only** — It assumes every participant is trusted and shares one goal — which is precisely why it cannot be used between companies.

> **Interactive animation:** `ospf-flood-spf` — rendered by the page script in the HTML version.

> **Tip**
>
> If you know Dijkstra from an algorithms course, you already know the core of OSPF: nodes are routers, edges are links, weights are costs, and the output is a shortest-path tree rooted at yourself. The [DSA course](../dsa/dsa-course.html) has the algorithm animated; the only addition here is the flooding protocol that keeps every router's copy of the graph identical.

### Questions

1. Demonstrate why RIP takes minutes to accept that a network has gone.

#### 1. Counting to Infinity **16 means unreachable**

This is **count-to-infinity**. B loses its link to X, but A is still advertising "I can reach X in 2 hops", and B does not know that A's route runs through B itself. B adopts it at 3, A corrects itself to 4, and they climb in turn until 16, which RIP defines as unreachable. During that time packets bounce between them until their TTL runs out. OSPF cannot do this, because every router holds the map itself rather than a neighbour's opinion of it.

```javascript
// B reached network X through a link that has just died. A still advertises its
// own route to X - which goes through B. Nobody notices the circle.
let a = 2, b = 1;                      // hops to X, as each router believes
const INFINITY = 16;
let rounds = 0;

b = INFINITY;                          // the link B-X fails
while (a < INFINITY || b < INFINITY) {
    b = Math.min(INFINITY, a + 1);     // B: "A says it can reach X, so I go via A"
    a = Math.min(INFINITY, b + 1);     // A: "B's cost went up, so mine does too"
    rounds++;
}
console.log("exchanges before both give up:", rounds);
console.log("at 30 s per update:", rounds * 30 / 60, "minutes of looping");
// exchanges before both give up: 8
// at 30 s per update: 4 minutes of looping
```

> **Interactive animation:** `q-28-count-to-infinity`

<a id="29-bgp"></a>

## 29. BGP and the Shape of the Internet

### Theory

Between organisations everything changes. Roughly 75,000 autonomous systems must exchange routes while competing commercially, trusting each other minimally, and honouring contracts. No shortest-path algorithm can express "prefer the transit provider we pay less for" — so **BGP is a path-vector protocol driven by policy, not by distance**.

> **Interactive animation:** `bgp` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Why does traffic take an odd path?** Check local preference first, then AS path length. Cost and policy come before speed.
2. **Someone announces part of your prefix?** The more specific route wins. Announce matching specifics and ask providers to filter theirs.
3. **Waiting for a withdrawal to take effect?** Allow tens of seconds and expect drops in that time.
4. **Need to tell an outage from a hijack?** Compare the AS paths seen from outside with what you announce.

<a id="29-1-how-a-route-is-chosen"></a>

#### 29.1 How a route is chosen

An announcement carries the prefix plus the list of autonomous systems it has traversed. Each AS prepends itself before passing it on, which prevents loops (an AS seeing its own number discards the route) and gives a crude length metric. Selection then runs down a fixed list:

1. **Highest local preference** — a purely local business decision. This is where "send traffic via the cheap transit" is expressed, and it outranks everything else.
2. **Shortest AS path** — the only vaguely topological criterion, and a poor proxy for latency.
3. Origin type, MED, eBGP over iBGP, lowest IGP cost to the next hop, and finally the lowest router ID as a tie-break.

> **Key idea**
>
> **BGP optimises for money and policy, not speed.** This is why a packet from London to Paris can travel via New York, and why "the internet routes around damage" is only true on a scale of minutes. Convergence after a withdrawal is measured in tens of seconds — during which packets are dropped or loop.

<a id="29-2-hijacks-and-leaks"></a>

#### 29.2 Hijacks and route leaks

BGP was designed among people who knew each other, and it shows: an announcement is believed because it was made. Two failure classes follow. A **hijack** announces someone else's prefix — usually a more specific one, which wins by longest prefix match and silently attracts their traffic. A **route leak** re-advertises routes learned from one provider to another, turning a small network into an accidental transit for traffic it cannot carry.

Both have taken large services offline. The mitigations — RPKI origin validation, IRR filtering, maximum prefix limits — are deployed unevenly (more than half of all prefixes now have a signed origin, but not every network checks it), so the honest summary is that **the global routing system still rests substantially on trust**.

<a id="29-3-who-pays-whom-transit-peering-and-exchanges"></a>

#### 29.3 Who pays whom: transit, peering and exchanges

The path your packets take follows money more closely than geography.

1. **Transit** — you pay a bigger network to carry your traffic to *everywhere*.
2. **Peering** — two networks exchange traffic for *their own customers only*, usually for free, because both save on transit.
3. **Internet exchange (IXP)** — a building with a very large switch, where hundreds of networks connect once and peer with many others.
4. **The rule that follows** — a network passes on its customers' routes to everybody, but its peers' and providers' routes only to its customers. Breaking that rule is exactly what a *route leak* is.

> **Diagram:** `bgp-customer-route-leak` — A Route Leak — a Small Customer Becomes an Accidental Transit. correct: AS 64500 announces only its own routes to AS 3356 and AS 1299; leak: routes from 3356 → 64500 → 1299, so 1299's traffic crosses 64500.

This is why a CDN places servers inside ISPs, and why two users in the same city can see very different latency to the same site: their providers may only meet in another country.

### Questions

1. A stranger announces a /25 of your prefix. What can you do now?

A provider you have never heard of announces `203.0.113.0/25`, and half of your traffic disappears. You announce `203.0.113.0/24`. What happened, and what can you do in the next ten minutes?

#### 1. More Specific Route Wins **Get the /25 filtered**

A hijack, or an accident with the same effect. The /25 is more specific, so longest prefix match sends the lower half of your addresses to them, however good your own route is. The IPv4 internet generally ignores anything longer than a /24, so normally a /25 would not spread, and you cannot win by announcing /26s. Call your transit providers to have it filtered, and contact the network concerned. The lasting protection is a signed **ROA** in RPKI with the maximum length set to /24, so that networks that validate reject the bogus route automatically.

> **Interactive animation:** `q-29-slash25-hijack`

<a id="30-nat"></a>

## 30. NAT and Private Addressing

### Theory

NAT was an emergency measure to slow IPv4 exhaustion, and it became the most consequential violation of the end-to-end principle in the internet's history.

> **Interactive animation:** `nat` — rendered by the page script in the HTML version.

What is almost always meant by "NAT" is **NAPT** — network address *and port* translation, sometimes called PAT or masquerading. The router rewrites the source address *and* the source port, so a single public address can multiplex tens of thousands of internal flows, keyed by port.

1. **Source NAT (masquerade)** — *What it does:* rewrites the source on the way out; *Where you meet it:* every home router; cloud NAT gateways
2. **Destination NAT (port forward)** — *What it does:* rewrites the destination on the way in; *Where you meet it:* exposing a home server; Kubernetes services
3. **Full NAT / 1:1** — *What it does:* maps one private address to one public; *Where you meet it:* elastic IPs on cloud instances
4. **Carrier-grade NAT** — *What it does:* ISP NATs many customers together; *Where you meet it:* mobile networks; `100.64.0.0/10` addresses

#### When to Use It & How to Approach Problems with It

1. **Many hosts fail to reach one destination through NAT?** Divide the available ports by the number of instances, and watch for exhaustion.
2. **Idle connections stop working?** The mapping timed out without telling either end. Send keepalives sooner than the timeout.
3. **Need a server reachable behind NAT?** Set up port forwarding. Peer-to-peer needs STUN, hole punching or TURN.
4. **Counting on NAT for safety?** It drops unsolicited traffic, but it is not a security policy. See [topic 48](#48-security).

<a id="30-1-what-nat-breaks"></a>

#### 30.1 What NAT breaks

- **Inbound connections** — No table entry means the packet is dropped. Servers behind NAT need explicit port forwarding; peer-to-peer needs STUN to learn its public mapping, hole punching to create one, and TURN to relay when that fails.
- **Long-idle connections** — Mappings are soft state with idle timeouts — often 350 s on cloud NAT gateways. Neither endpoint is told, so the connection simply stops working.
- **Embedded addresses** — Any protocol that puts an IP address inside its payload — classic FTP, SIP — needs an application-layer gateway to rewrite it, and those gateways are a reliable source of bizarre bugs.
- **...but it does hide the inside** — Unsolicited inbound traffic is dropped by default. It is not a real security policy, but it is a genuine reduction in exposure.

> **Diagram:** `nat-inbound-needs-entry` — Arriving at 203.0.113.5 — No Table Entry, No Delivery. inbound packet → table lookup → entry or port forward: delivered; no entry or timed out: dropped.

> **Warning**
>
> **The port exhaustion trap.** A NAT gateway allocates ports per *destination* tuple. Thousands of instances all connecting to one popular destination — an S3 endpoint, an external API — share a single public address and can exhaust its ~64k ports. The symptom is intermittent connection failures under load that no single instance can reproduce. Fixes: more NAT addresses, a VPC endpoint that bypasses NAT entirely, or connection reuse so fewer ports are needed.

### Questions

1. 500 instances behind one NAT fail at about 55,000 connections

500 instances behind one NAT gateway call the same external API. Failures begin at about 55,000 simultaneous connections. Explain, and give three fixes.

#### 1. Do the Port Arithmetic **About 110 per instance**

The gateway tells flows apart by its own source port, and for a *single* destination address and port it has about 55,000 to offer per public IP. Every instance shares them, so each has an average of only 110. The API is healthy and so are the instances, which is what makes this hard to find. **Reuse connections** so that far fewer are open. **Add public IPs** to the gateway, each bringing another 55,000. Or **avoid NAT** with a private endpoint. Watch the gateway's `ErrorPortAllocation` metric.

```javascript
const ports = 60999 - 32768 + 1;                 // Linux ephemeral range
const timeWait = 60;                             // seconds each closed tuple is held

console.log("ephemeral ports:", ports);
console.log("max new connections/s to ONE destination:", Math.floor(ports / timeWait));

// NAT gateway: ~55,000 ports per (destination, public IP), shared by everyone.
console.log("per instance, 500 instances:", 55_000 / 500, "connections each");
// ephemeral ports: 28232
// max new connections/s to ONE destination: 470
// per instance, 500 instances: 110 connections each
```

> **Interactive animation:** `q-30-nat-ports`

<a id="31-dhcp"></a>

## 31. DHCP and Autoconfiguration

### Theory

A host joining a network needs an address before it can ask for one. DHCP resolves the paradox with broadcast, and delivers the rest of the configuration in the same exchange.

> **Interactive animation:** `dhcp` — rendered by the page script in the HTML version.

The four messages — **D**ISCOVER, **O**FFER, **R**EQUEST, **A**CK — carry more than an address. The ACK typically includes the subnet mask, the default gateway, DNS servers, the domain search list, the lease time, and often an NTP server. Nearly everything a user thinks of as "network settings" arrives here.

A lease is *borrowed*. At 50% of the lease time the client renews with a unicast REQUEST directly to the server; at 87.5% it broadcasts, hoping any server will answer. Only if both fail does it give up the address.

> **Key idea**
>
> `169.254.x.x` means **nobody answered the DISCOVER**. It is a self-assigned link-local address, and it tells you exactly where to look: the DHCP server, the relay agent, or the VLAN the port landed in. It never means the network is partially working.

Because DHCP is broadcast-based, it does not cross routers. Networks that centralise their DHCP server use a **relay agent** on each router, which forwards the broadcast as a unicast to the server and stamps in which subnet it came from so the right pool is used.

> **Diagram:** `dhcp-relay-across-router` — DHCP Relay — the Router Carries the Broadcast to a Far Server. laptop broadcasts → router relay at 10.0.2.1 unicasts to the server → server picks the 10.0.2.0/24 pool → offer comes back the same way.

> **Warning**
>
> DHCP is unauthenticated, so a **rogue DHCP server** — a misconfigured home router plugged into an office port is the classic case — can hand out its own address as the gateway and intercept everything. The switch feature that prevents it is DHCP snooping, which only accepts offers from designated ports.

#### When to Use It & How to Approach Problems with It

1. **A `169.254` address?** No DHCP answer arrived. Check the server, the relay agent and the VLAN of the port.
2. **Only new devices fail?** Check whether the lease pool is full. Old devices keep renewing what they have.
3. **DHCP server on another subnet?** You need a relay agent, because the broadcast does not cross routers.
4. **Wrong gateway on some hosts?** Look for a rogue DHCP server and turn on DHCP snooping.

### Questions

1. New laptops get 169.254 addresses but old ones work. Why?

New laptops in one office get `169.254` addresses, while existing ones work. What is your first guess?

#### 1. Check the Lease Pool **Pool exhausted**

The address pool is **exhausted**. Existing machines renew addresses they already hold; new ones find nothing left. A pool of 200 with a lease of eight days fills up quickly when visitors and phones each take one for an hour and keep it for a week. Check the server's lease table, then shorten the lease or enlarge the pool. If the pool has room, capture the traffic: a DISCOVER with no OFFER points to the relay or the VLAN, and an OFFER from an unknown server points to a rogue one.

> **Interactive animation:** `q-31-pool-exhausted`

<a id="unit-8"></a>

## Unit 8 — The Transport Layer Internals

Ports, sockets, UDP and TCP: turning packets into conversations between programs.

<a id="32-sockets"></a>

## 32. Ports, Sockets and the Socket API

### Theory

IP delivers to a machine; the transport layer delivers to a *program*. The mechanism is a 16-bit port number at each end, and the abstraction your code sees is the **socket** — a file descriptor you can read and write.

> **Interactive animation:** `sockets` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Timeouts while the server looks idle?** Run `ss -lnt` and check the overflow counter with `nstat -az TcpExtListenOverflows`.
2. **Is the accept queue filling?** Make the application call `accept()` faster. A faster network will not help.
3. **Running out of connections?** On the server, check memory and file descriptors. On the client, check ephemeral ports.
4. **Want to know what each socket state means?** See [topic 34](#34-tcp-connections).

<a id="32-1-the-four-tuple"></a>

#### 32.1 The four-tuple

The kernel demultiplexes arriving segments using `(source IP, source port, destination IP, destination port)`. Only one field must differ for two connections to be distinct, which leads to a result that surprises people: **a server is not limited to 65,535 connections on port 443**. Its limit is memory and file descriptors. The *client* is the constrained side, because for a fixed destination its only free field is the ephemeral source port — roughly 28,000 of them by default on Linux.

1. **0–1023** — *Name:* well known; *Note:* Requires root (or `CAP_NET_BIND_SERVICE`) to bind on Unix
2. **1024–49151** — *Name:* registered; *Note:* 3306 MySQL, 5432 Postgres, 6379 Redis, 8080 HTTP alt
3. **32768–60999** — *Name:* ephemeral (Linux default); *Note:* Chosen automatically for outbound connections

<a id="32-2-the-two-queues"></a>

#### 32.2 The two queues behind `listen()`

A listening socket has two kernel queues, and knowing the difference explains a whole family of production incidents. The **SYN queue** holds half-open connections whose handshake is incomplete. The **accept queue** holds fully established connections waiting for your application to call `accept()`.

If the accept queue fills — because your application is too slow to accept, not because the network is busy — new connections are dropped or reset. From the client this looks like a random timeout or a connection reset, with the server showing low CPU and healthy logs. `ss -lnt` shows the queue depths directly, and `nstat -az TcpExtListenOverflows` counts the drops.

> **Diagram:** `listen-two-queues-full` — A Full Accept Queue Means Your App Is Too Slow to accept(). client → SYN queue (half-open) → final ACK → accept queue (512 of 512, full) → the next connection is dropped because the app is slow to call accept().

**A correct TCP server, and the sockets it creates**

```python
import socket

server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)

# without SO_REUSEADDR a restart fails while old connections sit in TIME_WAIT
server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)

# 0.0.0.0 = every interface. Bind to 127.0.0.1 and nothing outside the host
# can reach you - the single most common container networking mistake.
server.bind(("0.0.0.0", 9000))

# the backlog is the ACCEPT queue depth, not a connection limit
server.listen(512)

while True:
    conn, peer = server.accept()      # returns a NEW socket; `server` keeps listening
    with conn:
        print("connection from", peer, "->", conn.getsockname())
        conn.sendall(b"hello\n")
```

```javascript
const net = require("node:net");

const server = net.createServer((conn) => {      // a NEW socket per connection
    console.log("connection from", conn.remoteAddress, conn.remotePort);
    conn.on("error", () => {});                  // a reset peer must not crash us
    conn.end("hello\n");
});

// "0.0.0.0" = every interface; "127.0.0.1" would hide it from other hosts.
// backlog is the ACCEPT queue depth, not a connection limit.
server.listen({ port: 9000, host: "0.0.0.0", backlog: 512 });
```

```bash
# Recv-Q on a LISTEN socket = connections waiting to be accepted
# Send-Q on a LISTEN socket = the configured backlog
ss -lnt
# State   Recv-Q  Send-Q  Local Address:Port
# LISTEN  0       512     0.0.0.0:9000        <- healthy
# LISTEN  512     512     0.0.0.0:9000        <- FULL: the app is not accepting

# were connections actually dropped because of it?
nstat -az | grep -E 'ListenOverflows|ListenDrops'

# the kernel ceiling that silently truncates your listen() backlog
sysctl net.core.somaxconn
```

### Questions

1. Random connection timeouts on an idle server with clean logs

Clients report random connection timeouts. The server shows 5% CPU and no errors in its log. What do you check?

#### 1. Inspect the Accept Queue **Dropped before your code**

The accept queue. The kernel completes handshakes on its own and parks the finished connections until your program calls `accept()`. If the program is blocked, or its event loop is busy, the queue fills and new connections are dropped *before your code ever sees them*, so nothing can be logged. `ss -lnt` shows `Recv-Q` equal to `Send-Q`, and `ListenOverflows` rises. Fix whatever is blocking the loop first. A larger backlog only buys time, and it is capped by `net.core.somaxconn`.

> **Interactive animation:** `accept-queue`

<a id="33-udp"></a>

## 33. UDP

### Theory

UDP adds exactly two things to IP: port numbers, and an optional checksum. Eight bytes of header, no state, no setup, no promises. Its value is not what it provides but **what it refuses to do** — it never delays your data to repair somebody else's.

> **Interactive animation:** `udp-vs-tcp` (option=udp) — rendered by the page script in the HTML version.

- **Message boundaries preserved** — One `sendto()` is one datagram is one `recvfrom()`. No framing code required — the opposite of TCP.
- **Zero setup latency** — The first packet carries data. For a single request/response like DNS this halves the total time.
- **One socket, many peers** — A single UDP socket can serve thousands of clients, which is why it suits game servers and multicast.
- **You inherit every hard problem** — Loss, ordering, duplication, congestion control, MTU. Skip congestion control and you are the reason a shared link collapses.

> **Diagram:** `udp-keeps-message-boundaries` — UDP Keeps Each Message Whole — TCP Hands You a Stream of Bytes. UDP: send "PING", "PONG" → read "PING", "PONG". TCP: send the same → one possible read is "PINGPO", then "NG".

The right question is never "UDP or TCP?" but **"is late data still valuable?"**. In a voice call a packet 300 ms late is worthless — retransmitting it wastes bandwidth to deliver something that will be discarded. In a bank transfer late is infinitely better than lost. That single question decides it.

> **Tip**
>
> Keep UDP payloads under about **1200 bytes**. Larger datagrams get fragmented at the IP layer, and a single lost fragment destroys the whole message. This is exactly why DNS responses above 512 bytes historically fell back to TCP, and why EDNS0 negotiates a larger size explicitly rather than assuming one — in practice 1,232 bytes, chosen to fit any IPv6 path. QUIC follows the same rule.

**UDP: the whole API, and the reliability you must add**

```python
import socket, struct, time

sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.settimeout(0.5)                       # there is NO retransmission - so time out yourself

def request(payload: bytes, addr, attempts: int = 3) -> bytes | None:
    """Minimum viable reliability over UDP: sequence number, timeout, backoff."""
    for attempt in range(attempts):
        seq = int(time.time() * 1000) & 0xFFFF
        sock.sendto(struct.pack("!H", seq) + payload, addr)
        try:
            data, _ = sock.recvfrom(1200)   # keep under the fragmentation threshold
            if struct.unpack("!H", data[:2])[0] == seq:
                return data[2:]             # matching sequence - a genuine reply
            # otherwise it is a late reply to an earlier attempt: ignore it and resend
        except socket.timeout:
            time.sleep(0.1 * 2 ** attempt)  # exponential backoff, as TCP would do
    return None
```

```javascript
const dgram = require("dgram");
const socket = dgram.createSocket("udp4");

// UDP gives you no timers, no retries and no ordering - all of it is yours
function request(payload, port, host, { attempts = 3, timeout = 500 } = {}) {
    return new Promise((resolve, reject) => {
        let tries = 0;
        const seq = Math.floor(Math.random() * 65536);
        const packet = Buffer.concat([Buffer.from([seq >> 8, seq & 255]), payload]);

        let timer;

        const finish = (settle, value) => {
            clearTimeout(timer);
            socket.off("message", onMessage);          // or every call leaks a listener
            settle(value);
        };
        const onMessage = (msg) => {
            if (msg.length < 2 || msg.readUInt16BE(0) !== seq) return;   // not our reply
            finish(resolve, msg.subarray(2));
        };
        const send = () => {
            if (tries++ >= attempts) return finish(reject, new Error("no reply after retries"));
            socket.send(packet, port, host);
            timer = setTimeout(send, timeout * 2 ** (tries - 1));   // backoff
        };

        socket.on("message", onMessage);
        send();
    });
}
```

#### When to Use It & How to Approach Problems with It

1. **Ask: is late data still worth having?** If no, UDP fits. If late is better than lost, use TCP.
2. **Using UDP?** Decide how you handle loss, order, duplicates and congestion before you ship.
3. **How big may a datagram be?** Stay under about 1200 bytes, so IP does not fragment it.
4. **Need reliability on top of UDP with many streams?** Do not build it yourself first. Look at QUIC in [topic 42](#42-http3).

### Questions

1. A game sends positions 30 times a second. Why UDP, not TCP?

A game sends the player's position 30 times a second. Why not TCP? And what must you build yourself on UDP?

#### 1. Add Only What You Need **No stale resends**

If one position is lost, the next one, 33 ms later, replaces it. TCP would hold back every newer position until the old one had been resent, so a single loss becomes a visible freeze. On UDP you add only what the game needs: a **sequence number**, so that late packets can be ignored, and a **send rate** that drops when loss rises. For the few events that must arrive, such as a purchase or a goal, add acknowledgements or use a separate TCP connection.

```javascript
const dgram = require("node:dgram");

const receiver = dgram.createSocket("udp4");
receiver.on("message", (m) => console.log("datagram:", m.toString()));
receiver.bind(0, "127.0.0.1", () => {
    const sender = dgram.createSocket("udp4");
    const { port } = receiver.address();
    sender.send("one", port); sender.send("two", port);
    sender.send("three", port, () => setTimeout(() => { sender.close(); receiver.close(); }, 50));
});
// datagram: one
// datagram: two
// datagram: three
```

> **Interactive animation:** `q-33-game-udp`

<a id="34-tcp-connections"></a>

## 34. TCP Connection Management

### Theory

TCP turns an unreliable packet service into a reliable, ordered, full-duplex byte stream. Everything it does rests on one piece of shared fiction: **a connection, which exists only as matching state in two kernels**.

> **Interactive animation:** `tcp-handshake` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **`CLOSE_WAIT` in the thousands?** Fix the code so every socket is closed, on error paths too. No kernel setting will do it.
2. **Many `TIME_WAIT` sockets?** See which side closes first, then add keep-alive or a connection pool.
3. **Tempted to copy a `tcp_tw` setting?** `tcp_tw_reuse` is safe only for outbound connections with timestamps enabled.
4. **The connection ended with a reset?** It was aborted, not closed. Treat unread data as lost and check the other side.

<a id="34-1-the-handshake"></a>

#### 34.1 Why three messages, not two

Each direction is an independent byte stream, and each needs its initial sequence number acknowledged. That is four messages in principle, but the server's ACK and its own SYN travel together, giving three.

The initial sequence number is **random**, not zero, and this is a security property rather than an aesthetic one: predictable sequence numbers let an off-path attacker inject data into a connection they cannot see. Randomising them makes blind injection impractical.

<a id="34-2-the-state-machine"></a>

#### 34.2 The states you will actually see

1. **`LISTEN`** — *Meaning:* waiting for connections; *Accumulating means:* normal
2. **`SYN_SENT`** — *Meaning:* SYN sent, nothing back; *Accumulating means:* packets are being dropped — firewall or wrong address
3. **`SYN_RECV`** — *Meaning:* half-open on the server; *Accumulating means:* SYN flood, or clients disappearing mid-handshake
4. **`ESTABLISHED`** — *Meaning:* data can flow; *Accumulating means:* normal — but check idle ones against NAT timeouts
5. **`CLOSE_WAIT`** — *Meaning:* peer closed, we have not; *Accumulating means:* **a bug in your code**: `close()` is never called
6. **`FIN_WAIT_2`** — *Meaning:* we closed, peer has not; *Accumulating means:* the bug is on the other side
7. **`TIME_WAIT`** — *Meaning:* waiting out stray duplicates; *Accumulating means:* churning connections — pool them instead

<a id="34-3-time-wait"></a>

#### 34.3 TIME_WAIT, defended

The side that closes first waits roughly 60 seconds (2 × maximum segment lifetime) before releasing the four-tuple. Two reasons, both real. A delayed duplicate from the old connection could otherwise arrive inside a new connection reusing the same ports and corrupt its stream. And if the final ACK is lost, the peer will retransmit its FIN — someone must still be there to answer.

> **Diagram:** `time-wait-answers-lost-ack` — TIME_WAIT Stays Behind to Answer a Resent FIN. FIN → ACK and FIN back → final ACK lost → peer resends FIN → the side in TIME_WAIT answers with ACK again.

> **Warning**
>
> The tempting "fixes" are traps. `tcp_tw_recycle` was removed from Linux because it broke NATed clients outright. `tcp_tw_reuse` is safe only for outbound connections with timestamps enabled. **The real fix is to stop creating so many connections** — keep-alive and connection pooling remove the problem instead of hiding it. And if a server is accumulating TIME_WAIT, ask why the *server* is closing first; usually a very short keep-alive timeout, or a `Connection: close` header sent on every response.

<a id="34-4-reset"></a>

#### 34.4 RST — the abrupt close

A **RST** tears a connection down immediately with no four-way exchange. You get one when connecting to a port with nothing listening (that is "connection refused"), when sending on a connection the peer has already forgotten, or when a firewall rejects rather than drops. In application code it surfaces as `ECONNRESET` — "connection reset by peer" — which almost always means the other side crashed, timed out, or closed while data was still in flight.

### Questions

1. Thousands of sockets on your service are in `CLOSE_WAIT`. Will a kernel setting fix it?

#### 1. Close Your Own Sockets **No, fix the code**

No. `CLOSE_WAIT` has no timeout, because the kernel is waiting for *you*. The other side has finished and sent its FIN; your program has not called `close()`. The usual causes are an HTTP response whose body is never read or closed, an exception that skips the cleanup, or a pool that never checks its idle connections. Each one keeps a file descriptor until the process fails with "too many open files". Find the owner with `ss -tnp state close-wait`, then look at the code path that talks to that address.

> **Interactive animation:** `q-34-close-wait`

<a id="35-tcp-reliability"></a>

## 35. TCP Reliability

### Theory

Reliability is built from three ideas: number every byte, acknowledge cumulatively, and retransmit what is not acknowledged. The subtlety is entirely in *how fast loss is detected*.

> **Interactive animation:** `tcp-retransmission` (option=fast) — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **A stall that lasts longer than one round trip?** Check whether duplicate ACKs could arrive at all. If not, the timer had to fire.
2. **Estimating the timeout?** Take the smoothed RTT plus four times the variation. On Linux it is at least 200 ms above it.
3. **Jittery path?** Expect a longer timeout, because the variation term grows.
4. **Loss also slows the sender afterwards.** See how the window reacts in [topic 37](#37-tcp-congestion-control).

<a id="35-1-sequence-numbers"></a>

#### 35.1 Sequence numbers count bytes

A segment's sequence number is the position of its first byte in the stream, and an ACK number is the next byte expected. Counting bytes rather than packets is what allows a retransmission to be re-segmented differently from the original — the receiver reassembles by position, not by packet identity.

<a id="35-2-two-detection-mechanisms"></a>

#### 35.2 Fast retransmit versus timeout

**Duplicate ACKs** are the fast path. When a segment is missing but later ones arrive, the receiver keeps repeating the same ACK number. Three duplicates are treated as evidence of loss — one or two are more likely to be reordering — and the sender retransmits immediately, costing about one round trip.

The **retransmission timeout** is the slow path, used when nothing else is in flight to generate duplicate ACKs. It is derived from measurement, not a constant:

```text
SRTT   = (1 - a) * SRTT   + a * sample            a = 1/8
RTTVAR = (1 - b) * RTTVAR + b * |SRTT - sample|   b = 1/4
RTO    = SRTT + 4 * RTTVAR                        (Linux: at least SRTT + 200 ms)

a stable path   -> small RTTVAR -> tight RTO, fast recovery
a jittery path  -> large RTTVAR -> patient RTO, avoids spurious resends
```

When the timer fires the reaction is severe: retransmit, collapse the congestion window to one segment, and **double the timer** for the next attempt. Exponential backoff protects a network in trouble, but it is why a two-second glitch can leave a connection frozen for far longer.

> **Key idea**
>
> A p50 of 5 ms with a p99 of almost exactly **200 ms, 1 s or 3 s** is not slow code — it is a timer. About 200 ms is a lost segment; 1 s and then 3 s are a lost SYN, because a new connection has no measured round trip and starts from a fixed one second. Confirm with `ss -ti` (per-connection `retrans` counters) or `nstat -az TcpRetransSegs`. On a wired path anything above roughly **0.5% retransmissions** means the network is dropping and no application change will help.

<a id="35-3-sack"></a>

#### 35.3 SACK and delayed ACKs

A cumulative ACK cannot express "I have 5 and 7 but not 6". **Selective acknowledgement** adds a TCP option listing the blocks actually received, so only the true gap is resent instead of everything after it. It is enabled by default everywhere and matters enormously on high-BDP paths.

**Delayed ACK** waits up to 40 ms before acknowledging, hoping to piggyback the ACK on outgoing data. Combined with **Nagle's algorithm** — which withholds a small segment until the previous one is acknowledged — it produces a notorious 40 ms stall in request/response protocols that write a header and a body separately. The fix is `TCP_NODELAY`, or simply writing the whole message in one call.

> **Diagram:** `nagle-delayed-ack-stall` — Two Small Writes Can Stall 40 ms — Nagle Meets Delayed ACK. write(header) is sent → write(body) is held by Nagle → receiver delays its ACK about 40 ms → ACK → body → response.

<a id="35-4-what-modern-linux-really-does-rack-and-tail-loss-probes"></a>

#### 35.4 What modern Linux really does: RACK and tail loss probes

Counting three duplicate ACKs is the textbook rule, and it has two weak spots: packets that arrive out of order look like loss, and a lost *last* packet produces no duplicates at all. Current stacks fix both with time instead of counting.

1. **RACK** — if a packet sent *later* has been acknowledged, and an earlier one is still missing after a short extra wait, the earlier one is lost. It adapts to reordering by itself.
2. **Tail loss probe** — if the end of a message gets no reply within about two round trips, resend the last segment. The ACK it provokes reveals the gap, and fast recovery takes over instead of a full timeout.

Together they turn many 200 ms stalls into one or two round trips. A timeout on a modern kernel therefore tells you more than it used to: nearly everything in flight was lost, or the path is gone.

### Questions

1. Compute the retransmission timeout for a steady and a jumpy path

Compute the retransmission timeout for a steady 100 ms path, and for one that jumps between 50 and 250 ms.

#### 1. Smoothed RTT Plus Margin **Jitter raises the timer**

The timer is the smoothed round trip plus a safety margin of four times the variation. On the steady path the variation falls to nothing, so the margin would vanish. Linux therefore never lets it drop below 200 ms, which gives 300 ms. On the jumpy path the margin dominates, and the timer grows to more than half a second. This is why *jitter* hurts as much as delay: the less predictable the path, the longer TCP must wait before it dares to call a packet lost.

```javascript
// RFC 6298: how the retransmission timer follows the measured round trip.
function makeTimer() {
    let srtt = null, rttvar = 0;
    return (sample) => {
        if (srtt === null) { srtt = sample; rttvar = sample / 2; }
        else {
            rttvar = 0.75 * rttvar + 0.25 * Math.abs(srtt - sample);
            srtt = 0.875 * srtt + 0.125 * sample;
        }
        return srtt + Math.max(200, 4 * rttvar);       // Linux floors the margin at 200 ms
    };
}

const last = (samples) => { const t = makeTimer(); return samples.map(t).at(-1); };
console.log("steady 100 ms path :", Math.round(last(Array(30).fill(100))), "ms");
console.log("jumping 50-250 ms  :", Math.round(last(Array.from({ length: 30 }, (_, i) => (i % 2 ? 250 : 50)))), "ms");
// steady 100 ms path : 300 ms
// jumping 50-250 ms  : 583 ms
```

> **Interactive animation:** `q-35-rto-timer`

<a id="36-tcp-flow-control"></a>

## 36. TCP Flow Control

### Theory

Flow control protects the *receiver*. Every ACK carries a **receive window** saying how much buffer space is left, and the sender may never have more than that outstanding.

> **Interactive animation:** `tcp-window` — rendered by the page script in the HTML version.

When the application stops reading, the buffer fills and the advertised window shrinks to zero. The sender must stop — and because a window-opening ACK could itself be lost, it periodically sends a one-byte **window probe** to avoid deadlock. This is how backpressure propagates from a slow consumer all the way back to a producer's `send()` call.

> **Diagram:** `zero-window-probe` — Window 0 Stops the Sender — a 1-Byte Probe Prevents Deadlock. data → ACK window 0 → window update lost → probe of 1 byte → ACK window 4000 → data flows again.

> **Key idea**
>
> Two windows constrain every sender: **rwnd** (what the receiver can absorb) and **cwnd** (what the network can absorb). In-flight data is capped by `min(rwnd, cwnd)`. Diagnosing throughput starts with identifying which one is binding — `ss -ti` prints both.

The window field is only 16 bits, capping it at 65,535 bytes — hopeless on modern paths. **Window scaling** negotiates a shift factor during the handshake, allowing windows up to 1 GB. It is negotiated in the SYN *only*, so a middlebox that strips the option silently caps the connection at 64 KB for its whole life.

> **Tip**
>
> Reading `ss -tim`: a large `Send-Q` with a small `cwnd` means the *network* is the limit; a large `Send-Q` with a small advertised window means the *receiver* is the limit; a large `Recv-Q` on the receiving side means *your application* is too slow to read. Three different bugs, three different fixes, distinguished in one command.

#### When to Use It & How to Approach Problems with It

1. **`send()` blocks while the network is idle?** Look at the receiver. A full buffer there closes the window all the way back to you.
2. **Which of three is slow?** Run `ss -tim`: small `cwnd` means network, small advertised window means receiver, large `Recv-Q` means a slow reader.
3. **Stuck near 64 KB in flight?** Check that window scaling was agreed in the SYN and that no middlebox strips it.
4. **Slow consumer?** Fix how it reads. A bigger buffer only delays the same stall.

### Questions

1. `send()` blocks for seconds while the network is idle. Why?

Your producer calls `send()`, and it suddenly blocks for seconds. The network is idle. Why?

#### 1. Follow the Backpressure **Receiver stopped reading**

The consumer has stopped reading. Its receive buffer filled up, it advertised a window of zero, your own send buffer then filled up behind it, and the kernel made `send()` wait. This is backpressure doing its job, and it protects both machines' memory. In Node the same signal is `write()` returning `false`: if you ignore it and keep writing, the data piles up in your own process instead, until it is killed. Stop, wait for `drain`, or let `stream.pipeline()` do it for you.

> **Interactive animation:** `q-36-send-blocks`

<a id="37-tcp-congestion-control"></a>

## 37. TCP Congestion Control

### Theory

Nothing tells a sender how fast the network can go. It must discover the limit by probing, and back off when it finds it — forever, because the answer changes constantly as other flows come and go.

> **Interactive animation:** `congestion-control` (option=reno) — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Short transfers feel slow on a fast link?** They end while the window is still growing. Reuse a warm connection.
2. **Loss on a wireless link?** It may not mean congestion. A loss-based sender backs off anyway, which is where BBR helps.
3. **Delay rises but loss stays at zero?** A buffer is filling somewhere. That is bufferbloat.
4. **Two flows with unequal shares?** Under additive increase and multiplicative decrease they drift towards equal. Give it several loss cycles.

<a id="37-1-the-classic-algorithm"></a>

#### 37.1 Slow start and congestion avoidance

**Slow start** is exponential despite the name: the congestion window doubles every round trip until loss occurs or a threshold is reached. It is how a new connection reaches full speed in a handful of round trips rather than hundreds.

After that, **congestion avoidance** adds roughly one segment per round trip and halves the window on loss (CUBIC cuts it by 30%) — **additive increase, multiplicative decrease**. AIMD is the reason independent TCP flows converge on a fair share of a bottleneck without any coordination, and the reason a cwnd graph is a sawtooth.

1. **Reno / NewReno** — *Signal:* packet loss; *Best for:* historical baseline; *Weakness:* recovers far too slowly on high-BDP paths
2. **CUBIC (Linux default)** — *Signal:* packet loss; *Best for:* general purpose, long fat pipes; *Weakness:* still fills queues; still confuses loss with congestion
3. **BBR** — *Signal:* bandwidth + RTT model; *Best for:* lossy or bufferbloated paths, CDNs; *Weakness:* can be unfair to loss-based flows sharing a link
4. **DCTCP** — *Signal:* ECN marks; *Best for:* data centres with ECN-capable switches; *Weakness:* requires switch support end to end

<a id="37-2-bbr-and-bufferbloat"></a>

#### 37.2 Why BBR exists

Loss-based control rests on an assumption that is no longer safe: *loss means congestion*. On wireless links, loss is often interference — backing off makes things worse for no reason. And on links with oversized buffers, congestion arrives with *no loss at all*: the sender keeps filling the buffer, adding hundreds of milliseconds of queueing delay to every flow sharing the link. That is **bufferbloat**, and the classic symptom is a large download destroying video-call quality while packet loss stays at zero.

> **Diagram:** `bufferbloat-full-buffer` — Bufferbloat — a Full Buffer Adds Delay Long Before It Loses a Packet. 1 MB buffer on a 10 Mbit/s link: full queue → ping about 820 ms; BBR keeps the queue nearly empty → ping about 20 ms.

**BBR** instead models the path — measuring delivery rate and minimum RTT continuously — and paces at the estimated bottleneck bandwidth. It aims to keep the pipe full and the *queue empty*, periodically probing for more bandwidth and draining afterwards.

**Inspect and change congestion control**

```bash
sysctl net.ipv4.tcp_congestion_control          # cubic on most systems
sysctl net.ipv4.tcp_available_congestion_control

# switch system-wide (BBR pairs best with the fq queueing discipline)
sysctl -w net.core.default_qdisc=fq
sysctl -w net.ipv4.tcp_congestion_control=bbr

# watch cwnd, RTT and retransmissions on a live connection
watch -n1 "ss -ti state established '( dport = :443 )' | tail -4"

# measure honestly: run before and after, on the real path, several times
iperf3 -c far.example.com -t 30 -O 3            # -O skips slow start from the average
```

```python
import socket

s = socket.create_connection(("far.example.com", 443))

# per-socket congestion control - useful when you cannot change system defaults
try:
    s.setsockopt(socket.IPPROTO_TCP, socket.TCP_CONGESTION, b"bbr")
except OSError:
    pass                                        # module not loaded; keep the default

# TCP_INFO exposes cwnd, rtt, retransmissions - the same data ss prints
import struct
info = s.getsockopt(socket.IPPROTO_TCP, socket.TCP_INFO, 224)
fields = struct.unpack("8B24I", info[:104])      # 8 one-byte + 24 four-byte fields
print("rtt(us):", fields[23], "cwnd:", fields[26])   # e.g. rtt(us): 84210 cwnd: 10
```

<a id="37-3-signalling-without-dropping-ecn-and-pacing"></a>

#### 37.3 Signalling without dropping: ECN and pacing

Dropping a packet to say "slow down" is crude: the message costs a retransmission. Two quieter tools are now common.

1. **ECN** — a router about to overflow *marks* packets instead of dropping them, and the receiver reports the marks back. The sender slows down and nothing is lost.
2. **Pacing** — instead of sending a whole window in one burst, the sender spreads it over the round trip. Bursts are what overflow small buffers.
3. **Fair queueing (`fq_codel`, `cake`)** — the router gives each flow its own queue and drops from the one that is building a delay. This is the real cure for bufferbloat, and home routers increasingly ship with it.
4. **L4S** — a newer scheme that marks early and often, so senders can hold queues at about a millisecond. It is being rolled out by cable operators and mobile platforms.

### Questions

1. How do two unequal flows on one link end up with equal shares?

Two flows share a link, one using 80% and the other 10%. Nobody coordinates them. How do they end up equal?

#### 1. Additive Up, Multiplicative Down **Fairness without a referee**

Through **additive increase, multiplicative decrease**. When there is room, both grow by the same *amount*, so the gap between them stays the same. When the link overflows, both are cut by the same *proportion*, so the larger one loses more. Every cycle therefore shrinks the difference. It is one of the most elegant results in networking: fairness without a referee. It also shows how to cheat, by opening ten connections, and why flows with a short round trip, which complete more cycles, still win.

```javascript
// Two flows share a link of 100 units. Both add 1 per round trip; when the link
// overflows, both halve. They start wildly unequal.
let a = 80, b = 10;
const show = (rtt) => console.log(`rtt ${rtt}:`, a.toFixed(0), b.toFixed(0));

show(0);
for (let rtt = 1; rtt <= 200; rtt++) {
    if (a + b >= 100) { a /= 2; b /= 2; } else { a += 1; b += 1; }
    if ([25, 50, 100, 200].includes(rtt)) show(rtt);
}
// rtt 0: 80 10
// rtt 25: 62 27
// rtt 50: 52 34
// rtt 100: 43 39
// rtt 200: 37 37        <- equal, and nobody told either flow about the other
```

> **Interactive animation:** `q-37-aimd-fairness`

<a id="38-tcp-tuning"></a>

## 38. TCP Performance Tuning

### Theory

Tuning follows one rule: **identify the binding constraint first**. Almost every TCP performance problem is one of five, and each has a distinct signature.

1. **Throughput plateaus far below the link** — *Cause:* window < bandwidth-delay product; *Fix:* raise `tcp_rmem`/`tcp_wmem`; confirm window scaling
2. **Sporadic multi-hundred-ms latency** — *Cause:* retransmission timeouts; *Fix:* find the loss; enable SACK; consider BBR
3. **Exactly ~40 ms stalls on small writes** — *Cause:* Nagle + delayed ACK; *Fix:* `TCP_NODELAY`, or write the message in one call
4. **High latency *and* zero loss** — *Cause:* bufferbloat; *Fix:* fq_codel on the bottleneck; BBR on the sender
5. **Connection setup dominates** — *Cause:* too many short connections; *Fix:* keep-alive, pooling, HTTP/2, TLS resumption

> **Diagram:** `tcp-tuning-symptom-to-fix` — Find the Constraint First — Each Symptom Points to One Fix. symptom → cause → fix: low flat speed → bigger buffers; 200 ms+ spikes → find the loss; 40 ms stalls → TCP_NODELAY; lag with zero loss → fq_codel and BBR; slow setup → reuse connections.

> **Warning**
>
> **Do not copy sysctl blogs.** Every one of these settings is a trade — bigger buffers cost memory per connection and can worsen bufferbloat; a wider ephemeral range delays rather than prevents exhaustion; disabling Nagle increases packet count. Measure the actual constraint, change one thing, measure again. The most valuable optimisation in this whole section is not a sysctl at all: it is **reusing connections**.

#### When to Use It & How to Approach Problems with It

1. **Before you change a `sysctl`:** name the limit that binds. Change one thing and measure again.
2. **New connections take many more round trips than warm ones?** That is setup plus slow start. Keep connections open and reuse them.
3. **Bigger buffers?** They cost memory per connection and can add queueing delay.
4. **Throughput capped on a long path?** Work out the bandwidth-delay product first, as in [topic 18](#18-latency-and-bandwidth).

### Questions

1. A new connection needs 5 round trips, an old one only 1. Why?

A request over a fresh connection takes 5 round trips to deliver 100 KB, but only 1 over an old one. Why?

#### 1. Slow Start Ramp **Reuse beats tuning**

Slow start. A new connection may send 10 segments (about 14 KB) in its first round trip, then 28 KB, then 56 KB, so 100 KB needs four trips after the handshake. An established connection already has a large window and sends everything at once. That is why connection reuse beats most kernel tuning. One catch: Linux shrinks the window again after a period of silence. If your traffic arrives in bursts over long-lived connections, `net.ipv4.tcp_slow_start_after_idle=0` is one of the few settings worth changing.

> **Interactive animation:** `q-38-slow-start`

<a id="unit-9"></a>

## Unit 9 — Application Protocols & Network Code

DNS, HTTP in all three versions, TLS, and writing network code yourself.

<a id="39-dns"></a>

## 39. DNS in Depth

### Theory

DNS is a distributed database with delegated authority and aggressive caching. Every connection begins with it, and a surprising share of "the network is down" incidents end here.

> **Interactive animation:** `dns-resolution` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **A lookup takes exactly 5 seconds?** A round number points to a timeout. Look for a lost packet or a server that does not answer.
2. **Changing a record?** Lower the TTL, wait out the old one, change, and keep the old endpoint serving for hours.
3. **Answers differ between machines?** Query the authoritative server, then compare with each cache on the way.
4. **Protecting a domain?** Secure the registrar and DNS accounts. Whoever controls the zone controls the name.

<a id="39-1-the-players"></a>

#### 39.1 The four participants

- **Stub resolver** — In your OS or library. Asks one question of one server and expects a full answer. This is what `getaddrinfo()` uses — and it has its own cache you cannot see.
- **Recursive resolver** — Does the actual work: walks the delegation chain, caches everything, serves thousands of clients. Your ISP's, or 8.8.8.8, or 1.1.1.1.
- **Root and TLD servers** — Hold no answers, only referrals. Thirteen root *identities*, served by well over a thousand anycast instances worldwide.
- **Authoritative server** — Actually holds the zone. Whoever controls it controls the name — which is why registrar and DNS account security is a top-tier concern.

<a id="39-2-record-types"></a>

#### 39.2 Record types that matter

1. **A / AAAA** — *Maps to:* IPv4 / IPv6 address; *Gotcha:* Multiple records = crude round robin with no health checking
2. **CNAME** — *Maps to:* another name; *Gotcha:* Cannot coexist with any other record at the same name — so never at the zone apex
3. **ALIAS / ANAME** — *Maps to:* another name, resolved server-side; *Gotcha:* Vendor-specific workaround for the apex problem
4. **MX** — *Maps to:* mail servers, with priority; *Gotcha:* Must point at a name, never an IP address
5. **TXT** — *Maps to:* arbitrary text; *Gotcha:* SPF, DKIM, DMARC, domain verification — deleting one breaks email
6. **NS** — *Maps to:* delegation; *Gotcha:* Must match what the parent zone publishes, or resolution is erratic
7. **SRV** — *Maps to:* service + port; *Gotcha:* Used by service discovery, SIP, Kubernetes headless services
8. **PTR** — *Maps to:* reverse lookup; *Gotcha:* Lives in `in-addr.arpa`; controlled by whoever owns the address block

<a id="39-3-caching-and-ttl"></a>

#### 39.3 Caching, TTLs and the migration procedure

Caching happens at every level — authoritative TTL, recursive resolver, OS, library, browser, and application runtime. The consequence is absolute: **a record you have already served cannot be recalled**. "DNS propagation" is a misleading phrase; nothing propagates, entries simply expire at different times because each cache started its countdown at a different moment.

> **Diagram:** `dns-caches-expire-apart` — Nothing Propagates — Each Cache Expires on Its Own Clock. TTL 300 s, record changed at 260 s → resolver A keeps the old IP until 300 s, B until 420 s, C until 550 s.

> **Key idea**
>
> The safe migration procedure: **(1)** lower the TTL to 60 s and wait at least the *old* TTL so every cache has picked up the short one; **(2)** make the change; **(3)** keep the old endpoint serving for hours — some clients ignore TTLs entirely; **(4)** raise the TTL again once traffic has moved. Skipping step 1 is the classic cause of a day-long partial outage.

> **Warning**
>
> Two client-side traps. Older JVMs with a security manager cached successful lookups *forever* (`networkaddress.cache.ttl`; the usual default is 30 s) — set it explicitly in long-lived services. And connection pools resolve once at creation: a pool holding connections to a decommissioned IP will keep using it long after DNS has changed, so pools need max-lifetime settings too.

<a id="39-4-modern-dns"></a>

#### 39.4 DNSSEC, DoT and DoH

Plain DNS is unauthenticated and unencrypted — trivially observable and spoofable. **DNSSEC** signs records so a resolver can verify authenticity (but not privacy). **DoT** (DNS over TLS, port 853) and **DoH** (DNS over HTTPS, port 443) encrypt the query between stub and resolver. DoH is contentious precisely because it hides DNS inside normal web traffic — excellent for privacy, awkward for enterprises that relied on DNS visibility for filtering and monitoring.

<a id="39-5-the-https-record-more-than-an-address"></a>

#### 39.5 The HTTPS record: more than an address

A client that knows only an IP address has to guess the rest and be corrected: try HTTP, get redirected to HTTPS, connect with HTTP/2, then learn that HTTP/3 exists. The **HTTPS record** (type 65) answers all of that in the DNS reply.

1. **It lists the protocols** — `alpn="h3,h2"` lets the very first connection use HTTP/3.
2. **It implies HTTPS** — a browser that sees the record skips the insecure first request.
3. **It works at the apex** — it can point the bare domain at another name, which `CNAME` cannot.
4. **It carries encryption keys** — the ones needed to hide the site name inside the TLS handshake ([topic 43](#43-tls)).

**Asking for it, and building a query by hand**

```bash
dig +short HTTPS cloudflare.com
# 1 . alpn="h3,h2" ipv4hint=104.16.132.229,... ipv6hint=2606:4700::6810:84e5,...
```

```javascript
// Build a DNS question by hand: 12-byte header, then the name as
// length-prefixed labels, then the type (1 = A) and class (1 = internet).
function question(name, id = 0x1234) {
    const header = Buffer.from([id >> 8, id & 255, 0x01, 0x00, 0, 1, 0, 0, 0, 0, 0, 0]);
    const labels = name.split(".").flatMap((l) => [l.length, ...Buffer.from(l)]);
    return Buffer.concat([header, Buffer.from([...labels, 0, 0, 1, 0, 1])]);
}

const packet = question("www.example.com");
console.log(packet.length, "bytes");
console.log(packet.subarray(12).toString("hex"));
// To send it:  dgram.createSocket("udp4").send(packet, 53, "1.1.1.1")
// 33 bytes
// 03777777076578616d706c6503636f6d0000010001
```

### Questions

1. A name lookup sometimes takes exactly 5 seconds. What does it mean?

Resolving a name inside your cluster takes exactly 5 seconds, occasionally. What does that number tell you?

#### 1. Read the Number as Timeout **One lost packet**

It is a **timeout**, not slowness. The stub resolver sends a UDP question, waits five seconds by default, and asks again. So one packet is being lost. In Kubernetes the classic cause is a race when the A and AAAA questions leave from the same source port at the same moment and connection tracking drops one. Run a DNS cache on each node (NodeLocal DNSCache), or add `single-request-reopen` to the resolver options. The general lesson: *a suspiciously round latency is always a timer.*

> **Interactive animation:** `q-39-dns-5s`

<a id="40-http11"></a>

## 40. HTTP/1.1

### Theory

HTTP is a request/response protocol in plain text: a request line, headers, a blank line, and an optional body. Its simplicity is why it took over everything — you can speak it by hand with `nc`.

> **Interactive animation:** `http-versions` (option=h1) — rendered by the page script in the HTML version.

```text
GET /index.html HTTP/1.1            HTTP/1.1 200 OK
Host: example.com                   Content-Type: text/html
User-Agent: curl/8.4.0              Content-Length: 1256
Accept: */*                         Cache-Control: max-age=300
Connection: keep-alive
                                    <!doctype html>...
(blank line ends the headers)       (body, exactly 1256 bytes)
```

Two design decisions define it. It is **stateless** — every request stands alone, which is what makes horizontal scaling and caching possible, and why cookies and tokens had to be invented to simulate sessions. And it carries **exactly one request per connection at a time**, which is its central performance flaw.

#### When to Use It & How to Approach Problems with It

1. **A page shows private data after logout?** Send `Cache-Control: private, no-store` on personal responses.
2. **Body length not known in advance?** Use chunked encoding. Never let it and `Content-Length` disagree.
3. **Many requests to one host?** Keep connections alive. On HTTP/1.1 one slow response still blocks the next on that connection.
4. **Workarounds for six connections?** Drop them when you move to HTTP/2, covered in [topic 41](#41-http2).

<a id="40-1-framing-and-keep-alive"></a>

#### 40.1 Framing and keep-alive

Since TCP has no message boundaries, HTTP must declare where a body ends: either `Content-Length`, or `Transfer-Encoding: chunked` when the length is not known in advance. Ambiguity between the two is the basis of **request smuggling** attacks, where a proxy and a backend disagree about where one request ends and the next begins.

HTTP/1.1 made connections persistent by default. Pipelining — sending several requests without waiting — was specified but is effectively dead, because responses still had to return in order, so one slow response blocked the rest. Browsers instead open up to **six connections per host**, and every classic optimisation (domain sharding, sprites, bundling, inlining) exists to work around that limit.

<a id="40-2-methods-and-status"></a>

#### 40.2 Methods, status codes and retry safety

- **Safe and idempotent** — `GET`, `HEAD`, `OPTIONS` change nothing. `PUT` and `DELETE` change something but repeating them is harmless. All are safe to retry automatically.
- **Not idempotent** — `POST` and `PATCH`. A retry may create a duplicate — and since the network retries whether you plan for it or not, use an **idempotency key** the server can deduplicate on.
- **Retry on 429, 502, 503, 504** — With exponential backoff *and jitter*. Honour `Retry-After` when present. Without jitter, all your clients retry in lockstep and create a thundering herd.
- **Never retry a 4xx** — The request itself is wrong; repeating it wastes capacity during an incident and hides the real error. The exceptions are `408` and `429`, which mean "later", not "never".

**Speak HTTP by hand, then look at the timings**

```bash
# HTTP/1.1 is simple enough to type. Host: is mandatory - it is how one IP
# serves many sites (and the plaintext ancestor of TLS SNI).
printf 'GET / HTTP/1.1\r\nHost: example.com\r\nConnection: close\r\n\r\n' \
  | nc example.com 80

# headers only, and the negotiated protocol version
curl -sSI --http1.1 https://example.com

# where did the time actually go?
curl -sS -o /dev/null -w \
 'dns %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}
ttfb %{time_starttransfer}  total %{time_total}  proto %{http_version}\n' \
 https://example.com
```

```python
import random, time
import requests

session = requests.Session()          # reuse connections - the biggest single win

RETRYABLE = {429, 502, 503, 504}

def get_with_backoff(url: str, attempts: int = 4):
    for attempt in range(attempts):
        response = session.get(url, timeout=(3, 10))   # (connect, read) - always both
        if response.status_code < 400 or response.status_code not in RETRYABLE:
            return response                            # 4xx: do NOT retry, it is our bug

        after = response.headers.get("Retry-After", "")
        wait = int(after) if after.isdigit() else 2 ** attempt   # it may also be a DATE
        time.sleep(wait + random.uniform(0, 0.5))      # jitter prevents a thundering herd
    response.raise_for_status()
```

<a id="40-3-caching-the-fastest-request-is-the-one-you-never-send"></a>

#### 40.3 Caching: the fastest request is the one you never send

HTTP has two separate caching mechanisms, and most confusion comes from mixing them up. **Freshness** lets a client reuse a response without asking. **Validation** lets it ask cheaply whether its copy is still good.

> **Diagram:** `http-cache-fresh-or-validate` — Fresh Copy: No Request. Stale Copy: Ask Before Downloading Again. cached copy → fresh? use it with no request → stale? send If-None-Match → 304 with no body, or 200 with the new body.

> **Interactive animation:** `http-cache` — rendered by the page script in the HTML version.

1. **`max-age=300`** — fresh for five minutes. No request is sent at all.
2. **`no-cache`** — badly named: it means "store it, but check with me *before every use*".
3. **`no-store`** — this one means "keep no copy". Use it for anything private or secret.
4. **`private` / `public`** — only the user's browser may keep it / shared caches such as a CDN may too.
5. **`immutable`** — do not re-check even on reload. Perfect for files with a hash in the name.
6. **`stale-while-revalidate=60`** — serve the old copy instantly and refresh it in the background.
7. **`ETag` + `If-None-Match`** — "I have version `abc`". If nothing has changed, the server answers `304 Not Modified` with no body.
8. **`Vary: Accept-Encoding`** — which request headers must match for the cached copy to be reusable. Leave out one that matters and users receive each other's variants.

**A conditional request, end to end**

```javascript
const http = require("node:http");
const { createHash } = require("node:crypto");

const body = JSON.stringify({ price: 42 });
const etag = `"${createHash("sha256").update(body).digest("hex").slice(0, 8)}"`;

const server = http.createServer((req, res) => {
    res.setHeader("Cache-Control", "private, no-cache");   // store it, but always ask
    res.setHeader("ETag", etag);
    if (req.headers["if-none-match"] === etag) {
        res.writeHead(304).end();                          // "yours is still good"
    } else {
        res.end(body);
    }
}).listen(0, async () => {
    const url = `http://127.0.0.1:${server.address().port}/`;
    const first = await fetch(url);
    console.log(first.status, (await first.text()).length, "bytes");
    const again = await fetch(url, { headers: { "If-None-Match": first.headers.get("etag") } });
    console.log(again.status, (await again.text()).length, "bytes");
    server.close();
});
// 200 12 bytes
// 304 0 bytes
```

> **Warning**
>
> A `304` saves *bytes*, not a *round trip*. For a small file on a distant server it costs almost as much as sending the file again. Long `max-age` plus hashed file names beats validation whenever you control the name.

### Questions

1. A user logs out, presses Back, and sees their account page. Which header is wrong?

#### 1. Forbid Storing Personal Pages **private, no-store**

The page was stored and shown again without asking the server. Personal pages need `Cache-Control: no-store`, which keeps no copy at all. `no-cache` is not enough, because it permits storing. Worse is `public`, or a `max-age` without `private`, on the same page: a CDN could then store one user's page and hand it to *another* user. Make `private, no-store` the default for everything behind a login, and choose caching deliberately for each public route.

> **Interactive animation:** `q-40-back-after-logout`

<a id="41-http2"></a>

## 41. HTTP/2

### Theory

HTTP/2 keeps every semantic of HTTP/1.1 — the same methods, status codes and headers — and replaces the wire format entirely. Text becomes binary frames, and each frame carries a **stream identifier**.

> **Interactive animation:** `http-versions` (option=h2) — rendered by the page script in the HTML version.

- **Multiplexing** — Many concurrent streams on one connection, responses interleaved in any order. One slow API call no longer blocks a small CSS file behind it.
- **HPACK header compression** — A shared dynamic table means repeated cookies and user-agent strings stop being resent — often 90% smaller headers on mobile.
- **Prioritisation and flow control** — Per-stream windows, so a large download cannot starve interactive requests on the same connection. The original priority tree proved too complex and was dropped; clients now send a simple `Priority` header.
- **TCP head-of-line blocking** — All streams share one TCP connection, and TCP delivers in order — so one lost packet stalls *every* stream, including the ones whose data already arrived.

> **Diagram:** `http2-streams-interleaved` — HTTP/2 Interleaves Frames — a Slow Response No Longer Blocks Others. HTTP/1.1: slow /api blocks style.css and logo.png. HTTP/2: css and logo frames arrive first, /api arrives when ready.

> **Warning**
>
> **HTTP/1.1 optimisations become anti-optimisations.** Domain sharding splits the single connection that multiplexing depends on. Giant bundles defeat granular caching. Inlining prevents caching entirely. If you moved to HTTP/2 and performance did not improve, the usual reason is that the old workarounds were left in place.

Server push — the ability to send resources the client had not requested — was the headline feature and has been removed from Chrome and largely abandoned: it usually pushed things the client already had. `103 Early Hints` with `preload` achieves the intent without the waste.

#### When to Use It & How to Approach Problems with It

1. **Many small files from one host?** HTTP/2 fits well: one connection, many streams.
2. **Slower on a bad mobile network?** One lost packet stalls all streams there. Measure with loss, not only on a clean link.
3. **Just upgraded?** Remove domain sharding, giant bundles and inlining, or the gain may not show.
4. **Relying on server push?** Use `103 Early Hints` with preload instead.

### Questions

1. Why can HTTP/2 be slower than HTTP/1.1 on a poor mobile connection?

#### 1. Head-of-Line Blocking **Loses at about 2% loss**

Because it uses one TCP connection where HTTP/1.1 uses six. When a packet is lost, TCP holds back everything behind it, so all the HTTP/2 streams stop. With six connections, one loss stalls a sixth of the traffic, and only that connection halves its speed. At 0% loss HTTP/2 wins clearly; at about 2% it can lose. HTTP/3 gives you both: one connection, with each stream recovering by itself.

> **Interactive animation:** `q-41-h2-loss`

<a id="42-http3"></a>

## 42. HTTP/3 and QUIC

### Theory

HTTP/3 fixes head-of-line blocking by abandoning TCP. It runs over **QUIC**: a reliable, encrypted, multiplexed transport implemented in *user space* on top of UDP.

> **Interactive animation:** `http-versions` (option=h3) — rendered by the page script in the HTML version.

Why UDP rather than a new protocol number? Because **middleboxes** — NATs, firewalls, load balancers — drop anything that is not TCP or UDP, and would take a decade to update. Building on UDP made QUIC deployable immediately. Putting it in user space means it can be updated with a browser release rather than a kernel release, which is why it has evolved faster in five years than TCP did in twenty.

- **Per-stream loss recovery** — A lost packet stalls only its own stream. This is the fix HTTP/2 could not make.
- **1-RTT handshake, 0-RTT resumption** — Transport and TLS 1.3 handshakes are merged. 0-RTT early data is replayable, so it must be restricted to idempotent requests ([topic 43](#43-tls)).
- **Connection migration** — A connection is identified by a connection ID carried in every packet, not the four-tuple — so switching from Wi-Fi to mobile does not break the download.
- **Costs** — Higher per-packet CPU than kernel TCP, UDP sometimes throttled or blocked, and far less operator visibility since almost the entire header is encrypted.

> **Diagram:** `quic-connection-migration` — Wi-Fi to Mobile — TCP Loses the Connection, QUIC Keeps It. TCP knows a connection by the four-tuple, so a new address breaks it → QUIC knows it by a connection ID → the download continues.

> **Tip**
>
> Deployment is by negotiation, not switchover: a server advertises HTTP/3 with an `Alt-Svc` header (or an HTTPS DNS record), and clients that can use it will, falling back to HTTP/2 when UDP is blocked. Verify with `curl --http3 -sSI`, and confirm the protocol actually used rather than the one offered.

#### When to Use It & How to Approach Problems with It

1. **Users switch networks or see loss?** HTTP/3 is worth trying: streams recover separately and connections can migrate.
2. **First visit still on HTTP/2?** That can be normal. The client may only learn about HTTP/3 from the `Alt-Svc` header.
3. **Turning on 0-RTT?** Allow only requests that are safe to repeat, because early data can be replayed.
4. **Some networks block UDP?** Keep HTTP/2 as the fallback and check which protocol was actually used.

### Questions

1. You enabled HTTP/3, but most first visits still use HTTP/2. Is something broken?

#### 1. Discovery Through Alt-Svc **Normal on first visit**

Probably not. A browser cannot assume that a server speaks QUIC, so it connects with TCP, sees the `Alt-Svc` header in the response, and uses HTTP/3 from the *next* connection. An HTTPS record in DNS lets it start with HTTP/3 straight away. If later visits do not switch either, check the usual suspects: UDP 443 is closed in the security group, or the load balancer in front does not support it. A few percent of networks block UDP altogether, and their users will always fall back.

> **Interactive animation:** `q-42-alt-svc`

<a id="43-tls"></a>

## 43. TLS and the PKI

### Theory

TLS provides confidentiality, integrity and **identity**. The third is the one that makes the other two meaningful, and the one most often discarded in a hurry to make an error go away.

> **Interactive animation:** `tls-handshake` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **A library says `unable to get local issuer certificate`?** Make the server send the full chain, intermediate included.
2. **Allowing 0-RTT?** Assume an attacker can send the recorded data again. Keep it to requests that change nothing.
3. **Service to service and both sides must prove who they are?** Use mTLS, and plan how certificates get renewed.
4. **Where TLS ends matters.** A proxy that terminates it can read the request. See [topic 45](#45-proxies).

<a id="43-1-what-the-handshake-establishes"></a>

#### 43.1 What the handshake establishes

1. **A shared secret**, via ephemeral Diffie-Hellman. Both sides derive the same key without it ever crossing the wire, and it is discarded afterwards — that is **forward secrecy**: capturing today's traffic and stealing the key tomorrow yields nothing.
2. **The server's identity**, via a certificate chaining to a trusted root, plus a signature over the handshake proving possession of the private key.
3. **An agreed cipher suite**, chosen from what both support. TLS 1.3 pruned the list to a handful of modern AEAD ciphers, which removed an entire generation of downgrade attacks.
4. **Transcript integrity**, via the Finished message — tampering anywhere in the handshake causes both sides to compute different MACs and abort.

<a id="43-2-certificates"></a>

#### 43.2 Certificates and chains

A certificate binds a public key to a set of names, signed by a certificate authority. Validation checks the name against the **SAN** list (the old Common Name field is ignored by modern clients), the validity dates, the signature chain up to a trusted root, and revocation status.

> **Key idea**
>
> The most common production TLS bug is a **missing intermediate**. Browsers hide it by fetching the missing certificate via the AIA extension; libraries do not, so the same site works in Chrome and fails in your service with "unable to get local issuer certificate". The fix is on the server: serve the leaf plus every intermediate (never the root).

1. **unable to get local issuer certificate** — *Real cause:* server omits an intermediate; *Correct fix:* fix the server's chain file
2. **hostname mismatch** — *Real cause:* name not in the SAN list; *Correct fix:* reissue with the right names, or connect by the right name
3. **certificate has expired** — *Real cause:* expiry, or a wrong system clock; *Correct fix:* renew — and check NTP before assuming
4. **self-signed certificate in chain** — *Real cause:* corporate TLS-inspecting proxy; *Correct fix:* add the corporate root to the trust store, not `verify=False`
5. **handshake failure** — *Real cause:* no shared cipher or version; *Correct fix:* modernise the older side; do not re-enable TLS 1.0

<a id="43-3-mtls-and-termination"></a>

#### 43.3 mTLS and termination

**Mutual TLS** makes the client present a certificate too, so both ends are authenticated cryptographically. It is the foundation of service-to-service authentication in a service mesh, where identity comes from a certificate rather than a shared secret in an environment variable.

**Termination** is where TLS ends. If it ends at the load balancer, everything behind is plaintext unless you re-encrypt. That may be an acceptable decision — but make it deliberately, and remember that the padlock in a browser says nothing whatsoever about your internal network.

> **Diagram:** `tls-termination-choice` — Where TLS Ends Decides What Stays Readable Inside. Browser → TLS → load balancer → either plain HTTP or new TLS → your app.

<a id="43-4-what-is-changing-in-tls"></a>

#### 43.4 What is changing in TLS

1. **Post-quantum key exchange** — a future quantum computer could decrypt traffic *recorded today*. Browsers and large CDNs therefore already combine classical X25519 with ML-KEM (`X25519MLKEM768`). The cost is about 2 KB more in the handshake, enough to split the ClientHello over two packets, which a few old middleboxes mishandle.
2. **Shorter certificates** — the maximum lifetime of a public certificate dropped to 200 days in March 2026, falls to 100 in March 2027 and to 47 in March 2029. Renewal by hand is no longer realistic: automate it with **ACME**, as Let's Encrypt does.
3. **Encrypted ClientHello (ECH)** — ordinary TLS sends the site name (SNI) in the clear. ECH encrypts it with a key taken from the site's HTTPS DNS record ([topic 39](#39-dns)), so an observer sees only the CDN's name.
4. **Revocation has mostly given up** — checking online whether a certificate was revoked was slow, leaked browsing history and was ignored on failure. Short lifetimes solve the same problem by expiry.

**Checking a server**

```bash
# How many days are left? Alert on this, not on users complaining.
echo | openssl s_client -connect example.com:443 -servername example.com 2>/dev/null \
  | openssl x509 -noout -enddate -checkend $((14*86400)) || echo "expires within 14 days"

# Which key exchange was agreed? (OpenSSL 3.5+ knows the hybrid one)
openssl s_client -connect cloudflare.com:443 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i 'group'
# Negotiated TLS1.3 group: X25519MLKEM768
```

### Questions

1. What exactly can an attacker do with 0-RTT data they have recorded?

#### 1. Replay the Early Data **Allow only safe requests**

They cannot read or change it. They can **send it again**, because the server has not yet contributed any fresh randomness of its own when it accepts early data. If the recording contains `POST /transfer`, the transfer may happen twice. So accept 0-RTT only for requests that are safe to repeat. Servers behind a proxy can look for the `Early-Data: 1` header and answer `425 Too Early`, which makes the client repeat the request after the full handshake.

> **Interactive animation:** `q-43-zero-rtt-replay`

<a id="44-network-code"></a>

## 44. Writing Network Code

### Theory

Most networking bugs in application code come from four assumptions that are false on a real network and true on localhost — which is exactly why they survive testing.

- **"One send equals one receive"** — TCP is a byte stream. Always frame your messages with a length prefix or a delimiter, and always loop when reading.
- **"It will either work or fail"** — The third outcome is *hanging forever*. Every network call needs a timeout — connect *and* read, separately.
- **"A retry is harmless"** — Only for idempotent operations. Otherwise you need an idempotency key, because the network retries whether you designed for it or not.
- **"Resolve once at startup"** — Addresses change. Long-lived pools need a maximum connection lifetime so they pick up DNS changes.

> **Key idea**
>
> **Timeout budgets must shrink as you go deeper.** If the user-facing request has a 3 s budget, the service call inside it gets 2 s and the database call inside that gets 1 s. Equal timeouts at every layer guarantee that an outer call times out while inner work continues — burning capacity to produce a result nobody will read.

> **Diagram:** `timeout-budget-shrinks` — Each Layer Down Gets a Smaller Timeout Budget. User request 3 s → service call 2 s → database call 1 s. With 3 s everywhere, the inner call keeps working after the caller gave up.

**A client that survives a real network**

```python
import random, socket, time
import requests
from requests.adapters import HTTPAdapter

def build_session() -> requests.Session:
    session = requests.Session()
    adapter = HTTPAdapter(pool_connections=20, pool_maxsize=100, max_retries=0)
    session.mount("https://", adapter)     # pooling removes handshakes AND TIME_WAIT
    return session

SESSION = build_session()
RETRYABLE = {429, 502, 503, 504}

def call(url: str, *, budget_s: float = 2.0, attempts: int = 3):
    deadline = time.monotonic() + budget_s          # a budget, not a per-try timeout
    last = None
    for attempt in range(attempts):
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            break
        try:
            # (connect timeout, read timeout) - a connect hang and a slow server
            # are different failures and deserve different limits
            response = SESSION.get(url, timeout=(min(1.0, remaining), remaining))
            if response.status_code not in RETRYABLE:
                return response
            last = f"http {response.status_code}"
        except (requests.Timeout, requests.ConnectionError) as exc:
            last = repr(exc)
        time.sleep(min(0.05 * 2 ** attempt, 0.4) + random.uniform(0, 0.05))
    raise TimeoutError(f"budget exhausted: {last}")
```

```javascript
const RETRYABLE = new Set([429, 502, 503, 504]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// fetch() pools and keeps connections alive by itself. It IGNORES an `agent`
// option - that belongs to http.request(). To tune the pool, use undici's Agent.
async function call(url, { budgetMs = 2000, attempts = 3 } = {}) {
    const deadline = Date.now() + budgetMs;       // one budget for ALL the tries
    let last;

    for (let attempt = 0; attempt < attempts; attempt++) {
        const remaining = deadline - Date.now();
        if (remaining <= 0) break;
        try {
            const res = await fetch(url, { signal: AbortSignal.timeout(remaining) });
            if (!RETRYABLE.has(res.status)) return res;
            last = `http ${res.status}`;
            await res.body?.cancel();             // free the connection for reuse
        } catch (err) {
            last = err.cause?.code ?? err.name;   // ECONNREFUSED, TimeoutError, ...
        }
        const backoff = Math.min(50 * 2 ** attempt, 400) * (0.5 + Math.random() / 2);
        await sleep(Math.min(backoff, Math.max(0, deadline - Date.now())));
    }
    throw new Error(`gave up: ${last}`);
}
```

#### When to Use It & How to Approach Problems with It

1. **Every network call:** set a connect timeout and a read timeout, and give inner calls a smaller budget than outer ones.
2. **Adding retries?** Do it at one layer only, with backoff. Retries at several layers multiply.
3. **The server has news to push?** Start with the simplest option that works: polling, then long polling or SSE.
4. **Long-lived connection pool?** Give connections a maximum lifetime, so new DNS answers are picked up. See [topic 39](#39-dns).

<a id="44-1-keeping-a-connection-open-websocket-sse-streaming-and-polling"></a>

#### 44.1 Keeping a connection open: WebSocket, SSE, streaming and polling

Plain HTTP answers when asked. When the *server* has news, there are five ways to deliver it, and the simplest one that works is the right choice.

1. **Polling** — ask every few seconds. Wasteful, trivially reliable, and fine for a status page.
2. **Long polling** — ask, and let the server hold the request until something happens. Works through every proxy.
3. **Server-Sent Events (SSE)** — one HTTP response that never ends. Server to client only, plain text, and the browser reconnects and resumes for you. Ideal for notifications and for streaming tokens from an LLM.
4. **WebSocket** — starts as an HTTP request, then becomes a two-way message channel. Choose it when the *client* also talks often: chat, games, shared editing.
5. **gRPC** — typed calls over HTTP/2, with streaming in either direction. Excellent between services; browsers need a translating proxy.

A newer option, **WebTransport**, gives browsers independent streams and unreliable datagrams over HTTP/3. Consider it for games and live media, where one lost packet must not delay the rest.

> **Diagram:** `server-push-four-ways` — Server Has News — Four Ways to Get It to the Client. Polling asks again and again → long polling is held until news → SSE keeps one response open → WebSocket talks both ways.

**How a server accepts a WebSocket**

```javascript
const { createHash } = require("node:crypto");

// The server proves that it understood the upgrade (RFC 6455): append a fixed
// GUID to the client's key, hash it, and send it back as base64.
const GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
const accept = (key) => createHash("sha1").update(key + GUID).digest("base64");

console.log(accept("dGhlIHNhbXBsZSBub25jZQ=="));   // the example key from the RFC
// s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
```

> **Warning**
>
> **A long-lived connection inherits every idle timeout on the path.** Send a ping more often than the shortest one, usually every 20–30 seconds. Reconnect with a *random* delay, too: when a server restarts, ten thousand clients that all reconnect in the same second will take it down again.

<a id="44-2-stopping-a-small-failure-from-becoming-a-large-one"></a>

#### 44.2 Stopping a small failure from becoming a large one

1. **Retry budget** — allow retries for at most about 10% of requests. Three tries at each of three layers is 27 requests for one click.
2. **Circuit breaker** — after repeated failures, stop calling for a while and fail immediately. The sick service gets room to recover, and your threads are not stuck waiting.
3. **Jitter** — add randomness to every delay. Without it, clients that failed together retry together.
4. **Load shedding** — when overloaded, answer `503` quickly rather than answering everything late.
5. **Hedging** — for reads, send a second copy if the first has not returned by the usual p95. It trims the slowest tail for a few percent of extra load.

> **Interactive animation:** `circuit-breaker` — rendered by the page script in the HTML version.

### Questions

1. Two layers each retry 3 times and the bottom service fails. Impact?

A service has a 2-second timeout and 3 attempts, and it calls another service configured the same way. The bottom one goes down. How bad is it?

#### 1. Retry at One Layer **Up to 9 calls**

Each user request becomes up to 9 calls to a service that is already failing, and may take more than 12 seconds, long after the user has gone. Retries multiply at every layer. Retry at **one** layer only, normally the one nearest the failure. Pass the remaining time budget down with the request, so that inner calls stop when the outer one has given up. And add a retry budget, so that during an outage retries stay a small percentage of the traffic instead of tripling it.

> **Interactive animation:** `q-44-retry-layers`

<a id="unit-10"></a>

## Unit 10 — Networks in Production & Playbooks

Proxies, CDNs, cloud networks, security and performance debugging, plus the revision material.

<a id="45-proxies"></a>

## 45. Proxies and Load Balancing

### Theory

A **forward proxy** sits in front of clients (corporate egress filtering, caching). A **reverse proxy** sits in front of servers and is what almost everyone means: TLS termination, load balancing, routing, rate limiting, compression, and a single place to apply policy.

> **Interactive animation:** `load-balancing` (option=rr) — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Choosing a health check?** Test something real, but do not let one shared dependency remove every backend at once.
2. **Can you lose a node?** Check the load on the survivors. One of three failing adds 50% to each of the others.
3. **Backends hold a cache?** Use consistent hashing. With `hash % n`, removing one node moves most keys.
4. **Need the client IP?** Accept `X-Forwarded-For` only from proxies you trust.

<a id="45-1-l4-versus-l7"></a>

#### 45.1 Layer 4 versus layer 7

1. **Decides on** — *Layer 4:* IP addresses and ports; *Layer 7:* path, headers, cookies, method
2. **TLS** — *Layer 4:* passes through untouched; *Layer 7:* must terminate it to read anything
3. **Cost** — *Layer 4:* very low; can be hardware or kernel-bypass; *Layer 7:* higher — parses every request
4. **Can do** — *Layer 4:* any TCP/UDP protocol; *Layer 7:* retries, rewriting, canaries, per-route limits
5. **Typical** — *Layer 4:* NLB, IPVS, HAProxy in TCP mode; *Layer 7:* ALB, nginx, Envoy, Traefik

<a id="45-2-algorithms-and-health"></a>

#### 45.2 Algorithms and health checking

Choose by **how variable request cost is**. Uniform work → round robin. Variable work → least connections, so slow backends stop attracting more. Cache locality or sticky sessions → consistent hashing, which moves only the affected keys when a backend leaves, instead of reshuffling everything as `hash % n` would.

But the feature that actually keeps you online is **health checking**. Two rules: check something meaningful (an endpoint that touches the dependencies you need, not just an open port), and **never let the health check cascade** — if the shared database hiccups and every backend fails its check simultaneously, the load balancer removes the entire fleet and turns a slow minute into a total outage.

> **Warning**
>
> Size for failure: **when one of three backends dies, the survivors each take 50% more load**. A pool running at 70% utilisation has no headroom for a single failure, so the removal of one node cascades into the removal of the rest. This is the single most common shape of a self-inflicted outage.

> **Diagram:** `one-backend-dies-overload` — At 70% Load, Losing One of Three Backends Overloads the Rest. Three backends at 70% → one dies → the other two need 105% each.

> **Tip**
>
> Behind any proxy your application sees the *proxy's* address. The client's real IP arrives in `X-Forwarded-For` or the `Forwarded` header — and you must only trust it when it comes from your own proxies, otherwise anyone can forge their apparent origin and bypass IP-based rate limits or allow-lists.

### Questions

1. A cache drops from 4 nodes to 3. How much is lost in each scheme?

A cache cluster goes from 4 nodes to 3. With `hash(key) % n`, how much of the cache is lost? And with consistent hashing?

#### 1. Measure the Key Movement **About 75% vs 25%**

With the remainder method about **three quarters** of the keys change node, so the database suddenly receives nearly the full load, which is often what finishes off an already weakened system. Consistent hashing places nodes and keys on a circle, and each key belongs to the next node clockwise. Removing one node moves only *its* keys, about a quarter. Giving every node many points on the circle keeps the shares even, and spreads the departed node's load over all the survivors.

```javascript
const { createHash } = require("node:crypto");
const hash = (s) => createHash("md5").update(s).digest().readUInt32BE(0);

function ring(nodes, points = 200) {                // many points per node = evenness
    const circle = nodes
        .flatMap((n) => Array.from({ length: points }, (_, i) => [hash(`${n}#${i}`), n]))
        .sort((x, y) => x[0] - y[0]);
    return (key) => {
        const h = hash(key);
        return (circle.find(([at]) => at >= h) ?? circle[0])[1];   // next one clockwise
    };
}

const keys = Array.from({ length: 10_000 }, (_, i) => `user-${i}`);
const moved = (before, after) =>
    (keys.filter((k) => before(k) !== after(k)).length / keys.length * 100).toFixed(0) + "%";

const modulo = (nodes) => (key) => nodes[hash(key) % nodes.length];
const four = ["a", "b", "c", "d"], three = ["a", "b", "c"];

console.log("hash % n       :", moved(modulo(four), modulo(three)), "of keys move");
console.log("consistent hash:", moved(ring(four), ring(three)), "of keys move");
// hash % n       : 75% of keys move
// consistent hash: 22% of keys move
```

> **Interactive animation:** `q-45-cache-rehash`

<a id="46-cdns"></a>

## 46. CDNs and Anycast

### Theory

A CDN's real product is not bandwidth — it is the **elimination of distance**, and with it the round trips that dominate page load time.

> **Interactive animation:** `cdn` — rendered by the page script in the HTML version.

Users are steered to a nearby edge by **anycast** (the same IP address announced from many locations, with BGP delivering each user to the topologically nearest one) or by geo-aware DNS. Anycast is elegant for stateless UDP and short connections; for long TCP connections it depends on routing stability, since a mid-connection route change would land packets at a different machine.

> **Diagram:** `anycast-one-ip-many-places` — Anycast — One IP Address, Announced From Many Places. Users in Paris, Delhi and Lima use 203.0.113.10 → BGP delivers them to London, Mumbai and São Paulo.

- **Latency** — TCP and TLS handshakes complete metres away instead of continents away. This benefits even uncacheable, personalised responses.
- **Origin offload** — A 95% hit ratio means 20× fewer requests reach your servers — and absorbs traffic spikes you could never provision for.
- **Attack absorption** — A large distributed edge is the practical defence against volumetric DDoS.
- **Invalidation and correctness** — Purges take time to reach every edge; a wrong `Vary` header or a cached `Set-Cookie` can serve one user's data to another.

> **Key idea**
>
> **Content hashing beats invalidation.** Name assets `app.9f2a1c.js` and serve them with `Cache-Control: public, max-age=31536000, immutable`. A deploy is then a new URL, old objects can be cached forever, and no purge is ever required. Reserve short TTLs for the HTML that references them.

#### When to Use It & How to Approach Problems with It

1. **Static files for users far away?** Put a content hash in the name and cache them for a year. A deploy is then a new URL.
2. **A purge did not help some users?** Check outward from the user: browser cache first, then proxies, edge and origin.
3. **Personalised pages?** Check `Vary` and `Set-Cookie` before you cache, or one user may get another user's data.
4. **Need to set the headers?** The cache rules are in [topic 40](#40-http11).

### Questions

1. A purge succeeded, but some users still see the old file. Name the places it can hide.

#### 1. Work Outward From User **Browser cannot be purged**

Work outward from the user. The **browser** has its own copy, and no CDN purge can reach it: with `max-age` of a year, it is gone from your control. A **service worker** may be serving from its own store. Another **edge location** may not have processed the purge yet. A **shield** tier between the edges and your origin may have refilled the edge with the old version. And the **origin** itself may still be serving it from its own cache. That is the case for file names with a hash: a new name cannot be stale.

> **Interactive animation:** `q-46-purge-hiding`

<a id="47-cloud-networking"></a>

## 47. Cloud Networking

### Theory

Cloud networking is the same set of concepts with new names and one important difference: everything is an API call, and almost everything is **deny by default**.

1. **VPC** — *Is really:* a private address space you own; *Watch out for:* CIDR cannot be shrunk; overlapping ranges block peering forever
2. **Subnet** — *Is really:* a per-AZ slice of the VPC; *Watch out for:* Cannot be resized; the provider reserves ~5 addresses in each
3. **Route table** — *Is really:* a routing table; *Watch out for:* "Public subnet" simply means it has a route to the internet gateway
4. **Security group** — *Is really:* a stateful per-instance firewall; *Watch out for:* Stateful: allow inbound and the reply is automatically permitted
5. **Network ACL** — *Is really:* a stateless per-subnet filter; *Watch out for:* **Stateless**: you must also allow the ephemeral return ports
6. **NAT gateway** — *Is really:* source NAT for private subnets; *Watch out for:* Per-destination port limits; and you pay per GB processed
7. **VPC endpoint / PrivateLink** — *Is really:* a private path to a managed service; *Watch out for:* Bypasses NAT entirely — cheaper and removes a shared bottleneck
8. **Peering / Transit Gateway** — *Is really:* routing between VPCs; *Watch out for:* Peering is not transitive; overlapping CIDRs cannot be peered

> **Key idea**
>
> The stateful/stateless distinction causes more cloud debugging time than anything else. **Security groups are stateful** — allow inbound 443 and responses flow back automatically. **Network ACLs are stateless** — allow inbound 443 and the reply from an ephemeral port is still blocked unless you allow 1024–65535 outbound. A connection that establishes but returns nothing is very often exactly this.

> **Diagram:** `security-group-vs-nacl-reply` — Same Inbound Rule, Different Fate for the Reply. Request to port 443 allowed → security group lets the reply out → network ACL blocks it unless outbound 1024–65535 is allowed.

> **Interactive animation:** `sg-vs-nacl-walk` — rendered by the page script in the HTML version.

> **Tip**
>
> Cloud connectivity debugging ladder: is there a **route** to the destination? Does the **security group** allow it in *and* the source group allow it out? Does the **NACL** allow both directions including return ports? Is the instance in a subnet with an internet or NAT route at all? Managed tools (VPC Reachability Analyzer, flow logs) answer all four faster than any packet capture.

Container networking adds one more layer: each pod gets its own address, a `Service` is a virtual IP implemented with iptables, nftables or eBPF rules (this is destination NAT), and cluster DNS resolves service names. When a pod cannot reach a service, the ladder is the same one — DNS, then routing, then the network policy that is quietly denying the traffic.

#### When to Use It & How to Approach Problems with It

1. **A connection opens but nothing returns?** Check the network ACL. It is stateless, so allow the return ports too.
2. **A private instance cannot reach the internet?** Check its route to a NAT, the NAT's own public route, then both directions of the filters.
3. **Before a packet capture:** use flow logs or a reachability tool to see which rule denies the traffic.
4. **A pod cannot reach a service?** Check DNS, then routing, then the network policy.

<a id="47-1-kubernetes-how-a-request-reaches-a-pod"></a>

#### 47.1 Kubernetes: how a request reaches a pod

Kubernetes has a flat network: every pod gets its own IP, and any pod can reach any other without NAT. The complicated part is that pods come and go, so nobody should use those IPs directly.

1. **The outside world** reaches a cloud load balancer, which forwards to the cluster's nodes.
2. **Ingress or Gateway** — a layer 7 proxy running in the cluster picks a service by host name and path. The newer Gateway API is where development now happens.
3. **Service** — a stable virtual IP (`ClusterIP`) that no machine owns. Rules on every node rewrite the destination to one healthy pod: destination NAT ([topic 30](#30-nat)), done by `iptables`, `nftables` or eBPF.
4. **The CNI plugin** (Calico, Cilium and others) carries the packet to the right node, by plain routing or inside a tunnel such as VXLAN, which costs 50 bytes of MTU ([topic 25](#25-the-ip-header)).
5. **The pod** receives it through a virtual cable into its own network namespace.

> **Diagram:** `k8s-request-to-pod` — A Request Reaches a Pod Through Stable Names, Not Pod IPs. Load balancer → Ingress or Gateway → Service (destination NAT) → CNI plugin → pod.

> **Warning**
>
> **`ndots:5` quietly multiplies DNS traffic.** Inside a pod, a name with fewer than five dots is tried with each cluster suffix first, so `api.example.com` can cause several failed lookups before the real one. Write a trailing dot (`api.example.com.`) for outside names, or lower `ndots`.

> **Tip**
>
> By default a `NetworkPolicy` does not exist, and every pod can talk to every other pod. The first policy that selects a pod flips it to *deny everything not listed*, so add the DNS rule (port 53) at the same time, or name resolution is the first thing to break.

### Questions

1. A private instance cannot reach the internet. What must be true?

An instance in a private subnet cannot reach the internet. The security group allows all outbound traffic. What else must be true?

#### 1. Follow the Packet Both Ways **NAT in public subnet**

Follow the packet out *and back*. The subnet's **route table** needs `0.0.0.0/0` pointing to a NAT gateway. The NAT gateway must sit in a **public** subnet, whose own table points to the internet gateway. The **network ACL** must allow the outbound traffic *and* the replies on ports 1024–65535, because it remembers nothing. And **DNS** must work, or it will only look like a connection problem. The most common mistake is a NAT gateway placed in the private subnet that it is meant to serve.

> **Interactive animation:** `q-47-nat-path`

<a id="48-security"></a>

## 48. Network Security

### Theory

Every protocol so far was designed for a network of trusted academics. Security has been retrofitted, which is why the assumption to work from is: **the network is hostile, so authenticate and encrypt at the application layer**.

1. **ARP spoofing** — *Exploits:* ARP has no authentication; *Defence:* Dynamic ARP inspection; TLS everywhere
2. **DNS cache poisoning** — *Exploits:* UDP is trivially forged; *Defence:* Source-port randomisation, DNSSEC, DoT/DoH
3. **SYN flood** — *Exploits:* half-open connections consume state; *Defence:* SYN cookies (state-free handshakes)
4. **Amplification DDoS** — *Exploits:* UDP services reply larger than the query; *Defence:* Ingress filtering (BCP 38); do not expose open resolvers
5. **BGP hijack** — *Exploits:* announcements are believed; *Defence:* RPKI origin validation, prefix filters
6. **TLS stripping** — *Exploits:* the first request is plaintext; *Defence:* HSTS, and preload lists
7. **Request smuggling** — *Exploits:* proxy and backend disagree on framing; *Defence:* Reject ambiguous length/chunked combinations
8. **SSRF** — *Exploits:* the server will fetch any URL you give it; *Defence:* Allow-list destinations; block link-local metadata addresses

> **Warning**
>
> **Firewalls: drop versus reject.** A rejected packet produces an immediate "connection refused"; a dropped packet produces a timeout. Dropping hides the service from scanners but makes every client wait out its full timeout — including your own health checks. Choose deliberately, and remember the diagnostic value: *refused means something answered, timeout means silence*.

The direction of travel is **zero trust**: stop treating "inside the network" as an authorisation decision. Authenticate every request with mTLS or a signed token, authorise per identity rather than per subnet, and encrypt internal traffic. Network position becomes one signal among several rather than the whole security model.

#### When to Use It & How to Approach Problems with It

1. **Deciding drop or reject?** Drop hides the port but makes clients wait out the timeout. Reject answers at once.
2. **Fetching a URL a user gave you?** Resolve it once, check that the address is allowed, then connect to that same address.
3. **Is traffic inside your network trusted?** Do not assume so. Authenticate each request and encrypt internal calls.
4. **Joining two private networks?** Use a VPN, and watch the smaller payload described in [topic 25](#25-the-ip-header).

<a id="48-1-vpns-a-private-cable-made-of-encryption"></a>

#### 48.1 VPNs: a private cable made of encryption

A VPN takes a whole IP packet, encrypts it, and puts it inside another packet addressed to the VPN server. To your programs it looks like one more network interface.

> **Diagram:** `vpn-packet-in-packet` — A VPN Hides a Whole Packet Inside Another Packet. Your packet to 10.0.0.8 is encrypted → wrapped in an outer packet to 203.0.113.9 → the VPN server opens it and forwards it.

> **Interactive animation:** `vpn-tunnel` — rendered by the page script in the HTML version.

1. **WireGuard** — a few thousand lines in the Linux kernel, over UDP. Each peer is a public key plus the addresses it may use. Fast, and small enough to audit.
2. **IPsec** — the older standard, built into every router. Used to join offices and clouds. Powerful, with many options to get wrong.
3. **TLS VPNs (OpenVPN and similar)** — run over TCP 443 and so get through strict firewalls. Avoid TCP inside TCP where possible: when both layers retransmit, throughput collapses.
4. **Mesh VPNs (Tailscale and similar)** — WireGuard plus automatic key exchange and NAT hole punching, so machines connect directly instead of through a central server.

> **Key idea**
>
> A VPN changes *who can see* your traffic, not *whether anybody can*. The VPN server sees what your ISP used to see. And being connected to a company VPN proves only that a laptop is connected, not that the request is legitimate — which is the argument for zero trust.

### Questions

1. Your server fetches a user-supplied URL. What can go wrong?

Your server fetches a preview image from a URL that the user supplies. What can go wrong, and how do you stop it?

#### 1. Resolve Once, Then Check **SSRF risk**

**Server-side request forgery.** The user supplies `http://169.254.169.254/` and your server hands over its cloud credentials, or `http://10.0.0.8:6379/` and it probes your internal network. Checking the host name is not enough: a name can resolve to a public address when you check it and a private one when you connect (*DNS rebinding*), and a redirect can lead anywhere. Resolve the name once, check the **IP**, connect to *that* IP, and repeat for every redirect. Better still, make the fetch from an isolated service with no route to the internal network, and require IMDSv2.

> **Interactive animation:** `q-48-ssrf-check`

<a id="49-performance-debugging"></a>

## 49. Performance Debugging Playbook

### Theory

Start by locating the time. Every request is DNS + connect + TLS + server + transfer, and the answer is usually obvious once those five numbers are separated.

> **Interactive animation:** `packet-journey` — rendered by the page script in the HTML version.

**The ladder, in order**

```bash
# 1. split the request into phases - do this FIRST, it usually ends the search
curl -sS -o /dev/null -w \
 'dns %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}
ttfb %{time_starttransfer}  total %{time_total}\n' https://api.example.com/health

# 2. is the path lossy? only loss that persists to the FINAL hop counts
mtr -rwc 100 api.example.com

# 3. is TCP struggling? retransmissions, rtt variance, cwnd
ss -ti state established '( dport = :443 )'
nstat -az | grep -E 'TcpRetransSegs|TcpExtTCPLostRetransmit|ListenOverflows'

# 4. is the server even accepting? Recv-Q on a LISTEN socket = unaccepted backlog
ss -lnt

# 5. interface-level errors: drops and overruns mean the NIC or queue is the problem
ip -s link show eth0

# 6. when nothing else agrees, look at the wire
sudo tcpdump -ni any -c 200 'host api.example.com and port 443'
```

```python
import socket, ssl, statistics, time

def phase_timings(host: str, port: int = 443, samples: int = 5) -> dict:
    """Measure each phase separately - an average hides the phase that matters."""
    results = {"dns": [], "tcp": [], "tls": [], "ttfb": []}

    for _ in range(samples):
        t0 = time.perf_counter()
        addr = socket.getaddrinfo(host, port, proto=socket.IPPROTO_TCP)[0][4]
        t1 = time.perf_counter()

        sock = socket.create_connection(addr, timeout=5)
        t2 = time.perf_counter()

        tls = ssl.create_default_context().wrap_socket(sock, server_hostname=host)
        t3 = time.perf_counter()

        tls.sendall(f"GET / HTTP/1.1\r\nHost: {host}\r\nConnection: close\r\n\r\n".encode())
        tls.recv(1)
        t4 = time.perf_counter()
        tls.close()

        for key, value in zip(results, (t1 - t0, t2 - t1, t3 - t2, t4 - t3)):
            results[key].append(value * 1000)

    return {k: round(statistics.median(v), 1) for k, v in results.items()}

print(phase_timings("example.com"))   # {'dns': 21.4, 'tcp': 84.2, 'tls': 91.7, 'ttfb': 88.9}
# tcp ~= tls ~= ttfb ~= one RTT each -> this is a DISTANCE problem, not a server problem
```

```javascript
const https = require("node:https");

function phases(url) {
    return new Promise((resolve, reject) => {
        const at = { start: performance.now() };
        const mark = (name) => () => { at[name] = performance.now(); };

        const req = https.get(url, { agent: false }, (res) => {   // agent: false = new socket
            res.once("data", mark("firstByte"));
            res.once("end", () => resolve({
                dns: at.lookup - at.start,
                tcp: at.connect - at.lookup,
                tls: at.secureConnect - at.connect,
                ttfb: at.firstByte - at.secureConnect,
            }));
            res.resume();
        });
        req.on("error", reject);
        req.on("socket", (s) => ["lookup", "connect", "secureConnect"]
            .forEach((event) => s.once(event, mark(event))));
    });
}

phases("https://example.com/").then(console.log);
// { dns: 21.4, tcp: 84.2, tls: 91.7, ttfb: 88.9 }      (yours will differ)
```

> **Key idea**
>
> Read the phase numbers as a shape, not as values. **DNS large** → resolver, not your service. **TCP ≈ TLS ≈ TTFB ≈ one RTT each** → you are paying for distance; add a CDN or reuse connections. **TTFB large, everything else small** → it really is your application. **Total large but TTFB small** → transfer, so look at response size, slow start and window.

> **Diagram:** `phase-timing-shapes` — Read the Shape of the Phase Times, Not One Number. Large DNS → resolver; one RTT each → distance; large TTFB → your application; large transfer → size and window.

#### When to Use It & How to Approach Problems with It

1. **Something is slow?** Split the time into DNS, connect, TLS, server and transfer before you guess.
2. **Median fine but the tail jumps by about 200 ms?** Suspect packet loss and retransmission timeouts.
3. **Each phase costs about one round trip?** Distance is the cost. Reuse connections or add a CDN.
4. **Only the first byte is slow?** Look at the application, not the network.

### Questions

1. Median is 20 ms but p99 is 220 ms. What is your hypothesis?

Median latency is 20 ms, but the 99th percentile is 220 ms. CPU, memory and database all look fine. What is your hypothesis?

#### 1. Read the Latency Gap **Tail packet loss**

The *gap* is the clue: 200 ms, the floor of TCP's retransmission margin on Linux. About one request in a hundred is losing a packet at the tail of a message. Averages hide it, and application metrics cannot see it. Compare `nstat TcpRetransSegs` with the total sent, look for `retrans` in `ss -ti`, and find out whether the slow requests share a host, a rack or a path. Learn the family: 40 ms suggests delayed ACK, 200 ms a retransmission, 1 s a lost SYN, 5 s a DNS timeout.

> **Interactive animation:** `q-49-tail-loss`

<a id="50-case-study"></a>

## 50. Case Study: The Checkout That Is Slow in Sydney

### Theory

- **Goal** `A fast page, one order` <!-- great -->
- **Round Trip** `about 280 ms` <!-- bad -->
- **With an Edge** `about 10 ms` <!-- good -->
- **Price** `Retries need a key` <!-- ok -->

A shop runs on one server in Frankfurt. Mia in Sydney says the checkout takes seconds. One day she also got two parcels for one click. The figures here are example values in the ranges that [topic 18](#18-latency-and-bandwidth) gives.

#### Requirements

1. The checkout page (60 KB) appears quickly in Sydney.
2. One press of **Buy** creates at most one order, even when a reply is lost.
3. Private data is never served to another customer from a cache.
4. No request waits forever.

#### Step 1: Split the Time

Do not guess. Ask `curl` for the time of each phase, as in [topic 49](#49-performance-debugging). Run it from a machine near the customer.

```bash
curl -sS -o /dev/null -w 'dns %{time_namelookup} tcp %{time_connect} tls %{time_appconnect} ttfb %{time_starttransfer} total %{time_total}\n' https://shop.example.com/checkout
```

The numbers count from the start, so subtract neighbours to get one phase. If TCP and TLS each take about one round trip, distance is a main cause. A faster server would not help.

#### Step 2: Count the Round Trips

A new connection needs one round trip for TCP and one for TLS 1.3. Then the reply starts small. **Slow start** means that TCP first sends about 14 KB and doubles that every round trip. So 60 KB needs three round trips. Together that is five, or 5 × 280 ms = 1400 ms.

#### Step 3: Move the First Hop Closer

Put a CDN in front ([topic 46](#46-cdns)). Its **edge** is a server near the user. TCP and TLS now end there, about 10 ms away. The edge keeps the page, so all five round trips are short.

> **Diagram:** `case-edge-round-trips` — An Edge Nearby Turns Five Long Round Trips Into Five Short Ones. Straight to Frankfurt: TCP, TLS and three data trips of 280 ms. Via the edge: the same five trips of 10 ms.

The order itself cannot be cached. It still has to reach Frankfurt. But the edge can keep a connection to the origin open, so only the request and reply cross the world. Mark private replies with `Cache-Control: private` or `no-store` ([topic 40](#40-http11)).

#### Step 4: Make the Retry Safe

The browser code creates one **idempotency key** for this cart and sends it with every attempt. The server stores the key together with the order. A second request with a known key gets the saved answer. All attempts share one time budget ([topic 44](#44-network-code)).

> **Interactive animation:** `case-sydney-checkout`

#### What Happens When Something Fails Half-Way

1. **The request never arrives.** Nothing is stored. The retry creates the order.
2. **The order is stored, the reply is lost.** The retry carries the same key and gets the same order.
3. **The server is slow and the client gives up.** The work may still finish. Treat a timeout as "unknown", never as "failed".
4. **The edge gets no answer from the origin in time.** It returns `504`. Retry with the same key.
5. **The origin is down.** Stop after a few attempts and tell the customer. Endless retries make recovery harder.

#### When to Use It & How to Approach Problems with It

1. **Slow far away but fast nearby?** Count round trips before you change any code.
2. **Same content for everyone?** Cache it at the edge.
3. **Personal or changing data?** Do not cache it. Reuse connections and send fewer requests.
4. **A request that changes something?** Give it an idempotency key before you add a retry.

> **Key idea**
>
> Distance is paid once per round trip, so make trips short or few. A lost reply looks like a lost request, so make repeating harmless.

### Questions

1. How long does the page take, with and without the edge?

```text
Round trip: Frankfurt 280 ms, edge 10 ms. New connection, TLS 1.3, no loss.
Initial window: 10 segments of 1460 bytes. Page: 14 KB or 60 KB.
Server time and DNS are left out.
```

#### 1. Add Up the Round Trips **1400 ms against 50 ms**

Count one trip for TCP, one for TLS and then one per window of data. The window doubles each time. This is a simple model: real certificates, loss and tuning change it.

```python
def data_round_trips(size_bytes, window=10, mss=1460):
    segments = -(-size_bytes // mss)          # round up
    trips = 0
    while segments > 0:
        segments -= window                    # one window per round trip
        window *= 2                           # slow start doubles it
        trips += 1
    return trips

def page_ms(size_bytes, rtt_ms):
    trips = 1 + 1 + data_round_trips(size_bytes)   # TCP + TLS 1.3 + request and reply
    return trips, trips * rtt_ms

for size in (14_000, 60_000):
    for name, rtt in (("Frankfurt", 280), ("edge", 10)):
        trips, ms = page_ms(size, rtt)
        print(f"{size // 1000} KB from {name}: {trips} round trips, {ms} ms")
# 14 KB from Frankfurt: 3 round trips, 840 ms
# 14 KB from edge: 3 round trips, 30 ms
# 60 KB from Frankfurt: 5 round trips, 1400 ms
# 60 KB from edge: 5 round trips, 50 ms
```

2. The reply is lost. How many orders are there?

```text
The server stores the order, then the connection breaks. The client tries again.
```

#### 1. Just Retry **Two orders**

The client cannot see whether the first request arrived. A plain retry is a second order.

#### 2. Send an Idempotency Key **One order**

The server remembers which keys it has handled. The program below runs both cases on localhost. A real server stores the key and the order in one transaction, so two requests at once cannot both pass.

```javascript
const http = require("node:http");

const orders = [];
const seen = new Map();                        // idempotency key -> order number
let dropNextReply = false;

const server = http.createServer((req, res) => {
    const key = req.headers["idempotency-key"];
    let id = seen.get(key);
    if (id === undefined) {
        id = orders.push("1 book");            // the order is stored
        if (key) seen.set(key, id);
    }
    if (dropNextReply) {                       // the network fails after the work is done
        dropNextReply = false;
        return req.socket.destroy();
    }
    res.end(`order ${id}`);
});

async function buy(url, headers) {
    for (let attempt = 1; attempt <= 2; attempt++) {
        try {
            const res = await fetch(url, { method: "POST", headers, signal: AbortSignal.timeout(2000) });
            return `${await res.text()} on attempt ${attempt}`;
        } catch {
            // no reply: we cannot know if the order was stored, so ask again
        }
    }
    return "gave up";
}

server.listen(0, "127.0.0.1", async () => {
    const url = `http://127.0.0.1:${server.address().port}/orders`;
    for (const headers of [{}, { "Idempotency-Key": "cart-81" }]) {
        orders.length = 0;
        dropNextReply = true;
        console.log(await buy(url, headers), "| orders stored:", orders.length);
    }
    server.close();
});
// order 2 on attempt 2 | orders stored: 2
// order 1 on attempt 2 | orders stored: 1
```

3. Would an edge help a customer who already has an open connection to Frankfurt?

#### 1. Compare the Trips **Hardly, for an uncached request**

On an open connection a small order needs one round trip of 280 ms. Through the edge it needs 10 ms to the edge and about 280 ms on to Frankfurt. That is no faster. The edge wins on new connections and on cached content. So measure which of the two your users hit.

<a id="51-how-to-approach"></a>

## 51. How to Approach Different Kinds of Networking Problems

### Theory

1. **Connection refused, instantly** — *Almost always:* Nothing listening, or bound to 127.0.0.1; *Confirm with:* `ss -tulpn` on the target
2. **Connection timed out** — *Almost always:* Packets dropped — firewall, security group, wrong route; *Confirm with:* `tcpdump` at both ends: did it arrive?
3. **Works by IP, fails by name** — *Almost always:* DNS only; *Confirm with:* `dig` authoritative vs resolver
4. **Handshake fine, big responses hang** — *Almost always:* MTU black hole (tunnel + ICMP blocked); *Confirm with:* `ping -M do -s ...`
5. **p99 = 200 ms / 1 s / 3 s exactly** — *Almost always:* TCP retransmission timeout and backoff; *Confirm with:* `ss -ti` retrans counters
6. **Exactly 40 ms stalls** — *Almost always:* Nagle + delayed ACK; *Confirm with:* Two writes per message in the code
7. **Throughput capped, link idle** — *Almost always:* Window < bandwidth-delay product; *Confirm with:* Compute BDP; check window scaling
8. **Idle connections die overnight** — *Almost always:* NAT or load-balancer idle timeout; *Confirm with:* Enable keep-alives below the timeout
9. **"Cannot assign requested address"** — *Almost always:* Ephemeral port exhaustion from churn; *Confirm with:* `ss -tan | grep -c TIME-WAIT`
10. **Random resets under load** — *Almost always:* Accept queue overflow; *Confirm with:* `ss -lnt`, `ListenOverflows`
11. **Cert works in browser, fails in code** — *Almost always:* Missing intermediate in the served chain; *Confirm with:* `openssl s_client -showcerts`
12. **Establishes but no data returns** — *Almost always:* Stateless NACL blocking the return ports; *Confirm with:* Check ephemeral range outbound
13. **Fast download destroys call quality** — *Almost always:* Bufferbloat on the uplink; *Confirm with:* Latency under load; fq_codel
14. **Slow only for one region** — *Almost always:* Distance / no local edge; *Confirm with:* Phase timings from that region

<a id="51-1-how-to-approach-an-unfamiliar-network-problem"></a>

#### 51.1 How to approach an unfamiliar network problem

1. **Say exactly what fails, and for whom.** One user or everyone? One site or all? Always or sometimes? Each answer removes half the map.
2. **Find something that works.** The same request from another machine, over a cable, by IP, or with a small body. The difference between the working and the failing case *is* the clue.
3. **Climb the layers.** Link, address, gateway, name, port, TLS, HTTP. Stop at the first one that fails.
4. **Capture at both ends.** If the packet left A and never reached B, the problem is between them. If it arrived and B did not answer, the problem is on B. No amount of discussion replaces this step.
5. **Ask what changed.** A deployment, a certificate, a route, a firewall rule. Networks rarely break on their own.

> **Diagram:** `capture-both-ends` — Capture at Both Ends — Three Questions Locate the Fault. Did it leave A? → did it reach B? → did B reply? The first "no" locates the fault; three times "yes" means the reply was lost on the way back.

> **Interactive animation:** `climb-the-layers` — rendered by the page script in the HTML version.

<a id="51-2-what-to-draw-for-each-kind-of-problem"></a>

#### 51.2 What to draw for each kind of problem

1. **Slow requests** — a two-line sequence diagram, client and server, with an arrow for every crossing. Count the crossings and multiply by the RTT. *Invariant:* no answer arrives before one full round trip.
2. **"Cannot connect"** — boxes for every hop, including NAT, firewall and load balancer, with source and destination addresses written *on each arrow*. *Invariant:* the reply must retrace the translations in reverse.
3. **Subnets** — a number line cut into halves, then halves again. *Invariant:* a block starts at a multiple of its own size.
4. **Throughput** — a pipe: its length is the RTT, its width the bandwidth, and the area is what must be in flight. *Invariant:* throughput is the window divided by the RTT.
5. **MTU** — nested boxes, one per header, with the byte counts added up. *Invariant:* the outermost box is no larger than the smallest MTU on the path.

<a id="51-3-myths-worth-unlearning"></a>

#### 51.3 Myths worth unlearning

1. **"More bandwidth makes pages faster."** Beyond a few Mbit/s, page load is ruled by round trips.
2. **"Ping works, so the network is fine."** Ping tests small ICMP packets. It says nothing about the port, a firewall rule for TCP, or large packets.
3. **"Ping fails, so the host is down."** Many hosts simply drop ICMP.
4. **"NAT is a firewall."** It blocks unsolicited traffic by accident. It inspects nothing, and IPv6 does not have it.
5. **"A server can hold only 65,535 connections."** That limit is per client address and destination.
6. **"UDP is faster than TCP."** It skips the handshake and the waiting. The bits travel at the same speed.
7. **"DNS changes propagate."** Nothing spreads. Old copies expire, each on its own schedule.
8. **"HTTPS hides which site I visit."** Your DNS queries and the SNI field usually still reveal the name.
9. **"The network is reliable enough to skip a timeout."** Every call without one is a future hang.

<a id="52-mental-models"></a>

## 52. Mental Models & Visualisation Guide

### Theory

Draw before you type commands. Each picture below has one thing that must stay true. Where reality breaks it, you have found the fault.

#### Picture 1: Two Lines and the Crossings

For a slow request, draw one line for the client and one for the server. Add an arrow for every message that crosses. *Invariant:* no answer arrives before one full round trip.

> **Diagram:** `mm-count-crossings` — Count the Crossings: Six Arrows Are Three Round Trips. SYN and SYN-ACK, then ClientHello and the certificate, then GET and the page.

#### Picture 2: Addresses on Every Arrow

For "cannot connect", draw every hop: NAT, firewall, load balancer. Write source and destination on each arrow. *Invariant:* the reply must undo the translations in reverse order.

> **Diagram:** `mm-address-on-arrows` — Write the Addresses on Every Arrow — NAT Changes Them. Laptop → NAT router rewrites the source → server; the reply goes to the public address and is translated back.

#### Picture 3: The Number Line

For subnets, draw the block as a line and cut it in half, then in half again. *Invariant:* a block starts at a multiple of its own size.

```text
  192.168.1.0/24
  |---------------- /25 ----------------|---------------- /25 ----------------|
  0                                     128                                 255
  |------ /26 ------|------ /26 ------|
  0                 64                 128
```

#### Picture 4: The Pipe

For slow transfers, draw a pipe. Its length is the round-trip time and its width is the bandwidth. The area is the data that must be on the way. *Invariant:* throughput is at most window divided by round-trip time.

#### Picture 5: Boxes Inside Boxes

For size problems, draw one box per header around the data and add the bytes. *Invariant:* the IP packet must fit the smallest MTU on the path. A tunnel adds another box.

#### Picture 6: The Ladder

For "it does not work", write link, address, gateway, name, port, TLS, HTTP from bottom to top. Tick each step that you tested. *Invariant:* a higher step cannot work while a lower one fails.

#### Picture 7: The Timers Along the Path

For connections that die, draw each box on the path and write its idle timeout under it. *Invariant:* something must be sent more often than the shortest timeout.

```text
  client ----- NAT ----- load balancer ----- server
              ~350 s     (look it up)
```

#### Picture 8: The Copy and Its Expiry

For DNS and HTTP caches, draw the source and each copy with the time it expires. *Invariant:* an old copy may be used until it expires.

#### How a New Condition Changes the Picture

1. **The users are on another continent:** the arrows in picture 1 get long. Count them again and add an edge.
2. **A VPN or tunnel appears:** picture 5 gets one more box, so less room is left for data.
3. **A firewall keeps no state:** picture 2 needs its own rule for the reply arrow.
4. **Packets get lost:** an arrow ends half-way. Add the wait for the resend beside it.
5. **Retries are added:** every arrow may appear twice. Ask what the second one does.

<a id="53-tips-and-pitfalls"></a>

## 53. Tips, Heuristics & Common Pitfalls

### Theory

These are short on purpose. Check figures against your own system before you rely on them.

#### Rules of Thumb with Numbers

1. **Fibre carries a signal about 200 km per millisecond.** Distance is a floor on latency.
2. **An Ethernet MTU is 1500 bytes,** which leaves a TCP payload of about 1460.
3. **The first flight is about 14 KB** (10 segments).
4. **Window divided by round-trip time** caps throughput: 64 KB at 80 ms is about 6.5 Mbit/s.
5. **Linux waits at least 200 ms** before a timeout resend. Look for it in slow outliers.
6. **Some cloud NATs drop idle connections after about 350 s.** Send keep-alives sooner.

#### Classic Mistakes and Their Repair

1. **A call without a timeout:** set a connect timeout and a read timeout.
2. **Expecting one read per send:** frame messages with a length or a delimiter, and read in a loop.
3. **Retrying a POST blindly:** use an idempotency key.
4. **Retries at every layer:** retry at one layer, with a budget and random delays.
5. **Bound to `127.0.0.1` but called from outside:** bind to `0.0.0.0` or the right address, behind a firewall.
6. **Blocking all ICMP:** allow the "fragmentation needed" messages, or large transfers hang.
7. **A new connection for every request:** pool and reuse connections.
8. **Resolving a name once at startup:** give pooled connections a maximum lifetime.
9. **Changing a DNS record with a long TTL:** lower the TTL well before the move.
10. **A stateless firewall with only an inbound rule:** add the outbound rule for the client's temporary ports.
11. **Trusting any `X-Forwarded-For`:** accept it only from your own proxies.
12. **Turning off certificate checks to fix an error:** serve the full chain and trust the right authority.
13. **A health check that depends on a shared database:** one hiccup must not remove every backend.
14. **Caching private replies:** mark them `private` or `no-store`.
15. **Buying bandwidth for a slow page:** first count the round trips.

#### Debugging Shortcuts

1. **Refused at once** means something answered. Check what is listening with `ss -tulpn`.
2. **Timed out** means silence. Look at firewalls and routes.
3. **Which route wins?** `ip route get 1.1.1.1`.
4. **Is it DNS?** Compare `dig +short example.com` with `dig +trace example.com`.
5. **Is the port open?** `nc -vz host 443`.
6. **Which certificate is served?** `openssl s_client -connect host:443 -servername host`.
7. **Do large packets pass?** `ping -M do -s 1472 host`.
8. **Still unsure?** Capture at both ends with `tcpdump`.

#### Edge Cases to Test Every Time

1. The reply is lost after the work is done.
2. The other side is slow, not down.
3. A connection was idle for a long time and is used again.
4. The name now points to a new address.
5. One of several backends stops.
6. A message arrives in several pieces, or two arrive together.
7. A large body goes through a VPN or tunnel.
8. The client has only IPv6, or only IPv4.

<a id="54-cheat-sheet"></a>

## 54. Cheat Sheet, Templates & Where to Go Next

### Theory

1. **Speed in fibre** — *Value:* ~200 km/ms; *Why it matters:* The floor on any latency budget
2. **Ethernet MTU** — *Value:* 1500 B (TCP MSS 1460); *Why it matters:* Tunnels reduce it; ICMP must not be blocked
3. **Header overhead** — *Value:* 54 B (Eth+IP+TCP); *Why it matters:* Why small packets are inefficient
4. **Initial cwnd** — *Value:* 10 segments ≈ 14 KB; *Why it matters:* First response under 14 KB arrives in one RTT
5. **Ephemeral ports** — *Value:* ~28,000; *Why it matters:* Client-side connection limit per destination
6. **TIME_WAIT** — *Value:* ~60 s; *Why it matters:* Held by whoever closes first
7. **Minimum RTO** — *Value:* 200 ms (Linux); *Why it matters:* The p99 spike you keep seeing
8. **Delayed ACK** — *Value:* up to 40 ms; *Why it matters:* The Nagle interaction stall
9. **Cloud NAT idle timeout** — *Value:* ~350 s; *Why it matters:* Set keep-alives below it
10. **TLS 1.3 handshake** — *Value:* 1 RTT (0 resumed); *Why it matters:* TLS 1.2 costs 2

**Commands worth memorising**

```bash
ip -brief addr ; ip route ; ip neigh          # my address, my routes, my neighbours
ip route get 1.1.1.1                          # which route actually wins?
ss -tulpn                                     # what is listening, and as which process
ss -ti state established                      # per-connection rtt, cwnd, retransmits
dig +short example.com ; dig +trace example.com
curl -sS -o /dev/null -w '%{time_connect} %{time_appconnect} %{time_total}\n' URL
nc -vz host 443                               # refused (RST) vs timeout (dropped)
mtr -rwc 50 host                              # sustained loss to the FINAL hop only
ping -M do -s 1472 host                       # path MTU probe
sudo tcpdump -ni any 'host X and port 443'    # the ground truth
openssl s_client -connect host:443 -servername host   # certificate chain as served
```

<a id="50-1-ports-worth-recognising"></a>

#### 50.1 Ports worth recognising

1. **22** SSH · **25** SMTP between mail servers · **53** DNS · **67/68** DHCP
2. **80** HTTP · **443** HTTPS, and QUIC over UDP · **123** NTP · **179** BGP
3. **465/587** mail submission · **993** IMAP over TLS · **853** DNS over TLS
4. **1433** SQL Server · **3306** MySQL · **5432** PostgreSQL · **6379** Redis
5. **27017** MongoDB · **9092** Kafka · **6443** Kubernetes API · **51820** WireGuard

<a id="50-2-error-messages-translated"></a>

#### 50.2 Error messages, translated

1. **Connection refused** — the machine answered with RST. Nothing is listening there.
2. **Connection timed out** — silence. A firewall dropped it, or the route is wrong.
3. **No route to host** — nobody answered ARP, or a router said "unreachable".
4. **Network is unreachable** — *your own* machine has no matching route. Often a missing default gateway, or no IPv6.
5. **Connection reset by peer** — it worked, and then the other side or a middlebox tore it down.
6. **Broken pipe** — you wrote to a connection that the other side had already closed.
7. **Address already in use** — another process has the port, or old connections are in `TIME_WAIT` and `SO_REUSEADDR` is not set.
8. **Cannot assign requested address** — you ran out of local ports, or tried to bind to an IP that this machine does not have.
9. **502 / 503 / 504** — the proxy got a bad answer / has no healthy backend / got no answer in time.

<a id="50-3-words-that-are-easy-to-confuse"></a>

#### 50.3 Words that are easy to confuse

1. **Bandwidth / throughput / goodput** — what the link can carry / what you achieved / the useful part, without headers and resends.
2. **Latency / jitter** — how long it takes / how much that varies.
3. **Hub / switch / router** — repeats to everyone / forwards by MAC / forwards by IP between networks.
4. **Segment / packet / frame** — TCP's unit / IP's unit / Ethernet's unit.
5. **MTU / MSS** — the largest IP packet / the largest TCP payload inside it, usually 40 bytes less.
6. **Flow control / congestion control** — protects the receiver / protects the network.
7. **Forward proxy / reverse proxy** — acts for the clients / acts for the servers.
8. **Stateful / stateless firewall** — remembers connections / judges every packet alone.
9. **Unicast / broadcast / multicast / anycast** — one / everyone on the segment / a group / the nearest of many.
10. **Encryption / authentication** — nobody else can read it / you know who sent it.

#### Where to Go Next

Reading about networks does not build the intuition; watching your own packets does. In rough order of value:

1. **Capture a page load.** Run Wireshark, load a site, and find the DNS query, the TCP handshake, the TLS handshake and the first HTTP request. Twenty minutes here is worth a chapter.
2. **Break something on purpose.** Use `tc netem` to add 100 ms of delay and 1% loss to your loopback, then watch how your application behaves. Almost every timeout bug you will ever hit is reproducible this way.
3. **Subnet on paper.** Plan a three-AZ VPC without a calculator, then check it with the `ipaddress` module. Do it until the /24-to-/30 ladder is automatic.
4. **Write a length-prefixed protocol** over raw TCP, and make it survive partial reads, a peer that disappears, and a message that arrives in three chunks.
5. **Measure the bandwidth-delay product** of a real path with `iperf3`, then change the window and predict the result before you measure it.
6. **Read one production incident report** that involved DNS, BGP or MTU. The public post-mortems from large providers are the best networking case studies available.

> **Interview**
>
> **If you remember five things:** layering means the outermost header is local and the innermost is end to end; longest prefix match decides every route; a connection is state in two kernels identified by a four-tuple; throughput is window ÷ RTT while latency is round trips × distance; and when it breaks, debug bottom up — refused and timed out are different bugs.

#### Further reading and resources

1. [Networking Courses Catalog](networking-courses.html) — return to the Networking topic hub.
2. [Operating Systems Course](../os/os-course.html) — sockets, interrupts, epoll and the kernel side of everything on this page.
3. [*Beej's Guide to Network Programming*](https://beej.us/guide/bgnet/) — still the clearest free introduction to BSD sockets ever written.
4. [*High Performance Browser Networking*](https://hpbn.co/) by Ilya Grigorik — free online, and the best single explanation of why latency beats bandwidth.
5. Wireshark & the IETF RFCs (RFC 9293 for TCP, RFC 9110/9113/9114 for HTTP, RFC 8446 for TLS 1.3) — the ground truth when documentation disagrees.

---

TechToday Study Library — Computer Networking
