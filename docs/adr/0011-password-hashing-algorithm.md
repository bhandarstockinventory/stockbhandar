# ADR-0011: Password Hashing Algorithm Selection for Cross-Runtime Compatibility

**Date**: 2026-07-13

## Status
Accepted

**Context/Scope**: Platform Security Services (`IPasswordHasher`)

## Context
A commercial Retail OS requires secure password and credential storage. Modern cryptographic recommendations favor memory-hard algorithms like Argon2id or bcrypt to mitigate brute-force and GPU-accelerated dictionary attacks. However, the Retail OS must run across multiple target environments:
1. **Cloud / Server-side**: Running on Node.js (with full access to native binding libraries or WASM).
2. **Client-side / Browser**: Running on Chrome/Firefox for offline local databases.
3. **Mobile-side**: Running on React Native (Android first) for terminal checkout devices.

Importing native modules or large WebAssembly binaries (like compiled Argon2 libraries) inside mobile and browser bundles increases bundle size, degrades startup time, and introduces compilation friction across different execution contexts.

## Decision
We will define an infrastructure-agnostic `IPasswordHasher` contract in the platform layer. The default implementation provided out-of-the-box will be `Pbkdf2PasswordHasher` using standard Web Crypto APIs (`globalThis.crypto.subtle`), configured with:
* **Algorithm**: PBKDF2
* **Hash function**: SHA-256
* **Salt size**: 16 bytes (randomly generated via `getRandomValues`)
* **Iterations**: 100,000

This contract allows server deployments (e.g. services/api) to swap the provider with an Argon2id-based implementation (e.g. via `argon2` npm bindings) transparently without changing client interface boundaries.

## Rationale
* **Zero Dependency**: Web Crypto (`globalThis.crypto.subtle`) is built into Node 18+, modern browsers, and React Native platforms.
* **Security Standards**: PBKDF2 is recognized by NIST (SP 800-132) and OWASP as an acceptable standard when configured with sufficient iterations.
* **Decoupling**: Defining `IPasswordHasher` prevents business modules from depending on any specific cryptographic provider.

## Consequences
* **Positive**: Unified codebase runs seamlessly in both online API servers and offline mobile/web checkouts. Zero native linking issues in React Native.
* **Negative**: PBKDF2 is less resistant to GPU-accelerated brute-force attacks than Argon2id.
* **Mitigation**: The API gateway/server-side configuration can override the dependency injection registration to use an Argon2id implementation for cloud-managed users.
