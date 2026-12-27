import { FailureContext, FailureInvestigation } from '../agents/investigator/types';

export interface InvestigationBenchmarkCase {
  id: string;
  description: string;
  failureContext: FailureContext;
  expectedCategory: FailureInvestigation['category'];
  expectedEvidence: string[];
  expectedActionKeywords: string[];
}

export interface InvestigationEvaluationResult {
  caseId: string;
  categoryCorrect: boolean;
  evidenceCoverage: number;
  actionRelevance: boolean;
  unsupportedClaims: string[];
  overallStatus: 'pass' | 'review' | 'fail';
}

export interface InvestigationEvaluationReport {
  totalCases: number;
  classificationAccuracy: number;
  averageEvidenceCoverage: number;
  actionRelevanceRate: number;
  unsupportedClaimCount: number;
  results: InvestigationEvaluationResult[];
}
