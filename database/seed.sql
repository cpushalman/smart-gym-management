INSERT INTO users (id, name, email, password_hash, role, avatar_url) VALUES
('11111111-1111-1111-1111-111111111111', 'Aarav Menon', 'admin@smartgym.test', 'dev-password-hash', 'admin', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80'),
('22222222-2222-2222-2222-222222222222', 'Maya Rao', 'maya.trainer@smartgym.test', 'dev-password-hash', 'trainer', 'https://images.unsplash.com/photo-1607746882042-944635dfe10e?auto=format&fit=crop&w=300&q=80'),
('33333333-3333-3333-3333-333333333333', 'Kabir Shah', 'kabir.member@smartgym.test', 'dev-password-hash', 'member', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80'),
('44444444-4444-4444-4444-444444444444', 'Nisha Iyer', 'nisha.member@smartgym.test', 'dev-password-hash', 'member', 'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=300&q=80')
ON CONFLICT (email) DO NOTHING;

INSERT INTO membership_plans (id, name, duration_type, duration_days, price, max_classes, benefits) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Monthly Flex', 'monthly', 30, 2499.00, 12, 'Gym access, 12 classes, locker access'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Quarterly Plus', 'quarterly', 90, 6499.00, 42, 'Gym access, unlimited classes, body composition review'),
('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Annual Elite', 'annual', 365, 21999.00, NULL, 'Unlimited access, personal training review, nutrition consultation')
ON CONFLICT DO NOTHING;

INSERT INTO members (id, user_id, member_code, phone, emergency_contact, dob, gender, address, health_notes, status, joined_at) VALUES
('55555555-5555-5555-5555-555555555555', '33333333-3333-3333-3333-333333333333', 'SG-1001', '+91 98765 10001', 'Riya Shah +91 98765 20001', '1997-04-18', 'male', 'Indiranagar, Bengaluru', 'Mild shoulder stiffness; avoid heavy overhead press initially.', 'active', now() - interval '5 months'),
('66666666-6666-6666-6666-666666666666', '44444444-4444-4444-4444-444444444444', 'SG-1002', '+91 98765 10002', 'Arun Iyer +91 98765 20002', '1999-11-02', 'female', 'Koramangala, Bengaluru', 'Vegetarian diet preference.', 'active', now() - interval '2 months')
ON CONFLICT (member_code) DO NOTHING;

INSERT INTO trainers (id, user_id, specializations, bio, phone, hourly_rate, active) VALUES
('77777777-7777-7777-7777-777777777777', '22222222-2222-2222-2222-222222222222', 'Strength training, HIIT, mobility', 'Certified trainer focused on sustainable strength and posture.', '+91 98765 30001', 1200.00, true)
ON CONFLICT DO NOTHING;

INSERT INTO member_memberships (id, member_id, plan_id, start_date, end_date, status, auto_renew) VALUES
('88888888-8888-8888-8888-888888888888', '55555555-5555-5555-5555-555555555555', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', current_date - interval '22 days', current_date + interval '68 days', 'active', true),
('99999999-9999-9999-9999-999999999999', '66666666-6666-6666-6666-666666666666', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', current_date - interval '18 days', current_date + interval '12 days', 'active', false)
ON CONFLICT DO NOTHING;

INSERT INTO invoices (id, membership_id, invoice_number, subtotal, discount, tax, total, due_date, status) VALUES
('12121212-1212-1212-1212-121212121212', '88888888-8888-8888-8888-888888888888', 'INV-2026-0001', 6499.00, 500.00, 1079.82, 7078.82, current_date - interval '20 days', 'paid'),
('13131313-1313-1313-1313-131313131313', '99999999-9999-9999-9999-999999999999', 'INV-2026-0002', 2499.00, 0.00, 449.82, 2948.82, current_date - interval '16 days', 'paid')
ON CONFLICT (invoice_number) DO NOTHING;

INSERT INTO payments (membership_id, invoice_id, amount, method, status, transaction_ref, paid_at) VALUES
('88888888-8888-8888-8888-888888888888', '12121212-1212-1212-1212-121212121212', 7078.82, 'upi', 'paid', 'UPI-SG-0001', now() - interval '20 days'),
('99999999-9999-9999-9999-999999999999', '13131313-1313-1313-1313-131313131313', 2948.82, 'card', 'paid', 'CARD-SG-0002', now() - interval '16 days');

INSERT INTO trainer_member_assignments (trainer_id, member_id, goal) VALUES
('77777777-7777-7777-7777-777777777777', '55555555-5555-5555-5555-555555555555', 'Build lean strength and reduce shoulder discomfort'),
('77777777-7777-7777-7777-777777777777', '66666666-6666-6666-6666-666666666666', 'Improve stamina and body recomposition')
ON CONFLICT DO NOTHING;

INSERT INTO gym_classes (id, trainer_id, name, description, capacity, room, scheduled_at, duration_min, recurring) VALUES
('14141414-1414-1414-1414-141414141414', '77777777-7777-7777-7777-777777777777', 'Morning Strength', 'Compound strength class with guided form checks.', 18, 'Studio A', date_trunc('day', now()) + interval '7 hours', 50, true),
('15151515-1515-1515-1515-151515151515', '77777777-7777-7777-7777-777777777777', 'HIIT Engine', 'High intensity conditioning with scalable stations.', 16, 'Studio B', date_trunc('day', now()) + interval '18 hours', 45, true)
ON CONFLICT DO NOTHING;

INSERT INTO class_bookings (class_id, member_id, status) VALUES
('14141414-1414-1414-1414-141414141414', '55555555-5555-5555-5555-555555555555', 'booked'),
('15151515-1515-1515-1515-151515151515', '66666666-6666-6666-6666-666666666666', 'booked')
ON CONFLICT DO NOTHING;

INSERT INTO attendance (member_id, check_in, check_out, method) VALUES
('55555555-5555-5555-5555-555555555555', now() - interval '2 hours', now() - interval '45 minutes', 'qr'),
('66666666-6666-6666-6666-666666666666', now() - interval '40 minutes', NULL, 'biometric');

INSERT INTO equipment (id, name, category, status, location, serial_number, qr_code, purchased_at, last_maintained, next_maintenance_due, notes) VALUES
('16161616-1616-1616-1616-161616161616', 'Technogym Treadmill T1', 'Cardio', 'available', 'Cardio Zone', 'TG-T1-001', 'EQ-TREAD-001', '2024-08-12', current_date - interval '20 days', current_date + interval '70 days', 'Belt calibrated.'),
('17171717-1717-1717-1717-171717171717', 'Olympic Squat Rack', 'Strength', 'available', 'Strength Floor', 'SR-OLY-002', 'EQ-RACK-002', '2023-10-05', current_date - interval '45 days', current_date + interval '45 days', 'J-hooks replaced.'),
('18181818-1818-1818-1818-181818181818', 'Spin Bike SB9', 'Cycling', 'maintenance', 'Studio B', 'SB9-011', 'EQ-BIKE-011', '2025-01-18', current_date - interval '90 days', current_date + interval '2 days', 'Resistance knob needs service.')
ON CONFLICT DO NOTHING;

INSERT INTO maintenance_logs (equipment_id, description, performed_by, cost, next_service_date) VALUES
('18181818-1818-1818-1818-181818181818', 'Diagnosed resistance knob issue and ordered replacement part.', '11111111-1111-1111-1111-111111111111', 850.00, current_date + interval '2 days');

INSERT INTO workout_plans (id, member_id, trainer_id, title, objective, description, start_date, end_date) VALUES
('19191919-1919-1919-1919-191919191919', '55555555-5555-5555-5555-555555555555', '77777777-7777-7777-7777-777777777777', 'Lean Strength Block', 'Strength foundation', 'Three-day split focused on clean technique and progressive overload.', current_date - interval '10 days', current_date + interval '32 days')
ON CONFLICT DO NOTHING;

INSERT INTO workout_plan_items (workout_plan_id, day_label, exercise_name, sets, reps, rest_seconds, notes) VALUES
('19191919-1919-1919-1919-191919191919', 'Day 1', 'Goblet Squat', 4, '10', 90, 'Controlled tempo'),
('19191919-1919-1919-1919-191919191919', 'Day 1', 'Incline Dumbbell Press', 3, '12', 75, 'Keep shoulder packed'),
('19191919-1919-1919-1919-191919191919', 'Day 2', 'Romanian Deadlift', 4, '8', 120, 'Focus on hinge');

INSERT INTO diet_plans (member_id, trainer_id, title, goal, calories_target, protein_g, carbs_g, fat_g, details) VALUES
('66666666-6666-6666-6666-666666666666', '77777777-7777-7777-7777-777777777777', 'Vegetarian Recomposition', 'Improve protein intake and energy consistency', 1900, 115, 220, 55, 'Paneer, dal, curd, sprouts, tofu, and fruit-led snacks across four meals.');

INSERT INTO notifications (user_id, type, message) VALUES
('44444444-4444-4444-4444-444444444444', 'membership_expiry', 'Your Monthly Flex plan expires in 12 days. Renew early to avoid access interruption.'),
('33333333-3333-3333-3333-333333333333', 'class_reminder', 'Morning Strength starts today at 7:00 AM in Studio A.');

