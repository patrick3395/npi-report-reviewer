'use client';

import { useState, useEffect } from 'react';
import { Standards as StandardsType, StandardSection } from '../lib/types';
import { getStandards, saveStandards } from '../lib/storage';

export default function Standards() {
  const [standards, setStandards] = useState<StandardsType>({ sections: [], globalRules: [] });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setStandards(getStandards());
  }, []);

  const updateSection = (index: number, updated: StandardSection) => {
    const next = { ...standards, sections: [...standards.sections] };
    next.sections[index] = updated;
    setStandards(next);
    setSaved(false);
  };

  const addSection = () => {
    setStandards({
      ...standards,
      sections: [...standards.sections, {
        name: 'New Section',
        minPhotos: 3,
        mustDocument: [],
        forbiddenPhrases: [],
      }],
    });
    setSaved(false);
  };

  const removeSection = (index: number) => {
    const next = { ...standards, sections: standards.sections.filter((_, i) => i !== index) };
    setStandards(next);
    setSaved(false);
  };

  const handleSave = () => {
    saveStandards(standards);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Quality Standards</h2>
          <p className="text-sm text-slate-500">Configure the quality rulebook for report analysis</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={addSection}
            className="border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            Add Section
          </button>
          <button
            onClick={handleSave}
            className="bg-[#007bff] text-white rounded-xl px-6 py-2.5 font-semibold shadow-lg shadow-[#007bff]/20 hover:bg-[#0069d9] flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">save</span>
            {saved ? 'Saved!' : 'Save Standards'}
          </button>
        </div>
      </div>

      {standards.sections.map((section, index) => (
        <div key={index} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <input
              type="text"
              value={section.name}
              onChange={(e) => updateSection(index, { ...section, name: e.target.value })}
              className="text-lg font-semibold text-slate-900 border-none focus:ring-0 outline-none p-0 bg-transparent"
              placeholder="Section Name"
            />
            <button
              onClick={() => removeSection(index)}
              className="text-slate-400 hover:text-red-500 transition-colors"
            >
              <span className="material-symbols-outlined">delete</span>
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Minimum Photos Required</label>
            <input
              type="number"
              value={section.minPhotos}
              onChange={(e) => updateSection(index, { ...section, minPhotos: parseInt(e.target.value) || 0 })}
              className="w-32 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-[#007bff]/20 focus:border-[#007bff] outline-none"
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Required Items to Document (one per line)</label>
            <textarea
              value={section.mustDocument.join('\n')}
              onChange={(e) => updateSection(index, { ...section, mustDocument: e.target.value.split('\n').filter(s => s.trim()) })}
              rows={4}
              className="w-full border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-[#007bff]/20 focus:border-[#007bff] outline-none resize-none"
              placeholder="Enter required documentation items, one per line"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Forbidden Phrases / Liability Language (one per line)</label>
            <textarea
              value={section.forbiddenPhrases.join('\n')}
              onChange={(e) => updateSection(index, { ...section, forbiddenPhrases: e.target.value.split('\n').filter(s => s.trim()) })}
              rows={3}
              className="w-full border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-[#007bff]/20 focus:border-[#007bff] outline-none resize-none"
              placeholder="Enter forbidden phrases, one per line"
            />
          </div>
        </div>
      ))}

      {/* Global Rules */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Global Rules</h3>
        <textarea
          value={standards.globalRules.join('\n')}
          onChange={(e) => {
            setStandards({ ...standards, globalRules: e.target.value.split('\n').filter(s => s.trim()) });
            setSaved(false);
          }}
          rows={6}
          className="w-full border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-[#007bff]/20 focus:border-[#007bff] outline-none resize-none"
          placeholder="Enter global rules, one per line"
        />
      </div>
    </div>
  );
}
