'use client';

import React, { useState } from 'react';
import { useTimeOff } from '@/hooks/useTimeOff';
import { Calendar, AlertTriangle, CloudOff, RefreshCw, Send } from 'lucide-react';

export default function EmployeeDashboard({ employeeId = 'emp-1' }) {
  const {
    balances,
    requests,
    isLoading,
    balancesStale,
    reconciliationError,
    submitRequest,
    isSubmitting,
    forceReconcile
  } = useTimeOff(employeeId);

  const [locationId, setLocationId] = useState('NYC');
  const [days, setDays] = useState(1);

  const handleSubmit = (e) => {
    e.preventDefault();
    submitRequest({ employeeId, locationId, days: Number(days) });
  };

  const filteredBalances = balances.filter((b) => b.employeeId === employeeId);
  const employeeRequests = requests.filter((r) => r.employeeId === employeeId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Employee Workspace</h2>
          <p className="text-sm text-gray-500">View balances and register leave requests</p>
        </div>
        {balancesStale && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 text-amber-800 rounded-full text-xs">
            <CloudOff className="w-3.5 h-3.5 animate-pulse" />
            <span>Stale View (Refreshing in background)</span>
          </div>
        )}
      </div>

      {reconciliationError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-red-800">Local Cache Mismatch Warning</h3>
            <p className="text-xs text-red-700 mt-1">{reconciliationError}</p>
            <button
              onClick={forceReconcile}
              className="mt-2.5 flex items-center gap-1.5 px-3 py-1 bg-red-600 text-white hover:bg-red-700 rounded text-xs font-semibold transition"
            >
              <RefreshCw className="w-3 h-3" /> Force Synchronize UI
            </button>
          </div>
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Leave Balance</h3>
        {isLoading && balances.length === 0 ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="h-24 bg-gray-100 rounded-lg animate-pulse"></div>
            <div className="h-24 bg-gray-100 rounded-lg animate-pulse"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredBalances.map((b) => (
              <div key={b.locationId} className="bg-white border p-4 rounded-lg shadow-sm relative overflow-hidden">
                <div className="text-xs font-bold text-gray-400 uppercase">{b.locationId} Location</div>
                <div className="text-3xl font-extrabold text-gray-900 mt-1">{b.balance} Days</div>
                <div className="text-[10px] text-gray-400 mt-2">
                  HCM Authoritative Node Update: {new Date(b.lastUpdated).toLocaleTimeString()}
                </div>
                <div className="absolute top-4 right-4 p-2 bg-blue-50 text-blue-600 rounded-full">
                  <Calendar className="w-5 h-5" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white border rounded-lg p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">File Time-Off Request</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Target Location</label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500"
              >
                {filteredBalances.map((b) => (
                  <option key={b.locationId} value={b.locationId}>
                    {b.locationId} ({b.balance} days left)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Duration (Days)</label>
              <input
                type="number"
                min="1"
                max="30"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || filteredBalances.length === 0}
            className="w-full bg-blue-600 text-white font-semibold py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50 transition flex items-center justify-center gap-2"
          >
            {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Submit Request
          </button>
        </form>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Request History</h3>
        <div className="bg-white border rounded-lg divide-y shadow-sm">
          {employeeRequests.length === 0 ? (
            <div className="p-4 text-center text-sm text-gray-400">No time off requests filed to date.</div>
          ) : (
            employeeRequests.map((req) => (
              <div key={req.id} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <div className="font-semibold text-gray-900">
                    {req.days} Day{req.days > 1 ? 's' : ''} in {req.locationId}
                  </div>
                  <div className="text-[10px] text-gray-400 mt-1">
                    Submitted: {new Date(req.timestamp).toLocaleDateString()} at {new Date(req.timestamp).toLocaleTimeString()}
                  </div>
                </div>
                <div>
                  {req.isOptimistic ? (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 animate-pulse border border-blue-200">
                      Optimistic Posting...
                    </span>
                  ) : req.status === 'pending' ? (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                      Awaiting approval
                    </span>
                  ) : req.status === 'approved' ? (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
                      Approved
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                      Denied / Canceled
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
