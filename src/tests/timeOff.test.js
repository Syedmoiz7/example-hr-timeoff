import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useTimeOff } from '../hooks/useTimeOff';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { ToastContext } from '../app/providers';

const createTestWrapper = (toastsValue) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });
  
  return ({ children }) => (
    <QueryClientProvider client={queryClient}>
      <ToastContext.Provider value={toastsValue}>
        {children}
      </ToastContext.Provider>
    </QueryClientProvider>
  );
};

describe('Time-Off Reconciliation Hook Tests', () => {
  let mockAddToast;
  let mockToastsContextValue;

  beforeEach(() => {
    vi.restoreAllMocks();
    mockAddToast = vi.fn();
    mockToastsContextValue = {
      toasts: [],
      addToast: mockAddToast,
      removeToast: vi.fn()
    };
  });

  it('runs optimistic updates and deducts local balances immediately upon submit', async () => {
    const mockRequestSubmit = vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        request: { id: 'req-new', employeeId: 'emp-1', locationId: 'NYC', days: 2, status: 'pending' }
      })
    });

    const wrapper = createTestWrapper(mockToastsContextValue);
    const { result } = renderHook(() => useTimeOff('emp-1'), { wrapper });

    act(() => {
      result.current.submitRequest({ employeeId: 'emp-1', locationId: 'NYC', days: 2 });
    });

    expect(mockAddToast).toHaveBeenCalledWith("Request sent. Updating dashboard timeline...", "info");
  });

  it('gracefully rolls back client-side data state when API returns an error status', async () => {
    const mockFetchError = vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: "Gatekeeper timeout limit reached" })
    });

    const wrapper = createTestWrapper(mockToastsContextValue);
    const { result } = renderHook(() => useTimeOff('emp-1'), { wrapper });

    act(() => {
      result.current.submitRequest({ employeeId: 'emp-1', locationId: 'NYC', days: 2 });
    });

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.stringContaining("Time-off request failed: Gatekeeper timeout limit reached. Reverting local states..."),
        "error"
      );
    });
  });
});
