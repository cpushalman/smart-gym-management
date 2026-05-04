# Smart Gym Management System Feature Plan

## Personas

- Admin: owns configuration, staff, analytics, plans, revenue, and security.
- Receptionist: handles front desk operations, check-ins, renewals, payments, and member help.
- Trainer: manages classes, assigned members, workout plans, diet plans, and progress follow-ups.
- Gym-goer/Member: registers, logs in, views membership status, explores classes, checks trainer details, enrolls or joins waitlists, receives alerts, and follows assigned plans.

## Modules

### Member Management

Members are linked to user accounts but remain a separate table because a gym may keep member records even when app login is disabled. Useful screens include member list, registration form, member profile, medical/health note panel, membership history, attendance timeline, plan assignments, and payment history.

For the gym-goer portal, registration creates both the login user and the member profile. Login returns the member context so the portal can show plan status, enrolled classes, attendance history, invoices, trainer notes, and assigned diet/workout plans.

### Membership And Billing

Plans define commercial products. Member memberships define actual subscriptions sold to members. Invoices represent the accounting record. Payments represent money collected. This separation keeps partial payments, refunds, overdue invoices, and future renewals clean.

### Classes And Scheduling

Classes are trainer-led scheduled sessions. Bookings connect members to classes. When capacity is full, a booking becomes waitlisted with a waitlist position. Later, cancellation logic can promote the first waitlisted member.

The gym-goer class screen should show class name, description, trainer name, trainer specialization, trainer bio, room, date, time slot, duration, capacity, booked count, and whether the member can enroll or join the waitlist.

### Trainer Management

Trainer profiles are linked to users. Trainer-member assignments support personal training and follow-up workflows. Trainers can create workout and diet plans for assigned members.

Admins can add trainers by creating the trainer login user and the trainer profile in one workflow. Trainers can then be assigned to classes and members.

### Attendance And Access Control

Attendance records capture check-in/check-out times and method. Peak-hour analytics can be calculated from `date_part('hour', check_in)`. Open attendance records are members currently inside the gym.

### Equipment Management

Equipment records track inventory and operational status. Maintenance logs provide service history and cost tracking. QR codes can be printed from `equipment.qr_code` and scanned by staff.

### Notifications

Notifications are stored per user. Typical notification jobs include membership expiring soon, invoice overdue, class reminder, class waitlist promotion, and equipment maintenance due.

## Recommended MVP

1. Admin login and role-aware navigation.
2. Member CRUD with plan assignment.
3. Check-in/check-out flow for reception.
4. Membership plan list, invoice creation, and payment recording.
5. Class schedule and booking flow.
6. Trainer profile and assigned member list.
7. Dashboard metrics from database views.
8. Equipment inventory and maintenance logs.
9. Gym-goer register/login and self-service class enrollment.
10. Admin class creation and trainer creation.

## Future Enhancements

- Biometric/RFID device integration.
- Stripe/Razorpay payment gateway.
- Member mobile app or PWA.
- Progress photos and body measurement tracking.
- Automated recurring class generation.
- AI-assisted workout and diet plan suggestions.
- WhatsApp/SMS/email notification workers.
- Multi-branch gym support.
