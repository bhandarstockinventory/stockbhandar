# Retail OS V2 Commercial Plans

This document defines the commercial plans, packaging, module licensing, and system quotas for Retail OS V2.

---

## 1. Commercial Plans Definition
Retail OS V2 is monetized via a tiered subscription model billed at the Tenant level.

| Parameter | Starter Plan | Growth Plan | Enterprise Plan |
| :--- | :--- | :--- | :--- |
| **Pricing** | **Free (₹0 / Month)** | **₹499 / Month** (Billed Annually) | **₹999 / Month** (Billed Annually) |
| **Locations Limit** | 1 (Store/Warehouse combined) | Up to 3 | Unlimited |
| **User Seats Limit** | 2 Users | Up to 5 Users | Unlimited |
| **Monthly Transactions**| Up to 1,000 receipts | Up to 10,000 receipts | Unlimited |
| **Storage / Cloud Sync** | Up to 2,000 products | Up to 20,000 products | Unlimited |
| **Offline Mode** | Yes | Yes | Yes |
| **Support SLA** | Community | Email & Chat (24 hr SLA) | Dedicated Manager (2 hr SLA) |

---

## 2. Module Availability Matrix
Different subscription plans dynamically gate frontend UI segments and API command routes.

| Bounded Context | Module / Feature | Starter | Growth | Enterprise |
| :--- | :--- | :---: | :---: | :---: |
| **Store Operations** | Core POS Checkout | ✔ | ✔ | ✔ |
| **Store Operations** | Shift drawer tracking | ✔ | ✔ | ✔ |
| **Store Operations** | Receipt Printing | ✔ | ✔ | ✔ |
| **Management Suite** | Core Inventory Control | ✔ | ✔ | ✔ |
| **Management Suite** | Product Variants | ✘ | ✔ | ✔ |
| **Management Suite** | Barcode Label Generation| ✘ | ✔ | ✔ |
| **Management Suite** | Customer CRM & Khata | ✘ | ✔ | ✔ |
| **Management Suite** | Procurement & POs | ✘ | ✔ | ✔ |
| **Management Suite** | Multi-Warehouse WMS | ✘ | ✘ | ✔ |
| **Management Suite** | Indian GST Compliance | ✘ | ✘ | ✔ |
| **Management Suite** | GSTR Reports & Tally XML | ✘ | ✘ | ✔ |
| **Management Suite** | Expenses Management | ✘ | ✔ | ✔ |
| **Management Suite** | Advanced Dashboards | ✘ | ✘ | ✔ |
| **Platform Context** | Multi-Store/Tenant view | ✘ | ✘ | ✔ |
| **Platform Context** | Custom API Access | ✘ | ✘ | ✔ |

---

## 3. Quota Enforcement Logic
1. **Soft Quotas**: If a tenant exceeds their monthly transaction limit on the **Starter** plan, they are not locked out of billing immediately (to avoid interrupting business operations). Instead, they receive prominent in-app warnings, and sync is paused after a 5-day grace period unless they upgrade.
2. **Hard Quotas**: Creating locations or user seats beyond the plan limit is blocked at the database and API validation levels.
3. **Billing Overrides**: Platform administrators can grant manual overrides or custom add-on licenses (e.g., adding WhatsApp billing to the Growth plan for an extra $₹299/\text{month}$) via the Super Admin platform.
