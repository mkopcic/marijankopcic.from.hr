<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Seeder;
use RuntimeException;

class NetworkingPostSeeder extends Seeder
{
    /**
     * The author the posts are attributed to. When null, an administrator
     * (or the first user) is used.
     */
    public ?User $author = null;

    /**
     * Seed the "Network Fundamentals" blog series.
     */
    public function run(): void
    {
        $author = $this->author ?? $this->resolveAuthor();

        $posts = $this->posts();
        $total = count($posts);

        foreach ($posts as $index => $data) {
            $tags = $data['tags'];
            unset($data['tags']);

            $post = Post::query()->updateOrCreate(
                ['slug' => $data['slug']],
                [...$data, 'user_id' => $author->getKey()],
            );

            $post->forceFill([
                'created_at' => now()->subDays($total - $index),
            ])->saveQuietly();

            $post->tags()->sync(
                collect($tags)
                    ->map(fn (string $name): int => Tag::findOrCreateByName($name)->getKey())
                    ->all(),
            );
        }
    }

    /**
     * Resolve the fallback author for the posts.
     */
    private function resolveAuthor(): User
    {
        $author = User::query()
            ->whereHas('roles', fn (Builder $query): Builder => $query->where('name', 'administrator'))
            ->orderBy('id')
            ->first()
            ?? User::query()->orderBy('id')->first();

        if (! $author) {
            throw new RuntimeException('No user exists to attribute the networking posts to. Create a user first.');
        }

        return $author;
    }

    /**
     * @return array<int, array{title: string, slug: string, cover_path: string, excerpt: string, tags: array<int, string>, body: string}>
     */
    private function posts(): array
    {
        return [
            [
                'title' => 'Network Fundamentals: IPv4 Addressing and Subnetting',
                'slug' => 'network-fundamentals-ipv4-addressing-and-subnetting',
                'cover_path' => 'posts/covers/network-fundamentals-ipv4-addressing-and-subnetting.png',
                'excerpt' => 'Masks, prefixes, block sizes and worked examples — subnetting by hand until each problem takes under thirty seconds.',
                'tags' => ['Networking', 'IPv4'],
                'body' => <<<'MD'
Subnetting is the one networking skill you can't talk your way around — either you get the network and broadcast address right, or you don't. The good news is that it is a method, not a talent. Learn the table and the block size trick, then practise until each problem takes under thirty seconds.

## What the mask and the default gateway do

The mask says which part of an address is the network and which part is the host. With it, a computer can tell whether a destination is in its own subnet. If it is, the packet goes straight there. If it isn't, the packet goes to the default gateway — the router.

## Binary in your head

An octet has eight bits worth `128 64 32 16 8 4 2 1`. Mask octets are always ones from the left, so there are only a handful to remember:

| Binary | Decimal |
|---|---|
| `10000000` | 128 |
| `11000000` | 192 |
| `11100000` | 224 |
| `11110000` | 240 |
| `11111000` | 248 |
| `11111100` | 252 |
| `11111110` | 254 |
| `11111111` | 255 |

## The prefix table

| Prefix | Mask | Addresses | Usable hosts |
|---|---|---|---|
| /16 | 255.255.0.0 | 65,536 | 65,534 |
| /21 | 255.255.248.0 | 2,048 | 2,046 |
| /22 | 255.255.252.0 | 1,024 | 1,022 |
| /23 | 255.255.254.0 | 512 | 510 |
| /24 | 255.255.255.0 | 256 | 254 |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /29 | 255.255.255.248 | 8 | 6 |
| /30 | 255.255.255.252 | 4 | 2 |

Usable hosts are always `2^(32 − prefix) − 2`: the first address is the network, the last is the broadcast.

## The block size method

1. Find the "interesting" octet — the one in the mask that is neither 255 nor 0.
2. Block size is `256 − that octet`. For /26 the octet is 192, so the block is 64.
3. Subnets start at multiples of the block: 0, 64, 128, 192.
4. The network is the multiple at or below your address. The broadcast is the next multiple minus one. Hosts are everything in between.

## Worked examples

### 192.168.10.77/26

Block 64. 77 falls between 64 and 128.

- Network: 192.168.10.64
- Broadcast: 192.168.10.127
- Hosts: .65 to .126, 62 in total
- Mask: 255.255.255.192

### 172.16.5.130/27

Block 32. 130 falls between 128 and 160.

- Network: 172.16.5.128
- Broadcast: 172.16.5.159
- Hosts: .129 to .158, 30 in total

### 10.20.30.200/21

The mask is 255.255.248.0, so the interesting octet is the third one and the block is 8. 30 falls between 24 and 32.

- Network: 10.20.24.0
- Broadcast: 10.20.31.255
- Hosts: 2,046

### Are 192.168.1.120/25 and 192.168.1.130/25 in the same subnet?

No. A /25 splits the /24 into .0–.127 and .128–.255. The two hosts are on different sides of that line and need a router to talk to each other.

## Sizing a subnet

Pick the smallest prefix whose usable host count covers the need:

- 50 hosts → /26 (62)
- 500 hosts → /23 (510)
- A link between two routers → /30 (2 hosts), or /31, which uses both addresses on a point-to-point link

## Private and special ranges

- **Private:** 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16
- **Loopback:** 127.0.0.0/8
- **APIPA:** 169.254.0.0/16 — the computer didn't get an address from DHCP
- **CGNAT:** 100.64.0.0/10 — shared address space used by ISPs for carrier-grade NAT
MD,
            ],
            [
                'title' => 'Network Fundamentals: IPv6 — Notation, Address Types and SLAAC',
                'slug' => 'network-fundamentals-ipv6',
                'cover_path' => 'posts/covers/network-fundamentals-ipv6.png',
                'excerpt' => 'How to write and shorten an IPv6 address, which address types exist, and what replaces ARP and broadcast.',
                'tags' => ['Networking', 'IPv6'],
                'body' => <<<'MD'
IPv6 looks intimidating mostly because of how the addresses are written. Once the notation and a few address types are clear, most questions answer themselves.

## Size and notation

An IPv6 address has 128 bits, written as eight groups of four hexadecimal digits separated by colons:

```
2001:0db8:0000:0000:0000:ff00:0042:8329
```

## Shortening an address

Two rules:

1. Drop the leading zeros in each group — `0db8` becomes `db8`, `0042` becomes `42`.
2. Replace one run of consecutive all-zero groups with `::`. Only once per address, otherwise it would be ambiguous how many groups each `::` stands for.

```
2001:0db8:0000:0000:0000:ff00:0042:8329
2001:db8::ff00:42:8329
```

## Address types

| Type | Prefix | What it is |
|---|---|---|
| Global unicast | 2000::/3 | Public, routable addresses |
| Link-local | fe80::/10 | Valid only on the local link; every interface has one |
| Unique local | fc00::/7 | The IPv6 equivalent of private IPv4 ranges |
| Multicast | ff00::/8 | One-to-many delivery |
| Loopback | ::1 | The host itself |

IPv6 has no broadcast. Everything that used broadcast in IPv4 uses multicast instead.

## What replaces ARP

NDP — Neighbor Discovery Protocol — which runs over ICMPv6. Hosts use it to find each other's MAC addresses, to find routers and to detect duplicate addresses. This is also why blocking all of ICMPv6 on a firewall breaks IPv6.

## How a host gets an address

- **SLAAC** — the router advertises a prefix and the host builds its own address from it.
- **DHCPv6** — a server hands out addresses, as in IPv4.

The standard subnet size is /64, and SLAAC depends on it.

## Dual stack

A device has both an IPv4 and an IPv6 address and uses both protocols at the same time. It is the most common way networks run IPv6 today.
MD,
            ],
            [
                'title' => 'Network Fundamentals: OSI, Protocols and Ports',
                'slug' => 'network-fundamentals-models-protocols-and-ports',
                'cover_path' => 'posts/covers/network-fundamentals-models-protocols-and-ports.png',
                'excerpt' => 'The OSI and TCP/IP models, TCP vs UDP, the ports worth knowing by heart, and what ARP, DHCP, DNS, NAT and ICMP actually do.',
                'tags' => ['Networking', 'TCP/IP'],
                'body' => <<<'MD'
Models and protocols are the vocabulary of networking. You don't need to recite RFCs — you need to place each protocol on the right layer and say in one sentence what it does.

## OSI layers

| # | Layer | Examples |
|---|---|---|
| 1 | Physical | Copper cable, fibre |
| 2 | Data link | Switch, MAC address, Ethernet, VLAN |
| 3 | Network | Router, IP, ICMP |
| 4 | Transport | TCP, UDP |
| 5 | Session | |
| 6 | Presentation | |
| 7 | Application | HTTP, DNS, SMTP |

The TCP/IP model has four layers: network access, internet, transport and application.

## TCP vs UDP

TCP sets up a connection with a three-way handshake (SYN, SYN-ACK, ACK) and guarantees delivery and order. HTTP, SSH and SMTP use it.

UDP has no connection and no acknowledgements, so it is faster and lighter. DNS queries, DHCP, SNMP, NTP, voice and video use it.

## Ports worth knowing by heart

| Service | Port |
|---|---|
| FTP | 20/21 |
| SSH | 22 |
| Telnet | 23 |
| SMTP | 25 |
| DNS | 53 |
| DHCP | 67/68 |
| HTTP | 80 |
| POP3 | 110 |
| NTP | 123 |
| IMAP | 143 |
| SNMP | 161 (traps 162) |
| BGP | 179 |
| HTTPS | 443 |
| Syslog | 514 |
| RDP | 3389 |

## ARP

For a known IPv4 address in the same subnet, ARP finds the MAC address. It broadcasts a question, and the owner of the address answers.

## DHCP: four steps

DORA — Discover, Offer, Request, Acknowledge. The client ends up with an address, a mask, a default gateway and DNS servers.

## DNS records

- **A** — name to IPv4 address
- **AAAA** — name to IPv6 address
- **CNAME** — alias for another name
- **MX** — mail server for the domain
- **NS** — authoritative name servers
- **PTR** — address to name (reverse lookup)
- **TXT** — free text, used for SPF, DKIM and domain verification

## NAT and PAT

NAT translates private addresses into public ones. PAT is NAT where many private addresses share one public address and are told apart by port. A home router does PAT.

## ICMP

The protocol for error messages and diagnostics. `ping` uses echo request and echo reply, and `traceroute` relies on the "TTL exceeded" message each router sends back.
MD,
            ],
            [
                'title' => 'Network Fundamentals: Switching and Routing — VLANs, STP, OSPF and BGP',
                'slug' => 'network-fundamentals-switching-and-routing',
                'cover_path' => 'posts/covers/network-fundamentals-switching-and-routing.png',
                'excerpt' => 'Hubs, switches and routers, VLANs and trunks, Spanning Tree, static vs dynamic routing, TTL, MTU, copper and fibre.',
                'tags' => ['Networking', 'Routing'],
                'body' => <<<'MD'
Switching moves frames inside a network, routing moves packets between networks. Most questions in this area come down to knowing which of the two you are looking at.

## Hub, switch, router

- **Hub** — repeats everything to every port. Layer 1.
- **Switch** — forwards frames by MAC address, only to the port where the destination is. Layer 2.
- **Router** — connects different networks and forwards packets by IP address. Layer 3.

## VLANs and trunks

A VLAN splits one physical switch into several separate logical networks. An access port belongs to a single VLAN. A trunk is a link that carries several VLANs at once, with each frame tagged according to 802.1Q so the other side knows which VLAN it belongs to.

## Spanning Tree

STP prevents loops at layer 2. Redundant links between switches would otherwise make broadcasts circle forever, so STP blocks the extra links and brings them back up when the main one fails.

## Static and dynamic routing

Static routes are entered by an administrator. Dynamic routing protocols exchange routes on their own and react when a link goes down.

- **OSPF** — a link-state protocol used inside one organisation's network. It picks the path with the lowest cost.
- **BGP** — connects autonomous systems (AS), meaning networks of different organisations. It is the protocol that holds the internet together.

## TTL and MTU

TTL is a counter that every router decreases by one. When it reaches zero, the packet is dropped — that protects the network from routing loops.

MTU is the largest packet size a link can carry. On Ethernet it is 1,500 bytes.

## Copper and fibre

- **UTP copper** (Cat5e, Cat6) reaches up to 100 metres.
- **Multimode fibre** is for shorter distances, **single-mode** for long ones.
- Optical modules are usually SFPs, and signal attenuation is measured in dB.
MD,
            ],
            [
                'title' => 'Network Fundamentals: Monitoring and Troubleshooting',
                'slug' => 'network-fundamentals-monitoring-and-troubleshooting',
                'cover_path' => 'posts/covers/network-fundamentals-monitoring-and-troubleshooting.png',
                'excerpt' => 'The diagnostic toolbox, SNMP and syslog, latency, jitter and loss, and the order to check things in when "the internet is down".',
                'tags' => ['Networking', 'Monitoring'],
                'body' => <<<'MD'
Day-to-day network operations is less about knowing every protocol and more about checking things in the right order and writing down what you found.

## The toolbox

| Tool | What it tells you |
|---|---|
| `ping` | Is the host reachable, and is there packet loss |
| `traceroute` / `tracert` | Which path packets take and where they stop |
| `mtr` | Both of the above, continuously |
| `nslookup` / `dig` | What DNS answers for a name |
| `ipconfig` / `ip a` | Which addresses an interface has |
| `ip r` | The routing table |
| `arp -a` | IP-to-MAC mappings the host knows |
| `tcpdump` / Wireshark | The actual traffic on the wire |

## SNMP and syslog

SNMP is for monitoring devices. The monitoring system polls the device on port 161, and the device itself sends a trap to port 162 when something happens.

Syslog sends a device's logs to a central server, so you can see what happened even after the device reboots.

## Latency, jitter and packet loss

- **Latency** — the delay, in milliseconds.
- **Jitter** — how much that delay varies.
- **Packet loss** — the share of packets that never arrive.

All three break voice and video long before they break web browsing.

## "There's no internet" — in what order to check

Bottom up:

1. Is the device at the site powered on and does it have link? Look at alarms in monitoring and at the interface state.
2. Ping their router.
3. Run a traceroute further out to see where it stops.
4. Check DNS: does ping by address work while ping by name doesn't?
5. Is everyone affected or a single user?

Write everything into the ticket and escalate if the fault is on the link or with the provider.

## Ping by IP works, by name it doesn't

That is DNS. Check which DNS server the client uses and whether it answers — `nslookup` against that server.

## The interface is up, but full of CRC errors

Usual suspects: a bad cable or connector, dirty fibre, a faulty SFP, or a duplex mismatch.

## What goes into a ticket

- When it started and who reported it
- What is affected
- What you checked, and the result of each check
- What you did
- Who you escalated to
- The current state

A good ticket lets the next person continue without calling you.
MD,
            ],
        ];
    }
}
