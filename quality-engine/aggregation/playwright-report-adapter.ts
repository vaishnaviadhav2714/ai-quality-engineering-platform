
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import { TestExecutionResult } from './execution-result';
import { FailureContext } from '../../ai-engine/agents/investigator/types';

interface PlaywrightTestResult {
  status: string;
  duration: number;
  error?: {
    message?: string;
    stack?: string;
    location?: {
      file?: string;
      line?: number;
      column?: number;
    };
    snippet?: string;
  };
  errors?: Array<{
    message?: string;
    stack?: string;
    location?: {
      file?: string;
      line?: number;
      column?: number;
    };
  }>;
}

interface PlaywrightTest {
  results: PlaywrightTestResult[];
}

interface PlaywrightSpec {
  title: string;
  file?: string;
  tests: PlaywrightTest[];
}

interface PlaywrightSuite {
  title: string;
  specs?: PlaywrightSpec[];
  suites?: PlaywrightSuite[];
}

interface PlaywrightReport {
  suites: PlaywrightSuite[];
}

export function adaptPlaywrightReport(
  report: PlaywrightReport,
): TestExecutionResult[] {
  const results: TestExecutionResult[] = [];

  function processSuite(suite: PlaywrightSuite): void {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests) {
        const finalResult = test.results[test.results.length - 1];

        if (!finalResult) continue;

        const status =
          finalResult.status === 'passed'
            ? 'passed'
            : finalResult.status === 'skipped'
              ? 'skipped'
              : 'failed';

        results.push({
          testName: spec.title,
          status,
          durationMs: finalResult.duration,
        });
      }
    }

    for (const childSuite of suite.suites ?? []) {
      processSuite(childSuite);
    }
  }

  for (const suite of report.suites) {
    processSuite(suite);
  }

  return results;
}

function stripAnsi(text: string): string {
  // ANSI escape sequences contain a control character.
  // eslint-disable-next-line no-control-regex
  return text.replace(/\u001b\[[0-9;]*m/g, '');
}
function readTestContext(
  filePath?: string,
  lineNumber?: number,
): string | undefined {
  if (!filePath || !lineNumber) return undefined;

  try {
    const source = readFileSync(filePath, 'utf-8').split(/\r?\n/);

    const radius = 8;
    const start = Math.max(0, lineNumber - 1 - radius);
    const end = Math.min(source.length, lineNumber + radius);

    return source
      .slice(start, end)
      .map((line, index) => {
        const currentLine = start + index + 1;
        return `${currentLine}: ${line}`;
      })
      .join('\n');
  } catch {
    return undefined;
  }
}

function readPageObjectContext(
  testFilePath?: string,
): string | undefined {
  if (!testFilePath) return undefined;

  try {
    const testSource = readFileSync(testFilePath, 'utf-8');

    const importMatches = [
      ...testSource.matchAll(
        /from\s+['"]([^'"]*\/pages\/[^'"]+)['"]/g,
      ),
    ];

    const pageObjectSources = importMatches
      .map((match) => {
        const importPath = match[1];

        const resolvedPath = resolve(
          dirname(testFilePath),
          `${importPath}.ts`,
        );

        try {
          return `File: ${resolvedPath}\n${readFileSync(resolvedPath, 'utf-8')}`;
        } catch {
          return undefined;
        }
      })
      .filter((source): source is string => Boolean(source));

    return pageObjectSources.length
      ? pageObjectSources.join('\n\n')
      : undefined;
  } catch {
    return undefined;
  }
}

function readTestDataContext(
  testFilePath?: string,
): string | undefined {
  if (!testFilePath) return undefined;

  try {
    const testSource = readFileSync(testFilePath, 'utf-8');

    const importMatches = [
      ...testSource.matchAll(
        /from\s+['"]([^'"]*\/test-data\/[^'"]+)['"]/g,
      ),
    ];

    const testDataSources = importMatches
      .map((match) => {
        const importPath = match[1];

        const resolvedPath = resolve(
          dirname(testFilePath),
          `${importPath}.ts`,
        );

        try {
          return `File: ${resolvedPath}\n${readFileSync(resolvedPath, 'utf-8')}`;
        } catch {
          return undefined;
        }
      })
      .filter((source): source is string => Boolean(source));

    return testDataSources.length
      ? testDataSources.join('\n\n')
      : undefined;
  } catch {
    return undefined;
  }
}

export function extractPlaywrightFailures(
  report: PlaywrightReport,
): FailureContext[] {
  const failures: FailureContext[] = [];

  function processSuite(suite: PlaywrightSuite): void {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests) {
        const finalResult = test.results[test.results.length - 1];

        if (
          !finalResult ||
          finalResult.status === 'passed' ||
          finalResult.status === 'skipped'
        ) {
          continue;
        }

        const error = finalResult.error;
        const fallbackError = finalResult.errors?.find(
          (item) => item.message,
        );

        const errorMessage = stripAnsi(
          error?.message ??
            fallbackError?.message ??
            'Test failed without an error message',
        );

        const errorDetails = [
          error?.message,
          error?.stack,
          fallbackError?.message,
          fallbackError?.stack,
          error?.location
            ? `${error.location.file ?? ''}:${error.location.line ?? ''}`
            : '',
        ]
          .filter((value): value is string => Boolean(value))
          .map(stripAnsi)
          .join('\n\n');

        const sourceSnippet = error?.snippet
          ? stripAnsi(error.snippet)
          : undefined;

        const sourceFile =
          error?.location?.file ?? fallbackError?.location?.file;

        const sourceLine =
          error?.location?.line ?? fallbackError?.location?.line;

        const testContext = readTestContext(sourceFile, sourceLine);

        const testFile = spec.file
          ? resolve(process.cwd(), 'automation', spec.file)
          : undefined;

        const pageObjectContext = readPageObjectContext(testFile);
        const testDataContext = readTestDataContext(testFile);

        const file = spec.file ?? '';

        const testType: 'web' | 'api' = file.includes('api/')
          ? 'api'
          : 'web';

        failures.push({
          testName: spec.title,
          testType,
          area: file,
          failureMessage: errorMessage,
          errorDetails,
          sourceSnippet,
          testContext,
          pageObjectContext,
          testDataContext,
        });
      }
    }

    for (const childSuite of suite.suites ?? []) {
      processSuite(childSuite);
    }
  }

  for (const suite of report.suites) {
    processSuite(suite);
  }

  return failures;
}
