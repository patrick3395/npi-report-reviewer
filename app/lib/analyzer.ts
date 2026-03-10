import { Standards, ExampleReport, AnalysisResult } from './types';

export async function analyzeReport(
  reportText: string,
  standards: Standards,
  examples: ExampleReport[],
  apiKey: string,
  model: string
): Promise<AnalysisResult> {
  const systemPrompt = `You are an expert home inspection quality reviewer for Noble Property Inspections.
You review inspection reports against specific quality standards and return structured JSON feedback.
Always respond with valid JSON only, no markdown.`;

  const userPrompt = `Review this inspection report against our quality standards.

QUALITY STANDARDS:
${JSON.stringify(standards, null, 2)}

${examples.length > 0 ? `EXAMPLE EXCELLENT REPORTS (for reference):
${examples.slice(0, 3).map((e, i) => `Example ${i + 1}:\n${e.text.slice(0, 2000)}`).join('\n\n')}` : ''}

INSPECTION REPORT TO REVIEW:
${reportText.slice(0, 12000)}

Return JSON with this exact structure:
{
  "overallScore": 85,
  "overallVerdict": "Pass" | "Needs Work" | "Fail",
  "summary": "Brief 1-2 sentence summary",
  "sections": [
    {
      "name": "Roof",
      "score": 90,
      "photoCount": 7,
      "photoRequirement": 6,
      "photoStatus": "pass" | "warn" | "fail",
      "issues": ["issue 1", "issue 2"],
      "passed": ["requirement 1 met", "requirement 2 met"]
    }
  ],
  "liabilityFlags": [
    {
      "phrase": "appears functional",
      "location": "HVAC section",
      "suggestion": "Operated as intended at time of inspection"
    }
  ],
  "missingItems": ["inspector license number", "water heater age"],
  "strengths": ["thorough roof documentation", "clear photo labeling"],
  "priorityFixes": ["Add condition rating to HVAC section", "Replace liability language in 3 locations"]
}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.3,
      max_tokens: 4000,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('No response from OpenAI');

  const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(cleaned) as AnalysisResult;
}

export async function testApiKey(apiKey: string): Promise<boolean> {
  const response = await fetch('https://api.openai.com/v1/models', {
    headers: { 'Authorization': `Bearer ${apiKey}` },
  });
  return response.ok;
}
