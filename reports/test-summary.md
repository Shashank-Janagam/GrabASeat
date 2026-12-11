# Test Summary

## Backend Test Suite (Executed via Docker Compose)
- **Timestamp:** `2026-12-11T17:43:45Z`
- **Command:** `docker compose -f compose.test.yaml up --build --abort-on-container-exit tests`
- **Result:** **51 passed**, 0 failed, 0 errors, 0 skipped (`6.172s`)
- **Artifacts:** [backend-tests.xml](file:///c:/Users/shash/OneDrive/Documents/IncuByte/event-ticket-booking/reports/backend-tests.xml), `reports/backend-coverage/`

## Frontend Checks
- **Lint (`npm run lint` / `oxlint`):** 0 errors, 4 warnings (`38` files checked)
- **Production Build (`npm run build` / `tsc -b && vite build`):** Passed (`dist/assets/index-BrirkbCH.js`, `614ms`)
- **Unit/Component Tests (`npm test` / `npm run test:coverage`):** All 4 test files passed (11 tests), **72.05%** statement/line coverage (`71.26%` branch, `40.13%` function)
- **Coverage Report:** `reports/frontend-coverage/`

## End-to-End Tests (Playwright)
- **Status:** Pending local execution against running Docker stack:
  ```powershell
  cd frontend
  npx playwright install chromium
  npm run test:e2e
  ```
