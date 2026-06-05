# Technical Requirements Document (TRD)
## Project: ExampleHR Time-Off Microservice Frontend
**Author:** Syed  
**Status:** Complete Implementation Spec  

---

## 1. Executive Summary & Core Challenges
The primary objective of this microservice frontend is to bridge the state discrepancy between ExampleHR's user interface and an external Human Capital Management (HCM) system of record. We identify three architectural tensions:
* **The Asymmetry of Control:** The HCM system can mutate balances independently of ExampleHR (e.g., anniversary rewards or managers approving requests through other channels).
* **The Latency Trap:** Real-time reads/writes on single-cell dimensions are authoritative but introduce network delay, harming the user's perception of interface responsiveness.
* **The Silently-Wrong Hazard:** API gateways can return HTTP 200 codes but provide stale, corrupted, or inconsistent data payloads.

---

## 2. Alternatives Considered

### Option A: Pure Pessimistic State Management
Every UI action triggers a blocking loader. No balance is decremented locally until the HCM database transaction completes.
* **Verdict:** *Rejected.* While safe, this results in high latency and a laggy user experience, making the UI feel sluggish.

### Option B: Pure Client-Driven Redux/Zustand State
Manage balances on the client side using a state store, periodically syncing with the server.
* **Verdict:** *Rejected.* This approach duplicates database logic on the client, is prone to synchronization errors, and lacks standard recovery handlers for network failures.

### Option C: Declarative Query Cache with Optimistic Mutations (Chosen)
Leverage **TanStack Query (React Query)** to handle caching, background state revalidation, optimistic local rollbacks, and clear visual state tracking.
* **Verdict:** *Adopted.* This architecture provides immediate feedback to users while maintaining a structured rollback sequence on mutation failure.

---

## 3. Deep Dive: Architectural Strategies

### A. Optimistic Updates vs. Pessimistic Fallbacks
When an employee submits a request, our custom hook `useTimeOff` intercepts the request:
1. It pauses outgoing queries to prevent race conditions from overwriting local state.
2. It snapshots the current active queries.
3. It optimistically alters the query cache directly—decrementing the balance and injecting a temporary request record into the history timeline flagged as `isOptimistic: true`.
4. If the server transaction fails or times out, the `onError` hook uses structural cloning to restore the exact state snapshot, and triggers a toast warning to notify the user.

### B. Cache Invalidation & Polling Strategy
* **Direct Reads:** When the manager opens an approval card, we fetch the specific employee’s location balance directly (`/api/hcm/balances?employeeId=X&locationId=Y`) rather than relying on cached lists, ensuring accurate data at the moment of decision-making.
* **Background Syncing:** The app polls the batch endpoint every 15 seconds. If the background refetch detects a balance change (such as an anniversary bonus), the UI updates dynamically and notifies the user with a notification toast.

### C. Reconciling Background Refresh with In-Flight User Actions
To prevent a background balance sync from overwriting an in-flight optimistic update:
1. We cancel outgoing queries before mutating client-side states.
2. Query keys are divided into discrete scopes (`['balances']`, `['requests']`).
3. While a mutation is pending, background revalidation checks are paused. They resume and sync with the authoritative server values only after the mutation resolves.

### D. Component Tree Mapping & Hook Isolation
Our state boundaries are structured cleanly to prevent unnecessary re-renders:
Providers (QueryClient & Global Toast Context) └── Workspace Layout (API Simulator Configuration & Reset Controls) ├── EmployeeDashboard (useTimeOff Hook - Optimistic Form & Stale Balance Indicators) └── ManagerDashboard (useTimeOff Hook - Direct Balance Context & Review Queue)

---

---

## 4. Testing & Regression Strategy
To ensure the system remains reliable and robust for future contributors, we implement a multi-layered testing strategy:

1. **Integration Tests (`src/tests/timeOff.test.js`):** These mock the network layer to test state transitions, verify that optimistic updates occur instantly, and confirm that the UI rolls back safely if the server returns an error.
2. **Visual States & Interaction Testing (`src/stories/`):** Storybook handles visual validation for the complex UI states:
   * `stale-data` warnings.
   * `optimistic-pending` animations.
   * `rollback-on-failure` alerts.
   * `anniversary-refresh` updates.
   * `insufficient-balance` errors.

This dual testing setup ensures that visual changes and complex business logic are both verified automatically.
