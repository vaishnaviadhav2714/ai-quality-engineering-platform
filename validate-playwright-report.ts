import { readFileSync } from 'node:fs';
import {
  adaptPlaywrightReport,
  extractPlaywrightFailures,
} from './quality-engine/aggregation/playwright-report-adapter';
import { aggregateTestResults } from './quality-engine/aggregation/test-result-aggregator';

const report = JSON.parse(
  readFileSync('./test-results/playwright-report.json', 'utf-8'),
);

const results = adaptPlaywrightReport(report);
const summary = aggregateTestResults(results);
const failures = extractPlaywrightFailures(report);

console.log('\nTestPilot AI - Regression Summary');
console.log(summary);

console.log('\nFailure Evidence');
console.dir(failures, { depth: null });