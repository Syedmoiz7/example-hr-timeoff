# ExampleHR Time-Off Portal

**GitHub Repository URL:** https://github.com/Syedmoiz7/example-hr-timeoff.git

This system manages employee time-off requests, reconciles local cache states with an external Human Capital Management (HCM) system, and uses optimistic updates with automatic rollbacks for a responsive user experience.

---

## 1. Local Environment Requirements

- **Node.js**: v18.17.0 or higher
- **npm**: v9.0.0 or higher

---

## 2. Quick-Start Setup

```bash
# 1. Install all dependencies matching project peer settings
npm install --legacy-peer-deps

# 2. Launch the Next.js local development server
npm run dev
Open http://localhost:3000 in your web browser to access the dashboard.

# 3. Run the Automated Test Suite
To verify our state engines, background polling, and rollback safety rules:
npm run test:run

# 4. Run Storybook Isolated Environment
Storybook contains interactive stories representing each core state of the application: loading, stale, optimistic-pending, rolled-back, and background refresh.
npm run storybook
Open http://localhost:6006 to explore the visual edge cases.

# 5. Architectural Overview
Data Layer: Next.js App Router API Route Handlers under /src/app/api/hcm/.

State Management: TanStack Query (React Query) manages asynchronous state transitions, automatic cache invalidation, and optimistic state rollbacks.

Component Framework: Tailwind CSS and Lucide React icons provide a clean, accessible workspace UI.

Testing Engine: Vitest and React Testing Library run automated unit and integration tests.
```
