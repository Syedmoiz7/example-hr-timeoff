import React from 'react';
import EmployeeDashboard from '@/components/EmployeeDashboard';
import ManagerDashboard from '@/components/ManagerDashboard';
import ToastNotification from '@/components/ToastNotification';
import { Providers, ToastContext } from '@/app/providers';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

function buildMockQueryClient(queryKey, mockData) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } }
  });
  client.setQueryData(queryKey, mockData);
  return client;
}

export default {
  title: 'Modules/Time-Off Platform States',
  decorators: [
    (Story) => (
      <div className="p-8 max-w-4xl mx-auto bg-gray-50 border rounded-lg shadow">
        <Story />
      </div>
    )
  ]
};

export const EmployeeBaselineView = () => {
  const qc = buildMockQueryClient(['balances'], [
    { employeeId: 'emp-1', locationId: 'NYC', balance: 15, lastUpdated: new Date().toISOString() },
    { employeeId: 'emp-1', locationId: 'LON', balance: 8, lastUpdated: new Date().toISOString() }
  ]);
  qc.setQueryData(['requests'], []);

  return (
    <QueryClientProvider client={qc}>
      <ToastContext.Provider value={{ toasts: [], addToast: () => {}, removeToast: () => {} }}>
        <EmployeeDashboard employeeId="emp-1" />
      </ToastContext.Provider>
    </QueryClientProvider>
  );
};

export const StaleDataIndicator = () => {
  const qc = buildMockQueryClient(['balances'], [
    { employeeId: 'emp-1', locationId: 'NYC', balance: 10, lastUpdated: new Date(Date.now() - 360000).toISOString() }
  ]);
  qc.setQueryData(['requests'], []);

  return (
    <QueryClientProvider client={qc}>
      <ToastContext.Provider value={{ toasts: [], addToast: () => {}, removeToast: () => {} }}>
        <EmployeeDashboard employeeId="emp-1" balancesStale={true} />
      </ToastContext.Provider>
    </QueryClientProvider>
  );
};

export const OptimisticPendingRequest = () => {
  const qc = buildMockQueryClient(['balances'], [
    { employeeId: 'emp-1', locationId: 'NYC', balance: 11, lastUpdated: new Date().toISOString() }
  ]);
  qc.setQueryData(['requests'], [
    {
      id: 'opt-req-123',
      employeeId: 'emp-1',
      locationId: 'NYC',
      days: 4,
      status: 'pending',
      timestamp: new Date().toISOString(),
      isOptimistic: true
    }
  ]);

  return (
    <QueryClientProvider client={qc}>
      <ToastContext.Provider value={{ toasts: [], addToast: () => {}, removeToast: () => {} }}>
        <EmployeeDashboard employeeId="emp-1" />
      </ToastContext.Provider>
    </QueryClientProvider>
  );
};

export const ReconciliationMismatchWarning = () => {
  const qc = buildMockQueryClient(['balances'], [
    { employeeId: 'emp-1', locationId: 'NYC', balance: 99, lastUpdated: new Date().toISOString() }
  ]);
  qc.setQueryData(['requests'], [
    { id: 'req-1', employeeId: 'emp-1', locationId: 'NYC', days: 2, status: 'pending', timestamp: new Date().toISOString() }
  ]);

  return (
    <QueryClientProvider client={qc}>
      <ToastContext.Provider value={{ toasts: [], addToast: () => {}, removeToast: () => {} }}>
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-red-800">Local Cache Mismatch Warning</h3>
            <p className="text-xs text-red-700 mt-1">
              Authoritative values from the HCM system do not align with internal updates. Expected balance was 13 days, but server reported 99 days.
            </p>
          </div>
          <EmployeeDashboard employeeId="emp-1" />
        </div>
      </ToastContext.Provider>
    </QueryClientProvider>
  );
};

export const RollbackWarningToast = () => {
  const mockToasts = [
    { id: 'rollback-toast', message: 'Time-off request failed: Mutation failed (Simulated Gateway Error). Changes reverted.', type: 'error' }
  ];

  return (
    <ToastContext.Provider value={{ toasts: mockToasts, addToast: () => {}, removeToast: () => {} }}>
      <ToastNotification />
    </ToastContext.Provider>
  );
};

export const ManagerWorkflowApprovals = () => {
  const qc = buildMockQueryClient(['balances'], [
    { employeeId: 'emp-1', locationId: 'NYC', balance: 3, lastUpdated: new Date().toISOString() }
  ]);
  qc.setQueryData(['requests'], [
    { id: 'req-man-1', employeeId: 'emp-1', locationId: 'NYC', days: 5, status: 'pending', timestamp: new Date().toISOString() }
  ]);

  return (
    <QueryClientProvider client={qc}>
      <ToastContext.Provider value={{ toasts: [], addToast: () => {}, removeToast: () => {} }}>
        <ManagerDashboard />
      </QueryClientProvider>
    </QueryClientProvider>
  );
};
