
export type TestStatus = 'passed' | 'failed' | 'skipped';

export type FailureCategory =
  | 'application'
  | 'test'
  | 'environment'
  | 'data'
  | 'network'
  | 'unknown';

export type AIConfidence = 'high' | 'medium' | 'low';

export interface RegressionSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  durationMs: number;
  passRate: number;
}

export interface FailureInvestigation {
  category: FailureCategory;
  likelyCause: string;
  confidence: AIConfidence;
  recommendedAction: string;
  evidenceSummary: string;
}

export interface FailedTest {
  testName: string;
  testType: 'web' | 'api';
  area: string;
  failureMessage: string;
  expected?: string;
  actual?: string;
  errorDetails?: string;
  investigation?: FailureInvestigation;
}

export interface RegressionDashboardData {
  application: string;
  generatedAt: string;
  summary: RegressionSummary;
  failures: FailedTest[];
}
