'use client';

import { useState, useEffect } from 'react';
import { getApiKey, saveApiKey, getModel, saveModel, getPassThreshold, savePassThreshold, saveHistory, saveExamples } from '../lib/storage';
import { testApiKey } from '../lib/analyzer';

export default function Settings() {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [model, setModel] = useState('gpt-4o');
  const [threshold, setThreshold] = useState(80);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setApiKey(getApiKey());
    setModel(getModel());
    setThreshold(getPassThreshold());
  }, []);

  const handleSave = () => {
    saveApiKey(apiKey);
    saveModel(model);
    savePassThreshold(threshold);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const ok = await testApiKey(apiKey);
      setTestResult(ok ? 'success' : 'error');
    } catch {
      setTestResult('error');
    } finally {
      setTesting(false);
    }
  };

  const clearHistory = () => {
    if (confirm('Are you sure? This will delete all review history.')) {
      saveHistory([]);
      window.location.reload();
    }
  };

  const clearExamples = () => {
    if (confirm('Are you sure? This will delete all example reports.')) {
      saveExamples([]);
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* API Key */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">OpenAI API Key</h3>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => { setApiKey(e.target.value); setTestResult(null); }}
              placeholder="sk-..."
              className="w-full border border-slate-200 rounded-xl py-3 px-4 pr-12 focus:ring-2 focus:ring-[#007bff]/20 focus:border-[#007bff] outline-none"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <span className="material-symbols-outlined text-xl">
                {showKey ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
          <button
            onClick={handleTest}
            disabled={!apiKey || testing}
            className="border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 whitespace-nowrap"
          >
            {testing ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Testing...
              </>
            ) : 'Test Connection'}
          </button>
        </div>
        {testResult === 'success' && (
          <p className="text-sm text-green-600 flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">check_circle</span>
            API key is valid
          </p>
        )}
        {testResult === 'error' && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">error</span>
            Invalid API key
          </p>
        )}
      </div>

      {/* Analysis Options */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Analysis Options</h3>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Model</label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-[#007bff]/20 focus:border-[#007bff] outline-none bg-white"
          >
            <option value="gpt-4o">gpt-4o (Best quality)</option>
            <option value="gpt-4o-mini">gpt-4o-mini (Faster/cheaper)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Score threshold for &ldquo;Pass&rdquo;
          </label>
          <input
            type="number"
            value={threshold}
            onChange={(e) => setThreshold(parseInt(e.target.value) || 80)}
            className="w-32 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-[#007bff]/20 focus:border-[#007bff] outline-none"
            min="0"
            max="100"
          />
        </div>
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        className="bg-[#007bff] text-white rounded-xl px-6 py-2.5 font-semibold shadow-lg shadow-[#007bff]/20 hover:bg-[#0069d9] flex items-center gap-2"
      >
        <span className="material-symbols-outlined text-sm">save</span>
        {saved ? 'Saved!' : 'Save Settings'}
      </button>

      {/* Danger Zone */}
      <div className="bg-white rounded-2xl border border-red-200 p-6 space-y-4">
        <h3 className="text-lg font-semibold text-red-600">Danger Zone</h3>
        <div className="flex gap-3">
          <button
            onClick={clearHistory}
            className="border border-red-200 text-red-600 rounded-xl px-4 py-2 text-sm font-medium hover:bg-red-50"
          >
            Clear All Review History
          </button>
          <button
            onClick={clearExamples}
            className="border border-red-200 text-red-600 rounded-xl px-4 py-2 text-sm font-medium hover:bg-red-50"
          >
            Clear All Example Reports
          </button>
        </div>
      </div>
    </div>
  );
}
