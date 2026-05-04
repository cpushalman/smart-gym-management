# Smart Gym Management System

A full-stack starter for a modern gym operations platform built with React, Express.js, and PostgreSQL.

## What The System Includes

The app is designed around daily gym workflows: registering members, selling memberships, checking people in, booking classes, assigning trainers, tracking equipment, and giving admins clear operational analytics.

### Core Application Features

1. Member Management
   - Member registration with contact, emergency contact, date of birth, health notes, and profile status.
   - Linked user login record for members who need app access.
   - Membership lifecycle visibility: active, trial, frozen, expired, cancelled.
   - Check-in and check-out history, including QR, biometric, manual, and kiosk methods.
   - Trainer assignments, active workout plans, active diet plans, and billing history.

2. Membership and Billing
   - Plan tiers for monthly, quarterly, annual, student, family, premium, and class-pack memberships.
   - Membership start/end dates with automatic active/expired status support.
   - Payments by cash, card, UPI, bank transfer, or online gateway.
   - Invoices with invoice numbers, taxes, discounts, due dates, and paid/overdue/cancelled states.
   - Renewal tracking, failed payment alerts, and revenue analytics.

3. Classes and Scheduling
   - Group classes with trainer, room, capacity, time, duration, and recurrence metadata.
   - Member class bookings with booked, attended, cancelled, no-show, and waitlisted states.
   - Capacity checks and waitlist ranking.
   - Schedule views for reception/admin and class roster views for trainers.

4. Trainer Management
   - Trainer profile, specialization, phone, bio, active status, and working availability.
   - Class assignments and one-to-one member assignments.
   - Trainer dashboard for assigned members, upcoming classes, workout plans, and diet plans.

5. Equipment Management
   - Equipment inventory with category, purchase date, status, QR code, serial number, and location.
   - Maintenance logs with cost, performed-by staff, notes, and next service date.
   - Operational statuses: available, in-use, under-maintenance, retired.
   - QR-based equipment check-in events can be added later using the same attendance-style model.

6. Attendance and Access Control
   - Daily check-ins and check-outs.
   - Access method tracking for biometric, QR, RFID, manual, and kiosk.
   - Peak hour analytics from attendance timestamps.
   - Reception dashboard for currently checked-in members.

7. Diet and Workout Plans
   - Trainer-assigned plans per member.
   - Workout plan title, objective, date range, notes, and plan items.
   - Diet plan title, goals, calorie target, macro targets, and meal notes.
   - Useful for member progress workflows and trainer accountability.

8. Dashboard and Analytics
   - Revenue summary.
   - Active member count and membership distribution.
   - Member growth over time.
   - Attendance trends and peak hours.
   - Class popularity, booking fill rate, and waitlist pressure.
   - Equipment maintenance costs and upcoming service alerts.

9. Notifications
   - Membership expiry reminders.
   - Payment due and failed payment alerts.
   - Class reminders and waitlist promotions.
   - Equipment maintenance notifications.
   - Read/unread tracking per user.

10. Staff and Admin Roles
   - Role-based access control for admin, trainer, receptionist, and member.
   - Admin: full access.
   - Trainer: assigned members, plans, own classes.
   - Receptionist: members, payments, attendance, bookings.
   - Member: own profile, bookings, invoices, plans, notifications.

### Gym-Goer Target User Portal

The gym-goer is the primary member-facing user. Their portal supports registration, login, class discovery, trainer inspection, schedule/time-slot review, enrollment, waitlist joining, membership status, and future plan/invoice/attendance views.

### Admin Management Console

The admin console supports dashboard analytics, member creation and viewing, class creation and roster management, trainer creation, equipment monitoring, notifications, billing surfaces, and RBAC-oriented operations.

## Tech Stack

- Frontend: React, Vite, React Router, Recharts, Lucide React
- Backend: Express.js, PostgreSQL, node-postgres
- Database: PostgreSQL with UUID primary keys, relational constraints, indexes, and views

## Project Structure

```text
client/              React application
server/              Express API
database/            PostgreSQL schema and seed data
docs/                Product plan and API notes
```

## Quick Start

1. Create a PostgreSQL database:

```bash
createdb smart_gym
```

2. Load schema and seed data:

```bash
psql -d smart_gym -f database/schema.sql
psql -d smart_gym -f database/seed.sql
```

3. Install dependencies:

```bash
npm install
```

4. Configure environment:

```bash
cp server/.env.example server/.env
```

5. Start both apps:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`.
API runs on `http://localhost:4000`.
