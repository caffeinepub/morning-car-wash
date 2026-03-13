# Morning Car Wash Service Management App

## Current State
New project with no existing code.

## Requested Changes (Diff)

### Add
- **Customer portal**: Registration, car details (car number, type, parking location), and monthly subscription plan selection
- **Worker portal**: Login, daily assigned car list, ability to mark cars as cleaned
- **Admin panel**: Manage customers, assign workers to cars, track service/cleaning status, monitor monthly payments
- **Role-based access control**: Three roles — customer, worker, admin

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan

### Backend (Motoko)
- User authentication with roles: `#customer`, `#worker`, `#admin`
- `Car` record: id, ownerId, carNumber, carType, parkingLocation, subscriptionPlan, isActive
- `SubscriptionPlan` variants: `#basic`, `#standard`, `#premium` (monthly)
- `ServiceAssignment` record: id, carId, workerId, date, status (`#pending`, `#cleaned`)
- `Payment` record: id, customerId, plan, amount, month, year, status (`#paid`, `#pending`, `#overdue`)
- APIs:
  - Customer: registerCar, updateCar, getCarsForCustomer, getMySubscription
  - Worker: getAssignedCars (today), markCarCleaned
  - Admin: getAllCustomers, getAllCars, getAllWorkers, assignWorkerToCar, createServiceAssignments, getServiceStatus, getAllPayments, updatePaymentStatus, promoteUserToWorker

### Frontend
- Landing/login page with role-based routing
- Customer dashboard: car registration form, car list, subscription status
- Worker dashboard: today's car list with mark-clean buttons
- Admin dashboard: tabbed panel with Customers, Workers, Cars, Assignments, Payments sections
