export interface StandardSection {
  name: string;
  minPhotos: number;
  mustDocument: string[];
  forbiddenPhrases: string[];
}

export interface Standards {
  sections: StandardSection[];
  globalRules: string[];
}

export interface ExampleReport {
  name: string;
  text: string;
  uploadedAt: string;
}

export interface SectionResult {
  name: string;
  score: number;
  photoCount: number;
  photoRequirement: number;
  photoStatus: "pass" | "warn" | "fail";
  issues: string[];
  passed: string[];
}

export interface LiabilityFlag {
  phrase: string;
  location: string;
  suggestion: string;
}

export interface AnalysisResult {
  overallScore: number;
  overallVerdict: "Pass" | "Needs Work" | "Fail";
  summary: string;
  sections: SectionResult[];
  liabilityFlags: LiabilityFlag[];
  missingItems: string[];
  strengths: string[];
  priorityFixes: string[];
}

export interface ReviewHistoryEntry {
  id: string;
  date: string;
  inspector: string;
  property: string;
  score: number;
  verdict: string;
  result: AnalysisResult;
}

export type TabId = "dashboard" | "review" | "standards" | "examples" | "settings";
