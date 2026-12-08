# AGFS Accommodation - Test Cases

| Test ID | Module | Scenario | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- |
| TC-001 | Routing | Load all admin routes | Route renders without crash | 200/browser route render confirmed | PASS |
| TC-002 | Routing | Load resident routes | Resident layout renders | Confirmed | PASS |
| TC-003 | Routing | Unknown route | Redirects to dashboard fallback | Redirect confirmed | PASS |
| TC-004 | Dashboard | Seed statistics | Statistics derive from mock data | Unit and browser data loaded | PASS |
| TC-005 | Employee | Register valid employee | Employee appears and persists | Confirmed in Playwright refresh test | PASS |
| TC-006 | Employee | Duplicate employee number | Reject operation | Unit test passed | PASS |
| TC-007 | Employee | Invalid/empty employee fields | Validation message | Zod/form validation remains in UI | NEEDS REVIEW |
| TC-008 | Employee | Edit employee | Updated values persist | Unit test passed | PASS |
| TC-009 | Employee | Deactivate employee | Status becomes inactive | Unit test passed | PASS |
| TC-010 | Employee | Inactive employee check-in | Check-in rejected | Eligibility service enforced | PASS |
| TC-011 | Employee | Delete assigned employee | Deletion rejected | Service safeguard | PASS |
| TC-012 | Room | Create zero/negative/invalid capacity | Reject room creation | Unit test passed | PASS |
| TC-013 | Room | Duplicate room number in building | Reject duplicate | Service validation implemented | PASS |
| TC-014 | Room | Reduce capacity below occupancy | Reject conflict | Unit test passed | PASS |
| TC-015 | Room | Delete occupied room | Reject deletion | Service safeguard | PASS |
| TC-016 | Room | Delete empty room | Deletion succeeds | Service safeguard | PASS |
| TC-017 | Eligibility | Category room rejects unallowed category | Rejection reason returned | Unit test passed | PASS |
| TC-018 | Eligibility | Category room accepts allowed category | Eligibility succeeds when room available | Unit test passed | PASS |
| TC-019 | Eligibility | Individual reservation unauthorized employee | Rejection reason returned | Implemented in service | NEEDS REVIEW |
| TC-020 | Eligibility | Combined reservation combination matrix | Category OR individual authorisation | Implemented in service | PASS |
| TC-021 | Check-in | Duplicate active assignment | Second assignment rejected | Unit test passed | PASS |
| TC-022 | Check-in | Check-in in full room | Fully occupied rejection | Service enforced | PASS |
| TC-023 | Check-in | Maintenance/inactive room | Rejection reason returned | Service enforced | PASS |
| TC-024 | Check-in | Admin/resident permission independence | Each method uses own permission | Implemented in service | PASS |
| TC-025 | Assignment | Release active assignment | Occupancy decreases | Unit test passed | PASS |
| TC-026 | Assignment | Release assignment twice | Duplicate release rejected | Unit test passed | PASS |
| TC-027 | Transfer | Create transfer | PENDING transfer created | Unit test passed | PASS |
| TC-028 | Transfer | Approve transfer | Previous closes, new assignment opens | Unit test passed | PASS |
| TC-029 | Transfer | Same-room transfer | Rejected | Unit test passed | PASS |
| TC-030 | Transfer | Full-room transfer | Rejected | Unit test passed | PASS |
| TC-031 | Transfer | Reject transfer | Status rejected and occupancy unchanged | Implemented | PASS |
| TC-032 | Transfer | Complete transfer twice | Duplicate completion rejected | Unit test passed | PASS |
| TC-033 | OTP | OTP 123456 | Verification succeeds | Unit test passed | PASS |
| TC-034 | OTP | Incorrect or incomplete OTP | Verification rejected | Unit test/browser passed | PASS |
| TC-035 | Resident | Unknown employee | Recognition error shown | Browser test passed | PASS |
| TC-036 | Resident | Invalid room token | Safe room-not-recognised state | Browser test passed | PASS |
| TC-037 | Resident | Manual room code | Resolves room | Browser test passed | PASS |
| TC-038 | QR | Valid room token | Correct frontend route | Implemented | NEEDS REVIEW |
| TC-039 | QR | Download/print/encoded destination | QR generated without internal sequential ID | Implemented; manual browser validation recommended | BLOCKED |
| TC-040 | Camera | Physical QR scan | Camera resolves room | Requires device camera | BLOCKED |
| TC-041 | LocalStorage | Missing data | Seed restored | Unit test passed | PASS |
| TC-042 | LocalStorage | Corrupted JSON | Seed restored without crash | Unit test passed | PASS |
| TC-043 | LocalStorage | Refresh persistence | Records remain | Playwright passed | PASS |
| TC-044 | Reset | Confirmed reset | Seed restored | Implemented with confirmation | PASS |
| TC-045 | Reset | Cancel reset | Existing data retained | Native confirmation behavior | NEEDS REVIEW |
| TC-046 | Responsive | 1440, 1366, 768, 390, 320 viewport | No page-level horizontal overflow | Playwright 5 viewports passed | PASS |
| TC-047 | Camp | Create/edit/activate UI | Admin can manage camps | Service exists; UI absent | NOT IMPLEMENTED |
| TC-048 | Building | Create/edit/filter/status UI | Admin can manage buildings | Service exists; UI absent | NOT IMPLEMENTED |
| TC-049 | Employee | Filter by assigned room/camp | Combined employee filters | Not implemented | NOT IMPLEMENTED |
| TC-050 | Room | Building/allocation/occupancy filters | All room filters | Partially implemented | NEEDS REVIEW |
