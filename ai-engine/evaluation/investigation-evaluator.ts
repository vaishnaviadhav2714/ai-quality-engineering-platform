import {
  InvestigationBenchmarkCase,
  InvestigationEvaluationReport,
  InvestigationEvaluationResult,
} from './evaluation-types';
import { FailureInvestigation } from '../agents/investigator/types';

function normalize(value: string): string {
  return value.toLowerCase();
}

function calculateEvidenceCoverage(
  investigation: FailureInvestigation,
  expectedEvidence: string[],
): number {
  if (expectedEvidence.length === 0) {
    return 1;
  }

  const evidence = normalize(investigation.evidenceSummary);
  const likelyCause = normalize(investigation.likelyCause);

  const matchedTerms = expectedEvidence.filter((term) => {
    const normalizedTerm = normalize(term);

    return evidence.includes(normalizedTerm) || likelyCause.includes(normalizedTerm);
  });

  return matchedTerms.length / expectedEvidence.length;
}

function evaluateActionRelevance(recommendedAction: string, expectedKeywords: string[]): boolean {
  if (expectedKeywords.length === 0) {
    return true;
  }

  const action = normalize(recommendedAction);

  return expectedKeywords.some((keyword) => action.includes(normalize(keyword)));
}

function identifyUnsupportedClaims(
  investigation: FailureInvestigation,
  failureContext: InvestigationBenchmarkCase['failureContext'],
): string[] {
  const investigationText = normalize(
    [
      investigation.likelyCause,
      investigation.evidenceSummary,
      investigation.recommendedAction,
    ].join(' '),
  );

  const evidenceText = normalize(
    [
      failureContext.failureMessage,
      failureContext.expected ?? '',
      failureContext.actual ?? '',
      failureContext.errorDetails ?? '',
      failureContext.sourceSnippet ?? '',
      failureContext.testContext ?? '',
      failureContext.pageObjectContext ?? '',
      failureContext.testDataContext ?? '',
    ].join(' '),
  );

  const claimsToCheck = [
    'database connection failed',
    'server is down',
    'network timeout',
    'authentication service failed',
    'api is unavailable',
    'database is corrupted',
  ];

  return claimsToCheck.filter(
    (claim) => investigationText.includes(claim) && !evidenceText.includes(claim),
  );
}

export function evaluateInvestigation(
  benchmark: InvestigationBenchmarkCase,
  investigation: FailureInvestigation,
): InvestigationEvaluationResult {
  const categoryCorrect = investigation.category === benchmark.expectedCategory;

  const evidenceCoverage = calculateEvidenceCoverage(investigation, benchmark.expectedEvidence);

  const actionRelevance = evaluateActionRelevance(
    investigation.recommendedAction,
    benchmark.expectedActionKeywords,
  );

  const unsupportedClaims = identifyUnsupportedClaims(investigation, benchmark.failureContext);

  const overallStatus =
    !categoryCorrect || unsupportedClaims.length > 0
      ? 'fail'
      : evidenceCoverage >= 0.6 && actionRelevance
        ? 'pass'
        : 'review';

  return {
    caseId: benchmark.id,
    categoryCorrect,
    evidenceCoverage,
    actionRelevance,
    unsupportedClaims,
    overallStatus,
  };
}

export function createEvaluationReport(
  results: InvestigationEvaluationResult[],
): InvestigationEvaluationReport {
  const totalCases = results.length;

  if (totalCases === 0) {
    return {
      totalCases: 0,
      classificationAccuracy: 0,
      averageEvidenceCoverage: 0,
      actionRelevanceRate: 0,
      unsupportedClaimCount: 0,
      results: [],
    };
  }

  const classificationAccuracy =
    results.filter((result) => result.categoryCorrect).length / totalCases;

  const averageEvidenceCoverage =
    results.reduce((sum, result) => sum + result.evidenceCoverage, 0) / totalCases;

  const actionRelevanceRate =
    results.filter((result) => result.actionRelevance).length / totalCases;

  const unsupportedClaimCount = results.reduce(
    (sum, result) => sum + result.unsupportedClaims.length,
    0,
  );

  return {
    totalCases,
    classificationAccuracy,
    averageEvidenceCoverage,
    actionRelevanceRate,
    unsupportedClaimCount,
    results,
  };
}
