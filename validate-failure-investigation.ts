
import 'dotenv/config';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

import { saveRegressionRun } from './quality-engine/failure-analysis/history-store';
import { analyzeFailureHistory } from './quality-engine/failure-analysis/history-analyzer';

import {
  adaptPlaywrightReport,
  extractPlaywrightFailures,
} from './quality-engine/aggregation/playwright-report-adapter';

import { aggregateTestResults } from './quality-engine/aggregation/test-result-aggregator';

import { FailureInvestigator } from './ai-engine/agents/investigator/failure-investigator';
import { GeminiProvider } from './ai-engine/providers/gemini/gemini-provider';

async function main() {
  const report = JSON.parse(
    readFileSync('./test-results/playwright-report.json', 'utf-8'),
  );

  const testResults = adaptPlaywrightReport(report);
  const summary = aggregateTestResults(testResults);
  const failures = extractPlaywrightFailures(report);

  console.log(`Found ${failures.length} failed tests.`);

  const provider = new GeminiProvider();
  const investigator = new FailureInvestigator(provider);

  const analyzedFailures = [];

  for (const [index, failure] of failures.entries()) {
    console.log(`\nInvestigating failure ${index + 1}: ${failure.testName}`);

    const investigation = await investigator.investigate(failure);

    analyzedFailures.push({
      ...failure,
      investigation,
    });

    console.log('\nAI Investigation:');
    console.dir(investigation, { depth: null });
  }

  const dashboardData = {
    application: 'OWASP Juice Shop',
    generatedAt: new Date().toISOString(),
    summary,
    failures: analyzedFailures,
  };

  mkdirSync('./reports', { recursive: true });

  // Save this regression run to historical storage.
  saveRegressionRun({
    runId: Date.now().toString(),
    ...dashboardData,
  });

  // Read all stored regression runs.
  const history = JSON.parse(
    readFileSync('./reports/regression-history.json', 'utf-8'),
  );

  // Identify recurring failures across historical runs.
  const recurringFailures = analyzeFailureHistory(history);

  console.log('\nRecurring Failure Analysis:');
  console.dir(recurringFailures, { depth: null });

  // Save the latest investigation for the dashboard.
  writeFileSync(
    './reports/latest-investigation.json',
    JSON.stringify(dashboardData, null, 2),
    'utf-8',
  );

  console.log('\nTestPilot AI analysis saved successfully.');
  console.log('Output: reports/latest-investigation.json');
  console.log('History: reports/regression-history.json');
}

main().catch((error: unknown) => {
  console.error(
    'Failure investigation failed:',
    error instanceof Error ? error.message : 'Unknown error',
  );

  process.exitCode = 1;
});
