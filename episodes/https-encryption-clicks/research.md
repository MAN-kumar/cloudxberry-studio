# Research Brief — How HTTPS & Encryption Actually Work (25-Minute Deep Dive)

## 1. Core Premise & Hook Angle
Most explanations dump jargon ("asymmetric cryptography", "X.509", "AEAD") before showing a single attack. This episode uses strict **Break It Before You Fix It** whiteboard evolution: follow **Maya** trying to pay **$12** for an airport latte on **`CafePay.com`** over open public Wi-Fi, while **Eve** sits on the exact same router. Every single cryptographic invention arrives only *after* Eve breaks the previous naive design right in front of the viewer.

## 2. Verified Technical Specs & Timeline (Primary Sources)
- **Plain HTTP (`RFC 9110` / Port 80):** Sends method, headers, cookies, session tokens, and POST form bodies (`amount=12.00&card=...`) as readable UTF-8 ASCII text. Anyone performing ARP/router interception sees and edits traffic in transit.
- **Symmetric Encryption (`AES-128` / `AES-256`):** Extremely fast bulk encryption (hardware AES-NI runs at gigabytes per second on modern CPUs). **Fatal flaw:** Key distribution — both Maya and CafePay need the identical secret key *before* talking privately. Sending the key across airport Wi-Fi hands it directly to Eve.
- **Diffie-Hellman & `ECDHE` (Elliptic Curve Diffie-Hellman Ephemeral):**
  - Classic paint-mixing analogy: shared public base color + private secret colors → public mixtures swapped over Wi-Fi → identical final shared secret derived independently on both ends without ever transmitting the private color or final secret.
  - Modern TLS 1.3 uses elliptic-curve groups such as **`X25519`** or **`P-256`**.
  - **Mandatory Forward Secrecy (RFC 8446):** Ephemeral key pairs are generated fresh per session and destroyed afterward. Stealing CafePay's long-term signing key years later cannot decrypt recorded past Wi-Fi captures.
- **Man-in-the-Middle (`MitM`) Attack on Unauthenticated DH:**
  - Math alone solves *secrecy from a passive listener*, NOT *identity*.
  - Active Eve intercepts Maya's public share, hands Eve's share to Maya, and establishes **two separate encrypted tunnels** (`Maya ↔ Eve` and `Eve ↔ CafePay`). Eve silently decrypts, edits `$12` → `$1,200`, re-encrypts, and forwards.
- **Public Key Infrastructure (`PKI`), `X.509` Chains & Certificate Transparency (`CT`):**
  - **X.509 Certificate:** Binds `cafepay.com` to its public signing key, validity window, and issuer signature.
  - **Three-Tier Chain of Trust:** **Root CA** (self-signed, pre-installed in OS/browser trust store — kept offline) → **Intermediate CA** (signs everyday site certs to isolate root compromise) → **Leaf / End-Entity Cert** (`cafepay.com`).
  - **Certificate Transparency (`CT`):** Append-only public cryptographic logs requiring **SCTs (Signed Certificate Timestamps)** so rogue/misissued certificates are detected rapidly.
  - **Digital Signature Verification:** Server signs the TLS handshake transcript with its private key; Maya's browser verifies with the certified public key — impossible for Eve to forge without stealing the private key.
- **Authenticated Encryption (`AEAD` — `AES-128-GCM`):**
  - RFC 8446 mandates AEAD cipher suites (e.g., `TLS_AES_128_GCM_SHA256`), removing insecure legacy ciphers (`RC4`, `3DES`, `CBC`, static `RSA`).
  - **128-bit (16-byte) Authentication Tag:** Generated across ciphertext + associated data. Flipping even **1 single bit** in transit fails tag verification, forcing instant packet rejection (confidentiality + integrity in one pass).
- **TLS 1.3 `1-RTT` Handshake (RFC 8446, published Aug 2018):**
  - **Cut from `2-RTT` (TLS 1.2) down to `1-RTT`.**
  - **Flight 1 (`ClientHello`):** Client includes supported cipher suites AND guesses an elliptic-curve group, sending its ephemeral public **`key_share`** (`X25519`) immediately on trip 1.
  - **Flight 2 (`ServerHello`):** Server replies with chosen suite + its own ephemeral `key_share`. Both compute session keys immediately, then encrypt the rest of the handshake (`Certificate`, `CertificateVerify`, `Finished`).
  - **Application Data:** Maya sends encrypted `POST /pay $12.00` right after 1 round trip!
- **SSL Stripping & `HSTS` (`Strict-Transport-Security`):**
  - If Maya types bare `cafepay.com`, browsers historically tried plain HTTP port 80 first. Active Eve strips the redirect to HTTPS and proxies plaintext to Maya.
  - **HSTS Header:** `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` forces future visits to HTTPS locally before touching Wi-Fi.
  - **HSTS Preload List:** Hardcoded directly into browser binaries, eliminating the first-visit vulnerability completely.

## 3. Running Example / Cast & Real-World Anchor
- **Maya (Client):** Traveler buying a `$12` iced oat latte at Gate B14 using her phone (`cafepay.com`).
- **Airport Wi-Fi Router (Untrusted Network):** Shared open hotspot `"FREE_AIRPORT_WIFI"`.
- **Eve (Active Attacker):** Sits on the same Wi-Fi network sniffing packets, tampering bits, running MitM splits, and broadcasting fake `cafepay.com` certs.
- **CafePay Server (Origin):** Legitimate payment backend holding its private signing key and ledger.
- **Trusted CA (Root + Intermediate):** Offline Root CA pre-installed in Maya's phone trust store, vouching for CafePay via an Intermediate CA and public CT logs.

## 4. Key Turning Points & Break-It-First Arc
1. **Plain HTTP Leak (Ch 01):** Eve reads card digits & rewrites `$12 → $1,200` effortlessly.
2. **Shared-Key Theft (Ch 02):** Symmetric AES locks the payload, yet Eve grabs the shared key flying across open Wi-Fi.
3. **Eavesdropper Defeated by Paint Math (Ch 03):** Diffie-Hellman lets Maya & CafePay mix identical keys openly — plus ephemeral keys give forward secrecy against future leaks.
4. **Eve Splits the Tunnel (Ch 04):** Active MitM intercepts DH shares and holds *two* green padlocks (`Maya↔Eve↔CafePay`).
5. **Fake Cert Caught by the Chain (Ch 05):** Eve presents a self-signed `cafepay.com` cert; Maya's phone walks `Leaf → Intermediate → Root CA` + CT SCT logs and drops the red block.
6. **1-Bit Tamper Trap (Ch 06):** Eve flips one random encrypted bit hoping to sabotage `$12`; AES-GCM's 128-bit auth tag fails immediately and discards the packet.
7. **2-RTT Bloat & SSL Stripping (Ch 07):** TLS 1.3 collapses setup to `1-RTT`, and HSTS + Preload closes the bare-HTTP first-visit loophole.
8. **Simultaneous 3-Attack Stress Test (Ch 08):** Zoomed-out living whiteboard hit by sniffing, bit-flip tampering, and a lookalike server simultaneously — all 3 blocked while `$12` coffee clears cleanly.

## 5. Chapter-by-Chapter Outline (~25 Min | 8 Chapters | 24 Scenes | ~3,600 Words)
| Ch | Chapter Title | Target Words | Est Min | Core Attack → Defense |
| --- | --- | ---: | ---: | --- |
| 01 | Plain HTTP: Postcards at the Airport | ~450 | ~3.1 | Eve reads & alters plain `$12` → `$1,200` |
| 02 | Symmetric Keys & The Courier Problem | ~450 | ~3.1 | Fast AES lock broken by stolen key in transit |
| 03 | Diffie-Hellman & Forward Secrecy | ~450 | ~3.1 | Paint-mixing math + ephemeral `ECDHE` (`X25519`) |
| 04 | The Man-in-the-Middle Split | ~450 | ~3.1 | Eve breaks naive DH with two tunnels → need identity |
| 05 | Certificates, CAs & Chain of Trust | ~450 | ~3.1 | Fake self-signed cert blocked by Root→Int→Leaf + CT |
| 06 | AES-GCM: Stopping Silent Tampering | ~450 | ~3.1 | 1-bit flip caught by 128-bit AEAD auth tag |
| 07 | TLS 1.3 (1-RTT) & HSTS Preload | ~450 | ~3.1 | Speed cut to 1 round trip + HSTS kills SSL stripping |
| 08 | Live 3-Attack Stress Test & Synthesis | ~450 | ~3.1 | Sniff + Tamper + Fake Server fired simultaneously |
| **Total** | **8 Chapters · 24 Scenes** | **~3,600** | **~25.0** | **Persistent evolving whiteboard** |

## 6. Fact-Check & Source Notes
- **RFC 8446** — *The Transport Layer Security (TLS) Protocol Version 1.3* (IETF, Aug 2018): 1-RTT handshake, `key_share`, mandatory forward secrecy, AEAD-only cipher suites (`TLS_AES_128_GCM_SHA256`, `TLS_AES_256_GCM_SHA384`, `TLS_CHACHA20_POLY1305_SHA256`).
- **RFC 5280** — X.509 Public Key Infrastructure Certificate and CRL Profile (chain validation).
- **RFC 6962 / 9162** — Certificate Transparency (append-only CT logs and SCTs).
- **RFC 6797** — HTTP Strict Transport Security (`HSTS`) + Chromium Preload List.
