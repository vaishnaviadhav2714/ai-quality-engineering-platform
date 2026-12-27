
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export interface RegressionHistoryEntry {
  runId: string;
  application: string;
  generatedAt: string;
  summary: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    durationMs: number;
    passRate: number;
  };
  failures: Array<{
    testName: string;
    testType: 'web' | 'api';
    area: string;
    failureMessage: string;
    investigation?: {
      category: string;
      likelyCause: string;
      confidence: 'high' | 'medium' | 'low';
      recommendedAction: string;
      evidenceSummary: string;
    };
  }>;
}

const HISTORY_FILE = './reports/regression-history.json';

export function saveRegressionRun(
  entry: RegressionHistoryEntry,
): void {
  let history: RegressionHistoryEntry[] = [];

  if (existsSync(HISTORY_FILE)) {
    const storedData = JSON.parse(
      readFileSync(HISTORY_FILE, 'utf-8'),
    );

    if (!Array.isArray(storedData)) {
      throw new Error('Regression history must contain an array.');
    }

    history = storedData;
  }

  history.push(entry);

  writeFileSync(
    HISTORY_FILE,
    JSON.stringify(history, null, 2),
    'utf-8',
  );
}
