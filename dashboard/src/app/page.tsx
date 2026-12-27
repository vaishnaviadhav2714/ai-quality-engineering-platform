
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import type {
  FailedTest,
  FailureCategory,
  RegressionDashboardData,
} from '../types/regression';
import {
  analyzeFailureHistory,
  type RecurringFailure,
} from '../../../quality-engine/failure-analysis/history-analyzer';
import type { RegressionHistoryEntry } from '../../../quality-engine/failure-analysis/history-store';

export const dynamic = 'force-dynamic';

async function getDashboardData(): Promise<RegressionDashboardData | null> {
  try {
    const reportPath = path.join(
      process.cwd(),
      '..',
      'reports',
      'latest-investigation.json',
    );

    const report = await readFile(reportPath, 'utf-8');

    return JSON.parse(report) as RegressionDashboardData;
  } catch {
    return null;
  }
}

async function getRecurringFailures(): Promise<RecurringFailure[]> {
  try {
    const historyPath = path.join(
      process.cwd(),
      '..',
      'reports',
      'regression-history.json',
    );

    const history = await readFile(historyPath, 'utf-8');
    const entries = JSON.parse(history) as RegressionHistoryEntry[];

    return analyzeFailureHistory(entries);
  } catch {
    return [];
  }
}

async function getHistoricalInvestigations(): Promise<FailedTest[]> {
  try {
    const historyPath = path.join(
      process.cwd(),
      '..',
      'reports',
      'regression-history.json',
    );

    const history = await readFile(historyPath, 'utf-8');
    const entries = JSON.parse(history) as RegressionHistoryEntry[];

    const validCategories = new Set<FailureCategory>([
      'application',
      'test',
      'environment',
      'data',
      'network',
      'unknown',
    ]);

    const latestInvestigations = new Map<string, FailedTest>();

    for (const run of [...entries].reverse()) {
      for (const failure of run.failures) {
        const investigation = failure.investigation;

        if (
          investigation &&
          validCategories.has(investigation.category as FailureCategory) &&
          !latestInvestigations.has(failure.testName)
        ) {
          latestInvestigations.set(failure.testName, {
            ...failure,
            investigation: {
              ...investigation,
              category: investigation.category as FailureCategory,
            },
          });
        }
      }
    }

    return Array.from(latestInvestigations.values());
  } catch {
    return [];
  }
}

function formatDuration(durationMs: number): string {
  return `${(durationMs / 1000).toFixed(1)}s`;
}

export default async function Home(): Promise<React.ReactElement> {
  const [data, recurringFailures, historicalInvestigations] =
    await Promise.all([
      getDashboardData(),
      getRecurringFailures(),
      getHistoricalInvestigations(),
    ]);

  if (!data) {
    return (
      <main className="min-h-screen bg-slate-950 p-8 text-white">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold">TestPilot AI</h1>
          <p className="mt-4 text-slate-400">
            No regression report found. Run the TestPilot AI investigation
            pipeline to generate dashboard data.
          </p>
        </div>
      </main>
    );
  }

  const { summary } = data;

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100 md:p-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10">
          <p className="text-sm font-semibold tracking-widest text-cyan-400">
            AI-POWERED REGRESSION INTELLIGENCE
          </p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight">
            TestPilot AI
          </h1>

          <p className="mt-2 text-slate-400">
            Regression analysis for {data.application}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Last generated: {new Date(data.generatedAt).toLocaleString()}
          </p>
        </header>

        <section className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {[
            { label: 'Total Tests', value: summary.total },
            { label: 'Passed', value: summary.passed },
            { label: 'Failed', value: summary.failed },
            { label: 'Skipped', value: summary.skipped },
            { label: 'Pass Rate', value: `${summary.passRate.toFixed(1)}%` },
          ].map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-sm text-slate-400">{metric.label}</p>
              <p className="mt-3 text-3xl font-bold">{metric.value}</p>
            </div>
          ))}
        </section>

        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Regression Overview</h2>
            <span className="text-sm text-slate-400">
              Execution time: {formatDuration(summary.durationMs)}
            </span>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: `${summary.passRate}%` }}
            />
          </div>

          <p className="mt-3 text-sm text-slate-400">
            {summary.passed} of {summary.total} tests passed.
          </p>
        </section>

        <section className="mb-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">
                Recurring Failure Intelligence
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Repeated failure patterns across regression runs
              </p>
            </div>

            <span className="rounded-full bg-amber-500/10 px-3 py-1 text-sm text-amber-300">
              {recurringFailures.length} recurring
            </span>
          </div>

          {recurringFailures.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <p className="font-medium">No recurring failures detected.</p>
              <p className="mt-2 text-sm text-slate-400">
                A failure is classified as recurring when the same failure
                signature appears across at least two different regression runs.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {recurringFailures.map((failure) => (
                <article
                  key={failure.signature}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                        {failure.category} · Recurring failure
                      </p>

                      <h3 className="mt-2 text-lg font-semibold">
                        {failure.testName}
                      </h3>
                    </div>

                    <span className="rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-300">
                      {failure.occurrenceCount} occurrences
                    </span>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg bg-slate-800/70 p-4">
                      <p className="text-xs uppercase text-slate-400">
                        First seen
                      </p>
                      <p className="mt-2 text-sm text-slate-200">
                        {new Date(failure.firstSeen).toLocaleString()}
                      </p>
                    </div>

                    <div className="rounded-lg bg-slate-800/70 p-4">
                      <p className="text-xs uppercase text-slate-400">
                        Last seen
                      </p>
                      <p className="mt-2 text-sm text-slate-200">
                        {new Date(failure.lastSeen).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs uppercase text-slate-400">
                      Affected regression runs
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {failure.runIds.map((runId) => (
                        <span
                          key={runId}
                          className="rounded-md bg-slate-800 px-3 py-1 text-xs text-slate-300"
                        >
                          {runId}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">AI Failure Investigations</h2>
              <p className="mt-1 text-sm text-slate-400">
                Latest AI diagnosis retained for each failed test across regression runs
              </p>
            </div>

            <span className="text-sm text-slate-400">
              {historicalInvestigations.length} investigated
            </span>
          </div>

          {historicalInvestigations.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              No historical AI investigations found yet.
            </div>
          ) : (
            <div className="space-y-5">
              {historicalInvestigations.map((failure, index) => (
                <article
                  key={`${failure.testName}-${index}`}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {failure.testType} · {failure.area}
                      </p>

                      <h3 className="mt-2 text-lg font-semibold">
                        {failure.testName}
                      </h3>
                    </div>

                    <span className="rounded-full bg-red-500/10 px-3 py-1 text-sm font-medium text-red-400">
                      Failed
                    </span>
                  </div>

                  <div className="mt-5 rounded-lg bg-slate-800/70 p-4">
                    <p className="text-xs font-semibold uppercase text-slate-400">
                      Failure message
                    </p>
                    <p className="mt-2 text-sm text-slate-200">
                      {failure.failureMessage}
                    </p>
                  </div>

                  {failure.investigation && (
                    <div className="mt-5 space-y-5">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                          AI investigation
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="rounded-md bg-cyan-500/10 px-3 py-1 text-sm text-cyan-300">
                            {failure.investigation.category}
                          </span>

                          <span className="rounded-md bg-slate-800 px-3 py-1 text-sm text-slate-300">
                            Confidence: {failure.investigation.confidence}
                          </span>
                        </div>

                        <h4 className="mt-4 font-semibold">Likely cause</h4>
                        <p className="mt-2 text-sm leading-6 text-slate-300">
                          {failure.investigation.likelyCause}
                        </p>
                      </div>

                      <div>
                        <h4 className="font-semibold">Recommended action</h4>
                        <p className="mt-2 text-sm leading-6 text-slate-300">
                          {failure.investigation.recommendedAction}
                        </p>
                      </div>

                      <div>
                        <h4 className="font-semibold">Supporting evidence</h4>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-400">
                          {failure.investigation.evidenceSummary}
                        </p>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-12 border-t border-slate-800 pt-5 text-sm text-slate-500">
          TestPilot AI · AI-powered regression failure investigation
        </footer>
      </div>
    </main>
  );
}
