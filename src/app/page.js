'use client';

import React, { useState } from 'react';
import { Providers } from './providers';
import EmployeeDashboard from '@/components/EmployeeDashboard';
import ManagerDashboard from '@/components/ManagerDashboard';
import ToastNotification from '@/components/ToastNotification';
import { Users, Shield, RefreshCw, Zap, ServerCrash } from 'lucide-react';

function ApplicationWorkspace() {
  const [activeTab, setActiveTab] = useState('employee');
  const [hcmSettings, setHcmSettings] = useState({
    latency: 0,
    failureRate: 0,
    silentWrong: false
  });
  const [isUpdatingSettings, setIsUpdatingSettings] = useState(false);

  const configureHcm = async (updates) => {
    setIsUpdatingSettings(true);
    const newSettings = { ...hcmSettings, ...updates };
    try {
      const res = await fetch('/api/hcm/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UPDATE_SETTINGS', ...newSettings })
      });
      if (res.ok) {
        setHcmSettings(newSettings);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdatingSettings(false);
    }
  };

  const triggerAnniversaryBonus = async () => {
    try {
      await fetch('/api/hcm/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'TRIGGER_ANNIVERSARY' })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const resetAllMockData = async () => {
    try {
      await fetch('/api/hcm/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'RESET' })
      });
      window.location.reload();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-slate-900 text-white py-4 px-6 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight">ExampleHR Time-Off Sync Engine</h1>
            <p className="text-[10px] text-slate-400">Evaluating Resiliency & Defensive UX Solutions</p>
          </div>
        </div>

        <button
          onClick={resetAllMockData}
          className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded text-xs transition"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Reset Mock Data
        </button>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('employee')}
              className={`flex items-center gap-2 px-6 py-3 font-semibold text-sm transition-all border-b-2 ${
                activeTab === 'employee'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Users className="w-4 h-4" /> Employee Portal
            </button>
            <button
              onClick={() => setActiveTab('manager')}
              className={`flex items-center gap-2 px-6 py-3 font-semibold text-sm transition-all border-b-2 ${
                activeTab === 'manager'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Shield className="w-4 h-4" /> Manager Portal
            </button>
          </div>

          <div className="bg-white border rounded-xl p-6 shadow-sm">
            {activeTab === 'employee' ? <EmployeeDashboard /> : <ManagerDashboard />}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-800 text-white rounded-xl p-6 shadow-md border border-slate-700">
            <h3 className="text-sm font-bold flex items-center gap-2 text-slate-200 mb-4">
              <ServerCrash className="w-4 h-4 text-blue-400" />
              Mock HCM Controller
            </h3>
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                  Simulation Latency ({hcmSettings.latency}ms)
                </label>
                <input
                  type="range"
                  min="0"
                  max="3500"
                  step="500"
                  value={hcmSettings.latency}
                  onChange={(e) => configureHcm({ latency: Number(e.target.value) })}
                  className="w-full accent-blue-500 bg-slate-700 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                  Fail-Rate Error Generator ({Math.round(hcmSettings.failureRate * 100)}%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.2"
                  value={hcmSettings.failureRate}
                  onChange={(e) => configureHcm({ failureRate: Number(e.target.value) })}
                  className="w-full accent-blue-500 bg-slate-700 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-700">
                <div>
                  <div className="text-xs font-bold text-slate-200">Test Silent Mismatch</div>
                  <div className="text-[10px] text-slate-400">API will report corrupt values to verify reconciliation check</div>
                </div>
                <input
                  type="checkbox"
                  checked={hcmSettings.silentWrong}
                  onChange={(e) => configureHcm({ silentWrong: e.target.checked })}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>

              <button
                onClick={triggerAnniversaryBonus}
                className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded text-xs transition"
              >
                Trigger Work-Anniversary (+5 days)
              </button>
            </div>
          </div>
        </div>
      </main>

      <ToastNotification />
    </div>
  );
}

export default function RootPage() {
  return (
    <Providers>
      <ApplicationWorkspace />
    </Providers>
  );
}
