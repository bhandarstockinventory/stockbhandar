# Offline Matrix

Verification of capabilities during network disconnection.

| Capability | Offline Action | Offline State | Reconnection Sync | Status | Details |
|---|---|---|---|---|---|
| **POS Search** | Search products | Local lookup | N/A | **Broken** | Mismatched event types leave the local catalog empty, returning no results. |
| **Create Product** | Add product form | Saves locally | âŒ Fails to sync | **Partial** | Writes to local DB, but sync never propagates to Postgres. |
| **Checkout** | Complete sale | Saves locally | âŒ Fails to sync | **Partial** | Writes to local DB, but sync never propagates to Postgres. |
| **Stock Adjust** | Adjust stock level | Saves locally | âŒ Fails to sync | **Partial** | Writes to local DB, but sync never propagates to Postgres. |
| **Customer Management**| Add/Edit customer | Saves locally | âœ… Syncs successfully | **PASS** | Correctly uses the command bus, event outbox, and real sync engine. |
