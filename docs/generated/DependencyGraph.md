# Monorepo Bounded Context Dependency Graph Report

*Generated automatically on: 2026-07-13T21:29:10.018Z*

## 1. Circular Dependencies

🟢 **PASS**: No cyclic package dependency loops found.

## 2. Layer Violation Checks

🟢 **PASS**: Layer architecture direction is fully respected.

## 3. Package Import Registry

| Package | Imports From |
| :--- | :--- |
| **@app/catalog** | @app/platform, @app/shared, @app/events |
| **@app/crm** | @app/platform |
| **@app/database** | *None* |
| **@app/events** | *None* |
| **@app/identity** | @app/platform, @app/shared |
| **@app/integration** | @app/platform, @app/shared |
| **@app/inventory** | @app/platform, @app/shared, @app/events, @app/integration |
| **@app/local-db** | @app/platform |
| **@app/master-data** | *None* |
| **@app/platform** | @app/shared |
| **@app/procurement** | @app/platform, @app/shared, @app/integration |
| **@app/repositories** | @app/platform, @app/database, @app/crm, @app/inventory, @app/catalog, @app/sales, @app/identity, @app/shared |
| **@app/saas** | @app/shared, @app/platform |
| **@app/sales** | @app/platform, @app/pricing, @app/tax |
| **@app/shared** | *None* |
| **@app/sync** | @app/shared, @app/platform |
| **@app/ui** | *None* |
| **@app/validation** | *None* |
