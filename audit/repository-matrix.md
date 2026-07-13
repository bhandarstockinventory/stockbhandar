# Repository Matrix

Comparison of Postgres (Online) vs Dexie (Offline) Repository capabilities.

| Package / Repository | Postgres CRUD | Postgres Tx | Postgres Indexes | Dexie CRUD | Dexie Tx | Dexie Indexes | Status |
|---|---|---|---|---|---|---|---|
| **Product** | âŒ (Throws save) | âœ… | âœ… | âœ… (Bypassed) | âœ… | âœ… | **Broken** |
| **Sale** | âŒ (Throws save) | âœ… | âœ… | âœ… (Bypassed) | âœ… | âœ… | **Broken** |
| **Inventory** | âŒ (Pg lacks save) | âœ… | âœ… | âœ… (Bypassed) | âœ… | âœ… | **Broken** |
| **Customer** | âœ… | âœ… | âœ… | âœ… | âœ… | âœ… | **PASS** |
| **Supplier** | âœ… | âœ… | âŒ | âŒ | âŒ | âŒ | **Broken** |
| **Settings** | âœ… | âœ… | âŒ | âŒ | âŒ | âŒ | **Broken** |
| **TaxRate** | âœ… | âœ… | âŒ | âŒ | âŒ | âŒ | **Broken** |
| **PriceList** | âœ… | âœ… | âŒ | âŒ | âŒ | âŒ | **Broken** |
