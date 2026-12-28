
# TestPilot AI

### AI-Powered Regression Test Failure Investigation

**TestPilot AI** is an AI-assisted quality engineering project that helps QA engineers investigate automated regression failures using collected test evidence, structured AI analysis, and historical failure intelligence.

It combines Playwright automation, TypeScript, Google Gemini, and a Next.js dashboard to turn raw test failures into structured investigations with likely causes, confidence levels, supporting evidence, and recommended next actions.

**Built with:** Playwright · TypeScript · Google Gemini · Next.js

---

## Screenshots

### TestPilot AI Dashboard

![TestPilot AI Dashboard](docs/screenshots/01-testpilot-ai-dashboard.png)

### AI-Powered Failure Investigation

**Incorrect Product Expectation**

![AI Investigation - Incorrect Product Expectation](docs/screenshots/02-ai-investigation-product-expectation.webp)

**Invalid Search Data**

![AI Investigation - Invalid Search Data](docs/screenshots/03-ai-investigation-invalid-search.webp)

---

## The Problem

Automated regression suites can produce failures that take considerable time for QA engineers to investigate.

A failed test does not always indicate an application defect. It may result from:

- Incorrect test expectations.
- Application behavior changes.
- Test data inconsistencies.
- Environment-related problems.
- Network or execution issues.

TestPilot AI addresses this challenge by collecting relevant execution evidence and using AI to assist with failure classification and investigation.

## How It Works

```text
Playwright UI / API Test Execution
                |
                v
       Test Result Collection
                |
                v
      Failure Context Extraction
                |
                v
         Gemini AI Analysis
                |
                v
        Failure Classification
                |
                v
     Likely Cause + Confidence
                |
                v
       Supporting Evidence
                |
                v
       Recommended Action
                |
                v
    Historical Failure Analysis
                |
                v
         Next.js Dashboard
```

## Key Features

### 1. Automated Regression Testing

- Web UI automation using Playwright.
- API regression testing.
- TypeScript-based automation architecture.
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

Google Gemini analyzes the collected failure context and generates a structured investigation containing:

- Failure category.
- Likely cause.
- Confidence level.
- Supporting evidence summary.
- Recommended next action.

The investigation prompt instructs the AI to use supplied evidence, distinguish hypotheses from confirmed facts, and avoid inventing information.

### 4. Historical Failure Intelligence

TestPilot AI analyzes regression history to identify recurring failure patterns across test runs.

It provides:

- Recurring failure detection.
- Failure occurrence counts.
- First and last observed timestamps.
- Affected regression run IDs.
- Historical AI investigation results.

### 5. Regression Dashboard

The Next.js dashboard presents:

- Total tests.
- Passed and failed tests.
- Skipped tests.
- Pass rate.
- Regression execution time.
- Recurring failure patterns.
- Historical AI failure investigations.

### 6. AI Investigation Evaluation

A dedicated evaluation module measures how well the AI investigator handles predefined failure scenarios.

It currently includes two controlled benchmark cases:

- Incorrect product expectation.
- Invalid search data with a contradictory assertion.

Evaluation checks include:

- Failure classification accuracy.
- Evidence keyword coverage.
- Recommended action relevance.
- Detection of selected unsupported claims.

Each evaluation run generates a timestamped JSON report in the `reports/` directory.

**Current benchmark result:** Both cases passed, with 100% classification accuracy, 100% evidence coverage, 100% action relevance, and zero unsupported claims detected.

_These results apply only to the two included benchmark cases. The evaluation uses keyword-based checks and a limited set of predefined unsupported-claim patterns; they do not establish general semantic accuracy or comprehensive hallucination detection._

---

## Example AI Investigation

**Scenario:** A product search test searches for `apple` but expects `TestPilot Fake Product` to appear.

| Field | Result |
|---|---|
| Category | Test |
| Confidence | High |
| Likely cause | Search input and expected product assertion do not match |
| Recommended action | Verify the expected product against the intended search behavior |

Instead of simply reporting a failed assertion, TestPilot AI provides a structured explanation based on the available test context and failure evidence.

---

## Technology Stack

| Area | Technology |
|---|---|
| Language | TypeScript |
| Runtime | Node.js |
| UI Automation | Playwright |
| API Testing | Playwright API |
| Test Architecture | Page Object Model |
| AI Provider | Google Gemini API |
| AI Integration | Custom TypeScript provider |
| Validation | Zod |
| Dashboard | Next.js |
| Styling | Tailwind CSS |
| Test Application | OWASP Juice Shop |
| Containers | Docker |
| Code Quality | ESLint, Prettier |
| Type Checking | TypeScript |

## Project Architecture

```text
testpilot-ai/
|
|-- ai-engine/
|   |-- agents/
|   |   |-- investigator/
|   |
|   |-- evaluation/
|   |-- prompts/
|   |-- providers/
|
|-- automation/
|   |-- api/
|   |   |-- tests/
|   |
|   |-- web/
|       |-- components/
|       |-- fixtures/
|       |-- pages/
|       |-- test-data/
|       |-- tests/
|
|-- dashboard/
|   |-- src/
|       |-- app/
|
|-- quality-engine/
|   |-- aggregation/
|   |-- failure-analysis/
|
|-- scripts/
|-- shared/
|-- docs/
|   |-- screenshots/
|
|-- playwright.config.ts
|-- package.json
|-- README.md
```

---

## Running the Project

### Prerequisites

- Node.js 20+
- npm
- Docker Desktop
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/vaishnaviadhav2714/ai-quality-engineering-platform.git
cd ai-quality-engineering-platform
```

### 2. Install dependencies

```bash
npm install
```

### 3. Install Playwright Chromium

```bash
npx playwright install chromium
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Keep your API key private. Never commit `.env` to GitHub.

### 5. Start OWASP Juice Shop

```bash
docker run -d --name juice-shop -p 3000:3000 bkimminich/juice-shop:latest
```

The application should be accessible at:

`http://localhost:3000`

### 6. Run UI regression tests

```bash
npm exec -- playwright test automation/web/tests --project=chromium --grep-invert "Controlled failure"
```

### 7. Run API regression tests

```bash
npm exec -- playwright test automation/api/tests --project=chromium
```

### 8. Run the AI investigation evaluation

```bash
npm run evaluate:ai
```

This executes the predefined benchmark scenarios and generates a timestamped JSON evaluation report under `reports/`.

### 9. Run regression analysis

First, execute the Playwright regression tests to generate the JSON report. Then run:

```bash
npm run analyze:regression
```

This summarizes the regression results, investigates detected failures using Gemini AI, and updates the latest investigation report and regression history.

### 10. Start the dashboard

```bash
npm run dev --prefix ./dashboard -- --port 3001
```

Open:

`http://localhost:3001`

---

## Validation

The project has been validated with:

- Playwright UI regression tests.
- Playwright API regression tests.
- Controlled failure scenarios.
- AI-generated failure investigations.
- Historical recurring failure analysis.
- AI investigation benchmark evaluation.
- TypeScript type checking.
- ESLint.
- Prettier formatting checks.
- Next.js production build.

Controlled failure tests are intentional demonstration scenarios. They are excluded from the normal passing regression run so that they can be used to demonstrate failure investigation separately.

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

TestPilot AI demonstrates how AI can support quality engineering beyond test script generation.

It combines automation engineering, failure context collection, AI integration, evaluation, and historical regression intelligence into a practical workflow designed to help QA engineers investigate failures more efficiently.

**Test smarter. Automate faster. Ship better.**
