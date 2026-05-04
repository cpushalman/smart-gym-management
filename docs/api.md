# API Overview

Base URL: `http://localhost:4000/api`

## Auth

- `POST /auth/register`
  - Creates a gym-goer login and linked member profile.
  - Body: `name`, `email`, `password`, `phone`, `memberCode`, optional `emergencyContact`, optional `dob`.
- `POST /auth/login`
  - Returns the user and member context.
  - Body: `email`, `password`.

## Dashboard

- `GET /dashboard`
  - Returns summary metrics, revenue trend, attendance trend, and class popularity.

## Members

- `GET /members`
  - Returns member list with linked user and active plan.
- `POST /members`
  - Creates user and member records.
  - Body: `name`, `email`, `phone`, `memberCode`, optional `emergencyContact`, `dob`, `planId`.

## Membership Plans

- `GET /plans`
  - Returns active plans.

## Classes

- `GET /classes`
  - Returns scheduled classes with trainer profile details, room, schedule, duration, capacity, and booking counts.
- `POST /classes`
  - Admin creates a class.
  - Body: `name`, `description`, `trainerId`, `room`, `capacity`, `scheduledAt`, `durationMin`, optional `recurring`.
- `POST /classes/:classId/bookings`
  - Gym-goer books or waitlists for a class depending on capacity.
  - Body: `memberId`.

## Trainers

- `GET /trainers`
  - Returns trainers with class count and assigned member count.
- `POST /trainers`
  - Admin creates a trainer login and trainer profile.
  - Body: `name`, `email`, `phone`, `specializations`, optional `bio`, optional `hourlyRate`.

## Equipment

- `GET /equipment`
  - Returns inventory and maintenance status.

## Attendance

- `POST /attendance/check-in`
  - Body: `memberId`, optional `method`, optional `deviceId`.
- `PATCH /attendance/:id/check-out`
  - Closes an open attendance record.

## Notifications

- `GET /notifications`
  - Returns latest notifications.
