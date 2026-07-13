# ADR-003: V2 Technology Stack Freeze

## Status
Accepted

## Context
As the Retail OS platform matures into V2, we are establishing a comprehensive Web Dashboard and moving away from a disjointed ecosystem. To ensure long-term scalability, type safety, and maintainability, we must prevent the codebase from gradually accumulating multiple solutions for the same problem over the next several years.

## Decision
We have established a single approved technology list for the V2 Frontend Web Architecture. From this point forward, new dependencies should only be introduced with an explicit architectural decision (ADR).

### Approved Stack:
- **Routing**: [TanStack Router](https://tanstack.com/router) (Code-based routes). Chosen for superior type safety, nested layouts, search parameter typing, and deep integrations with TanStack Query.
- **Data Fetching & Cache**: [TanStack Query](https://tanstack.com/query). Chosen for robust caching, refetching, and state management of server/local database data. Business data never lives in global state.
- **State Management**: [Zustand](https://github.com/pmndrs/zustand). Chosen for UI and Workspace state (current business, store, warehouse, notifications, command palette). React Context is reserved purely for global generic concerns like Theme.
- **Forms**: [React Hook Form](https://react-hook-form.com/).
- **Validation**: [Zod](https://zod.dev/).
- **UI Framework**: [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/).
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/blog/tailwindcss-v4).
- **Icons**: [Lucide React](https://lucide.dev/).
- **Charts**: [Recharts](https://recharts.org/) / [Tremor](https://tremor.so/).
- **Tables**: [TanStack Table](https://tanstack.com/table).
- **Virtualization**: [TanStack Virtual](https://tanstack.com/virtual).

## Consequences
- Every new feature and screen must conform to these libraries.
- Standard React Context is actively discouraged for state management.
- We will not use Redux or file-based routing.
- This creates a highly coherent, predictably structured codebase allowing rapid scaling of modules.
