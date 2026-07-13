# Feature Matrix

This matrix represents the current functional state of each business capability.

| Feature | UI Page | Command Bus | Aggregate | Repo Layer | Projections | Sync Engine | Status | Confidence |
|---|---|---|---|---|---|---|---|---|
| **Product Creation** | âœ… | âœ… (Bypassed) | âœ… | âŒ (Backend throws) | âŒ (Mismatched event) | âŒ (Mismatched type) | **Broken** | 100% |
| **Stock Adjust** | âŒ (Missing) | âœ… | âœ… | âŒ (Pg lacks save) | âœ… | âŒ (No handler) | **Broken** | 100% |
| **Receive Stock** | âœ… (GRN) | âœ… (Bypassed) | âœ… (Bypassed) | âŒ (Pg lacks save) | âœ… | âŒ (No handler) | **Broken** | 100% |
| **POS Checkout** | âœ… (POS) | âœ… (Bypassed) | âŒ (Stale tests) | âŒ (Backend throws) | âœ… | âŒ (Fake Sync) | **Broken** | 100% |
| **Customer Create** | âœ… | âœ… | âœ… | âœ… | âœ… | âœ… | **PASS** | 100% |
| **Stock Count** | âŒ (Coming soon) | âŒ | âŒ | âŒ | âŒ | âŒ | **Missing** | 100% |
| **Stock Transfer** | âŒ | âŒ | âŒ | âŒ | âŒ | âŒ | **Missing** | 100% |
| **Supplier Admin** | âŒ | âŒ | âœ… (Direct) | âœ… | âŒ | âŒ | **Broken** | 100% |
| **Reports Summary**| âŒ (Coming soon) | âŒ | âŒ | âœ… | âœ… | âŒ | **Missing** | 100% |
| **Settings Profile**| âŒ (Coming soon) | âŒ | âœ… | âœ… | âŒ | âŒ | **Missing** | 100% |
