'use client';

import { useState, useEffect } from 'react';
import { ReviewHistoryEntry, AnalysisResult } from '../lib/types';
import { getHistory } from '../lib/storage';

interface DashboardProps {
  onViewResult: (result: AnalysisResult) => void;
}

export default function Dashboard({ onViewResult }: DashboardProps) {
  const [history, setHistory] = useState<ReviewHistoryEntry[]>([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const totalReviews = history.length;
  const avgScore = totalReviews > 0
    ? Math.round(history.reduce((sum, h) => sum + h.score, 0) / totalReviews)
    : 0;
  const reviewsThisWeek = history.filter(h => {
    const d = new Date(h.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return d >= weekAgo;
  }).length;

  const scoreColor = avgScore >= 80 ? 'text-green-600' : avgScore >= 60 ? 'text-yellow-600' : 'text-red-600';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="material-symbols-outlined text-[#007bff]">analytics</span>
            <span className="text-sm text-slate-500 font-medium">Total Reviews</span>
          </div>
          <p className="text-3xl font-bold text-slate-900">{totalReviews}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="material-symbols-outlined text-[#007bff]">speed</span>
            <span className="text-sm text-slate-500 font-medium">Avg Score</span>
          </div>
          <p className={`text-3xl font-bold ${scoreColor}`}>
            {totalReviews > 0 ? `${avgScore}/100` : '—'}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="material-symbols-outlined text-[#007bff]">date_range</span>
            <span className="text-sm text-slate-500 font-medium">Reports This Week</span>
          </div>
          <p className="text-3xl font-bold text-slate-900">{reviewsThisWeek}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-900">Review History</h3>
        </div>
        {history.length === 0 ? (
          <div className="p-12 text-center">
            <span className="material-symbols-outlined text-5xl text-slate-300 mb-3 block">description</span>
            <p className="text-slate-500">No reviews yet — upload your first report</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-100">
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Inspector</th>
                  <th className="px-6 py-3 font-medium">Property</th>
                  <th className="px-6 py-3 font-medium">Score</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry) => (
                  <tr key={entry.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="px-6 py-3">{new Date(entry.date).toLocaleDateString()}</td>
                    <td className="px-6 py-3">{entry.inspector || '—'}</td>
                    <td className="px-6 py-3">{entry.property || '—'}</td>
                    <td className="px-6 py-3 font-semibold">{entry.score}/100</td>
                    <td className="px-6 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        entry.score >= 80
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {entry.score >= 80 ? 'Pass' : 'Needs Work'}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <button
                        onClick={() => onViewResult(entry.result)}
                        className="text-[#007bff] hover:underline font-medium"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
