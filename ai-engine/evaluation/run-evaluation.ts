import 'dotenv/config';

import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { FailureInvestigator } from '../agents/investigator/failure-investigator';
import { GeminiProvider } from '../providers/gemini/gemini-provider';
import { createEvaluationReport, evaluateInvestigation } from './investigation-evaluator';
import { investigationBenchmarkCases } from './evaluation-cases';

async function main(): Promise<void> {
  const investigator = new FailureInvestigator(new GeminiProvider());

  const results = [];

  for (const benchmark of investigationBenchmarkCases) {
    console.log(`Evaluating: ${benchmark.description}`);

    const investigation = await investigator.investigate(benchmark.failureContext);

    const result = evaluateInvestigation(benchmark, investigation);

    results.push(result);

    console.log(JSON.stringify(result, null, 2));
  }

  const report = createEvaluationReport(results);

  const generatedAt = new Date().toISOString();

  const reportData = {
    generatedAt,
    ...report,
  };

  const timestamp = generatedAt.replace(/:/g, '-');

  const reportPath = resolve(
    process.cwd(),
    'reports',
    `ai-investigation-evaluation-${timestamp}.json`,
  );

  writeFileSync(reportPath, JSON.stringify(reportData, null, 2));

  console.log('\nAI INVESTIGATION EVALUATION REPORT');
  console.log('=================================');
  console.log(`Total cases: ${report.totalCases}`);
  console.log(`Classification accuracy: ${(report.classificationAccuracy * 100).toFixed(1)}%`);
  console.log(`Average evidence coverage: ${(report.averageEvidenceCoverage * 100).toFixed(1)}%`);
  console.log(`Action relevance rate: ${(report.actionRelevanceRate * 100).toFixed(1)}%`);
  console.log(`Unsupported claims: ${report.unsupportedClaimCount}`);
  console.log(`Saved report: ${reportPath}`);
}

main().catch((error: unknown) => {
  console.error('Evaluation failed:', error);
  process.exitCode = 1;
});
