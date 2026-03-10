'use client';

import { useState } from 'react';
import { AnalysisResult } from '../lib/types';

interface ResultsViewProps {
  result: AnalysisResult;
}

export default function ResultsView({ result }: ResultsViewProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const toggleSection = (name: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const scoreBg = result.overallScore >= 80 ? 'bg-green-100 text-green-700' : result.overallScore >= 60 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700';

  const photoIcon = (status: string) => {
    if (status === 'pass') return { icon: 'check_circle', color: 'text-green-500' };
    if (status === 'warn') return { icon: 'warning', color: 'text-yellow-500' };
    return { icon: 'cancel', color: 'text-red-500' };
  };

  const sectionIcon = (score: number) => {
    if (score >= 80) return { icon: 'check_circle', color: 'text-green-500' };
    if (score >= 60) return { icon: 'warning', color: 'text-yellow-500' };
    return { icon: 'cancel', color: 'text-red-500' };
  };

  return (
    <div className="space-y-6">
      {/* Overall Score */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium mb-1">Overall Score</p>
            <div className="flex items-center gap-3">
              <p className="text-4xl font-bold text-slate-900">{result.overallScore}/100</p>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${scoreBg}`}>
                {result.overallVerdict}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-2">{result.summary}</p>
          </div>
          <button
            onClick={() => window.print()}
            className="bg-[#007bff] text-white rounded-xl px-6 py-2.5 font-semibold shadow-lg shadow-[#007bff]/20 hover:bg-[#0069d9] flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            Download PDF Report
          </button>
        </div>
      </div>

      {/* Section Results */}
      <div className="bg-white rounded-2xl border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-900">Section Results</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {result.sections.map((section) => {
            const si = sectionIcon(section.score);
            const pi = photoIcon(section.photoStatus);
            const expanded = expandedSections.has(section.name);
            return (
              <div key={section.name}>
                <div
                  className="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-slate-50"
                  onClick={() => toggleSection(section.name)}
                >
                  <div className="flex items-center gap-3">
                    <span className={`material-symbols-outlined ${si.color}`}>{si.icon}</span>
                    <span className="font-medium text-slate-900">{section.name}</span>
                    <span className="text-sm font-semibold text-slate-700">{section.score}/100</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-sm text-slate-500">
                      <span>Photos: {section.photoCount}</span>
                      <span className={`material-symbols-outlined text-base ${pi.color}`}>{pi.icon}</span>
                    </div>
                    <span className="material-symbols-outlined text-slate-400">
                      {expanded ? 'expand_less' : 'expand_more'}
                    </span>
                  </div>
                </div>
                {expanded && (
                  <div className="px-6 pb-4 space-y-3">
                    {section.passed.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-1">Passed</p>
                        <ul className="space-y-1">
                          {section.passed.map((p, i) => (
                            <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                              <span className="material-symbols-outlined text-green-400 text-sm mt-0.5">check</span>
                              {p}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {section.issues.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-1">Issues</p>
                        <ul className="space-y-1">
                          {section.issues.map((issue, i) => (
                            <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                              <span className="material-symbols-outlined text-red-400 text-sm mt-0.5">close</span>
                              {issue}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Liability Flags */}
      {result.liabilityFlags.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="font-semibold text-slate-900">Liability Flags</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {result.liabilityFlags.map((flag, i) => (
              <div key={i} className="px-6 py-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-red-500 mt-0.5">gpp_maybe</span>
                  <div>
                    <p className="text-sm text-slate-900">
                      <span className="font-medium">&ldquo;{flag.phrase}&rdquo;</span>
                      <span className="text-slate-400 mx-2">in</span>
                      <span className="text-slate-600">{flag.location}</span>
                    </p>
                    <p className="text-sm text-green-700 mt-1">
                      <span className="font-medium">Suggest:</span> &ldquo;{flag.suggestion}&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Missing Items & Priority Fixes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {result.missingItems.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-red-500">playlist_remove</span>
              Missing Items
            </h3>
            <ul className="space-y-2">
              {result.missingItems.map((item, i) => (
                <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                  <span className="text-red-400">&bull;</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
        {result.priorityFixes.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-yellow-500">priority_high</span>
              Priority Fixes
            </h3>
            <ul className="space-y-2">
              {result.priorityFixes.map((fix, i) => (
                <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                  <span className="text-yellow-400">&bull;</span>
                  {fix}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Strengths */}
      {result.strengths.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-green-500">thumb_up</span>
            Strengths
          </h3>
          <ul className="space-y-2">
            {result.strengths.map((s, i) => (
              <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                <span className="text-green-400">&bull;</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
