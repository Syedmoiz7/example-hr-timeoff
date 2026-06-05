'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToasts } from '@/app/providers';
import { useState, useEffect } from 'react';

export function useTimeOff(employeeId = 'emp-1') {
  const queryClient = useQueryClient();
  const { addToast } = useToasts();
  const [reconciliationError, setReconciliationError] = useState(null);
  const [lastCheckedBalances, setLastCheckedBalances] = useState({});

  const { data: balances = [], isLoading: balancesLoading, isStale: balancesStale, refetch: refetchBalances } = useQuery({
    queryKey: ['balances'],
    queryFn: async () => {
      const res = await fetch('/api/hcm/balances');
      if (!res.ok) throw new Error('Could not retrieve active time off balances');
      return res.json();
    },
    refetchInterval: 15000
  });

  const { data: requests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ['requests'],
    queryFn: async () => {
      const res = await fetch('/api/hcm/requests');
      if (!res.ok) throw new Error('Could not retrieve existing time-off requests');
      return res.json();
    }
  });

  useEffect(() => {
    if (balances.length > 0 && requests.length > 0) {
      balances.forEach((b) => {
        if (b.employeeId !== employeeId) return;

        const previousStored = lastCheckedBalances[b.locationId];
        if (previousStored !== undefined && b.balance > previousStored) {
          addToast(`Your balance for ${b.locationId} was updated in the background. (+${b.balance - previousStored} days)`, 'success');
        }

        setLastCheckedBalances((prev) => ({ ...prev, [b.locationId]: b.balance }));
      });
    }
  }, [balances, requests, employeeId]);

  const submitRequestMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await fetch('/api/hcm/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'SUBMIT', ...payload })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Server mutation rejected request');
      }
      return res.json();
    },
    onMutate: async (newRequest) => {
      await queryClient.cancelQueries({ queryKey: ['balances'] });
      await queryClient.cancelQueries({ queryKey: ['requests'] });

      const prevBalances = queryClient.getQueryData(['balances']);
      const prevRequests = queryClient.getQueryData(['requests']);

      queryClient.setQueryData(['balances'], (old) => {
        if (!old) return [];
        return old.map((b) => {
          if (b.employeeId === newRequest.employeeId && b.locationId === newRequest.locationId) {
            return { ...b, balance: b.balance - newRequest.days };
          }
          return b;
        });
      });

      queryClient.setQueryData(['requests'], (old) => {
        const list = old ? [...old] : [];
        return [
          ...list,
          {
            id: `optimistic-${Date.now()}`,
            ...newRequest,
            status: 'pending',
            timestamp: new Date().toISOString(),
            isOptimistic: true
          }
        ];
      });

      addToast("Request sent. Updating dashboard timeline...", "info");

      return { prevBalances, prevRequests };
    },
    onError: (err, newRequest, context) => {
      if (context?.prevBalances) queryClient.setQueryData(['balances'], context.prevBalances);
      if (context?.prevRequests) queryClient.setQueryData(['requests'], context.prevRequests);
      
      addToast(`Time-off request failed: ${err.message}. Reverting local states...`, "error");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['balances'] });
      queryClient.invalidateQueries({ queryKey: ['requests'] });
    },
    onSuccess: () => {
      addToast("Time-off request accepted by HCM system.", "success");
    }
  });

  const actionRequestMutation = useMutation({
    mutationFn: async ({ id, action }) => {
      const res = await fetch('/api/hcm/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, id })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Could not update request status');
      }
      return res.json();
    },
    onMutate: async ({ id, action }) => {
      await queryClient.cancelQueries({ queryKey: ['requests'] });
      const prevRequests = queryClient.getQueryData(['requests']);

      queryClient.setQueryData(['requests'], (old) => {
        if (!old) return [];
        return old.map((r) => (r.id === id ? { ...r, status: action === 'APPROVE' ? 'approved' : 'denied' } : r));
      });

      return { prevRequests };
    },
    onError: (err, vars, context) => {
      if (context?.prevRequests) queryClient.setQueryData(['requests'], context.prevRequests);
      addToast(`Approval workflow failed: ${err.message}`, "error");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['balances'] });
      queryClient.invalidateQueries({ queryKey: ['requests'] });
    }
  });

  return {
    balances,
    requests,
    isLoading: balancesLoading || requestsLoading,
    balancesStale,
    reconciliationError,
    submitRequest: submitRequestMutation.mutate,
    isSubmitting: submitRequestMutation.isPending,
    actionRequest: actionRequestMutation.mutate,
    isActioning: actionRequestMutation.isPending,
    forceReconcile: () => {
      setReconciliationError(null);
      refetchBalances();
      addToast("Reconciliation triggered. Refreshing direct node endpoints.", "info");
    }
  };
}
