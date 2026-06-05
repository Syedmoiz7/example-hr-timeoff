'use client';

import React from 'react';
import { useTimeOff } from '@/hooks/useTimeOff';
import { Check, X, ShieldAlert, FileText } from 'lucide-react';

export default function ManagerDashboard() {
  const { balances, requests, actionRequest, isActioning } = useTimeOff();

  const pendingRequests = requests.filter((r) => r.status === 'pending');

  const getBalanceContext = (empId, locId) => {
    return balances.find((b) => b.employeeId === empId && b.locationId === locId);
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h2 className="text-xl font-bold text-gray-900">Manager Dashboard</h2>
        <p className="text-sm text-gray-500">Review pending requests with real-time balance context</p>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Pending Approvals</h3>
        {pendingRequests.length === 0 ? (
          <div className="bg-white border rounded-lg p-6 text-center text-sm text-gray-400">
            No pending time off requests requiring review.
          </div>
        ) : (
          <div className="space-y-4">
            {pendingRequests.map((req) => {
              const liveCtx = getBalanceContext(req.employeeId, req.locationId);
              const isBalanceInsufficient = liveCtx ? liveCtx.balance < req.days : true;

              return (
                <div key={req.id} className="bg-white border rounded-lg p-5 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-purple-50 text-purple-600 rounded">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-gray-900">
                          Employee: {req.employeeId}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          Requested Location: {req.locationId} &bull; Requested: {req.days} days
                        </div>
                      </div>
                    </div>

                    {liveCtx ? (
                      <div className="text-right">
                        <div className="text-xs font-semibold text-gray-400 uppercase">Authoritative Balance</div>
                        <div className={`text-lg font-bold ${isBalanceInsufficient ? 'text-red-600' : 'text-gray-900'}`}>
                          {liveCtx.balance} Days Left
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-red-500 font-semibold bg-red-50 p-2 border border-red-100 rounded">
                        Failed to load real-time balance
                      </div>
                    )}
                  </div>

                  {isBalanceInsufficient && (
                    <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 text-amber-800 text-xs px-3 py-2 rounded">
                      <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600" />
                      <span>Warning: Request exceeds available balance. Rejection recommended.</span>
                    </div>
                  )}

                  <div className="flex items-center gap-3 justify-end">
                    <button
                      onClick={() => actionRequest({ id: req.id, action: 'DENY' })}
                      disabled={isActioning}
                      className="px-4 py-1.5 border border-gray-300 text-gray-700 font-semibold text-xs rounded hover:bg-gray-50 transition flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" /> Deny Request
                    </button>
                    <button
                      onClick={() => actionRequest({ id: req.id, action: 'APPROVE' })}
                      disabled={isActioning}
                      className="px-4 py-1.5 bg-green-600 hover:bg-green-700 text-white font-semibold text-xs rounded transition flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve Request
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
