# AGFS Accommodation Management Frontend

AGFS is a responsive React and TypeScript frontend for managing employee accommodation, room occupancy, assignments, transfers, QR-based resident check-in, and accommodation activity logs.

This repository is a frontend-only prototype. It uses realistic mock data and `localStorage` persistence. It does not connect to MySQL, contain a backend, deliver real OTP messages, or implement real authentication.

## Technology Stack

| Package or technology | Purpose |
| --- | --- |
| React 19 | User interface |
| TypeScript 6 | Static typing |
| Vite 8 | Development server and production bundler |
| Material UI 7 | Primary component system |
| MUI Icons and Lucide React | Interface icons |
| React Router DOM 7 | Admin and resident route management |
| TanStack React Query | Prepared provider for future API-backed data fetching |
| React Hook Form | Employee form state and submission |
| Zod | Employee form validation |
| Axios | Prepared HTTP client dependency for future backend integration |
| `html5-qrcode` | Resident camera QR scanning |
| `qrcode` | QR code generation and data URL export |
| date-fns | Date utilities for future and current date formatting |
| notistack | Success, warning, and error notifications |
| Emotion | MUI styling engine |

## Implemented Features

### Admin portal

- Collapsible desktop sidebar and mobile drawer navigation
- Dashboard with live mock-data statistics and occupancy visualisations
- Employee search and filtering
- Employee registration and editing
- Employee activation and deactivation
- Room grid and table views
- Room creation and editing
- Room status, capacity, allocation type, and check-in permission fields
- Camp and building listings
- Active assignment management
- Manual check-in workflow
- Assignment release workflow
- Transfer request listing
- Transfer creation, approval, rejection, and completion
- QR code generation, download, and print dialogs
- Activity log filtering and search
- Prototype data reset

### Resident self-service portal

- Mobile-first accommodation check-in layout
- Camera QR scanning interface
- Manual room code or room number fallback
- Employee number verification
- Static prototype OTP: `123456`
- Invalid OTP handling
- Resend prototype action
- Eligibility evaluation for room status, employee status, category, individual reservation, capacity, assignment, and check-in permissions
- Confirmation of resident check-in
- Assignment persistence in `localStorage`

### Mock data and persistence

The initial seed contains:

- 3 camps
- 5 buildings
- 20 rooms
- 30 employees
- 5 employee categories
- General, category, individual, and combined room allocation types
- Empty, partially occupied, fully occupied, inactive, and maintenance rooms
- Active assignments
- Historical activity entries
- Pending and completed transfer records

All changes are stored under the localStorage key:

```text
agfs-accommodation-store-v1
```

Use **Settings > Reset mock data** to restore the original demonstration dataset.

## Routes

| Route | Experience | Purpose |
| --- | --- | --- |
| `/admin/dashboard` | Admin | Accommodation overview |
| `/admin/employees` | Admin | Employee listing and registration |
| `/admin/accommodation` | Admin | Camps, buildings, and rooms |
| `/admin/assignments` | Admin | Active room assignments |
| `/admin/checkins` | Admin | Manual check-in redirect/workflow |
| `/admin/transfers` | Admin | Transfer requests |
| `/admin/logs` | Admin | Activity audit log |
| `/admin/settings` | Admin | Prototype settings and data reset |
| `/self-service` | Resident | QR scanning and manual room entry |
| `/self-service/check-in/:token` | Resident | Resident verification and check-in flow |

## Source Structure

```text
src/
  App.tsx
  index.css
  lucide-react.d.ts
  main.tsx
  types.ts
  app/
  data/
  layouts/
  modules/
  services/
  theme/
```

### Application entry points

#### `src/main.tsx`

Application entry point. It mounts React into `#root`, imports the global stylesheet, and wraps the application with providers.

#### `src/App.tsx`

Provides the React Router provider for the complete application.

#### `src/index.css`

Contains minimal global CSS for the document, root element, font rendering, and page background.

#### `src/lucide-react.d.ts`

Temporary local TypeScript declaration for the Lucide React exports used by the application.

### App configuration

#### `src/app/providers.tsx`

Configures:

- the MUI theme
- MUI global CSS baseline
- TanStack Query client
- notistack notification provider

#### `src/app/router.tsx`

Defines every admin and resident route and separates the two application experiences.

### Data and types

#### `src/types.ts`

Contains shared TypeScript interfaces and union types for:

- employees
- camps
- buildings
- rooms
- assignments
- transfer requests
- activity logs
- employment and room statuses
- allocation types

#### `src/data/seed.ts`

Creates the default demonstration dataset. It seeds employees, camps, buildings, rooms, assignments, transfer requests, and activity entries.

### Layouts

#### `src/layouts/AdminLayout.tsx`

Provides the enterprise admin shell:

- responsive permanent or temporary navigation
- top application bar
- admin profile area
- route outlet
- active navigation state

#### `src/layouts/SelfServiceLayout.tsx`

Provides a clean, mobile-oriented container for the resident portal.

### Theme

#### `src/theme/theme.ts`

Defines the professional navy and blue palette, typography, border radius, cards, tables, and button behavior.

### Mock service layer

#### `src/services/mockService.ts`

Centralizes all mock business operations and `localStorage` access. UI components do not directly mutate seed arrays.

Available operations include:

- `getEmployees`
- `getCamps`
- `getBuildings`
- `getRooms`
- `getAssignments`
- `getTransfers`
- `getLogs`
- `getOccupancy`
- `createEmployee`
- `updateEmployee`
- `deleteEmployee`
- `createRoom`
- `updateRoom`
- `deleteRoom`
- `createCamp`
- `createBuilding`
- `getRoomEligibility`
- `processCheckIn`
- `releaseAssignment`
- `createTransfer`
- `approveTransfer`
- `rejectTransfer`
- `verifyEmployee`
- `verifyOTP`
- `reset`

The service is intentionally structured to be replaceable with future Axios/API functions that expose the same operations.

## Admin Modules

### `src/modules/dashboard/DashboardPage.tsx`

Calculates and displays:

- employee count
- room count
- room capacity
- occupied spaces
- available spaces
- fully occupied rooms
- reserved rooms
- pending transfers
- overall occupancy
- occupancy by camp
- quick actions
- recent activity

### `src/modules/employees/EmployeesPage.tsx`

Provides searchable, filterable employee management with registration, editing, activation, and deactivation dialogs.

### `src/modules/rooms/AccommodationPage.tsx`

Provides room grid and table views, room filters, room creation/editing, camp and building listings, QR generation, QR download, and QR print preview.

### `src/modules/assignments/AssignmentsPage.tsx`

Displays active assignments and provides the guided manual check-in dialog and assignment-release action.

### `src/modules/checkins/CheckinsPage.tsx`

Redirects the check-in navigation item to the assignment/manual check-in workflow.

### `src/modules/transfers/TransfersPage.tsx`

Displays transfer requests and supports new requests, approvals, rejections, and completed transfer workflows.

### `src/modules/activity-logs/ActivityLogsPage.tsx`

Provides append-only activity viewing with event and text filtering.

### `src/modules/settings/SettingsPage.tsx`

Contains prototype preferences and restores the original mock dataset.

## Resident Module

### `src/modules/self-service/SelfServicePage.tsx`

Runs the complete mobile self-service journey:

1. Scan a QR code or enter a room code.
2. Resolve the room from the mock room token.
3. Enter an employee number.
4. Verify the static OTP `123456`.
5. Evaluate room and employee eligibility.
6. Confirm check-in.
7. Display the confirmation reference and timestamp.

## Business Rules

The mock service enforces these core rules:

- Employee numbers must be unique.
- Room numbers must be unique within a building.
- Occupancy is calculated from active assignments.
- Room capacity cannot be exceeded.
- An employee can have only one active room assignment.
- Deactivated or inactive employees cannot check in.
- General rooms allow otherwise eligible employees.
- Category rooms require a matching employee category.
- Individual rooms require explicit employee authorization.
- Combined rooms accept a matching category or authorized employee.
- Reserved rooms default to disabled self-service check-in.
- Admin and resident check-in permissions are independent.
- Room status and capacity are evaluated before check-in.
- Transfers close the previous assignment and create new assignment history.
- Rejected and successful operations generate activity records.
- Room capacity changes cannot be lower than current occupancy.
- Occupied rooms cannot be deleted.
- Mock changes persist across page refreshes.

## Installation

Requirements:

- Node.js 22 or newer is recommended
- npm

Install dependencies:

```bash
npm install --legacy-peer-deps
```

Start the development server:

```bash
npm run dev -- --host 127.0.0.1
```

Open:

- Admin: `http://127.0.0.1:5173/admin/dashboard`
- Resident portal: `http://127.0.0.1:5173/self-service`

## Build and Validation

Production build:

```bash
npm run build
```

Lint:

```bash
npm run lint
```

Preview the production build:

```bash
npm run preview
```

## Prototype Test Scenarios

### Employee CRUD

1. Open **Employees**.
2. Register an employee with a unique employee number.
3. Refresh the browser and confirm the employee remains.
4. Edit or deactivate the employee.

### Manual check-in

1. Open **Room Assignments**.
2. Select **Manual check-in**.
3. Enter an employee number such as `AG1001`.
4. Select a camp, building, and room.
5. Confirm the eligibility result.

### Resident check-in

1. Open `/self-service`.
2. Enter a room number or valid room token.
3. Enter `AG1001`.
4. Enter OTP `123456`.
5. Review eligibility and confirm check-in.

### Room QR

1. Open **Accommodation**.
2. Use the QR icon on a room card or the QR action in table view.
3. Download or print the generated QR sheet.

### Transfer workflow

1. Open **Transfer Requests**.
2. Create or inspect a request.
3. Approve or reject the request.
4. Confirm that approval creates a new active assignment.

## Current Prototype Scope

The prototype has working mock CRUD, occupancy, eligibility, QR generation, transfer, logging, and resident flows.

The following areas should be connected to the same mock-service pattern if expanded further:

- dedicated employee profile/detail screens
- room detail drawer/page with occupant and check-in history
- category and individually authorised room employee editors
- complete camp create/edit/activate workflows
- complete building create/edit/filter workflows
- room deletion controls in the room UI
- employee deletion controls in the employee UI
- assignment history and room previous-occupant history
- date-range activity filtering
- real QR camera testing on physical HTTPS/mobile devices

## Backend Integration Notes

The frontend is structured so Axios calls can replace the functions in `src/services/mockService.ts` without moving business logic into React components.

A future Express + TypeScript + Prisma + MySQL implementation should retain:

- shared entity types
- room eligibility validation
- one-active-assignment enforcement
- transfer history behavior
- append-only activity logging
- independent admin and resident check-in permissions
- opaque, unique QR room tokens rather than database IDs

## Development and Test Commands

```bash
npm run dev
npm run build
npm run lint
npm test
npm run test:e2e
npm run preview
```

## Environment Variables

The application has no required environment variables. For a specific public QR base URL, set:

```text
VITE_APP_URL=https://your-deployment.example
```

Configure this in Vercel Project Settings under Environment Variables. If it is unset, QR URLs use `window.location.origin`, so they follow the actual deployed domain and never require a hardcoded production hostname.

## Vercel Deployment

Deploy the repository's frontend directory as the Vercel project root. The included `vercel.json` rewrites all paths to `index.html`, allowing direct access and refreshes for admin, resident, and dynamic QR routes.

Recommended Vercel settings:

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`

After deployment, directly open and refresh routes such as `/admin/employees` and a room QR URL. Physical QR-camera verification must be performed on a mobile HTTPS device.

## Prototype Security and Backend Limitations

This repository is a frontend prototype:

- Authentication is not production-grade.
- LocalStorage is not a server database and can be cleared or modified by the browser user.
- OTP `123456` is development-only; no SMS or email is sent.
- QR tokens plus static OTP do not provide strong identity verification.
- Room capacity and transfer operations are not protected by database transactions or distributed concurrency controls.

A future backend should provide server-side eligibility checks, JWT authentication and role authorization, Zod validation, Argon2, Prisma/MySQL transactions, secure OTP generation and delivery, QR token validation, rate limiting, append-only audit logging, employee CMS synchronization, and centralized API error handling.
