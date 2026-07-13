# Sync Matrix

Audit of the Client-Server Sync Replication loop.

| Action | Client State | HTTP Request | Backend DB State | Status | Evidence / Details |
|---|---|---|---|---|---|
| **Offline Create Product** | Saves to `db.products` | Bypassed | Ignored | **Broken** | Client uses fake sync engine; Backend ignores `CatalogProduct` aggregate events. |
| **Offline Create Sale** | Saves to `db.sales` | Bypassed | Ignored | **Broken** | Client uses fake sync engine; Bypasses outbox events entirely. |
| **Offline Adjust Stock** | Saves to `db.inventory_movements`| Bypassed | Ignored | **Broken** | Client uses fake sync engine; Backend lacks handlers for inventory sync. |
| **Reconnect Pull** | Not implemented | âŒ | âŒ | **Broken** | `triggerInboundSync` is an empty scaffold method. |
| **Conflict Resolution** | Not implemented | âŒ | âŒ | **Broken** | `handleConflict` is an empty scaffold method. |
| **Idempotency Checks** | Checked in sync | âœ… | âœ… | **PASS** | Event store insert checks for unique primary key (idempotency). |
