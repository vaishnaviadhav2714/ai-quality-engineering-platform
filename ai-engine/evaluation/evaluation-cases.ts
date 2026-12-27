import { InvestigationBenchmarkCase } from './evaluation-types';

export const investigationBenchmarkCases: InvestigationBenchmarkCase[] = [
  {
    id: 'incorrect-product-expectation',
    description: 'The test expects a product that does not match its search scenario.',
    failureContext: {
      testName: 'Controlled failure - incorrect product expectation',
      testType: 'web',
      area: 'Product Search',
      failureMessage:
        'Expected TestPilot Fake Product to be visible after searching for the configured product search term.',
      expected: 'TestPilot Fake Product should be visible.',
      actual: 'The expected product was not visible.',
      errorDetails: 'Playwright visibility assertion failed for TestPilot Fake Product.',
    },
    expectedCategory: 'test',
    expectedEvidence: ['TestPilot Fake Product', 'search', 'expectation'],
    expectedActionKeywords: ['assertion', 'search', 'test'],
  },
  {
    id: 'invalid-search-data',
    description: 'The test expects a nonexistent product after confirming no search results.',
    failureContext: {
      testName: 'Controlled failure - invalid search data',
      testType: 'web',
      area: 'Product Search',
      failureMessage:
        'The test confirms No results found but then expects TestPilot Fake Product to be visible.',
      expected: 'TestPilot Fake Product should be visible.',
      actual: 'No results found.',
      errorDetails:
        'The no-results assertion passes, but the subsequent product visibility assertion fails.',
    },
    expectedCategory: 'test',
    expectedEvidence: ['No results found', 'TestPilot Fake Product', 'search'],
    expectedActionKeywords: ['assertion', 'test', 'search'],
  },
];
