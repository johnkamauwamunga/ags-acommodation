# AGFS Accommodation - Bugs Found

## BUG-001: Corrupted localStorage Could Crash the Application

- **Module:** Mock service/localStorage
- **Description:** Invalid JSON in the stored data key could terminate `load()` instead of restoring seed data.
- **Steps to reproduce:** Set `agfs-accommodation-store-v1` to malformed JSON, then refresh or call a mock service.
- **Expected:** Restore seed data safely.
- **Actual:** A JSON parse exception could escape.
- **Severity:** High
- **Fixed:** Yes
- **Files modified:** `src/services/mockService.ts`

## BUG-002: Transfer Creation Blocked by Existing Assignment

- **Module:** Room transfers
- **Description:** The transfer workflow called standard check-in eligibility, whose existing-assignment rule rejected the employee instead of evaluating transfer eligibility.
- **Steps to reproduce:** Select an employee with an active assignment, create a valid transfer destination.
- **Expected:** Transfer is created as PENDING.
- **Actual:** The existing assignment eligibility reason was returned.
- **Severity:** High
- **Fixed:** Yes
- **Files modified:** `src/services/mockService.ts`

## BUG-003: Duplicate Transfer Completion

- **Module:** Room transfers
- **Description:** Re-approving a completed transfer could return inconsistent behavior instead of rejecting the duplicate operation.
- **Steps to reproduce:** Approve the same PENDING transfer twice.
- **Expected:** Duplicate completion is rejected.
- **Actual:** Risk of reopening or duplicating assignment behavior.
- **Severity:** High
- **Fixed:** Yes
- **Files modified:** `src/services/mockService.ts`

## BUG-004: Rejected Transfer Could Be Approved

- **Module:** Room transfers
- **Description:** Approval guard did not explicitly block transfer status `REJECTED`.
- **Expected:** Rejected transfers remain closed.
- **Actual:** Rejected request could be approved.
- **Severity:** High
- **Fixed:** Yes
- **Files modified:** `src/services/mockService.ts`

## BUG-005: Duplicate Assignment Release

- **Module:** Room assignments
- **Description:** Releasing the same assignment again could regenerate a release log.
- **Expected:** Already closed assignment is rejected.
- **Actual:** It could be released repeatedly.
- **Severity:** Medium
- **Fixed:** Yes
- **Files modified:** `src/services/mockService.ts`

## BUG-006: Missing Room and Employee Deletion Controls

- **Module:** Employee and room management
- **Description:** Mock service deletion functions existed but deletion actions were not exposed in UI.
- **Expected:** Admin UI should expose guarded delete actions.
- **Actual:** No delete button was visible.
- **Severity:** Medium
- **Fixed:** Yes
- **Files modified:** `src/modules/employees/EmployeesPage.tsx`, `src/modules/rooms/AccommodationPage.tsx`

## BUG-007: Reset Did Not Confirm

- **Module:** Settings
- **Description:** Reset mock data could occur without user confirmation.
- **Expected:** Native or custom confirmation dialog.
- **Actual:** Immediate reset.
- **Severity:** Medium
- **Fixed:** Yes
- **Files modified:** `src/modules/settings/SettingsPage.tsx`

## BUG-008: Camp/Building UI CRUD

- **Module:** Accommodation structure
- **Description:** Camp and building tabs displayed listings only.
- **Expected:** Create, edit, and activation controls.
- **Actual:** No UI controls.
- **Severity:** Medium
- **Fixed:** No
- **Files modified:** None
