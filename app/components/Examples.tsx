'use client';

import { useState, useEffect, useRef } from 'react';
import { ExampleReport } from '../lib/types';
import { getExamples, saveExamples } from '../lib/storage';
import { extractTextFromPDF } from '../lib/pdfParser';

export default function Examples() {
  const [examples, setExamples] = useState<ExampleReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setExamples(getExamples());
  }, []);

  const handleUpload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a PDF file');
      return;
    }
    if (examples.length >= 5) {
      setError('Maximum 5 example reports allowed. Remove one first.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { text } = await extractTextFromPDF(file);
      const newExample: ExampleReport = {
        name: file.name,
        text,
        uploadedAt: new Date().toISOString(),
      };
      const updated = [...examples, newExample];
      setExamples(updated);
      saveExamples(updated);
    } catch {
      setError('Failed to read PDF.');
    } finally {
      setLoading(false);
    }
  };

  const removeExample = (index: number) => {
    const updated = examples.filter((_, i) => i !== index);
    setExamples(updated);
    saveExamples(updated);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Example Reports</h2>
          <p className="text-sm text-slate-500">These reports teach the AI what excellent NPI reports look like</p>
        </div>
        <button
          onClick={() => fileRef.current?.click()}
          disabled={loading || examples.length >= 5}
          className="bg-[#007bff] text-white rounded-xl px-6 py-2.5 font-semibold shadow-lg shadow-[#007bff]/20 hover:bg-[#0069d9] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">upload</span>
          Upload Example Report
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center">
          <svg className="animate-spin h-6 w-6 mx-auto text-[#007bff] mb-2" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm text-slate-500">Extracting text from PDF...</p>
        </div>
      )}

      {examples.length === 0 && !loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <span className="material-symbols-outlined text-5xl text-slate-300 mb-3 block">school</span>
          <p className="text-slate-500">No example reports uploaded yet</p>
          <p className="text-sm text-slate-400 mt-1">Upload gold standard reports to improve AI analysis quality</p>
        </div>
      ) : (
        <div className="space-y-4">
          {examples.map((example, index) => (
            <div key={index} className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#007bff]">picture_as_pdf</span>
                  <div>
                    <p className="font-semibold text-slate-900">{example.name}</p>
                    <p className="text-sm text-slate-500">
                      Uploaded {new Date(example.uploadedAt).toLocaleDateString()}
                      {' • '}{example.text.length.toLocaleString()} characters
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => removeExample(index)}
                  className="text-slate-400 hover:text-red-500 transition-colors"
                >
                  <span className="material-symbols-outlined">delete</span>
                </button>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-500 font-mono">
                {example.text.slice(0, 200)}...
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700 flex items-start gap-2">
        <span className="material-symbols-outlined text-blue-500 mt-0.5">info</span>
        <span>Up to 5 example reports can be uploaded. The first 2,000 characters of each will be included in the AI analysis prompt as reference material.</span>
      </div>
    </div>
  );
}
