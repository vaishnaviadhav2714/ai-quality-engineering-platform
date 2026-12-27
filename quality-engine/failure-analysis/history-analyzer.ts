
import { RegressionHistoryEntry } from './history-store';

export interface RecurringFailure {
  signature: string;
  testName: string;
  category: string;
  occurrenceCount: number;
  firstSeen: string;
  lastSeen: string;
  runIds: string[];
}

export function analyzeFailureHistory(
  history: RegressionHistoryEntry[],
): RecurringFailure[] {
  const failureGroups = new Map<
    string,
    {
      testName: string;
      category: string;
      occurrences: Map<
        string,
        {
          generatedAt: string;
          runId: string;
        }
      >;
    }
  >();

  for (const run of history) {
    for (const failure of run.failures) {
      const normalizedMessage = failure.failureMessage
        .split('\n')
        .filter((line) => line.trim())
        .slice(0, 3)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();

      const signature = `${failure.testName}::${normalizedMessage}`;

      const existing = failureGroups.get(signature);

      if (existing) {
        // Count each regression run only once.
        existing.occurrences.set(run.runId, {
          generatedAt: run.generatedAt,
          runId: run.runId,
        });
      } else {
        failureGroups.set(signature, {
          testName: failure.testName,
          category: failure.investigation?.category ?? 'unknown',
          occurrences: new Map([
            [
              run.runId,
              {
                generatedAt: run.generatedAt,
                runId: run.runId,
              },
            ],
          ]),
        });
      }
    }
  }

  return Array.from(failureGroups.entries())
    .filter(([, group]) => group.occurrences.size >= 2)
    .map(([signature, group]) => {
      const occurrences = Array.from(group.occurrences.values()).sort(
        (a, b) =>
          new Date(a.generatedAt).getTime() -
          new Date(b.generatedAt).getTime(),
      );

      return {
        signature,
        testName: group.testName,
        category: group.category,
        occurrenceCount: occurrences.length,
        firstSeen: occurrences[0].generatedAt,
        lastSeen: occurrences[occurrences.length - 1].generatedAt,
        runIds: occurrences.map((occurrence) => occurrence.runId),
      };
    });
}
