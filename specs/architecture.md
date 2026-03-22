# Custom POS - Architecture Specification

## Overview
This document outlines the architecture for the 20-day "fastest billing + simplest inventory" MVP of the Custom POS software. The system is explicitly designed to provide instantaneous, offline-capable billing for Android devices and Windows machines (via PWA) while maintaining robust, enterprise-scale backend synchronization for the Indian market.

## Core Stack
- **Frontend App**: React Native (via Expo)
  - Native builds for Android (`.apk`/`.aab`)
  - Progressive Web App (PWA) builds for Windows Desktop
- **Backend API**: Node.js (NestJS or Express) hosted on **Railway**
- **Cloud Database (Master)**: PostgreSQL (Supabase / Neon / Managed DB)
- **Local Database (Client)**: SQLite (WatermelonDB or RxDB) for true 0ms latency processing.

## Offline-First Architecture Workflow
1. **Local Writes**: When a shop owner generates a bill, the transaction is immediately saved to the local SQLite database.
2. **Instant Output**: Thermal printers (ESC/POS) print the bill via Bluetooth or USB locally without waiting for internet or cloud confirmation.
3. **Queue Creation**: A background sync log event is appended to the local device's offline queue.
4. **Cloud Synchronization**: As soon as the device detects a stable Wi-Fi or 4G connection, a continuous sync engine pushes the queued transactions to the Node.js backend hosted securely on **Railway**.
5. **Data Consolidation**: The Railway backend receives the batch, resolves any potential conflicts, and stores it reliably in the central PostgreSQL database.

## Cost & Hosting Strategy (Phase 1)
- **Target Budget**: ~₹1,000 - ₹2,700/mo for the first 1,000 users.
- **Compute (Railway)**: Auto-scaling Node container. Easy CI/CD via GitHub without heavy DevOps overhead.
- **Database**: Supabase/Neon Free tier or base Managed PostgreSQL. 
- *Note: As the user base grows Pan-India (10,000+), the compute layer on Railway will gracefully scale or migrate to dedicated AWS infrastructure.*

## External Hardware Integrations
- **Scanner**: Interfaced entirely via keyboard input/HID mode. No low-level driver mapping required, resulting in instant scanning.
- **Printer**: Interfaced via ESC/POS raw protocol via Bluetooth or USB.

---
*Created based on the constraints from AGENTS.md to aggressively optimize for a 20-day MVP deployment speed while permanently protecting enterprise data integrity.*
