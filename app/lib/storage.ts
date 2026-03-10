import { Standards, ExampleReport, ReviewHistoryEntry } from './types';

const DEFAULT_STANDARDS: Standards = {
  sections: [
    {
      name: "Roof",
      minPhotos: 6,
      mustDocument: ["material type", "estimated age", "condition rating", "gutters and downspouts"],
      forbiddenPhrases: ["appears functional", "seems ok", "looks good"]
    },
    {
      name: "Electrical",
      minPhotos: 4,
      mustDocument: ["panel brand", "panel amperage", "GFCI protection", "visible wiring condition"],
      forbiddenPhrases: ["appears functional", "seems to be working"]
    },
    {
      name: "HVAC",
      minPhotos: 3,
      mustDocument: ["system age", "filter condition", "BTU/tonnage", "last service date if visible"],
      forbiddenPhrases: ["appears functional", "seems to be cooling/heating"]
    },
    {
      name: "Plumbing",
      minPhotos: 3,
      mustDocument: ["water heater age", "water pressure", "visible supply lines", "drain conditions"],
      forbiddenPhrases: ["appears functional"]
    },
    {
      name: "Structure/Foundation",
      minPhotos: 4,
      mustDocument: ["foundation type", "visible cracks or movement", "drainage grading"],
      forbiddenPhrases: ["appears stable", "looks ok"]
    }
  ],
  globalRules: [
    "Every defect must have a severity rating (Safety Hazard / Major Defect / Maintenance Item)",
    "Every finding must have at least one supporting photo",
    "Report must include inspector license number",
    "Report must include inspection date and time"
  ]
};

export function getStandards(): Standards {
  if (typeof window === 'undefined') return DEFAULT_STANDARDS;
  const stored = localStorage.getItem('nrr_standards');
  if (stored) {
    try { return JSON.parse(stored); } catch { /* fall through */ }
  }
  localStorage.setItem('nrr_standards', JSON.stringify(DEFAULT_STANDARDS));
  return DEFAULT_STANDARDS;
}

export function saveStandards(standards: Standards): void {
  localStorage.setItem('nrr_standards', JSON.stringify(standards));
}

export function getExamples(): ExampleReport[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('nrr_examples');
  if (stored) {
    try { return JSON.parse(stored); } catch { /* fall through */ }
  }
  return [];
}

export function saveExamples(examples: ExampleReport[]): void {
  localStorage.setItem('nrr_examples', JSON.stringify(examples));
}

export function getHistory(): ReviewHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('nrr_history');
  if (stored) {
    try { return JSON.parse(stored); } catch { /* fall through */ }
  }
  return [];
}

export function saveHistory(history: ReviewHistoryEntry[]): void {
  localStorage.setItem('nrr_history', JSON.stringify(history));
}

export function addToHistory(entry: ReviewHistoryEntry): void {
  const history = getHistory();
  history.unshift(entry);
  saveHistory(history);
}

export function getApiKey(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('nrr_openai_key') || '';
}

export function saveApiKey(key: string): void {
  localStorage.setItem('nrr_openai_key', key);
}

export function getModel(): string {
  if (typeof window === 'undefined') return 'gpt-4o';
  return localStorage.getItem('nrr_model') || 'gpt-4o';
}

export function saveModel(model: string): void {
  localStorage.setItem('nrr_model', model);
}

export function getPassThreshold(): number {
  if (typeof window === 'undefined') return 80;
  const stored = localStorage.getItem('nrr_pass_threshold');
  return stored ? parseInt(stored, 10) : 80;
}

export function savePassThreshold(threshold: number): void {
  localStorage.setItem('nrr_pass_threshold', String(threshold));
}
