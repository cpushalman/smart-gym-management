import { Router } from 'express';
import { pool, query } from './db.js';

export const apiRouter = Router();

apiRouter.post('/auth/register', async (req, res, next) => {
  const { name, email, password, phone, memberCode, emergencyContact, dob } = req.body;

  if (!name || !email || !password || !phone || !memberCode) {
    res.status(400).json({ error: 'name, email, password, phone, and memberCode are required' });
    return;
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const user = await client.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'member')
       RETURNING id, name, email, role, avatar_url`,
      [name, email, password]
    );
    const member = await client.query(
      `INSERT INTO members (user_id, member_code, phone, emergency_contact, dob, status)
       VALUES ($1, $2, $3, $4, $5, 'active')
       RETURNING id, member_code, phone, status, joined_at`,
      [user.rows[0].id, memberCode, phone, emergencyContact || null, dob || null]
    );
    await client.query('COMMIT');

    res.status(201).json({
      user: user.rows[0],
      member: {
        ...member.rows[0],
        name: user.rows[0].name,
        email: user.rows[0].email,
        avatar_url: user.rows[0].avatar_url
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

apiRouter.post('/auth/login', async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'email and password are required' });
    return;
  }

  try {
    const result = await query(
      `SELECT u.id AS user_id,
              u.name,
              u.email,
              u.role,
              u.avatar_url,
              m.id,
              m.member_code,
              m.phone,
              m.status,
              mp.name AS plan_name,
              mm.end_date AS membership_ends_at
       FROM users u
       LEFT JOIN members m ON m.user_id = u.id
       LEFT JOIN member_memberships mm ON mm.member_id = m.id AND mm.status = 'active'
       LEFT JOIN membership_plans mp ON mp.id = mm.plan_id
       WHERE u.email = $1 AND u.password_hash = $2`,
      [email, password]
    );

    if (!result.rowCount) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    res.json({ user: result.rows[0], member: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

apiRouter.get('/dashboard', async (_req, res, next) => {
  try {
    const summary = await query('SELECT * FROM dashboard_summary_view');
    const revenue = await query(`
      SELECT to_char(date_trunc('month', paid_at), 'Mon YYYY') AS label,
             sum(amount)::float AS revenue
      FROM payments
      WHERE status = 'paid' AND paid_at >= now() - interval '6 months'
      GROUP BY date_trunc('month', paid_at)
      ORDER BY date_trunc('month', paid_at)
    `);
    const attendance = await query(`
      SELECT to_char(check_in::date, 'Dy') AS label,
             count(*)::int AS visits
      FROM attendance
      WHERE check_in >= current_date - interval '6 days'
      GROUP BY check_in::date
      ORDER BY check_in::date
    `);
    const classPopularity = await query(`
      SELECT c.name AS label,
             count(b.id)::int AS bookings,
             c.capacity
      FROM gym_classes c
      LEFT JOIN class_bookings b ON b.class_id = c.id
      GROUP BY c.id
      ORDER BY bookings DESC, c.scheduled_at ASC
      LIMIT 6
    `);

    res.json({
      summary: summary.rows[0],
      revenue: revenue.rows,
      attendance: attendance.rows,
      classPopularity: classPopularity.rows
    });
  } catch (error) {
    next(error);
  }
});

apiRouter.get('/members', async (_req, res, next) => {
  try {
    const result = await query(`
      SELECT m.id,
             m.member_code,
             m.phone,
             m.status,
             m.joined_at,
             u.name,
             u.email,
             u.avatar_url,
             mp.name AS plan_name,
             mm.end_date AS membership_ends_at
      FROM members m
      LEFT JOIN users u ON u.id = m.user_id
      LEFT JOIN member_memberships mm ON mm.member_id = m.id AND mm.status = 'active'
      LEFT JOIN membership_plans mp ON mp.id = mm.plan_id
      ORDER BY m.joined_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

apiRouter.post('/members', async (req, res, next) => {
  const { name, email, phone, memberCode, emergencyContact, dob, planId } = req.body;

  if (!name || !email || !phone || !memberCode) {
    res.status(400).json({ error: 'name, email, phone, and memberCode are required' });
    return;
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const user = await client.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, 'set-on-first-login', 'member')
       RETURNING id, name, email`,
      [name, email]
    );
    const member = await client.query(
      `INSERT INTO members (user_id, member_code, phone, emergency_contact, dob, status)
       VALUES ($1, $2, $3, $4, $5, 'active')
       RETURNING *`,
      [user.rows[0].id, memberCode, phone, emergencyContact || null, dob || null]
    );

    if (planId) {
      await client.query(
        `INSERT INTO member_memberships (member_id, plan_id, start_date, end_date, status)
         SELECT $1, id, current_date, current_date + duration_days, 'active'
         FROM membership_plans
         WHERE id = $2`,
        [member.rows[0].id, planId]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ ...member.rows[0], user: user.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

apiRouter.get('/plans', async (_req, res, next) => {
  try {
    const result = await query('SELECT * FROM membership_plans WHERE active = true ORDER BY price ASC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

apiRouter.get('/classes', async (_req, res, next) => {
  try {
    const result = await query(`
      SELECT c.*,
             u.name AS trainer_name,
             t.specializations AS trainer_specializations,
             t.bio AS trainer_bio,
             count(b.id)::int AS booked_count
      FROM gym_classes c
      JOIN trainers t ON t.id = c.trainer_id
      LEFT JOIN users u ON u.id = t.user_id
      LEFT JOIN class_bookings b ON b.class_id = c.id AND b.status IN ('booked', 'attended')
      GROUP BY c.id, u.name, t.specializations, t.bio
      ORDER BY c.scheduled_at ASC
    `);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

apiRouter.post('/classes', async (req, res, next) => {
  const { name, description, trainerId, room, capacity, scheduledAt, durationMin, recurring = false } = req.body;

  if (!name || !trainerId || !room || !capacity || !scheduledAt || !durationMin) {
    res.status(400).json({ error: 'name, trainerId, room, capacity, scheduledAt, and durationMin are required' });
    return;
  }

  try {
    const result = await query(
      `INSERT INTO gym_classes (trainer_id, name, description, capacity, room, scheduled_at, duration_min, recurring)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [trainerId, name, description || null, capacity, room, scheduledAt, durationMin, recurring]
    );

    const created = await query(
      `SELECT c.*,
              u.name AS trainer_name,
              t.specializations AS trainer_specializations,
              t.bio AS trainer_bio,
              0::int AS booked_count
       FROM gym_classes c
       JOIN trainers t ON t.id = c.trainer_id
       LEFT JOIN users u ON u.id = t.user_id
       WHERE c.id = $1`,
      [result.rows[0].id]
    );

    res.status(201).json(created.rows[0]);
  } catch (error) {
    next(error);
  }
});

apiRouter.post('/classes/:classId/bookings', async (req, res, next) => {
  try {
    const { memberId } = req.body;
    const { classId } = req.params;

    const capacity = await query(
      `SELECT c.capacity,
              count(b.id)::int AS booked_count
       FROM gym_classes c
       LEFT JOIN class_bookings b ON b.class_id = c.id AND b.status = 'booked'
       WHERE c.id = $1
       GROUP BY c.id`,
      [classId]
    );

    if (!capacity.rowCount) {
      res.status(404).json({ error: 'Class not found' });
      return;
    }

    const isFull = capacity.rows[0].booked_count >= capacity.rows[0].capacity;
    const result = await query(
      `INSERT INTO class_bookings (class_id, member_id, status, waitlist_position)
       VALUES ($1, $2, $3, CASE WHEN $3 = 'waitlisted' THEN $4 ELSE NULL END)
       ON CONFLICT (class_id, member_id)
       DO UPDATE SET status = EXCLUDED.status
       RETURNING *`,
      [classId, memberId, isFull ? 'waitlisted' : 'booked', isFull ? capacity.rows[0].booked_count + 1 : null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

apiRouter.get('/trainers', async (_req, res, next) => {
  try {
    const result = await query(`
      SELECT t.*,
             u.name,
             u.email,
             u.avatar_url,
             count(DISTINCT c.id)::int AS class_count,
             count(DISTINCT a.member_id)::int AS assigned_members
      FROM trainers t
      LEFT JOIN users u ON u.id = t.user_id
      LEFT JOIN gym_classes c ON c.trainer_id = t.id
      LEFT JOIN trainer_member_assignments a ON a.trainer_id = t.id AND a.active = true
      GROUP BY t.id, u.name, u.email, u.avatar_url
      ORDER BY u.name
    `);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

apiRouter.post('/trainers', async (req, res, next) => {
  const { name, email, phone, specializations, bio, hourlyRate } = req.body;

  if (!name || !email || !phone || !specializations) {
    res.status(400).json({ error: 'name, email, phone, and specializations are required' });
    return;
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const user = await client.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, 'set-on-first-login', 'trainer')
       RETURNING id, name, email, role, avatar_url`,
      [name, email]
    );
    const trainer = await client.query(
      `INSERT INTO trainers (user_id, specializations, bio, phone, hourly_rate, active)
       VALUES ($1, $2, $3, $4, $5, true)
       RETURNING *`,
      [user.rows[0].id, specializations, bio || null, phone, hourlyRate || null]
    );
    await client.query('COMMIT');

    res.status(201).json({
      ...trainer.rows[0],
      name: user.rows[0].name,
      email: user.rows[0].email,
      avatar_url: user.rows[0].avatar_url,
      assigned_members: 0,
      class_count: 0
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

apiRouter.get('/equipment', async (_req, res, next) => {
  try {
    const result = await query('SELECT * FROM equipment ORDER BY status DESC, name ASC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

apiRouter.post('/attendance/check-in', async (req, res, next) => {
  try {
    const { memberId, method = 'manual', deviceId } = req.body;
    const result = await query(
      `INSERT INTO attendance (member_id, method, device_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [memberId, method, deviceId || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

apiRouter.patch('/attendance/:id/check-out', async (req, res, next) => {
  try {
    const result = await query(
      `UPDATE attendance
       SET check_out = now()
       WHERE id = $1 AND check_out IS NULL
       RETURNING *`,
      [req.params.id]
    );

    if (!result.rowCount) {
      res.status(404).json({ error: 'Open attendance record not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

apiRouter.get('/notifications', async (_req, res, next) => {
  try {
    const result = await query(`
      SELECT n.*, u.name AS user_name
      FROM notifications n
      JOIN users u ON u.id = n.user_id
      ORDER BY n.sent_at DESC
      LIMIT 20
    `);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});
