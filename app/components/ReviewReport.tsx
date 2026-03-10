'use client';

import { useState, useRef, useCallback } from 'react';
import { AnalysisResult } from '../lib/types';
import { getStandards, getExamples, getApiKey, getModel, addToHistory, getPassThreshold } from '../lib/storage';
import { extractTextFromPDF } from '../lib/pdfParser';
import { analyzeReport } from '../lib/analyzer';
import ResultsView from './ResultsView';

interface ReviewReportProps {
  initialResult?: AnalysisResult | null;
  onClearResult?: () => void;
}

export default function ReviewReport({ initialResult, onClearResult }: ReviewReportProps) {
  const [pdfText, setPdfText] = useState('');
  const [fileName, setFileName] = useState('');
  const [pageCount, setPageCount] = useState(0);
  const [inspector, setInspector] = useState('');
  const [property, setProperty] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(initialResult || null);
  const [dragActive, setDragActive] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a PDF file');
      return;
    }
    setError('');
    setResult(null);
    if (onClearResult) onClearResult();
    try {
      const { text, pageCount: pages } = await extractTextFromPDF(file);
      setPdfText(text);
      setFileName(file.name);
      setPageCount(pages);
    } catch {
      setError('Failed to read PDF. Make sure it contains selectable text.');
    }
  }, [onClearResult]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  const handleAnalyze = async () => {
    const apiKey = getApiKey();
    if (!apiKey) {
      setError('Please set your OpenAI API key in Settings first.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const standards = getStandards();
      const examples = getExamples();
      const model = getModel();
      const analysisResult = await analyzeReport(pdfText, standards, examples, apiKey, model);
      setResult(analysisResult);

      const threshold = getPassThreshold();
      addToHistory({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        inspector,
        property,
        score: analysisResult.overallScore,
        verdict: analysisResult.overallScore >= threshold ? 'Pass' : 'Needs Work',
        result: analysisResult,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  if (result || initialResult) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => {
            setResult(null);
            setPdfText('');
            setFileName('');
            setPageCount(0);
            if (onClearResult) onClearResult();
          }}
          className="flex items-center gap-2 text-[#007bff] hover:underline font-medium"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Review Another Report
        </button>
        <ResultsView result={result || initialResult!} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!pdfText ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={`bg-white rounded-2xl border-2 border-dashed p-16 text-center cursor-pointer transition-colors ${
            dragActive ? 'border-[#007bff] bg-[#007bff]/5' : 'border-slate-300 hover:border-slate-400'
          }`}
        >
          <span className="material-symbols-outlined text-5xl text-slate-400 mb-4 block">upload_file</span>
          <p className="text-lg font-semibold text-slate-700 mb-1">
            Drop inspection report PDF here or click to browse
          </p>
          <p className="text-sm text-slate-400">Supports PDF files with selectable text</p>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="material-symbols-outlined text-[#007bff]">picture_as_pdf</span>
              <div>
                <p className="font-semibold text-slate-900">{fileName}</p>
                <p className="text-sm text-slate-500">{pageCount} pages • {pdfText.length.toLocaleString()} characters extracted</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Inspector Name (optional)</label>
                <input
                  type="text"
                  value={inspector}
                  onChange={(e) => setInspector(e.target.value)}
                  placeholder="e.g. John Smith"
                  className="w-full border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-[#007bff]/20 focus:border-[#007bff] outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Property Address (optional)</label>
                <input
                  type="text"
                  value={property}
                  onChange={(e) => setProperty(e.target.value)}
                  placeholder="e.g. 123 Main St"
                  className="w-full border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-[#007bff]/20 focus:border-[#007bff] outline-none"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="bg-[#007bff] text-white rounded-xl px-6 py-2.5 font-semibold shadow-lg shadow-[#007bff]/20 hover:bg-[#0069d9] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Analyzing report...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm">auto_awesome</span>
                Analyze Report
              </>
            )}
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
