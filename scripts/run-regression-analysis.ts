import 'dotenv/config';

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { FailureInvestigator } from '../ai-engine/agents/investigator/failure-investigator';
import { GeminiProvider } from '../ai-engine/providers/gemini/gemini-provider';

import { aggregateTestResults } from '../quality-engine/aggregation/test-result-aggregator';
import {
  adaptPlaywrightReport,
  extractPlaywrightFailures,
} from '../quality-engine/aggregation/playwright-report-adapter';

import { saveRegressionRun } from '../quality-engine/failure-analysis/history-store';
import { RegressionHistoryEntry } from '../quality-engine/failure-analysis/history-store';

async function main(): Promise<void> {
  const reportPath = resolve(process.cwd(), 'test-results', 'playwright-report.json');

  const report = JSON.parse(readFileSync(reportPath, 'utf-8'));

  const executionResults = adaptPlaywrightReport(report);
  const failures = extractPlaywrightFailures(report);

  const summary = aggregateTestResults(executionResults);

  console.log('\nREGRESSION SUMMARY');
  console.log('==================');
  console.log(`Total tests: ${summary.total}`);
  console.log(`Passed: ${summary.passed}`);
  console.log(`Failed: ${summary.failed}`);
  console.log(`Skipped: ${summary.skipped}`);
  console.log(`Pass rate: ${summary.passRate.toFixed(1)}%`);

  const investigator = new FailureInvestigator(new GeminiProvider());

  const investigatedFailures: RegressionHistoryEntry['failures'] = [];

  for (const failure of failures) {
    console.log(`\nInvestigating: ${failure.testName}`);

    const investigation = await investigator.investigate(failure);

    investigatedFailures.push({
      testName: failure.testName,
      testType: failure.testType,
      area: failure.area,
      failureMessage: failure.failureMessage,
      investigation,
    });

    console.log(`Category: ${investigation.category}`);
    console.log(`Confidence: ${investigation.confidence}`);
    console.log(`Likely cause: ${investigation.likelyCause}`);
  }

  const generatedAt = new Date().toISOString();

  saveRegressionRun({
    runId: `run-${Date.now()}`,
    application: 'OWASP Juice Shop',
    generatedAt,
    summary,
    failures: investigatedFailures,
  });
  const latestReportPath = resolve(process.cwd(), 'reports', 'latest-investigation.json');

  writeFileSync(
    latestReportPath,
    JSON.stringify(
      {
        application: 'OWASP Juice Shop',
        generatedAt,
        summary,
        failures: investigatedFailures,
      },
      null,
      2,
    ),
    'utf-8',
  );

  console.log('\nRegression analysis saved successfully.');
  console.log(`Investigated failures: ${investigatedFailures.length}`);
}

main().catch((error: unknown) => {
  console.error('Regression analysis failed:', error);
  process.exitCode = 1;
});
