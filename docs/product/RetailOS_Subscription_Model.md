# Retail OS V2 Subscription Model & Licensing

This document details the multi-tenant SaaS subscription operations, billing lifecycles, and technical enforcement of licensed modules via feature flags.

---

## 1. Tenant Provisioning & Setup Lifecycle

```text
[Provision Tenant] ──► Starter Plan (Free) ──► [Upgrade Action] ──► Growth/Pro Plan
        │                                                                │
        ▼                                                                ▼
   Active State ◄─────────────────────────────────────────────── Payment Successful
        │                                                                │
        ▼ (Payment Fails / Card Expired)                                 │
   Grace Period (5 Days)                                                 │
        │                                                                │
        ├─────────────────► [Retry Payment Success] ─────────────────────┘
        │
        ▼ (Grace Period Expires)
   SUSPENDED State (POS read-only, Sync frozen)
        │
        ▼ (Manager Cancel / Archive Action)
   ARCHIVED State (Soft deleted, DB kept for 90 days before purge)
```

1. **Self-Service Signup**: A new business owner creates a Tenant account. The tenant is instantly provisioned on the **Starter** plan.
2. **Upgrade/Payment Gateway**: Upgrades are handled via Stripe/Razorpay integrations. Once checkout completes, an webhook publishes `SubscriptionPurchased`, modifying the Tenant's licensed modules and plan tier.
3. **Billing Grace Period**: If a recurring charge fails, the tenant enters a 5-day grace period. In-app notifications warn the store manager. On day 6, the system transitions to `SUSPENDED` status.
4. **Cancellations & Downgrades**: Downgrades are scheduled for the end of the current billing cycle. Data exceeding new plan limits (e.g. extra store locations) are marked read-only, blocking edits.

---

## 2. Feature Gating & Runtime Entitlements
Entitlements are controlled by a central feature flagging configuration mapped to each tenant.

### A. Feature Flag Structure
Every tenant is associated with a list of active feature flags:
```json
{
  "tenantId": "c001c234-a1a1-4234-bbbb-000000000001",
  "planTier": "GROWTH",
  "features": {
    "pos": true,
    "inventory": true,
    "variants": true,
    "khata": true,
    "procurement": true,
    "multi_location": false,
    "gst_compliance": false
  },
  "overrides": {
    "whatsapp_reminders": true
  }
}
```

### B. Runtime Entitlement Enforcement
* **Frontend UI Gate**:
  The React and React Native apps use a `<ModuleGate>` component. If the flag is false, the component hides the UI link or renders an upgrade modal:
  ```tsx
  <ModuleGate permission="crm:khata_read" fallback={<UpgradePrompt module="Khata Credit" />}>
    <KhataDashboard />
  </ModuleGate>
  ```
* **API Security Gate**:
  The backend Fastify router runs a pre-handler hook checking entitlements and permissions. If a tenant on the Starter plan attempts to dispatch a `ReceiveStock` command targeting a multi-location, the API responds with `403 Forbidden`:
  ```typescript
  if (!request.tenant.features.multi_location && command.payload.locationCount > 1) {
    throw new EntitlementError("Multi-location requires Growth or Enterprise tier.");
  }
  ```

---

## 3. Tenant Isolation & Database Security Rules
To host over $100,000$ active stores on a shared database safely, strict logical isolation is implemented:
1. **Drizzle ORM Scoped Queries**: Every SELECT, UPDATE, and DELETE query constructed by backend services must explicitly append the tenant ID from the authenticated request context:
   ```typescript
   db.select().from(products).where(eq(products.tenantId, context.tenantId));
   ```
2. **Row-Level Security (RLS)**: If PostgreSQL direct queries are executed, RLS policies are enabled on all tables:
   ```sql
   ALTER TABLE products ENABLE ROW LEVEL SECURITY;
   CREATE POLICY tenant_isolation_policy ON products
     USING (tenant_id = current_setting('app.current_tenant_id'));
   ```
3. **Offline Sync Separation**: The mobile sync coordinator ensures that delta downloads (`/sync/pull`) filter records using the authenticated tenant ID verified from the client's JWT signature.
