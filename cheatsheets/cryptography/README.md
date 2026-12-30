# Applied Cryptography

## Authentication

### **18.1 The Authentication Problem**

Authentication verifies that a party is who they claim to be. This can be based on:
- Something you know (password)
- Something you have (token, smart card)
- Something you are (biometrics)

### **18.2 Challenge-Response Protocols**

#### **18.2.1 Basic Concept**

Verifier sends random challenge; claimant responds in a way that proves knowledge of secret.

**Symmetric Key Version**:
1. Verifier → Claimant: random nonce N
2. Claimant → Verifier: MAC(K, N) or E_K(N)

**Public Key Version**:
1. Verifier → Claimant: random N
2. Claimant → Verifier: Sign(sk, N)

#### **18.2.2 Advantages**

- Prevents replay attacks (fresh challenge each time)
- No need to store passwords

### **18.3 Kerberos**

#### **18.3.1 Overview**

Kerberos, developed at MIT, provides authentication in distributed environments using symmetric cryptography and a trusted third party (Key Distribution Center).

#### **18.3.2 Components**

- **KDC (Key Distribution Center)** :
  - Authentication Server (AS)
  - Ticket Granting Server (TGS)
- **Clients**: Users requesting services
- **Servers**: Services clients want to use

#### **18.3.3 Protocol Flow**

**Phase 1: Authentication Service Exchange**
1. Client → AS: Request ticket-granting ticket (authenticates)
2. AS → Client: TGT encrypted with client's password-derived key
   (Contains session key and TGT for TGS)

**Phase 2: Ticket-Granting Service Exchange**
1. Client → TGS: TGT + authenticator + request for service ticket
2. TGS → Client: Service ticket (encrypted with service's key)

**Phase 3: Client-Server Exchange**
1. Client → Server: Service ticket + authenticator
2. Server → Client: Optional server authentication

#### **18.3.4 Security Features**

- **Mutual authentication**: Both parties verify each other
- **Replay protection**: Timestamps in authenticators
- **Session keys**: Separate keys per session

#### **18.3.5 Limitations**

- Single point of failure (KDC)
- Requires synchronized clocks
- Limited to symmetric cryptography (no non-repudiation)

### **18.4 OAuth 2.0 and OpenID Connect**

#### **18.4.1 OAuth 2.0**

OAuth 2.0 is an authorization framework, not authentication:

**Roles**:
- **Resource Owner**: User who owns data
- **Client**: Application requesting access
- **Authorization Server**: Issues tokens
- **Resource Server**: Hosts protected resources

**Flow**:
1. Client requests authorization from resource owner
2. Resource owner grants authorization
3. Client receives authorization grant
4. Client exchanges grant for access token
5. Client uses token to access resources

#### **18.4.2 OpenID Connect**

Adds authentication layer on top of OAuth 2.0:

- **ID Token**: JWT containing user identity claims
- **UserInfo endpoint**: Additional user information

#### **18.4.3 Security Considerations**

- Must use TLS for all communications
- Proper validation of redirect URIs
- Protect client secrets
- Use PKCE for public clients


### **18.6 Multi-Factor Authentication**

Combine multiple factors for stronger security:

**Common factors**:
- Password (knowledge)
- SMS code, authenticator app (possession)
- Fingerprint, face (inherence)
- Location, behavior (context)

**Protocols**: TOTP (RFC 6238), U2F/WebAuthn

---



---

## **CHAPTER 19: SECURE COMMUNICATION PROTOCOLS**

### **19.1 SSL/TLS**

#### **19.1.1 History**

- SSL 1.0: Never released (1994)
- SSL 2.0: 1995 (flawed)
- SSL 3.0: 1996 (obsoleted 2015 due to POODLE)
- TLS 1.0: 1999 (RFC 2246, deprecated)
- TLS 1.1: 2006 (RFC 4346, deprecated)
- TLS 1.2: 2008 (RFC 5246, current)
- TLS 1.3: 2018 (RFC 8446, current)

#### **19.1.2 TLS 1.2 Handshake**

1. **Client Hello**: Supported versions, cipher suites, random nonce
2. **Server Hello**: Chosen version, cipher suite, random nonce, session ID
3. **Server Certificate**: X.509 certificate chain
4. **Server Key Exchange**: (if needed) Server's DH parameters
5. **Server Hello Done**
6. **Client Key Exchange**: Client's DH parameters, optionally encrypted pre-master secret
7. **Change Cipher Spec**: Switch to negotiated algorithms
8. **Finished**: Verified handshake messages
9. **Change Cipher Spec** (server)
10. **Finished** (server)

#### **19.1.3 TLS 1.3 Improvements**

- Reduced handshake latency (1-RTT, 0-RTT)
- Removed weak algorithms (MD5, SHA-1, RC4)
- Encrypted handshake (most messages encrypted)
- Perfect forward secrecy by default (no static RSA)
- Simplified cipher suites (just AEAD and HKDF)

**Handshake**:
1. Client Hello (with key share)
2. Server Hello (with key share), Certificate, Finished
3. Client Finished
4. Application Data

#### **19.1.4 TLS Security Considerations**

- Certificate validation critical
- Protocol downgrade attacks (must enforce minimum versions)
- Side-channel attacks (Lucky 13, etc.)
- Implementation complexity leads to vulnerabilities

### **19.2 IPsec**

#### **19.2.1 Overview**

IPsec provides security at IP layer, protecting all upper-layer protocols. Used in VPNs.

**Components**:
- **AH (Authentication Header)** : Provides integrity and authentication
- **ESP (Encapsulating Security Payload)** : Provides confidentiality (with optional auth)
- **IKE (Internet Key Exchange)** : Key management protocol

#### **19.2.2 Modes**

**Transport Mode**: Protects payload only (for host-to-host)
**Tunnel Mode**: Protects entire IP packet (for VPN gateways)

#### **19.2.3 IKEv2**

- Authenticated Diffie-Hellman key exchange
- Establishes Security Associations (SAs)
- Built on reliable transport (usually UDP 500)

### **19.3 SSH (Secure Shell)**

#### **19.3.1 Purpose**

SSH provides secure remote login and command execution, replacing telnet, rlogin, etc.

#### **19.3.2 Architecture**

**SSH Transport Layer**:
- Key exchange (Diffie-Hellman)
- Server authentication (host keys)
- Encryption, integrity, compression

**SSH User Authentication**:
- Password
- Public key
- Keyboard-interactive
- GSSAPI (Kerberos)

**SSH Connection Protocol**:
- Multiplexes multiple channels over one connection
- Port forwarding, X11 forwarding, etc.

#### **19.3.3 Security Features**

- Host key verification (TOFU or PKI)
- Perfect forward secrecy
- Strong crypto (ChaCha20-Poly1305, Ed25519)

### **19.4 Signal Protocol**

#### **19.4.1 Overview**

The Signal Protocol (formerly Axolotl) provides end-to-end encryption for messaging, used in Signal, WhatsApp, Skype.

#### **19.4.2 Key Features**

**Double Ratchet**:
- Symmetric ratchet: Derive new keys from previous for forward secrecy
- Diffie-Hellman ratchet: Incorporate new DH keys for future secrecy

**X3DH (Extended Triple Diffie-Hellman)** :
- Asynchronous key exchange
- Uses prekeys published to server
- Establishes initial shared secret

**Sealed Sender**:
- Encrypts sender identity
- Prevents server from knowing who's messaging whom

#### **19.4.3 Security Properties**

- Forward secrecy: Compromise of current keys doesn't reveal past messages
- Future secrecy (self-healing): Compromise doesn't affect future messages after repair
- Deniability: No cryptographic proof of who sent message
- Asynchronous operation: Parties need not be online simultaneously

---

## **CHAPTER 20: KEY MANAGEMENT**

### **20.1 The Key Management Problem**

Keys are the secrets that protect everything else. Poor key management undermines even the strongest cryptography.

**Key Management Lifecycle**:
- Generation
- Distribution
- Storage
- Usage
- Rotation
- Backup
- Revocation
- Destruction

### **20.2 Key Distribution**

#### **20.2.1 Symmetric Key Distribution**

**Manual Pre-sharing**: Physically deliver keys (secure but not scalable)

**Key Distribution Center (KDC)** : As in Kerberos, trusted third party distributes session keys

**Public Key Techniques**: Use asymmetric crypto to exchange symmetric keys (hybrid encryption)

#### **20.2.2 Asymmetric Key Distribution**

**Certificates**: Bind identity to public key via CA signature

**Web of Trust**: Users sign each other's keys (PGP)

**Trust on First Use (TOFU)** : Accept key on first connection, warn if changes (SSH)

**DNS-based Authentication**: DANE (RFC 6698) uses DNSSEC to publish keys

### **20.3 Key Storage**

#### **20.3.1 Software Storage**

- Encrypted key files (password-protected)
- Key derivation from passwords (PBKDF2, scrypt, Argon2)
- Risks: Memory scraping, file system access

#### **20.3.2 Hardware Security Modules (HSMs)**

Physical devices designed to protect keys:

**Features**:
- Keys never leave HSM in plaintext
- Tamper-resistant/evident
- Cryptographic operations performed inside
- Audit logging
- High-performance crypto acceleration

**Use Cases**:
- Certificate Authorities (root keys)
- Payment processing (PCI DSS)
- Database encryption

#### **20.3.3 Trusted Platform Module (TPM)**

TPM is a low-cost HSM-like chip on many computers:

- Secure storage of platform measurements
- Key generation and storage
- Platform authentication
- Disk encryption key protection (BitLocker)

#### **20.3.4 Secure Enclaves**

Hardware-isolated execution environments (Intel SGX, ARM TrustZone):

- Code and data protected even from OS
- Remote attestation possible
- Use for confidential computing

### **20.4 Key Rotation**

**Why rotate keys**:
- Limit exposure if key compromised
- Reduce crypto-analysis material
- Compliance requirements
- Personnel changes

**Rotation strategies**:
- Time-based: New key every X days/months
- Volume-based: After encrypting certain amount of data
- Event-based: After personnel changes, security incidents

### **20.5 Key Escrow and Recovery**

**Key Escrow**: Third party holds copy of key for authorized access

- **Corporate**: Employee keys accessible to organization
- **Government**: Law enforcement access (controversial)

**Key Recovery**: Mechanisms to regain access when key lost

- Secret sharing: Split key among multiple parties
- Smart cards with PIN recovery
- Encrypted backups

### **20.6 Key Derivation Functions (KDFs)**

Convert source key material (password, shared secret) into cryptographic keys:

**Password-Based KDFs**:
- PBKDF2 (RFC 8018): Iterated HMAC
- scrypt: Memory-hard (resists GPU/ASIC attacks)
- Argon2: Winner of Password Hashing Competition

**HKDF (RFC 5869)** : Extract-then-expand for Diffie-Hellman output

---


## **CHAPTER 29: SECURE HARDWARE**

### **29.1 Trusted Platform Module (TPM)**

#### **29.1.1 Overview**

TPM is a dedicated microcontroller designed to secure hardware through integrated cryptographic keys.

**Specifications**:
- TPM 1.2 (2003)
- TPM 2.0 (2014, current)

#### **29.1.2 Capabilities**

- **Secure generation and storage of keys** (never leave TPM)
- **Platform integrity measurement**: Record boot process measurements in PCRs
- **Remote attestation**: Prove platform state to remote party
- **Sealing**: Bind data to specific platform state
- **Random number generation**
- **Limited cryptographic operations** (RSA, ECC, SHA, AES)

#### **29.1.3 Applications**

- **BitLocker**: Full disk encryption keys protected by TPM
- **Secure Boot**: Verify bootloader signatures
- **TPM-based smart cards**
- **VPN authentication**

### **29.2 Smart Cards**

#### **29.2.1 Description**

Credit-card sized devices with embedded chip:
- Secure microcontroller
- Tamper-resistant
- Runs Java Card or native OS

#### **29.2.2 Security Features**

- Physical tamper protection (mesh sensors, gluing)
- Logical security (access conditions, secure channels)
- Limited interface (reduces attack surface)
- PIN verification on-card

#### **29.2.3 Applications**

- EMV payment cards
- SIM cards (mobile authentication)
- PIV/CAC (US government IDs)
- ePassports

### **29.3 Hardware Security Modules (HSMs)**

#### **29.3.1 Overview**

High-end secure devices for enterprise key management:

- Network-attached (or PCIe card)
- FIPS 140-2/3 Level 3 or 4 certified
- Tamper-responsive (zeroize keys on tamper)
- High performance (hardware acceleration)

#### **29.3.2 Capabilities**

- Generate, store, manage keys throughout lifecycle
- Perform crypto operations inside HSM
- Audit logging
- Key backup and replication
- Multi-party authorization for sensitive operations

#### **29.3.3 Use Cases**

- **Certificate Authorities**: Protect root and intermediate keys
- **Payment HSMs**: PIN processing, transaction signing (PCI HSM)
- **Database encryption**: Master key protection
- **Code signing**: Protect software signing keys


## **CHAPTER 38: CRYPTOGRAPHIC ENGINEERING**

### **38.1 Implementation Principles**

**Correctness**: Implement specification exactly
**Security**: Constant-time, no side channels
**Performance**: Optimize for target platform
**Usability**: Safe APIs that are hard to misuse

### **38.2 Common Implementation Flaws**

- **Insufficient randomness**: Weak PRNG, predictable seeds
- **Timing leaks**: Branches on secrets, cache-timing
- **Padding oracle**: Leaking padding validity
- **Protocol downgrade**: Allowing weaker parameters
- **Certificate validation**: Skipping checks
- **Error handling**: Revealing too much

### **38.3 Cryptographic Libraries**

**High-level** (harder to misuse):
- libsodium (C)
- Google Tink (multi-language)
- NaCl (C)

**Low-level** (more flexibility):
- OpenSSL/LibreSSL
- BoringSSL
- mbedTLS

**Language-specific**:
- Java JCE
- .NET Cryptography
- Python cryptography, PyCryptodome

### **38.4 Testing and Verification**

- **Known-answer tests**: Verify against standard test vectors
- **Statistical tests**: Validate RNG output
- **Fuzzing**: Test with random inputs
- **Formal verification**: Prove implementation matches spec (HACL*, EverCrypt)
- **Side-channel analysis**: Test for timing leaks

### **38.5 Constant-Time Programming**

**Avoid**:
- Conditional branches based on secrets
- Table lookups with secret indices
- Variable-time instructions (division on some CPUs)

**Use**:
- Bitwise operations (select via masks)
- Conditional moves (cmov)
- Fixed execution path

---
