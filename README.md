# TestPilot AI

### AI-Powered Regression Test Failure Investigation

**TestPilot AI** helps QA engineers understand why automated regression tests fail by combining Playwright test execution, evidence collection, AI-powered failure investigation, and historical failure intelligence.

Instead of manually investigating every failed test, TestPilot AI collects relevant execution evidence and uses AI to identify likely causes, classify failures, and recommend actionable next steps.

Built with **Playwright, TypeScript, Gemini AI, and Next.js**.

---

## The Problem

Automated regression suites can produce failures that take considerable time for QA engineers to investigate.

A failed test does not always mean an application defect. It could be caused by:

- Incorrect test expectations.
- Application behavior changes.
- Test data inconsistencies.
- Environment-related problems.
- Network or execution issues.

TestPilot AI addresses this problem by turning raw Playwright failures into structured, evidence-backed investigations.

## How It Works

```text
Playwright Test Execution
          |
          v
Test Result Collection
          |
          v
Failure Context Extraction
          |
          v
Gemini AI Investigation
          |
          v
Failure Classification
          |
          v
Likely Cause + Confidence
          |
          v
Recommended Next Action
          |
          v
Historical Failure Intelligence
          |
          v
Next.js Dashboard
```

## Key Features

### 1. Automated Regression Testing
- Web UI automation using Playwright.
- TypeScript-based test architecture.
- Page Object Model.
- Reusable fixtures and test data.
- Functional and regression scenarios.

### 2. Automated Failure Context Collection
When a test fails, TestPilot AI collects relevant evidence, including:

- Test name and failure message.
- Error details and stack traces.
- Test execution context.
- Relevant page object context.
- Test data context.
- Available Playwright execution artifacts.

### 3. AI-Powered Failure Investigation

Gemini AI analyzes the collected evidence and generates a structured investigation containing:

- Failure category.
- Likely cause.
- Confidence level.
- Supporting evidence.
- Recommended next action.

The AI is instructed to distinguish evidence from hypotheses and avoid inventing information.

### 4. Historical Failure Intelligence

TestPilot AI maintains regression history to identify repeated failures across different test runs.

It provides:

- Recurring failure detection.
- Failure occurrence counts.
- First and last observed timestamps.
- Affected regression run IDs.
- Historical AI investigations.

### 5. Regression Dashboard

The Next.js dashboard presents:

- Total tests.
- Passed and failed tests.
- Skipped tests.
- Pass rate.
- Regression execution time.
- Recurring failure patterns.
- Historical AI failure investigations.

## Dashboard Preview

The dashboard demonstrates both healthy regression runs and historical failure investigations.

It helps QA engineers understand the current execution status while retaining insights from previous failures.

## Example AI Investigation

**Scenario:** A product search test searches for `apple` but expects `TestPilot Fake Product` to appear.

**AI diagnosis:**

| Field | Result |
|---|---|
| Category | Test |
| Confidence | High |
| Likely cause | Search input and expected product assertion do not match |
| Recommended action | Verify the expected product against the intended search behavior |

**Why this matters:** Instead of simply reporting a failed assertion, TestPilot AI explains the likely reason using the actual test context and failure evidence.

## Technology Stack

| Area | Technology |
|---|---|
| Language | TypeScript |
| Runtime | Node.js |
| UI Automation | Playwright |
| Test Architecture | Page Object Model |
| AI Provider | Google Gemini API |
| AI Integration | Custom TypeScript provider |
| Dashboard | Next.js |
| Styling | Tailwind CSS |
| Test Application | OWASP Juice Shop |
| Containers | Docker |
| Code Quality | ESLint |
| Type Checking | TypeScript |

## Project Architecture

```text
TestPilot AI/
|
├── ai-engine/
|   ├── agents/
|   |   └── investigator/
|   ├── prompts/
|   └── providers/
|
├── automation/
|   └── web/
|       ├── components/
|       ├── fixtures/
|       ├── pages/
|       ├── test-data/
|       └── tests/
|
├── dashboard/
|   └── src/
|       └── app/
|
├── quality-engine/
|   ├── aggregation/
|   └── failure-analysis/
|
├── reports/
├── scripts/
├── shared/
|
├── playwright.config.ts
├── package.json
└── README.md
```

## Running the Project

### Prerequisites

- Node.js 20+
- npm
- Docker
- Google Gemini API key

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd testpilot-ai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Keep your API key private. Never commit `.env` to GitHub.

### 4. Start OWASP Juice Shop

```bash
docker run -d --name juice-shop -p 3000:3000 bkimminich/juice-shop:latest
```

### 5. Run regression tests

```bash
npm exec -- playwright test automation/web/tests --project=chromium
```

### 6. Run AI failure investigation

```bash
npm exec -- tsx validate-failure-investigation.ts
```

### 7. Start the dashboard

```bash
npm run dev --prefix ./dashboard -- --port 3001
```

Open:

`http://localhost:3001`

## Validation

The project has been validated with:

- Playwright regression execution.
- Controlled failure scenarios.
- AI-generated failure investigations.
- Historical recurring failure analysis.
- TypeScript type checking.
- ESLint.
- Production dashboard build.

## AI Guardrails

TestPilot AI follows evidence-based investigation principles:

- AI uses the available test evidence.
- AI does not invent test results.
- Likely causes are treated as hypotheses.
- Confidence levels communicate uncertainty.
- Recommended actions are based on available evidence.
- AI does not modify test assertions or hide failures.
- Human engineers remain responsible for final decisions.

## What This Project Demonstrates

TestPilot AI demonstrates how AI can support modern QA engineering beyond test script generation.

It combines automation engineering, failure analysis, AI integration, and regression intelligence into a practical workflow designed to reduce repetitive investigation effort.

**Test smarter. Automate faster. Ship better.**