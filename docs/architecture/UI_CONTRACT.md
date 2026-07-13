# Retail OS V2 UI Contract

This contract defines the non-negotiable boundaries for the frontend presentation layer. All frontend developers (web dashboard, mobile app) must strictly adhere to these rules. Any UI implementation violating this contract is considered incorrect and will be rejected at code review.

---

## 1. UI Developer Bounds

### A. The UI MAY
1. **Dispatch Commands**: Construct a Command envelope and dispatch it to the `CommandBus` to request a write operation:
   ```typescript
   commandBus.dispatch({
     type: 'CompleteSaleCommand',
     payload: { saleId, payments, items }
   });
   ```
2. **Execute Queries**: Dispatch query objects to fetch read models and projections:
   ```typescript
   const products = queryBus.execute({
     type: 'SearchProductsQuery',
     params: { query: 'milk' }
   });
   ```
3. **Subscribe to Projections**: Use hooks (e.g., TanStack Query or Zustand selectors) to listen to state changes and trigger reactive rendering.
4. **Show Loading Indicators**: Handle asynchronous request delays by displaying loaders, skeletons, or spinners.
5. **Show Validation Errors**: Format Zod-defined API or local form validation failures and display them to the user.
6. **Show Notifications**: Trigger local notifications or toasts in response to command feedback or system events (e.g., "Invoice Printed").

### B. The UI MAY NOT
1. **Call Repositories Directly**: Under no circumstances should a React Component imports a repository instance or calls a repository save/find method.
   - *Incorrect*: `productRepository.save(newProduct)`
   - *Correct*: `commandBus.dispatch({ type: 'CreateProduct', payload: newProduct })`
2. **Mutate Domain Aggregates**: The UI must not directly modify properties on domain objects. Changes must occur inside Command Handlers.
3. **Access Databases Directly**: No direct SQLite, Dexie, IndexedDB or raw SQL operations are permitted within the UI components.
4. **Calculate Business Rules**: Core math (such as item tax amounts, CGST/SGST splits, wholesale discounts, or profit margins) must **never** be written in React components. All calculations are executed inside Domain Aggregates or Domain Services. The UI simply renders calculated values returned from queries.
5. **Call the Sync Engine Directly**: The UI must not trigger background sync threads or force synchronization loops directly. These are managed asynchronously by the background coordinator.
6. **Publish Events**: The UI must not construct or emit domain/integration events. Events are generated exclusively by aggregates during state mutations.
